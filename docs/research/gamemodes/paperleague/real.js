// real.js: the real-world reference the paper league can run on, and the yardstick the game's numbers are checked
// against. Every number names its source; "weak" marks a source whose method we could not check.
// Zones and contest bands match measure.js. NBA, 2024-25 regular season unless stated.
(function (root) {
  'use strict';
  const BBR = 'basketball-reference.com/leagues/NBA_2025.html (league average row)';
  const REAL = {
    source: 'NBA 2024-25 league averages',
    // Share of FGA and FG% by distance. BBR's buckets are 0-3, 3-10, 10-16, 16 ft to the arc, 3P. Column mapping of the
    // FG% row read by the standard BBR layout (2P, 0-3, 3-10, 10-16, 16-3P, 3P).
    zone_share: { rim: 0.226, paint: 0.214, short_mid: 0.091, long_mid: 0.048, corner3: 0.421 * 0.255, above3: 0.421 * 0.745 },
    zone_fg: { rim: 0.696, paint: 0.461, short_mid: 0.443, long_mid: 0.400, corner3: 0.388, above3: 0.350 },
    zone_fg_note: 'rim to long_mid and the 3P average (.360): ' + BBR + '. Corner and above-the-break split: corners are 25.5% of threes ' +
      '(player-model-report B.1.3, NBA 2024-25); corner 3P% .388 read from the same BBR row (column mapping uncertain), above-the-break ' +
      'solved so the threes average .360.',
    // Closest defender: share of FGA (report B.1.3, NBA tracking 2024-25) and FG% by band (weak: unverified third-party page,
    // valerykg.github.io/Basketball-All/shooting_analytics.html; used only as a gradient, scaled to each zone's average).
    band_share: { very_tight: 0.067, tight: 0.386, open: 0.299, wide_open: 0.248 },
    band_fg: { very_tight: 0.394, tight: 0.428, open: 0.471, wide_open: 0.513 },
    band_fg_weak: true,
    // Split by shot value: 2P and 3P FG% by band (same weak page), and 3PA's own band shares (report B.1.3, NBA tracking).
    band_fg_2: { very_tight: 0.441, tight: 0.473, open: 0.512, wide_open: 0.559 },
    band_fg_3: { very_tight: 0.284, tight: 0.327, open: 0.368, wide_open: 0.416 },
    band_share_3: { very_tight: 0.004, tight: 0.099, open: 0.388, wide_open: 0.509 },
    three_rate: 0.421, three_pct: 0.360, efg: 0.543,
    ft_rate: 21.7 / 89.2,            // FTA per FGA, from per-game averages (BBR); FT/FGA (made) is .189
    ft_pct: 0.778,                   // .189 FT/FGA over .243 FTA/FGA
    tov_rate: 0.126,                 // TOV% (BBR), turnovers per possession
    steal_share_of_tov: 8.2 / 14.3,  // steals per game over turnovers per game (BBR)
    oreb_rate: 0.252,                // ORB% (BBR)
    pts_per_poss: 1.145,             // ORtg 114.5 (BBR)
    secs_per_poss: 14.88,            // average offensive possession (report B.1.4, inpredictable)
    assist_rate: 26.5 / ((89.2 * 0.467) || 1),  // AST per FGM (BBR per game; FG% .467)
    catch_and_shoot_share_of_threes: 0.70,      // report B.1.3 (69.9-71.9%)
    transition_share: 0.185,         // transition play type, share of possessions (report B.1.2, NBA 2024-25 via Synergy)
    transition_ppp: 1.13,
    typical_pro_rating: 75,          // CJ, Q2: a typical professional sits about 75
  };
  root.PL_REAL = REAL;
  if (typeof module !== 'undefined') module.exports = REAL;
})(typeof globalThis !== 'undefined' ? globalThis : this);
