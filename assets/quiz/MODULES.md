# Physical computing course: teaching sequence and assignment index

The separate module index maps all 194 existing question IDs to a deliberately reviewed earliest module, a specific assessed objective, core/extension level and the necessary earlier **teaching concepts** (module IDs). The course is sequential; a question's prerequisite list identifies the earlier concepts it uses rather than indiscriminately listing every previous module. All original questions, IDs, weekly navigation, topic practice and MakeCode sources remain unchanged.

The lesson links are **original project resources**, not a claim that the old weeks are identical to this teaching order. Start with the relevant short examples or excerpts; avoid launching the whole original game before its required concepts are taught. All linked lesson permalinks were checked against the repository's published curriculum source files.

| Module | Teach and demonstrate before assigning practice | Core | Optional extension |
|---|---|---:|---:|
| M01 – Introduction to micro:bit hardware, inputs/outputs and first programs | Inspect hardware: e.g. light as input, microcontroller processes, LED display as output. Transfer a short greeting. Demonstrate that ON START executes once, FOREVER repeats, but leave constructing/tracing loops to M05. | 9 | 0 |
| M02 – Events, inputs and randomness | Button/gesture triggers a display. Distinguish event (press/release) from input being held. Show a virtual die by feeding a generated integer 1–6 directly into the display. Software-generated randomness is not a physical input. Probability is extension; storing a result comes in M03. | 7 | 3 |
| M03 – Variables: storing, changing and tracing values | Create counter: SET score TO 0, CHANGE score BY 1 on A, reset on B. Save a random result and show it. Trace separate updates and compare a saved value with a fresh reading. | 13 | 1 |
| M04 – Decisions, comparisons and logical conditions | Use supplied values and threshold tests before sensor calibration. IF light < 50 THEN warning ELSE OK; test 49, 50, 51; then combine conditions and multiple branches. | 23 | 0 |
| M05 – Repetition, loops and timing | Make a repeating light signal. Introduce fixed repeats, FOR counters, forever and explicit milliseconds; trace loops with decisions. WHILE, modulo and elapsed runtime details are optional. | 29 | 7 |
| M06 – LED displays, coordinates and sprite movement | Plot (0,0), (4,4), unplot, then move a dot with bounds and introduce sprites/collision. Stored x/y and actual sprite position are different; nested patterns and bits are extension. | 19 | 5 |
| M07 – Decomposition and reusable functions | Create and call a named drawing routine. Add a parameter, call it with two inputs, and show why one definition can be reused. Return values and nested timing are extension. | 9 | 3 |
| M08 – Sensors, measurements and calibration | Read light, estimated chip temperature and acceleration; store fresh values. Map an input test range to an output and constrain a setting. Test boundary/invalid values. Questions that supply a numeric distance don't need actual external hardware; choosing/using ultrasonic hardware and inverse mapping are optional. | 18 | 3 |
| M09 – Lists, data, searching and sorting | Create list [7,2,7,4]; index from 0; iterate and find first occurrence. Teach the not-found marker -1 explicitly: SET position TO -1; for each index, IF item = target AND position = -1 THEN SET position TO index. This retains the first match, or -1 if absent. Use another list without a 7 as a test. Sorting, binary search, while-based filtering and multi-bit encoding are extension. | 19 | 9 |
| M10 – Radio and communicating systems | Set sender/receiver to the same radio group, send a number on A, display it on reception. Test wrong group/value, then fix. Radio groups aren't private; waves are optional background science. | 9 | 1 |
| M11 – Systems, states and feedback | Define 0 waiting, 1 ready, 2 finished. Button A advances only if state < 2. Click A repeatedly to test a finished state; then introduce reset/other transitions. Explain the difference between changing state and updating output. Distributed synchronisation/modulo/complex LED counters are optional. | 3 | 4 |
| M12 – Independent project design, testing and explanation | Choose a project with input, stored value, decision and output; write an algorithm, test normal/boundary/unexpected inputs, improve it and explain the evidence. The quiz samples prior concepts only; it is not a substitute for a practical design/test assessment. | Cumulative | Cumulative |

## Key audit decisions

- The once-only welcome-message question w1-q3 is now M01 because startup vs repeating is explicitly introduced; actual forever constructions remain M05.
- Random values in M02 are generated and displayed directly. Questions that store the random result (w2-q4) start at M03, and questions using a random value in a decision (w2-q9, w2-q10, w3-q9) at M04. Dice/coin probability is optional M02 enrichment.
- w10-q7 counts even loop indices using modulo, without any list or encoding, so it belongs to M05 extension. Nested LED grids are M06 extension. Functions returning values are M07 extension. Questions with supplied valid sensor numbers can assess M08 calibration/thresholds without optional external hardware; w11-q12 is list iteration, not external sensor operation.
- cs-q105 belongs to M09 core only **after** teaching the first-match/-1 algorithm above; the stem specifies -1 means absent. Other search variants, sorting, while/list deletion and multi-bit encoding remain extension. w9-q4 analyses already saved IDs in a list, not a live radio handler, so it needs no M10 radio instruction.
- M11's core bank is still thin (three questions). M12 has no standalone quiz question: use the cumulative assignment and assess the actual project separately. New questions should undergo editorial, answer and renderer QA before publication.

## Assignments

- `/quiz/?view=modules`: teacher catalogue, objectives, lesson resources, level and shareable assignment links.
- `/quiz/?module=m01&activity=practice&level=core&count=6&seed=class-A`: stable link. `embed=1` simplifies the shell inside the map.
- Starter (3), practice (6), homework (8), checkpoint (6); counts 3–12; assignment codes 1–32 letters/numbers/underscore/hyphen.
- Practice is current module only. Starter retrieves earlier material plus hand-selected introductory prompts, used with a teacher's starter demonstration. Homework/checkpoint target approximately 60% current, 25% earlier, 15% applied, subject to availability. Module 12 balances earlier taught modules. Core and optional extension never mix.
- Same seed/module/activity/level/count yields the same IDs/order for this catalogue version; a new seed varies the assignment. A prior link may differ after future catalog revisions. No later question fills a gap. Shortfall is explicit.
- Checkpoint suppresses hints; feedback remains per submitted question. The objective summary is local; no pupil accounts, names, or central records.

QA exercises all module/activity/level combinations across seeds and counts, guards selected progression rules, checks existing project resource permalinks, and uses Chromium to test the actual quiz entry markup and assets in a small local site fixture. It does not claim a full Jekyll build or physical-device testing.
