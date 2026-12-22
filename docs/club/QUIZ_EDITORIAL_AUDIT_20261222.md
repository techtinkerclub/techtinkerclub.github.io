# TTC quiz editorial and answer audit — 22 December 2026

Scope: all **194** current questions, including W1–11 (132), W12–13 pilots (12), and topic-only extensions (50). Base: 5fcc0b3ebfaa5884b1a08d5c1a808e21db0aa0de. Stable IDs and source order retained. This is an editorial/semantic audit, not a claim of full curriculum coverage or hardware validation.

## Result

| Group | Reviewed | Revised | Retained |
|---|---:|---:|---:|
| W1–4 | 48 | 36 | 12 |
| W5–8 | 48 | 36 | 12 |
| W9–11 | 36 | 27 | 9 |
| W12–13 + topic-only | 62 | 32 | 30 |
| **Total** | **194** | **131** | **63** |

Every retained item was read and checked; changes were made only where they improved authenticity, clarity, technical precision, assessment or presentation. Original W1–11 answer indexes are unchanged. Previously revised q112 remains a real program trace with concise puzzle context. Two other artificial output-order exercises (cs-q103/q104) become complete-program traces: the original logical target sequences are preserved. Actual program assembly tasks remain interactive.

- All question types and 194 metadata entries checked. Format distribution: multiple-choice: 135, drag-drop: 12, missing-line: 4, order: 10, block-choice: 19, led-grid: 14.
- Pseudo-first for textual algorithm trace where helpful; blocks-first for direct physical programming. Learners can switch representation. 13 additional native equivalents: w1-q4, w1-q8, w2-q1, w3-q4, w4-q5, w4-q7, w4-q12, w5-q4, w5-q7, w11-q7, cs-q4, cs-q103, cs-q104. Existing paired code remains unless intentionally revised.
- Metadata skill changes: w2-q1, w6-q3, cs-q103 and cs-q104 to Trace/Predict to match the real program assessment. No source/difficulty tags on learner cards; metadata remains available to topic/skill filters.
- All 13 new native equivalents were executed with deterministic mock MakeCode APIs, including simulated event calls, finite animation cycles, sprite moves, map, sorting, calibration and binary search. Exact expected results passed. Logical equivalence checked; this is not native PXT compilation or actual hardware verification. Button semantics use [official MakeCode button documentation](https://makecode.microbit.org/reference/input/on-button-pressed); APIs follow official MakeCode references.
- Independent reviewers checked all 132 original keys and relevant comparisons/loop/array/matching cases. Topic/pilot items re-read, with earlier independent answer checks and current changed logic rechecked. Retained ordering puzzles were previously exhaustively evaluated (246 permutations for ten revised puzzles). Native image rendering uses an external service and is verified only on representative live samples, not each snippet. Missing-line items intentionally retain their partial TTC pseudocode; unspecified external distance sensors are not misrepresented as built-in.
- No new or removed questions, map modification, scoring/runtime change or teacher-filter changes. Cache version updated.

## Per-question decision log

| ID | Decision | Review note |
|---|---|---|
| w1-q1 | Revised | Practical device processing context; preserve distinction input, processing and output. |
| w1-q2 | Retained | Retained: authentic hardware examples and clear input/output distinction. |
| w1-q3 | Retained | Retained: practical startup versus ongoing update choice, no revealed block source. |
| w1-q4 | Revised | Context and genuine native forever block make prediction meaningful; no output image. |
| w1-q5 | Revised | Plausible alternative hardware classifications; preserve dual role. |
| w1-q6 | Revised | Applied matching scenarios rather than literal definitions; mapping unchanged. |
| w1-q7 | Retained | Retained: clear tool selection scenario, one simulator answer. |
| w1-q8 | Revised | Actual event handler and tap scenario, distinction between event and held state. |
| w1-q9 | Revised | Concrete device purpose; remove single-instruction distractor (one instruction can be a program). |
| w1-q10 | Retained | Retained: practical USB power/data diagnosis, one best answer. |
| w1-q11 | Revised | Use same steps permuted to avoid unrelated distractors and test order independently. Integrated review simplifies the question to observable purpose rather than narrating the input/process/output sequence. |
| w1-q12 | Revised | Practical continuous monitor, unlike a bare block-name definition. |
| w2-q1 | Revised | Applied timing/held-state event counter; key 2 short taps, correct index 1. Official MakeCode standard guidance. |
| w2-q2 | Revised | Inclusive integer range tested with plausible boundary errors. |
| w2-q3 | Revised | Concrete triggering scenario rather than a definition-only prompt. |
| w2-q4 | Retained | Retained: genuine random-draw code and repeated-value distinction. |
| w2-q5 | Retained | Retained: accurate independent one-in-six probability. |
| w2-q6 | Revised | Clarify expectation versus exact frequency. |
| w2-q7 | Revised | Practical motion-controlled die, avoids directly using gesture block-name in stem. |
| w2-q8 | Revised | Practical responsibilities for each event/loop rather than name matching; forever not incorrectly called an event. |
| w2-q9 | Revised | Purpose, one-click assumption, all possible outputs. |
| w2-q10 | Revised | One-click coin context and all possible outcomes. |
| w2-q11 | Revised | Meaningful two-dice scenario; indirect hint. |
| w2-q12 | Retained | Retained: clear state persistence, deterministic event schedule. |
| w3-q1 | Revised | Applied branching context rather than bare ELSE definition. |
| w3-q2 | Retained | Retained: gap avoids displaying the exact equality symbol; unique answer. |
| w3-q3 | Revised | Clarify that both moves are already known and a comparison is still needed. |
| w3-q4 | Revised | Concrete event context and equivalent native blocks, one click displays Big. |
| w3-q5 | Revised | Practical target comparison; hint no longer directly names equality branch. |
| w3-q6 | Revised | Replace implausible distractor; fair coin 1/2 key preserved. |
| w3-q7 | Revised | Generalise tie condition beyond the example pair. |
| w3-q8 | Retained | Retained: matching globally uniquely solvable by one-use constraint. |
| w3-q9 | Revised | Reward scenario and clarify all alternative outcomes. |
| w3-q10 | Revised | Score comparison in clear game context; neutral trace hint. |
| w3-q11 | Revised | Stated intended grading thresholds; reveal actual defect only in answer options. |
| w3-q12 | Revised | Practical rule and independently evaluate both Boolean conditions. |
| w4-q1 | Retained | Retained: concise introductory terminology and useful memory analogy. |
| w4-q2 | Revised | Realistic bonus calculation, neutral stored-value hint. |
| w4-q3 | Revised | Concrete decision limit application. |
| w4-q4 | Revised | Hint no longer pre-evaluates the condition. |
| w4-q5 | Revised | Game-state context; native equivalent 100→80→160, final stored value not displayed. |
| w4-q6 | Revised | Numeric application, independent starting value 6 each; outputs 10,11,7,0. |
| w4-q7 | Revised | Explicit recorded sensor assumption 35°C, actual native input.temperature; expected Too Hot!. |
| w4-q8 | Revised | Missing-line real program context, no native shown to avoid revealing answer. |
| w4-q9 | Revised | Accurate CPU-based temperature estimate, official MakeCode temperature reference. |
| w4-q10 | Retained | Retained: practical three-test boundary comparisons and unique conjunction. |
| w4-q11 | Retained | Retained: precise combined effect of redundant threshold. |
| w4-q12 | Revised | Practical points bonus and multiplier; executable equivalent displays 50. |
| w5-q1 | Revised | Concrete application; less overlap with matching item. |
| w5-q2 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w5-q3 | Revised | More plausible distractors; precise terminology. |
| w5-q4 | Revised | Natural physical output context and native equivalent. |
| w5-q5 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w5-q6 | Revised | Concrete timing purpose and plausible alternatives. |
| w5-q7 | Revised | Physical sprite context and verified native API equivalent. |
| w5-q8 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w5-q9 | Revised | Clarify ambiguous 'it'. |
| w5-q10 | Revised | Explicit intended countdown, observed behavior to infer, plausible wrong alternatives and method hint. |
| w5-q11 | Revised | Meaningful variable and context; method-focused hint. |
| w5-q12 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w6-q1 | Revised | Ignore non-pause overhead explicitly. |
| w6-q2 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w6-q3 | Revised | Actual trace code, delay rather than ambiguous speed, clearer variable/hint, metadata classification. |
| w6-q4 | Revised | State expectation and observed collision; plausible alternatives. |
| w6-q5 | Revised | Concrete warning-device context and mutually exclusive test cases including boundary. |
| w6-q6 | Revised | Meaningful score name consistent across block and pseudo sources. |
| w6-q7 | Revised | Practical timer context; make approximation assumptions explicit. |
| w6-q8 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w6-q9 | Revised | Meaningful direction name and clarify numeric coordinate rather than actual sprite movement. |
| w6-q10 | Revised | State the observed bug and improve alternatives. |
| w6-q11 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w6-q12 | Revised | Require locating insertion within a real loop instead of selecting verbal description; unambiguous position markers. |
| w7-q1 | Revised | Practical function-use problem and improved alternatives. |
| w7-q2 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w7-q3 | Revised | No repetition of algorithm in stem; realistic test context. |
| w7-q4 | Revised | Specify movement outcome and horizontal edge assumptions. |
| w7-q5 | Revised | Avoid restating algorithm/limit; distinguish speed from update delay. |
| w7-q6 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w7-q7 | Revised | Diversify near-duplicate function traces: call before and within loop; clear objective. |
| w7-q8 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w7-q9 | Revised | Concrete greenhouse context. |
| w7-q10 | Revised | Clarify wanted behavior and press/release scheduling; avoid giveaway distractor/hint. |
| w7-q11 | Revised | Diversify near-duplicate tilt trace with strict boundary tests, preserve result. |
| w7-q12 | Revised | Explicit faulty behavior versus desired behavior, non-spoiler hint. |
| w8-q1 | Revised | State expected behavior and precise event chronology without revealing current output. |
| w8-q2 | Revised | Technically precise definitions for wave properties; key unchanged. |
| w8-q3 | Revised | Practical sensor context instead of repeating threshold. |
| w8-q4 | Revised | Name exact variable in explanation. |
| w8-q5 | Revised | Use a trace-table-style hint instead of pre-solving extra pauses. |
| w8-q6 | Revised | Turn fragment into clear instructions. |
| w8-q7 | Revised | Clarify coordinate representation and tracing method. |
| w8-q8 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w8-q9 | Revised | State expected temperature warnings and fault, improve distractors and method hint. |
| w8-q10 | Revised | Concrete animation-frame context and trace hint. |
| w8-q11 | Revised | Practical function parameter context. |
| w8-q12 | Retained | Correct, sufficiently clear and suitable for its assessed objective; no meaningful change needed. |
| w9-q1 | Revised | Practical radio-game segregation scenario; plausible group/payload confusion. |
| w9-q2 | Revised | Timer context and specific loop statement, same key. |
| w9-q3 | Revised | Synchronization definition corrected to avoid implying leaders impossible. |
| w9-q4 | Revised | Radio-game recorded IDs and trace-oriented hint. |
| w9-q5 | Retained | Existing radio sender/receiver group troubleshooting practical, clear and non-spoiling. |
| w9-q6 | Retained | Simple standalone trace already appropriate without irrelevant story. |
| w9-q7 | Revised | Plant monitor purpose and boundary-aware hint. |
| w9-q8 | Revised | Clarify local communication specifically without controller and reject ambiguity. |
| w9-q9 | Retained | Clear matching task, unique keys and conceptual hint. |
| w9-q10 | Revised | Weather display debugging problem expressed as observable labels. |
| w9-q11 | Revised | Explicit game-level output. |
| w9-q12 | Revised | Distinguish stored column from actually moving a sprite. |
| w10-q1 | Retained | Valid direct knowledge question with plausible alternatives. |
| w10-q2 | Retained | Valid zero-based index reasoning; unique choice 4. |
| w10-q3 | Revised | Concrete multiple readings use case and plausible misconceptions. |
| w10-q4 | Revised | Counters context for division of stored values. |
| w10-q5 | Revised | Distinguish empty list from list containing zero; correct plausible syntax. |
| w10-q6 | Retained | Array loop trace checks concrete operation and non-spoiler hint. |
| w10-q7 | Revised | LED column context without claiming output drawn; non-spoiler trace hint. |
| w10-q8 | Revised | Exact random-index lookup with plausible off-by-one/reversed index choices; uniqueness across all indices. |
| w10-q9 | Revised | Specify front-only removal, equality boundary, and plausible alternative comparisons. |
| w10-q10 | Revised | External distance sensor/beep interval application. |
| w10-q11 | Retained | Precisely scoped MakeCode standard number/text arrays. |
| w10-q12 | Revised | Wildlife survey count instead of abstract list; track total. |
| w11-q1 | Revised | Parking aid with explicitly external ultrasonic sensor. |
| w11-q2 | Revised | Applied mapping/interval behavior with actual code supplied. |
| w11-q3 | Revised | Trace clamp for lower, in-range, and upper test values. |
| w11-q4 | Revised | Warning boundary examples and explicit valid external sensor. |
| w11-q5 | Revised | Realistic error/range assumptions and distractors; clamping not validation. |
| w11-q6 | Retained | Clear mapping/CONSTRAIN/sensor/variable definitions matched. |
| w11-q7 | Revised | Score mapping context, optional documented native Math.map pair; pseudocode preferred. |
| w11-q8 | Revised | Stored test quantity distinct from live measured distance. |
| w11-q9 | Revised | Concrete parking problem; valid external reading, explicit old value, plausible wrong destination. |
| w11-q10 | Retained | Already applied reverse-scale operation with valid endpoint reasoning. |
| w11-q11 | Revised | Use TTC v3 inequality notation !=. |
| w11-q12 | Revised | Toy robot test log; distinguish pre-recorded valid readings from live external sensor. |
| w12-q1 | Revised | Tie trace to game score; no change to code or answer. |
| w12-q2 | Retained | Simple coordinate trace, answer not in stem/hint. |
| w12-q3 | Revised | Make the purpose of the total concrete without exposing operations. |
| w12-q4 | Revised | Context for boundary test. |
| w12-q5 | Revised | Explicit desired result and observed fault, no diagnosis. |
| w12-q6 | Retained | Clear repeated icon transition count; actual code and plausible numerical alternatives. |
| w13-q1 | Revised | Concise test-based sequencing with timing assumptions. |
| w13-q2 | Retained | Recently corrected three-adjacent-LED signal and actual faulty block choices. |
| w13-q3 | Retained | Actual four-block sequence constrained by an unknown initial display and timed target; uniquely valid order. |
| w13-q4 | Retained | Recently corrected real delay requirement; millisecond conversion left to learner. |
| w13-q5 | Revised | Remove hint that gives the row pattern away; retain clear LED output task. |
| w13-q6 | Retained | Recently corrected repeated animation-duration task; learner must calculate repeat count. |
| cs-q1 | Revised | Practical decomposition; replace throwaway distractors with partial or less helpful development approaches. |
| cs-q2 | Revised | Clarify a marked sub-area and replace obviously irrelevant distractors with plausible incomplete position representations. |
| cs-q3 | Revised | Actual linear-search trace with practical purpose; pseudo-first for algorithm reading. |
| cs-q4 | Revised | Shows actual one-pass sorting program rather than asking for trace of unseen instructions; pseudo-first and original answer preserved. |
| cs-q5 | Retained | Clear bit-pattern encoding task, convention and target LEDs necessary; distractors represent plausible patterns. |
| cs-q6 | Revised | Concrete mode selector; let code establish wrap-around rather than narrating solution. |
| cs-q7 | Revised | Replace contrived arithmetic formula with real scoreboards, preserving unique group/send order. |
| cs-q8 | Revised | Make physical test/diagnostic purpose explicit without narrating block sequence. |
| cs-q9 | Revised | Contextualise local/remote confirmation; explicit visible-state constraints. |
| cs-q10 | Retained | Actual build-a-code puzzle with two numerical constraints; one valid four-block order, not a hidden trace. |
| cs-q11 | Retained | Recently corrected genuine dependency-based function task: final LED target requires tracing the conditional state. |
| cs-q12 | Retained | Actual array and loop composition with unknown initial display; unique order under stated outcome. |
| cs-q13 | Revised | Specify timing assumptions and use icon display test rather than literal block sequence. |
| cs-q14 | Retained | Real timing constraints require computing the two pauses and pairing each with the appropriate visible state. |
| cs-q15 | Retained | Recently corrected real acknowledgement task; four competing event triggers, goal and failure clear. |
| cs-q16 | Retained | Recently corrected running-score task; replacement must work for arbitrary initial score. |
| cs-q17 | Retained | Recently corrected room-monitor boundary test; meaningful comparison candidates. |
| cs-q18 | Retained | Recently corrected animation timing fault; target total specified, second delay must be reasoned. |
| cs-q19 | Retained | Recently corrected function-call task; desired output stated, input must be worked out from actual code. |
| cs-q20 | Retained | Recently corrected sequential measurement task; index must be inferred from array convention. |
| cs-q21 | Revised | Checkbox task already suitable; rule out hidden radio setup alternatives. |
| cs-q22 | Retained | Recently corrected accelerometer-axis task; physical orientation unambiguous and actual faulty reading shown. |
| cs-q23 | Retained | Recently corrected complete-row task; valid loop range must be inferred. |
| cs-q24 | Retained | Recently corrected signal display task; actual initial program and observable target, no exact replacement given. |
| cs-q25 | Retained | Recently corrected held-button vs normal tap task; real event semantics and contrasting candidates. |
| cs-q26 | Retained | Recently corrected authentic tiled-floor problem; no sample area or formula supplied upfront. |
| cs-q27 | Retained | Short and direct LED prediction already clear; real program and grid, no unnecessary story. |
| cs-q28 | Revised | Clarify the expected output interaction without giving away the pattern. |
| cs-q29 | Revised | Practical button-controlled display; code and answer unchanged. |
| cs-q30 | Revised | Physical context and non-leading boundary hint. |
| cs-q31 | Retained | Actual array-driven LED drawing, direct prediction task with trace hint. |
| cs-q32 | Retained | Actual reusable-column function and calls; final pattern must be inferred rather than supplied. |
| cs-q33 | Revised | Meaningful radio display; hint prompts trace instead of disclosing repeated-plot behavior. |
| cs-q34 | Retained | Actual coordinate/Boolean program and interactive grid; no additional context needed to trace. |
| cs-q35 | Revised | Context ties points variable to player without explaining the updates. |
| cs-q36 | Revised | Let the program show mapping endpoints rather than duplicating calculation. |
| cs-q37 | Revised | Practical radio filtering scenario; no threshold giveaway. |
| cs-q38 | Revised | Tie array filtering to real score qualification; let code give threshold. |
| cs-q101 | Retained | Reusable two-LED function specification with valid input bounds; four different candidate implementations. |
| cs-q102 | Revised | Avoid telling pupil the resulting shape; prompt parameter trace. |
| cs-q103 | Revised | Replace artificial arrangement of output blocks with tracing the actual calibration program. |
| cs-q104 | Revised | Show an actual binary-search algorithm instead of disconnected SHOW NUMBER choices; pseudocode-first. |
| cs-q105 | Revised | Clear concrete purpose of first-occurrence search; retain complete candidate code. |
| cs-q106 | Revised | Let actual code show the sorting decision and coordinate transformation; pseudo-first for algorithm trace. |
| cs-q107 | Retained | Binary positional representation convention needed to interpret program, no numeric result exposed. |
| cs-q108 | Retained | Practical compact pixel index conversion; candidate programs tested across all 25 indices. |
| cs-q109 | Revised | Provide practical data-integrity purpose and guide tracing without pre-counting the bits. |
| cs-q110 | Retained | Recently contextualised bird survey with meaningful counting/birds variable names; real native program and LED grid verified. |
| cs-q111 | Revised | Concrete purpose and concise non-revealing state-machine requirement. |
| cs-q112 | Revised | Practical puzzle-game purpose without restating transition rules. |
