# Mine Adventure prototype

Public route: /quiz/adventure/?place=mine (optional seed parameter, letters/digits/dash/underscore, 1–32 characters).

Six jittered chambers, connected spanning tree plus an extra corridor, floor/track geometry, entrance, separate exit, three crystal sites. Each seed maps three distinct Module 11 core IDs (w8-q1, cs-q111, cs-q112) to reachable rooms; no out-of-syllabus items or repeated questions. The optional route has keyboard/touch movement, tap-to-walk, minimap and shortest-route guide. Original handcrafted isometric pixel artwork uses rails, timber, torches, carts, ore, crystals and a backpacked explorer.

Each crystal opens the existing quiz engine inside the same fullscreen root. Special adventure mode requires same-origin framed Mine Adventure referrer, valid M11 core practice ID and attempt token. Real quiz feedback is shown; result/continue messages are validated by sender frame, origin, ID and token. Correct answers collect a crystal; incorrect answers allow review/retry. First-attempt score is separate. A local expedition saves seed, position and result, no account or network-stored player data. This is educational practice, not tamper-proof assessment.

Normal map, teacher/week/topic and standard module assignment routes remain available. No question bank or answer key changes. CI exercises 1,000 seeds and Chromium fixture interactions.
