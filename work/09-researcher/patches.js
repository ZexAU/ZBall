// Changes to the game's own lines, in memory only: [file, the line as it is, the line as tried]. Each reads a flag (__F) so that it can be switched on in the middle of a game.
module.exports = {
  // what he goes by, written down (changes nothing)
  dbg: [['bot', 'const out = { ...BOT_NEUTRAL, ...((arrives || d > 0.05)', 'globalThis.__dbg={gx:g.x,gz:g.z,ux:u.x,uz:u.z,k,mx,mz,lag,closing,d,reach:!!gb,back,protect};const out = { ...BOT_NEUTRAL, ...((arrives || d > 0.05)']],
  all: [
    // the guard's body: no plant (he still brakes at 6 m/s² and curves at 10)
    ['movereal', 'function realStep(B, who, tx, tz, dt, rq, grounded) {\n  if (!moveReal()) return false;', "function realStep(B, who, tx, tz, dt, rq, grounded) {\n  if (!moveReal()) return false;\n  if (__F.noplant && who.startsWith('defender')) { B.rp = null; B.plantT = 0; B.mvPh = 'run'; return false; }"],
    // the guard's body: brakes and curves as hard as the man with a dead ball does (50), no plant needed: only with noplant
    ['movereal', 'const q = realQ(rq), D = P.realDecel * (1 + q), G = P.realGrip, sp0', "const q = realQ(rq), hard = __F.hard && who.startsWith('defender'), D = hard ? 50 : P.realDecel * (1 + q), G = hard ? 50 : P.realGrip, sp0"],
    // what he knows: no reaction time at all / no guess of where the man will be / the ball in the man's hands known at once
    ['bot', 'const lag = this.react + this.iq.defLag();   // low', 'const lag = __F.lag0 ? 0 : this.react + this.iq.defLag();   // low'],
    ['bot', 'lead = { x: seen.x + seen.vx * this.react, z: seen.z + seen.vz * this.react };', 'lead = __F.nolead || __F.lag0 || (__F.stopslead && inHands) ? { x: seen.x, z: seen.z } : { x: seen.x + seen.vx * this.react, z: seen.z + seen.vz * this.react };'],
    ['bot', "const stops = seen.held ?? inHands;", "const stops = __F.stopslead && inHands || (seen.held ?? inHands);"],
    // how he comes: his speed on the way in is planned with softer brakes than he has (__F.soft m/s²), so he is slow sooner
    ['bot', 'r = 2 * guardBrakes() * way, v', 'r = 2 * (__F.soft || guardBrakes()) * way, v'],
    // no extra room for a man who comes at the rim
    ['bot', 'P.defGuard + this.sag * closing / 4', 'P.defGuard + (__F.nosag ? 0 : this.sag) * closing / 4'],
    // the MAN's body: with a dead ball he brakes as anybody else / from a stand he speeds up no harder than __F.manacc m/s²; the guard no harder than __F.guardacc
    ['player', 'pl.grounded && !shooting && !dead && !pl.finGather', 'pl.grounded && !shooting && (!dead || __F.manbody) && !pl.finGather'],
    ['player', "let rate = S.rate(braking, sp0) * (braking ? 1 : fatMul(CTX.att, 'accel'));", "let rate = S.rate(braking, sp0) * (braking ? 1 : fatMul(CTX.att, 'accel')); if (__F.manacc && !braking) rate = Math.min(rate, __F.manacc);"],
    ['defender', "const k = Math.min(1, P.defAccel * fatMul(CTX.dfn, 'accel') * dt / el);", "const k = Math.min(1, (__F.guardacc || P.defAccel) * fatMul(CTX.dfn, 'accel') * dt / el);"],
  ],
};
