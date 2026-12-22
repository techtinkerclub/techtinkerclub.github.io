# Mine Adventure prototype

Public route: /quiz/adventure/?place=mine (optional seed parameter, letters/digits/dash/underscore, 1–32 characters).

Six jittered chambers, connected spanning tree plus an extra corridor, floor/track geometry, entrance, separate exit, three crystal sites. Each seed maps three distinct Module 11 core IDs (w8-q1, cs-q111, cs-q112) to reachable rooms; no out-of-syllabus items or repeated questions. The optional route has keyboard/touch movement, tap-to-walk, minimap and shortest-route guide. Original handcrafted isometric pixel artwork uses rails, timber, torches, carts, ore, crystals and a backpacked explorer.

Each crystal opens the existing quiz engine inside the same fullscreen root. Special adventure mode requires same-origin framed Mine Adventure referrer, valid M11 core practice ID and attempt token. Real quiz feedback is shown; result/continue messages are validated by sender frame, origin, ID and token. Correct answers collect a crystal; incorrect answers allow review/retry. First-attempt score is separate. A local expedition saves seed, position and result, no account or network-stored player data. This is educational practice, not tamper-proof assessment.

Normal map, teacher/week/topic and standard module assignment routes remain available. No question bank or answer key changes. CI exercises 1,000 seeds and Chromium fixture interactions.

## Atmosphere update

The canvas uses actual CSS dimensions times device pixel ratio (capped at 2.5 for memory), while the logical isometric scale and movement geometry remain unchanged. Original generated four-quadrant material atlas is sampled and affine-mapped onto live floor/wall/wood/ore polygons; organic wall caps, timber, brass lantern and explorer details are drawn procedurally. The atlas is WebP (1254 × 1254, 304390 bytes, SHA-256 `ade827d0940d10df2b485d5a539f3a25930395ab721913e2464a09aededcaa29`; original generated PNG blob `3f68535edf9aafa072e65a6c3a41e28b638fd2ee`). No overworld painting is used as a walking surface.

Line-of-sight blocks through non-traversable cells and closed corners, with radius six tiles. Currently visible tiles have diffuse warm lantern and moving headlamp light and cool crystal glows; remembered explored tiles fade, unknown geometry is not drawn. The minimap initially hides unknown paths; optional Show route highlights the shortest route and reveals a faint map guide without exposing unvisited world geometry. Amber ore is decorative; tall glowing cyan crystals are question sites. Reduced-motion preference removes visual flicker and bobbing. Save version 2 adds explored tile keys; older version-1 saves migrate preserving position, answer results, crystals and completion. Existing seeded generator and quiz bridge remain unchanged.
