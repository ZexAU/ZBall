// three more people who guard and never press L2 (my own): chases = straight at where he sees the man; late = CK.def('no') seeing 0.45 s late; lazy = CK.def('no') but he only changes his stick 3 times a second
var CK4 = { t: -9, o: null };
CK.def0 = CK.def; CK.def = function (style, gap) {
  if (style === 'late') { CK.lag = 0.45; return CK.def0('no', gap); }
  if (style === 'lazy') { if (simTime - CK4.t > 0.33) { CK4.t = simTime; CK4.o = CK.def0('no', gap); } else CK.see(); return { ...CK4.o }; }
  if (style === 'chases') { const o = { ...BOT_NEUTRAL }, s = CK.see(), t = defBody.translation(); return DUEL.phase !== 'live' ? o : Object.assign(o, ctl.state === 'free' ? botStick(s.b[0] - t.x, s.b[1] - t.z, 1) : botStick(s.a[0] - t.x, s.a[1] - t.z, 1)); }
  return CK.def0(style, gap); };
