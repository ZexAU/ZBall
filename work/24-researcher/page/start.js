// start.js: runs after the game has started. Practice, one man, no ball; the new man leads (P.manIn 1).
// Two buttons switch between him and the man of today, so that both can be felt under the same stick.
'use strict';
{
  P.rulesMode = 'off'; defSetOn(false, true); mateSetOn(false, true);
  P.manNoBall = 1; P.isoZoom = 9;
  ballMesh.visible = false; P.heightBlob = false; P.fatBar = 0; $('netbtn').style.display = 'none'; $('help').hidden = true; $('help').style.display = 'none'; $('hud').style.display = 'none';
  const show = on => { P.manIn = on ? 1 : 0; for (const b of document.querySelectorAll('#in1 button')) b.setAttribute('aria-pressed', String((b.dataset.m === '1') === on)); canvas.focus(); };
  for (const b of document.querySelectorAll('#in1 button')) b.addEventListener('click', () => show(b.dataset.m === '1'));
  show(true);
  window.__in1 = show;
}
