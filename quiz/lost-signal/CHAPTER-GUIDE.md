# The Lost Signal • Chapter design and release checks

## What to carry forward

1. Start on the same workbench where the last chapter ended. Show one broken behaviour, one reason to care and one first action. Byte can point to the repair kit in a sentence. Let the player move immediately after that.
2. Give each room a job, a landmark and a visible change when restored. Map a reachable route through open doors. Offer touch, keyboard and an optional walking guide. Make shortcuts cancellable, keep choices explicit and put optional routes in the Journal. A corridor needs a decision, a reveal or a shortcut.
3. Follow one real process. Name the board revision in the Journal. Distinguish the fictional station from hardware at entry and when introducing a new repair. Keep component references as labels. Never gate progress on memorising them.
4. Let a player try something, observe a result, then apply the idea. Use existing bank IDs for every conventional question. Read the prompt, options, hint, answer and explanation at runtime. Use 99 Club Studio puzzles for fictional locks. Check a puzzle can be solved and give a local clue on failure. Preserve work, allow retries and avoid timers.
5. Give patrols short, readable routes. Stop them near the player and while a panel is open. Make failure recoverable. Teach the relay rule on a small bot before offering a larger optional one. Reward a repair once.
6. Put useful gear where it can still change play. Allow the main route without any detour. Keep the strongest upgrade active and count side finds separately. Let a player leave a wing, resume, collect missed items and revisit the ending without farming XP.
7. Save position, answers, puzzle grids and rewards locally. Migrate older saves with defaults. Treat a single robot attempt as a short retry. Confirm destructive restarts and leave imported art alone. Show a storage failure.
8. Close on the opening image with a visible change, a usable reward and one unresolved story beat. The next chapter stays outside the playable route until it is ready.

## Chapter 1 audit

| Main steps | Observable result | Learning check |
| --- | --- | --- |
| 1–2 • Kit and auxiliary conduit | Gold trail leads to the kit. Rotating the connected pipe opens the source choice. | Fictional orientation and spatial reasoning. No circuitry claim. |
| 3–4 • Socket and lab | Choose either source. Shake and change light on the virtual test board to open Protection. | w1-q2 senses motion. w1-q5 distinguishes the two LED matrix roles. |
| 5–7 • Patrol, protection and U3 | Stop the rover, trace the chosen socket and check one shared supply. | J3 → R13 → D51 or J2 → D59 → D57, then combined supply → U3. Nominal 3.3 V with enough input. No battery boost. |
| 8–9 • Robot and branch monitor | Both destinations light on a fictional monitoring panel. | U2 and U5 already share the supply. This puzzle changes no PCB wiring. |
| 10–13 • Chips and terminals in either order | Inspect U2, run a duplicate warning and retry it. Inspect U5, compare the light and drive with two cables. | w1-q1 processing, w1-q9 instructions, w1-q6 event, sequence and debugging. w1-q10 USB power versus data, w1-q7 simulator. Keep answer wording out of briefings. |
| 14 • Transfer node | A heart glows. The rover is still silent. Disconnect the simulated supply in the recovered schematic and both indicators go dark. | Replay the cause and effect without changing progress. |

The lamp and scanner vaults use Number Path and Nonogram. Emergency Stores adds sum cages and a floodlight. Signal Archive adds inequalities and a three-tile repair module. Each wing also has a conduit, a patrol, two optional finds and a way out. The spare component and interface patrol complete the ten extras.

## Acceptance before reusing a level

- Run `node quiz/lost-signal/verify.mjs` from the repository root. Preserve scoped cache checks, question IDs, graph reachability, unique logic grids and solvable conduit tests. Change the executable name with the first 12 hex digits of its SHA-256. Keep previous releases immutable. Ship HTML and worker together. Publish only original or verified CC0 art. Keep the owner-local importer separate.
- From the public entry, test fresh start, upgrade from a prior worker, offline reopen and resume mid-puzzle. At widths 320, 390, 768 and desktop check controls, focus, safe-area margins, reduced motion and scrollable dialogs. Rotate a phone. Test a physical installed iPhone separately.
- Play both sources and both chip orders. Test a wrong answer, a wrong wire, a collision and a retry. Skip both wings, then finish them in either order. Verify 14/14, seven unique answers, 415 XP main-only and 1,135 XP with all extras. Replay and confirm XP is unchanged.
- Watch a first-time 11-year-old find the kit, explain why the two chips lose power together, and distinguish a lit board from a working USB connection. Record where they ask for help, use Guide or abandon an optional lock. Measure main and side play separately. Automated completion does not establish duration or learning.

