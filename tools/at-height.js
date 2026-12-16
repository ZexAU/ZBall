// at-height.js: M4 (docs/physical-limits.md 8.3). Run an existing browser check with the player at another height, without editing the check.
// M4_H=1.50 node --require ./tools/at-height.js tools/pose-check.js
// The body: wingspan = height + 0.08 (Balanced's +8 cm), weight moved with height as the game menu does (weightAtHeight),
// ratings over the new ceilings pulled down (ratingsClampToBody), then applyPlayerSize(). Applied after the page is ready AND
// after every avStandardBody() (the animation viewer resets every player to the 1.90 m reference body when it opens,
// src/animview.js 302), so the viewer's entries run on this body. The defender and teammate keep the viewer's standard body.
const H = +process.env.M4_H; if (H) {
  const page = require(require('path').join(__dirname, 'page.js')), open0 = page.open;
  page.open = async (...a) => { const r = await open0(...a);
    const got = await r.page.evaluate(h => {
      const put = () => { P.plWeight = Math.round(weightAtHeight(P.plWeight, P.plHeight, h)); P.plHeight = h; P.plWingspan = +(h + 0.08).toFixed(2); const c = ratingsClampToBody(); applyPlayerSize(); return c; };
      const std0 = avStandardBody; avStandardBody = function () { std0(); put(); window.__m4n = (window.__m4n || 0) + 1; };
      window.__m4check = () => ({ h: P.plHeight, ws: P.plWingspan, w: P.plWeight, viewerResets: window.__m4n || 0 });
      const c = put(); return { h: P.plHeight, ws: P.plWingspan, w: P.plWeight, clamped: c };
    }, H);
    console.log('[M4 height shim] player set to ' + JSON.stringify(got));
    // report the body the check actually ran on, at the end
    const b = a[0]; const close0 = b.close.bind(b); b.close = async () => { try { console.log('[M4 height shim] at the end: ' + JSON.stringify(await r.page.evaluate(() => window.__m4check()))); } catch (e) {} return close0(); };
    return r; };
}
