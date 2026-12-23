import sys,numpy as np;sys.path.insert(0,'/home/user/lab/work/13-researcher');import measure as M
for f,t0,t1 in (('Male1_Run_C17_run_turn_around',1.1,2.6),('Male2_C16_run_turn_around',1.2,2.9),('143_42',4.0,5.9)):
    d=M.load('/tmp/d/man/%s.json'%f);J=d['J'];o,sp,v,c=M.analyse(d);w=v[int(t0*120)]/np.linalg.norm(v[int(t0*120)])
    print(f)
    y=lambda a,b:np.degrees(np.arctan2(-(a[2]-b[2]),a[0]-b[0]))
    for i in range(int(t0*120),int(t1*120),6):
        a=np.arctan2(w[0],w[1]);rel=lambda p,q:(y(J[p][i],J[q][i])-np.degrees(a)+180)%360-180
        print('%.2f way %5.2f v %5.2f pelY %5.1f  L heel/toe %5.1f %5.1f at %5.2f  R %5.1f %5.1f at %5.2f  hipyaw %5.0f shyaw %5.0f'%(i/120,c[i]@w-c[int(t0*120)]@w,v[i]@w,J['pelvis'][i,1]*100,J['heelL'][i,1]*100,J['toeL'][i,1]*100,J['toeL'][i][[0,2]]@w-c[int(t0*120)]@w*1,J['heelR'][i,1]*100,J['toeR'][i,1]*100,J['toeR'][i][[0,2]]@w-c[int(t0*120)]@w,rel('hipL','hipR'),rel('shL','shR')))