## Chapter 1 review record

The previous 320 × 568 layout placed the bottom of the controls at 643 px. The new layout ends at 560 px, or 534 px with 44 px top and 34 px bottom test insets. Chromium layout checks also covered 390 × 844, 768 × 1024, 1366 × 768 and two landscape sizes. A local 390 px touch run used Guide, chose batteries, reloaded mid-conduit, tried a wrong answer, finished 14/14 with 415 XP and replayed the ending without extra XP. Native-canvas tests with a simulated DOM covered USB, both wings, both chip orders, skips, save and reset. Neither test is a child playtest or a physical iPhone run.

## Basis for decisions

The [micro:bit 2.2x hardware overview](https://tech.microbit.org/hardware/2-2-revision/) and [power supply notes](https://tech.microbit.org/hardware/powersupply/) anchor the component roles. Use the [V2.21 production schematic](https://tech.microbit.org/hardware/schematic/) for individual net and part labels.

[Habgood and Ainsworth](https://doi.org/10.1080/10508406.2010.508029) give a reason to connect learning with play. Here the learner changes cables and sees what happens before the bank check. [EEF guidance on feedback](https://educationendowmentfoundation.org.uk/16-19/developing-independent-learners/feedback) informs the next-action clues. A failed pipe test identifies an edge to inspect. These are design choices to evaluate with children.

## Visual convention for later chapters

- Draw at a single 32 px tile scale with straight bulkheads. Keep the astronaut and patrols about one tile tall. A two-tile bench needs its own 64 px drawing. Align feet and bases with the floor, and place the shadow down and right.
- Make the room recognisable by a surface and a working object. Use copper pipes and stencil stripes for stores, blue cooling fins and fine traces for the archive. Reserve gold dots for the current route. A closed gate carries a padlock. An open gate exposes a walkable deck between two mint lights.
- Place light at its source. Keep faces and labels legible through the fog. Cache static details, stop decorative movement with reduced motion and give owner-local sprite keys priority.
- Compare equal-sized browser captures before release. Check all four facings, a bot beside the player, a locked and unlocked door, both dungeon palettes and a cleared room. Check the workbench heart still aligns with the matrix.

## Optional repair cabinets

Keep the board fixed. Each fictional wing reuses one of three blocked fixtures, one of three token positions and one of two gated shortcuts. Preserve the order of seed draws in plans() across updates so existing saves keep the same rooms and games. Older saves inherit a seed and get credit for completed challenges.

Use Journal inside a wing to track a power cell, memory chip and control pad. Fit them at the cabinet, then match the three linked dials from left to right. Save the installation and unlock separately from local best scores. Each wing draws a different original game. Winning the third stage earns a title-specific Retro Champion badge in the Journal and 75 mission XP once per cabinet per campaign. Replays improve the local best score.

Before release, check all 18 placements per wing from the entrance with gates closed and opened in order. Check an older save inside a wing, a new campaign, offline reload, all six games with touch and keyboard, pause, restart and exit. Complete the main mission both with and without optional exploration.

### Cartridge progression

Keep the existing three title indices and RNG draw order. Saves with an arcade seed and no pool marker use the original pool of three. New campaigns use six. Never reroll a repaired cabinet. Keep stage clear counts per wing and derive XP from them, including after reload. Exit saves the best score and retains cleared stages. A new attempt starts at the first uncleared stage or the final stage for champions. Replay after victory starts at stage one.

Use three lives per stage, an explicit Start and a visible target. Increase formation pressure, pursuer speed, debris density, brick targets, snake speed or crossing count. Test all 18 stages with ordinary inputs, lose and retry, reload offline, win again and check the same XP total. Confirm all 30 ordered title pairs can occur without changing the board.


## Collection, costumes and companions

The wardrobe is reached from Journal or C on a keyboard. Seven outfits (including the starter suit) and five nonblocking companion pets plus a none option are unlocked by the kit/conduit, lamp/scanner, optional wing rewards, Chapter completion and cabinet victories. All unlocks and current selection are earned, never purchased; the separate ttc-lostsignal-wardrobe-v1 collection persists across new campaign seeds and retries. Older saves automatically receive unlocked items based on existing achievements. Keep XP independent; no new question or gameplay gate. Costumes preserve the 32 px four-facing sprite and contact shadow; pets follow the player's prior walkable position and reposition on teleport; no AI path blocking or physical benefit. Test every unlock, equip, reload, reset, migration, locked-item rejection, four facing directions and companion following on movement/teleport with reduced motion, phone and tablet.

## Shared game contract — Chapters 1–9

Chapter 1 is the reference implementation. Use a shared runtime rather than creating eight unrelated applications: keep the same directional character, camera, Guide, Journal, input controls, puzzle dialog conventions, patrol/repair behavior, cabinet/arcade pool, rewards, wardrobe, followers and saved collection. The board topology and chapter learning sequence define the main route; procedurally varied rooms belong to the fictional optional wings only. Never randomise real hardware paths or a learner's required prerequisite order. Each chapter introduces one coherent real micro:bit subsystem/process, then experiments, canonical quiz-bank checks and repairs, and finishes by unlocking the next chapter's story beat. Keep a stable core objective ID list, independently check all routes and prerequisites, save checkpoint, game seed and cleared state; migrate older versions with defaults, never force a restart for an update.

**Theme per chapter:** retain the same 32 px tile system and perspective, readable foreground sprites and contact shadows; vary palette, lighting source, environmental structures, signs and identifiable tools, while retaining a coherent station visual vocabulary. Every themed room should be legible without its text label. Teach via visual consequences: light, sound, movement, data, and communicated signal changes. Prioritise readable layouts and safe-zone controls, with aesthetic detail outside the active path.

**Common optional exploration loop:** find cabinet or vault, discover or earn parts, solve challenge and unlock meaningful equipment, collection reward or game. Keep a deterministic campaign seed so new campaigns vary and saves resume exactly, with fixed stable object IDs, verified connectivity, and no required paid unlocks. Cabinets award 75 XP only on first three-stage victory; individual games can be replayed for score without quest XP. Wardrobe and companion collection is cosmetic, locally persistent across chapter/campaign resets. Future chapters must unlock additional collection IDs without discarding earlier ones. Do not invent or insert game questions into the canonical quiz bank: select appropriate existing IDs or use a distinct, clearly explained programming/puzzle activity.

**Release and regression gate:** before new chapters inherit any behavior, retain Chapter 1 as a regression target; check old save migration, full required route in both orders where allowed, optional skip, both dungeon sequences, challenge failure/retry, deterministic seeds, all available arcade stages, one-time rewards, wardrobe unlock/equip/persistence, follower noncollision, touch and keyboard, small phone/portrait tablet/landscape, app safe-area and offline reload. Preserve version-specific immutable JS/art filenames, matching HTML and scoped worker, owner-local importer, and no private paid art in public build. Test actual physical iPhone and first-time target-age play separately; don't equate automated completion to enjoyment or learning. Use the pattern, not a fixed duration or identical room geometry.

## Interaction checks for later chapters

- Start with a visible goal. Check Guide, Stop and Use from a clean save, then verify the action by the nearest object matches what it does. Make optional areas and their return path easy to find.
- Show the next action beside its control. Count distinct experiments and enable the diagnostic after both. Give each control a visible pressed or completed state and a keyboard name. Check a wrong attempt and a correction before testing the happy path.
- Display canonical content once. In the matching panel, choose a term, then an example. Show each pair with a cable and matching numbers. Tap a connected example to unplug, or reassign a term to swap occupied links. Shuffle independently of correctness and retain order and links on exit. Test only when all links exist. Use the bank hint on a miss and explanation on success.
- Keep text legible and controls at least 44 CSS pixels tall. Check a 320 px phone, tablet and desktop, keyboard focus, wrapping, safe areas, scrolling and a reload partway through. Ensure that editing a puzzle clears obsolete feedback. Verify the Journal shows new rewards and still equips the collection after a restart.

Chapter 1 audit follow-up: on short phones longer feedback may require vertical scrolling. Confirm with a first-time player whether the distinction between Guide and nearby actions is clear and whether they find optional rooms through the Journal. Check on an installed iPhone, including safe areas, and with VoiceOver before treating browser checks as accessibility validation.


## Exploration map and update convention

Each chapter map records only explored connected floor and its actual walking trail, per campaign and district. Black means undiscovered, muted teal discovered, brighter teal walked, gold player position; no secret item/room locations or entire unvisited layout exposed. The compact corner map opens a full exploration map and can be collapsed; desktop shortcut M. Older saves mark verified rooms and their open connectors known but begin actual walking trail recording at migration. The expanded map labels rooms only once sufficiently discovered; the mini-map avoids the active hero/goal where possible. Keep fixed real hardware topology and seeded fictional variants unchanged. Join each outer bulkhead corner by mitering the exact adjacent horizontal and vertical wall-art pixels only if the diagonal and adjoining wall cells are non-walkable. Derive corner, T and four-way junctions from a shared wall adjacency graph. Preserve exact edge profiles; small recessed hub plates serve T/four-way junctions. No seam through any gate or open corridor. Retain all other shared graphical rules. Settings provides Check for update and a nonintrusive Update ready indication; only a player-initiated update reloads an open game. Compare the actual immutable executable name from freshly fetched network HTML to running build, keep local progress, wardrobe and imported art; never clear user storage. Reopening online still automatically loads the published version.

## Gentle challenge and recovery

Give players three visible suit cells. Keep these fictional hazards separate from real hardware diagrams. Mark the four squares next to each patrolling robot. When a player steps into range, hold the robot still and show a draining warning bar. Allow 3.6 seconds for the first robot, 2.7 for later ones and 1.9 for optional striped vents. Players can move clear or start a repair. Give every vent a walkable detour.

Take one cell per encounter and allow five seconds of protection. Never drain cells on a quiz or puzzle mistake. Stop the clock during panels. Guide pauses before entering danger. Tap Guide again for a shield during the assisted walk. Keep manual movement available.

Record the latest safe step away from patrol paths in the current area. On depletion or free Journal recharge, return the player there with three cells and six seconds of protection. Fall back to the area entrance. Preserve inventory, XP, exploration, puzzles, companions and arcade state. Older saves start full.

Check both routes, warning and escape, standing still through cooldown, shielded guidance, depletion in a wing, returning from a panel, saving one cell and reloading, and a 320 px header with all cells visible.


## Chapter 2: Processor Core

This is the next playable chapter in the same app. Chapter 1's closing scene and Journal → Chapters open it; the developer/playtest entry `?chapter=2` opens it independently. Each chapter retains its own state, active chapter preference, exploration, puzzle drafts and seeded arcade assignments. Returning to Chapter 1 does not modify its save. Wardrobe, companions and the strongest previously earned light/scanner/remote-repair abilities carry forward. Chapter 1's restart behavior remains as before. Chapter 2 earns a Code Runner outfit for completion and Bytelet companion for the optional Signal Archive.

**Scenario and real path:** Power is restored but the stranded rover needs a working pulse counter. Choose to count single items or pairs, build a short MakeCode-style program with startup initialization and an A-button handler, run it with A/B/A in a limited local interpreter, trace computer → USB J3 → U5/DAPLink → SWD → U2 flash, load the prepared program, repair the fictional access lock, then test CPU execution and volatile RAM in either chamber order. The power-cycle experiment shows that the program persists in flash and the ordinary working count is reinitialised by startup. No actual firmware is flashed, no physical chip is opened, and the fictional room links are not physical nets or a verified die floorplan. Use the [Foundation interface specification](https://tech.microbit.org/firmware/daplink-interface/) and [Nordic target memory specification](https://docs.nordicsemi.com/r/bundle/ps_nrf52833/page/memory.html?section=topic); the target's physical flash and RAM are inside U2, not removable boards.

| Tasks | Observable change |
|---|---|
| 1–2 kit, depot conduit | access restored and ability to repair bots |
| 3–4 counting job, Block Workbench | tap or drag blocks into event containers, step through a real simulated program, reject an incorrect arrangement, preserve draft; show equivalent TTC pseudocode and MakeCode JavaScript |
| 5–7 rover, USB/SWD trace, flash programmer | follow the correct programming path and store the tested program |
| 8–9 flash bot, processor access conduit | open independent CPU and RAM chambers; fictional lock only |
| 10–13 CPU and RAM experiments/checks | execute a changing variable; observe power removal, retained program, reset count and restarted code |
| 14 transfer | operational program report, unlocked outfit and next story beat (Control Room not yet playable) |

Use only the eight existing bank records w1-q9, w1-q3, w2-q1, w2-q3, w1-q11, w4-q1, w4-q2, w4-q6, with original code, options, hints and explanations. The code console is a clearly limited simulator and the program repair is a practical action, not a new graded question bank. Blocks are offline original training representations with MakeCode instruction names; tap-to-place and drag/drop are equivalent, and every slot has an accessible label. Optional vaults reuse the 99 Club Studio numeric logic engine's four independently seeded validated exercises; both wings retain the shared cabinet, repair and collectible rules. The Processor Core deck is original composition using the same verified CC0 station building tiles, different floor palette, room arrangement and equipment roles. The fixed story route follows a real information flow; optional shortcuts and patrols are fictional.

**Acceptance:** verify both count variants, all 14 objectives, both CPU/RAM diagnostic orders, canonical ID legality and literal source integrity, program execution against wrong event or step, code draft/reload, Chapter 1 save isolation, unique puzzle solutions, all required room access and closed gates, existing energy/checkpoint and arcade contracts, wardrobe reward, and offline cache inclusion for the immutable new chapter artwork. A basic browser touch and small-phone check remains necessary; first-time children and physical iPhone testing establish real enjoyment and duration, not automated paths.

### Processor Core environmental art revision

The first Chapter 2 release reused the Power Station deck language too much. Chapter 2 now uses its own code-native, original silicon landscape: gold bonding rails and chip-contact doorways, dark lithographic substrate, code-register panels, etched USB/SWD lanes, flash-sector rows, RAM-cell arrays, and a large ALU/core medallion. New mounted equipment silhouettes include a probe bench, code editor socket, raised logic die, memory bank packages, data bridge and decoder crystals. The two optional wings also use the silicon deck language, while preserving their different warm/cool material palettes. The common astronaut, pets, patrols, cabinet art, affordances and fog/lighting retain the game's identity. New Chapter 2 environmental art is independent of Chapter 1; its semantic equipment art takes precedence over imported general station props while local licensed art is retained for Chapter 1 and compatible actors. No purchased asset bytes are distributed.

This is a visual skin only: the functional board architecture, existing Chapter 2 graph, objects, collision, tasks, saves, questions, hazards, rewards and arcade seed all remain unchanged. Decorative etchings do not represent real electrical nets or die placement. Wall rails are generated from the actual adjacency graph and join via the same miter/T/cross edge-profile algorithm. Native-canvas comparison across all four seeded shortcut layout combinations checked 14,880 junction-edge pixels, zero mismatches. Full Chapter 2 runs passed at 390 × 844 and 768 × 1024 with both optional wings, and 320 × 568 with optional skip. The environment is now deliberately distinguishable from Chapter 1 in layout/material/shape, not just tint. Do not claim player enjoyment until first-time physical-device testing.

**Floor readability refinement:** The previous per-tile register/cell patterns and repeated bright wall contacts produced dense visual noise on small screens. Room floors now use broad, nearly seamless matte silicon panels at a three-tile pitch, with very subtle seams. Meaningful room-scale etchings, continuous data buses, gates and equipment remain identifiable; perimeter bonding marks are sparse and wall rails continuous. Avoid uniformly repeated high-contrast floor details in future chapters, especially at phone resolution. This is artwork only, not a change to collision, functional signals, saves or learning progression.

### Repair puzzles: 99 Studio integration

[Full 41-type catalogue audit and reuse plan](PUZZLE-ENGINE-REVIEW.md). The new repair system replaces every old conduit rotation and short relay pattern with original upstream Hashi and Takuzu generators and deduction validators. Both chapters share the same repair adapters and preserve their existing gates, patrols, story progression, earned XP and saves. Campaign/repair-specific puzzles and keyed drafts persist, and difficulty escalates from seven to ten network terminals and four- to six-cell binary grid sides. Completed old repairs remain completed. Wrong answers never lose energy or XP. New chapter themes should select appropriate original engine families from the review instead of creating toy variants.

### 24 December: teach the repair controls, preserve the challenge

The 99 Studio repairs now include optional expandable hands-on practice, using an independent two-terminal sample and a four-bit row. A player can try the exact tap cycle without modifying the real repair, gaining rewards or being told the real answer. Both repair types have Undo within the currently open terminal, including recovery from a reset; keypad/focus stays on the logical cell after redraw. Test feedback diagnoses the violated rule (crossing, over/under-connected terminals, disconnected network; three bits, imbalance, duplicate completed lines or missing bits), rather than revealing the target solution. The original generators, seed/version, XP, saved drafts, mission and solution uniqueness are unchanged. The practice choice is optional, not an additional gate. Research rationale: [Renkl et al., 2002, From Example Study to Problem Solving](https://doi.org/10.1080/00220970209599510) and [W3C WCAG 2.2 Target Size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum). The optional practice control is at least 44px tall; actual physical-device and target-age comprehension tests are still needed.

### Shared modal navigation (24 December 2026)
Use one shared footer return control to close a panel and resume the player's existing world position. A diagnostic completion replaces the footer callback with its success message rather than adding a second exit; opening another panel resets the caption and callback. Contextual alternatives (e.g. teleport back to the station versus keep exploring, switch chapter versus return to world) remain separate, and mandatory intro/arcade controls remain protected. No questions, XP or progress are changed.
Matching terminals use the canonical correctMatches mapping (not row numbers). New or overly aligned saved layouts are reshuffled so at most one correct pair is horizontally aligned in the current three/four-pair questions. Layouts remain varied; saved connections are stored by definition ID and therefore survive a layout change. Do not rewrite quiz-bank questions for a game presentation issue.

### Expedition discovery and touch input (24 December 2026)
Both chapters have a persistent **Wings** control listing their two optional six-room wings, unlock conditions, progress, and cabinet repair/stage status. When the main mission is complete, **Explore wings & arcades** is offered prominently before any chapter switch. The existing 14 main tasks remain independent of optional exploration; do not imply 14/14 means both wings or both cabinets completed. On touch devices, tap-to-walk is the default and movement arrows can be shown or hidden with the Arrows control. Cabinets use a drag thumbstick with a central dead zone and horizontal-only or four-way input as appropriate; on pause, pointer release, cancellation or navigation the held direction clears. Arrow controls and physical keyboard input remain available. The existing six arcade rules, level counts, scores and rewards are retained.

### Field-check pacing pilot (24 December 2026)
See [research and implementation rationale](RESEARCH-PACING.md). Short optional field checks operate on existing decorative equipment after a related main task, only using curated canonical bank IDs. Two questions per station, separately persisted selections, one-time XP, no health loss and no change to main progression. Maintain separate pools and explicit unlock conditions; avoid making each equipment interaction a quiz. The guide and Journal list the optional check routes; question count is not proof of learning.
For the next maths iteration use [Maths in Lost Signal: evidence and existing engines](RESEARCH-MATHS.md); prefer mathematics as the interaction mechanic, separate optional deeper maths from core hardware knowledge, and use the original 99 Studio generators.

### Additional maths encounters (24 December 2026)
Four shared optional Σ stations per chapter, two in each existing wing: Number Trail, Number Pyramid, Function Machine and Balance. C1 uses introductory profiles, C2 extends to alternating rules, deeper stack and inverse/multistep arithmetic. Use the actual original 99 Studio generator code, not new quiz-bank items. Every access creates a distinct validated puzzle, including after a previous win; save its actual layout signature to avoid repeats. 25 XP first completion only, no timer or penalty; never replace the existing puzzles or compel maths for the 14-objective hardware route. See [RESEARCH-MATHS.md](RESEARCH-MATHS.md) for design rationale and source provenance.

### Arithmetic cage difficulty gate (24 December 2026)

The original Stock Control lock gave away up to twelve of sixteen squares, sometimes leaving one gap in each row. It could be solved without the sums. Replace those easy instances (not their engine or gameplay) with a campaign-selected pool of twelve original 99 Studio addition-only 4×4 puzzles per chapter. Chapter 1 has 3–4 fixed digits; Chapter 2 has 1–2. Every profile has at least one three-cell cage, no line starts with one gap, and the fixed digits alone admit at least four Latin grids. Including the cage sums leaves exactly one solution. Each passes the original no-branch deduction audit (no indirect elimination). Selection and partial input persist for a campaign; previously completed locks and rewards stay completed. Only an unfinished old Stock Control grid with an obsolete puzzle key is reset to its new clues. No other progress changes; optional maths practice stations retain their per-access novelty policy.
