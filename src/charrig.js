// charrig.js: the design chat's low-poly skinned body ("Hybrid", 19 humanoid bones), from the motion sandbox (tools/anim-sandbox/character-rig.js,
// T30 step 4). Unchanged apart from this wrapper, which gives it the helpers the sandbox had in scope. Appearance only: it reads the
// proportions (sbDims, src/sbody.js) and the sandbox's joint object J, and writes neither. Nothing is built at load (src/sbody.js builds a
// body the first time one is drawn), so the headless sim and the regression baseline are untouched.
'use strict';
// ============================================================================
// CHARACTER RIG: low-poly skinned body ("Hybrid" style) for the motion sandbox
// From the character style lab, 15 Dec 2026.
//
// Paste this block inside the sandbox's module scope, after dims() and the
// helpers ($, V, TAU, clamp). It needs only THREE plus those helpers.
// It reads dims() fields and the joint object J. It never writes either.
//
// Replaces the appearance side only (Part B): buildRig() and drawJ().
// Nothing in the motion, IK, joint limits, masses, footPts() or physics changes.
// ============================================================================
const CharacterRig=(()=>{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
// ================= LOW-POLY SKINNED BODY =================
// Bones follow common humanoid naming so the rig maps onto glTF / Unity / Godot humanoids. _l is the figure's left (+X).
const BONES=[['pelvis',null],['spine_01','pelvis'],['spine_02','spine_01'],['neck_01','spine_02'],['head','neck_01']];
for(const k of['l','r'])BONES.push(['thigh_'+k,'pelvis'],['calf_'+k,'thigh_'+k],['foot_'+k,'calf_'+k],['ball_'+k,'foot_'+k],
  ['upperarm_'+k,'spine_02'],['lowerarm_'+k,'upperarm_'+k],['hand_'+k,'lowerarm_'+k]);
const SK=s=>s>0?'l':'r';
const _mb=new THREE.Matrix4(),_bx=V(),_by=V(),_bz=V();
// Frame with +Y along dir and +X as close to ref as possible (same rule as the sandbox's place()).
function bQ(dir,ref){_by.copy(dir).normalize();_bx.copy(ref).addScaledVector(_by,-ref.dot(_by));
  if(_bx.lengthSq()<1e-8)_bx.set(_by.y,-_by.x,0);_bx.normalize();_bz.crossVectors(_bx,_by);
  return new THREE.Quaternion().setFromRotationMatrix(_mb.makeBasis(_bx,_by,_bz))}
// The adapter: joint positions from computeJ() or ragdollJ() -> a world position and rotation for every bone.
function boneFrames(J){const F={},sub=(a,b)=>V().subVectors(a,b);
  F.pelvis=[J.P0,bQ(J.PU,J.PL)];F.spine_01=[J.sb,J.qL];F.spine_02=[J.mid,J.cq];F.neck_01=[J.nb,J.hq];F.head=[J.nt,J.hq];
  for(const s of[1,-1]){const k=SK(s);
    F['thigh_'+k]=[J.hip[s],bQ(sub(J.knee[s],J.hip[s]),J.fl[s])];
    F['calf_'+k]=[J.knee[s],bQ(sub(J.ank[s],J.knee[s]),J.fl[s])];
    F['foot_'+k]=[J.ank[s],bQ(sub(J.ball[s],J.heel[s]),J.fl[s])];
    F['ball_'+k]=[J.toeA[s],bQ(sub(J.tip[s],J.toeA[s]),J.fl[s])];
    F['upperarm_'+k]=[J.sh[s],bQ(sub(J.el[s],J.sh[s]),J.side[s])];
    F['lowerarm_'+k]=[J.el[s],bQ(sub(J.wr[s],J.el[s]),J.side[s])];
    F['hand_'+k]=[J.wr[s],bQ(sub(J.hd[s],J.wr[s]),J.side[s])];
  }
  return F;
}
const _qi=new THREE.Quaternion();
function applyFrames(bones,F){
  for(let i=0;i<BONES.length;i++){const[n,par]=BONES[i],b=bones[i],[p,q]=F[n];
    if(!par){b.position.copy(p);b.quaternion.copy(q);continue}
    const[pp,pq]=F[par];_qi.copy(pq).invert();
    b.position.subVectors(p,pp).applyQuaternion(_qi);b.quaternion.copy(_qi).multiply(q)}
}
// Rest pose: straight legs, arms hanging, everything facing +Z.
function bindJ(D){const H=D.H,h=D.ankle,y0=D.ankle+D.leg,I=new THREE.Quaternion();
  const J={P0:V(0,y0,0),PL:V(1,0,0),PU:V(0,1,0),qL:I,cq:I,hq:I,hip:{},knee:{},ank:{},heel:{},ball:{},toeA:{},tip:{},fl:{},sh:{},el:{},wr:{},hd:{},side:{}};
  J.sb=V(0,y0+D.spineB,0);J.mid=J.sb.clone().add(V(0,D.lumbar,0));J.nb=J.mid.clone().add(V(0,D.thor,0));
  J.nt=J.nb.clone().add(V(0,D.neck,0));J.head=J.nt.clone().add(V(0,D.headCY,D.headCZ));
  for(const s of[1,-1]){const x=s*D.hipW;
    J.hip[s]=V(x,y0,0);J.knee[s]=V(x,y0-D.thigh,0);J.ank[s]=V(x,D.ankle,0);J.fl[s]=V(1,0,0);
    J.heel[s]=V(x,D.ankle-h*.55,-D.heel);J.ball[s]=V(x,D.ankle-h*.62,D.ball);J.toeA[s]=J.ball[s].clone().add(V(0,-.004*H,0));J.tip[s]=J.toeA[s].clone().add(V(0,0,D.toe));
    J.sh[s]=V(s*D.shW,J.mid.y+D.shY,-.01*H);J.el[s]=J.sh[s].clone().add(V(0,-D.ua,0));J.wr[s]=J.el[s].clone().add(V(0,-D.fa,0));J.hd[s]=J.wr[s].clone().add(V(0,-D.hand,0));J.side[s]=V(1,0,0);
  }
  return J;
}
// Girth from weight: mass ~ length x girth^2, so at a fixed height girth goes with sqrt(weight). Reference: 1.98 m, 98 kg.
const girth=B=>Math.sqrt((B.W/B.H**3)/(98/1.98**3));
// Each region takes a different share: k > 1 gains faster than average (waist), k < 1 barely changes (hands, head).
const gk=(g,k)=>Math.pow(g,g>=1?k:Math.max(.5,k*.75));
// Style prototypes: appearance multipliers only. Bone lengths and joint positions never change.
const STYLES={
  measured:{label:'Measured',head:1,headW:1.06,hand:1,foot:1,arm:1,leg:1,torso:1,delt:1,lat:1,waist:1,neck:1},
  hybrid:{label:'Hybrid',head:1.06,headW:1.08,hand:1.1,foot:1.06,arm:1.06,leg:1,torso:1,delt:1.14,lat:1.04,waist:1,neck:1.1,ln:2.15},
  athletic:{label:'Athletic',head:1.12,headW:1.08,hand:1.2,foot:1.12,arm:1.12,leg:1,torso:1,delt:1.25,lat:1.08,waist:1,neck:1.15,ln:2.3},
  toy:{label:'Toy',head:1.4,headW:1.12,hand:1.4,foot:1.3,arm:1.45,leg:1.38,torso:1.15,delt:1.15,waist:1.06,neck:1.35,tn:2.05,sides:{limb:7,torso:10,head:9,hand:5}},
  blocky:{label:'Blocky',head:1.28,headW:1.3,hand:1.35,foot:1.2,arm:1.3,leg:1.22,torso:1.06,delt:1.1,waist:1,neck:1.15,ln:20,tn:20,hn:20,sides:{limb:4,torso:4,head:4,hand:4}},
};
const DETAIL=[{limb:6,torso:8,head:7,hand:4},{limb:8,torso:12,head:10,hand:6},{limb:12,torso:16,head:14,hand:8}];

function makeBody(D,B,det,feat,st){
  const H=D.H,g=girth(B),J=bindJ(D),DT=st.sides||DETAIL[det],LN=st.ln||2;
  const pos=[],si=[],sw=[],idx=[],bi={};BONES.forEach(([n],i)=>bi[n]=i);
  const vert=(p,wt)=>{pos.push(p.x,p.y,p.z);const e=Object.entries(wt).slice(0,4);let t=0;for(const[,w]of e)t+=w;
    for(let i=0;i<4;i++){si.push(e[i]?bi[e[i][0]]:0);sw.push(e[i]?e[i][1]/t:0)}return pos.length/3-1};
  const AX=V(1,0,0),AY=V(0,1,0),AZ=V(0,0,1);
  // A tube through rings. Each ring: centre c, axes ax/az, half-width w (along ax), front df / back db (along az), squareness n, bone weights.
  function loft(R,sides,cap0=0,cap1=0){
    const A=R[R.length-1].c.clone().sub(R[0].c).normalize(),flip=V().crossVectors(R[0].ax,R[0].az).dot(A)<0;
    const base=pos.length/3;
    for(const r of R){const e=2/(r.n||2);
      for(let i=0;i<sides;i++){const th=(i+.5)/sides*TAU,c=Math.cos(th),s=Math.sin(th);
        const x=Math.sign(c)*Math.pow(Math.abs(c),e)*r.w,z=s>=0?r.df*Math.pow(s,e):-r.db*Math.pow(-s,e);
        vert(r.c.clone().addScaledVector(r.ax,x).addScaledVector(r.az,z),r.wt)}}
    const v=(k,i)=>base+k*sides+(i%sides);
    for(let k=0;k<R.length-1;k++)for(let i=0;i<sides;i++){const a=v(k,i),b=v(k,i+1),c=v(k+1,i+1),d=v(k+1,i);
      flip?idx.push(a,d,b,b,d,c):idx.push(a,b,d,b,c,d)}
    const cap=(k,len,start)=>{const r=R[k],p=r.c.clone().addScaledVector(r.az,(r.df-r.db)/2).addScaledVector(A,start?-len:len),pi=vert(p,r.wt);
      for(let i=0;i<sides;i++){const a=v(k,i),b=v(k,i+1);(start===flip)?idx.push(pi,a,b):idx.push(pi,b,a)}};
    cap(0,cap0,true);cap(R.length-1,cap1,false);
  }
  const ring=(c,w,df,db,n,wt,ax=AX,az=AZ)=>({c,w,df,db,n,wt,ax,az});

  // ---- torso: crotch to neck base. [y, half-width, front, back, z offset, girth k, belly k, weights] (sizes x H)
  const T=[
    [J.P0.y-.07*H,.05,.036,.044,-.004,1.1,1.1,{pelvis:1}],
    [J.P0.y-.036*H,.085,.05,.066,-.006,1.25,1.25,{pelvis:1}],
    [J.P0.y+.012*H,.09,.054,.062,-.004,1.25,1.4,{pelvis:1}],
    [J.sb.y,.084,.057,.054,0,1.5,1.9,{pelvis:.55,spine_01:.45}],
    [J.sb.y+.5*D.lumbar,.081,.059,.053,.003,1.7,2.3,{spine_01:1}],
    [J.mid.y,.088,.063,.057,.004,1.25,1.6,{spine_01:.5,spine_02:.5}],
    [J.mid.y+.035*H,.096,.067,.06,.004,1.0,1.1,{spine_02:1}],
    [J.mid.y+.062*H,.1,.064,.06,.002,.9,.95,{spine_02:1}],
    [J.sh[1].y+.006*H,.106,.06,.058,-.002,.8,.8,{spine_02:1}],
    [J.sh[1].y+.021*H,.097,.05,.054,-.006,.8,.8,{spine_02:1}],
    [J.sh[1].y+.036*H,.072,.042,.052,-.01,.85,.85,{spine_02:1}],
    [J.sh[1].y+.052*H,.05,.036,.046,-.01,.9,.9,{spine_02:.8,neck_01:.2}],
  ];
  const tn=st.tn||2.4-.5*clamp(g-1,0,1); // heavier torsos round off instead of staying boxy
  loft(T.map(([y,w,df,db,zo,k,kb,wt],i)=>{const m=st.torso*(i>=8?1+(st.delt-1)*.3:1)*(i>=5&&i<=7?st.lat||1:1)*(i===3||i===4?st.waist:1),s=gk(g,k)*H*m;return ring(V(0,y,zo*H),w*s,df*gk(g,kb)*H*m,db*s,tn,wt)}),DT.torso,0,.006*H);
  // ---- neck
  const nk=gk(g,.9)*H*1.14*st.neck;
  loft([ring(V(0,J.nb.y-.03*H,-.004*H),.034*nk,.03*nk,.035*nk,2,{spine_02:.5,neck_01:.5}),
        ring(V(0,J.nb.y+.5*D.neck,-.002*H),.031*nk,.029*nk,.032*nk,2,{neck_01:1}),
        ring(V(0,J.nt.y+.005*H,0),.03*nk,.03*nk,.03*nk,2,{neck_01:.3,head:.7})],Math.max(6,DT.limb));
  // ---- head: faceted egg with a jaw. [y, width, front, back, z] as fractions of the head ellipsoid
  const HS=st.head,hc=J.nt.clone().lerp(J.head,HS),hk=gk(g,.12),hw=D.headWd*hk*HS*st.headW,ht=D.headT*HS,hd=D.headD*hk*HS;
  const HR=[[-.93,.46,.3,.22,.36],[-.68,.8,.64,.5,.2],[-.36,.97,.9,.8,.06],[0,1,1,1,0],[.42,.96,.93,.98,-.02],[.78,.7,.64,.74,-.05]];
  loft(HR.map(([y,w,df,db,z])=>ring(V(0,hc.y+y*ht,hc.z+z*hd),w*hw,df*hd,db*hd,st.hn||2.2,{head:1})),DT.head,.06*ht,.22*ht);
  if(feat){ // nose and ears: just enough to show which way he faces from far away
    loft([ring(V(0,hc.y-.2*ht,hc.z+.86*hd),.12*hw,.2*ht,.04*ht,2,{head:1},AX,AY),ring(V(0,hc.y-.24*ht,hc.z+1.02*hd),.07*hw,.07*ht,.03*ht,2,{head:1},AX,AY)],4,0,.03*hd);
    for(const s of[1,-1])loft([ring(V(s*.9*hw,hc.y-.08*ht,hc.z-.08*hd),.14*hd,.24*ht,.2*ht,2,{head:1},AZ,AY),ring(V(s*1.06*hw,hc.y-.08*ht,hc.z-.1*hd),.1*hd,.2*ht,.16*ht,2,{head:1},AZ,AY)],4);
  }
  for(const s of[1,-1]){const k=SK(s),th='thigh_'+k,ca='calf_'+k,fo='foot_'+k,ba='ball_'+k,ua='upperarm_'+k,la='lowerarm_'+k,ha='hand_'+k;
    // ---- leg: hip to ankle, one tube so the knee bends smoothly. [y, w, front, back, z, k, weights]
    const x=s*D.hipW,kn=J.knee[s].y,an=J.ank[s].y;
    const L=[[J.P0.y+.025*H,.044,.044,.044,0,1.2,{[th]:1}],
      [J.P0.y-.045*H,.05,.048,.053,0,1.25,{[th]:1}],
      [J.P0.y-.45*D.thigh,.044,.047,.042,.002,1.15,{[th]:1}],
      [kn+.14*D.thigh,.037,.036,.032,.002,1.0,{[th]:.85,[ca]:.15}],
      [kn,.034,.033,.029,.002,.9,{[th]:.5,[ca]:.5}],
      [kn-.1*D.shin,.031,.028,.031,-.002,.8,{[th]:.15,[ca]:.85}],
      [kn-.3*D.shin,.033,.025,.041,-.006,.85,{[ca]:1}],
      [kn-.62*D.shin,.025,.021,.027,-.002,.7,{[ca]:1}],
      [an+.02*H,.019,.017,.018,0,.4,{[ca]:1}],
      [an-.006*H,.018,.017,.017,0,.3,{[ca]:.5,[fo]:.5}]];
    loft(L.map(([y,w,df,db,z,kk,wt])=>{const q=gk(g,kk)*H*st.leg;return ring(V(x,y,z*H),w*q,df*q,db*q,LN,wt)}),DT.limb,.02*H,0);
    // ---- foot: heel to toe, a slightly boxy shoe-like block. [z, half-width, top, bottom(-), weights] (bottom sits on the sole)
    const h=D.ankle,fk=gk(g,.2)*H*st.foot,F=[[-D.heel-.004*H,.016,.15*h,.85*h,{[fo]:1}],[-D.heel*.45,.021,.55*h,h,{[fo]:1}],[.1*D.ball,.024,.5*h,h,{[fo]:1}],
      [.55*D.ball,.027,.1*h,h,{[fo]:1}],[D.ball,.028,-.32*h,h,{[fo]:.5,[ba]:.5}],[D.ball+.55*D.toe,.026,-.48*h,h,{[ba]:1}],[D.ball+D.toe,.017,-.6*h,.96*h,{[ba]:1}]];
    loft(F.map(([z,w,top,bot,wt])=>{const c=V(x,an,z),mid=(top-bot)/2;c.y+=mid;return ring(c,w*fk,top-mid,bot+mid,Math.max(3,LN),wt,AX,AY)}),DT.limb,.004*H*st.foot,.006*H*st.foot);
    // ---- arm: shoulder ball to wrist, forearm wider in the plane of the hand
    const sh=J.sh[s],el=J.el[s].y,wr=J.wr[s].y;
    const AR=[[sh.y+.016*H,.024,.024,.024,1.0,{[ua]:1}],
      [sh.y,.038,.037,.037,1.0,{[ua]:1}],
      [sh.y-.2*D.ua,.031,.031,.03,1.05,{[ua]:1}],
      [sh.y-.5*D.ua,.025,.028,.026,1.25,{[ua]:1}],
      [el+.12*D.ua,.022,.022,.022,1.0,{[ua]:.85,[la]:.15}],
      [el,.021,.02,.023,.9,{[ua]:.5,[la]:.5}],
      [el-.22*D.fa,.023,.023,.022,.85,{[ua]:.1,[la]:.9}],
      [el-.6*D.fa,.017,.02,.019,.6,{[la]:1}],
      [wr+.01*H,.012,.016,.016,.4,{[la]:1}],
      [wr-.004*H,.011,.015,.015,.3,{[la]:.5,[ha]:.5}]];
    loft(AR.map(([y,w,df,db,kk,wt],i)=>{const q=gk(g,kk)*H*st.arm*(i<3?st.delt/st.arm*Math.max(1,st.arm*.9):1);return ring(V(sh.x,y,sh.z),w*q,df*q,db*q,LN,wt)}),DT.limb,.008*H,0);
    // ---- hand: mitten, palm facing the body, plus a thumb
    const hq=gk(g,.3)*H*st.hand,hy=J.wr[s].y,hl=D.hand;
    const HA=[[hy+.004*H,.01,.015,{[la]:.3,[ha]:.7}],[hy-.25*hl,.011,.022,{[ha]:1}],[hy-.5*hl,.0095,.023,{[ha]:1}],[hy-.78*hl,.008,.02,{[ha]:1}],[hy-.96*hl,.006,.013,{[ha]:1}]];
    loft(HA.map(([y,w,d,wt])=>ring(V(sh.x,y,sh.z),w*hq,d*hq,d*hq,Math.max(2.6,LN),wt)),DT.hand,0,.004*H*st.hand);
    const t0=V(sh.x-s*.002*H,hy-.12*hl,sh.z+.016*hq),t1=V(sh.x-s*.004*H,hy-.46*hl,sh.z+.03*hq),tA=t1.clone().sub(t0).normalize(),tz=V().crossVectors(tA,AX).normalize();
    loft([ring(t0,.0065*hq,.007*hq,.007*hq,2,{[ha]:1},AX,tz),ring(t1,.005*hq,.005*hq,.005*hq,2,{[ha]:1},AX,tz)],4,0,.004*H);
  }

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));
  geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
  geo.setIndex(idx);geo.computeVertexNormals();
  const bones=BONES.map(([n])=>{const b=new THREE.Bone();b.name=n;return b});
  BONES.forEach(([,p],i)=>{if(p)bones[BONES.findIndex(([n])=>n===p)].add(bones[i])});
  const mat=new THREE.MeshStandardMaterial({color:0xc99a75,roughness:.78,metalness:0,flatShading:true});
  const mesh=new THREE.SkinnedMesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  mesh.add(bones[0]);applyFrames(bones,boneFrames(J));mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  const F0=boneFrames(J);
  return{mesh,bones,tris:idx.length/3,update(Jn){applyFrames(bones,boneFrames(Jn))},
    // Puts the skeleton back in its rest pose for export; the next update() restores the live pose.
    restPose(){applyFrames(bones,F0);mesh.updateMatrixWorld(true)},
    dispose(){mesh.geometry.dispose();mesh.material.dispose()}};
}


return{makeBody,STYLES,BONES,girth};
})();
