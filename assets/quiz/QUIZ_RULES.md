# Tech Tinker Club — Quiz Authoring Rules  
*(Internal reference for quiz JSON in this folder)*

This document describes how to write new weekly quiz questions for Tech Tinker Club (Weeks 1–14 and future years).

It is designed so the quiz can be used by **any school or club**, not only by participants who followed our exact projects.

> 🚫 **Important extra rule:**  
> No **project‑specific** questions.  
> Do **not** require that learners have built a particular game like Crashy Bird, Exploding Ducks, etc.  
> Questions must be answerable using *general computing concepts* (loops, arrays, radio, sensors, etc.), not knowledge of our custom project scripts.

---

## 1. Allowed Question Types

Each question has a `type`. Weekly question IDs are stable and must never be changed for topic practice. The following types are supported by the current quiz engine. Future interactive types must be implemented and tested before publishing:

1. `multiple-choice`  
   - Standard 1‑correct‑answer MCQ.  
   - Normally 3–4 options.

2. `drag-drop`  
   - Matching **terms → definitions** (or concept → example, role → category, etc.).  
   - Uses `terms`, `definitions`, and `correctMatches`.

3. `missing-line`  
   - TTC pseudocode snippet with exactly one missing line.  
   - Options are possible replacement lines.  
   - ONE correct line.

4. `order` — arrange authentic rendered MakeCode instructions into one correct sequence, using drag or Up/Down controls.
5. `block-choice` — choose one authentic MakeCode instruction or replacement (debugging and behaviour changes).
6. `led-grid` — draw the expected final 5 × 5 display by toggling LEDs.

**Not allowed** (for this quiz engine):  
- Multi‑select (more than one correct option)  
- Free‑text / open answers  
- True/False *unless* wrapped as a 2‑option MCQ  
- “Select all that apply” style questions  

---

## 2. Required Fields per Question

Every question **must** include:

- `id` — unique and stable: weekly questions use `wX-qY` (e.g. `"w11-q3"`); standalone CS extension questions use `cs-qN`.  
- `question` — the main prompt text.  
- `type` — `"multiple-choice"`, `"drag-drop"`, `"missing-line"`, `"order"`, `"block-choice"`, or `"led-grid"`.  
- `hint` — shown before answering, 1–2 short helpful sentences.  
- `explanation` — shown after answering, explaining *why* the correct answer is right.  
- `difficulty` — one of: `"easy"`, `"medium"`, `"medium-hard"`, `"hard"`.

Type‑specific requirements:

### 2.1 Multiple‑choice

```json
{
  "id": "w11-q1",
  "type": "multiple-choice",
  "question": "Which statement best describes mapping in code?",
  "hint": "Think about changing from one range of values to another.",
  "options": [
    "Copying values from one variable to another",
    "Converting a value from one range into a matching value in another range",
    "Picking a random value from a list",
    "Resetting a variable to 0"
  ],
  "correct": 1,
  "explanation": "Mapping takes a value in one range (like 0–100) and finds the matching position in another range (like 0–4).",
  "difficulty": "medium"
}
```

- `options`: array of answer strings.  
- `correct`: **0‑based index** of the right option.  
- `definition` is optional, and when present adds a vocabulary entry, e.g.:

```json
"definition": "ARRAY — one variable that stores many values in order."
```

### 2.2 Drag‑drop (matching)

```json
{
  "id": "w11-q6",
  "type": "drag-drop",
  "question": "Match each term to its definition.",
  "hint": "Think about whether the item senses, shows, or remembers information.",
  "terms": [
    "Input device",
    "Output device",
    "Variable"
  ],
  "definitions": [
    "Stores a value that can change",
    "Senses the world (like light or movement)",
    "Shows information (like LEDs or sound)"
  ],
  "correctMatches": [2, 0, 1],
  "explanation": "Inputs read the world, outputs show something, and variables remember values.",
  "difficulty": "medium"
}
```

- `terms`: items the learner drags.  
- `definitions`: drop targets (same length as `terms`).  
- `correctMatches[definitionIndex]` gives the corresponding term index, matching the existing quiz renderer. Never invert it. In the example, definitions 0, 1, 2 take terms 2, 0, 1 respectively.

### 2.3 Missing‑line (select missing pseudocode)

```json
{
  "id": "w11-q8",
  "type": "missing-line",
  "question": "Missing line — choose the line that correctly adds every array value onto total.",
  "codeLabel": "Pseudocode",
  "code": "SET arr TO [2, 4, 6]\nSET total TO 0\nFOR EACH n IN arr DO\n    ____\nEND FOR\nSHOW NUMBER total",
  "hint": "We want total to grow each time using the current array value n.",
  "options": [
    "CHANGE total BY n",
    "SET total TO n",
    "SET n TO total + n",
    "SET total TO 0"
  ],
  "correct": 0,
  "explanation": "The pattern is 'total = total + n', which in blocks is 'change total by n'.",
  "difficulty": "medium-hard"
}
```

- `codeLabel`: usually `"Pseudocode"`.  
- `code`: TTC pseudocode with `\n` for new lines and one `____` placeholder.  
- `options`: candidate lines to replace the blank.  
- `correct`: index of the correct line.

### 2.4 Real MakeCode source and question types

- Optional `makecode` is the reviewed, executable MakeCode micro:bit JavaScript equivalent of a complete `code` pseudocode program. The renderer uses Microsoft's official block rendering service (not generated images); the original text remains accessible and usable if the service is unavailable. Never derive an answer automatically from untested source.
- `order`: `pieces` is an array of objects `{"id":"unique-piece","label":"TTC PSEUDOCODE","makecode":"basic.pause(1000)"}` in a deliberately scrambled initial order. `correctOrder` lists every piece ID exactly once in the unique valid order. Optional `orderSlots` contains one role label per position (for example ON START, then two event instructions); both the standalone quiz and any adventure must display the same labels. Isolated variable snippets may include a default declaration as compilation context only, provided verified native rendering shows only the intended instruction. All pieces must be independent renderable MakeCode snippets that fit the requested program context. Make the sequence unambiguous and avoid identical pieces or alternate valid orders. Each answer is scored as a whole.
- `block-choice`: like multiple-choice, but `blockOptions` contains one valid MakeCode source snippet for each `options` text label in the same order; `correct` is the zero-based index. State whether the learner should identify a faulty instruction or choose a replacement. Use authentic compilable source even for deliberately wrong behaviour.
- `led-grid`: include complete `code` and `makecode` and `lit`, a list of unique integers 0–24 representing the final lit LEDs. Index = y × 5 + x, with x increasing rightward and y downward. The empty answer is valid when the expected screen is blank. Compare the complete set, not the selection sequence.
- Use the native render service's snippet mode for isolated instruction images. Avoid extensions, external assets or incomplete expressions unless explicitly supported and verified. Rendered diagrams are read-only images; the quiz does not claim to execute an arbitrary assembled program in the browser. Cold renderer startup has a separate timeout from each queued render. Text instructions remain usable while pictures load or if the service fails. A future release should generate versioned, reviewed and licence-compatible block image assets from the exact authored source so these finite question banks can also render offline.

---

## 3. TTC Pseudocode Style (Strict)

Use the v3 core profile in the [Micro:bit Pseudocode Specification](/tools/microbit-pseudocode-reference/).
It supersedes v2 examples for the live quiz. Use explicit closure, uppercase statement/control/operation words, snake_case variables and bracketed device readings. Separate event syntax (WHEN BUTTON A PRESSED DO) from the held-state Boolean. State setup, time and input assumptions for any partial snippet; a source-only snippet must not imply a sprite actually moved. Close all structures; e.g. END WHEN, END IF, END REPEAT, END FOR, END WHILE, END FUNCTION, END FOREVER.
For a real-block question, the correct completion must be traceable and its executable MakeCode equivalent verified; TTC pseudocode is not automatically executable.

---

## 4. Content Rules (Concepts & Scope)

### 4.1 Current Week Focus

Each week’s quiz should include several questions about that week’s main ideas. Examples:

- Week 6 → loops, timing maths, coordinates, debugging  
- Week 7 → functions, parameters, accelerometer thresholds  
- Week 8 → waves, radio groups, message logic  
- Week 10 → arrays, indexes, loops over arrays  
- Week 11 → ultrasonic sensors, echolocation, TRIG/ECHO, `map`, `constrain`

### 4.2 Recap of Previous Weeks

Every quiz also revisits earlier ideas:

- Inputs & outputs  
- Events & random  
- Variables & thresholds  
- Conditions (if / else, chained conditions, comparisons)  
- Loops (repeat, for, while, forever)  
- Coordinates (x/y grid)  
- Arrays (when introduced)  
- Radio basics (groups, IDs, messages)  
- Timing and simple maths

**Important:**  
- Recap questions **must be new**.  
- Do **not** copy or lightly rephrase existing questions from previous weeks.  
- You may reuse *concepts*, but change the scenario, numbers, and code.

### 4.3 No Project‑Specific Questions (New Rule)

The quiz is meant to be usable by **any teacher/club**, even if they did **different** projects.

Therefore:

- ❌ No questions that require having built a particular game (e.g. “In Crashy Bird, what does this sprite do?”).  
- ❌ No questions about exact project names, in‑club anecdotes, or particular MakeCode project IDs.  
- ✅ You **may** use similar logic in **generic** examples:  
  - e.g. “a scrolling obstacle game” rather than “Crashy Bird”,  
  - or “a radio passing game” rather than “Exploding Ducks”.

Focus on **general computing concepts**, not the branding or specific scripts used in Tech Tinker Club.

---

## 5. Difficulty & Age Suitability

Target: **medium** to **medium‑hard**, but still suitable for **KS2 (Years 4–6)**.

Guidelines:

- Use small whole numbers and simple arithmetic.  
- Encourage **reasoning** (tracing code, understanding conditions), not memorisation.  
- Avoid advanced maths, heavy algebra, or very large numbers.  
- Avoid deeply nested logic (no triple‑nested IFs/loops).  
- Keep questions short and clear; avoid long paragraphs of text.

You can include a few easier warm‑up questions (`difficulty: "easy"`) if helpful.

---

## 6. Bias & Fairness Rules (Answer Distribution)

To avoid answer‑pattern guessing:

1. **Spread correct answers across positions**  
   - For a 12‑question quiz, aim for a mix of `correct: 0`, `1`, `2`, `3`.  
   - Avoid patterns like all correct answers at index 0, or an obvious repeating pattern.

2. **Make distractors plausible**  
   - Wrong answers should look like typical misunderstandings, not silly or obviously wrong.  
   - The correct answer should **not** always be the longest or most formal‑sounding.

3. **Consistent tone**  
   - All options should have similar tone and style.  
   - Avoid making the correct answer “teacher voice” and the others childish or jokey.

---

## 7. Hints, Explanations & Definitions

### 7.1 Hints (mandatory)

Field: `hint`

- Shown **before** answering.  
- Short (1–2 sentences).  
- Should gently direct attention to the key idea:
  - “Think about how many times the loop runs.”
  - “Remember that arrays start at index 0.”
  - “Look at when the condition becomes true.”

Hints must **not**:

- Contain the correct answer text or numerical result directly.
- Repeat the required ordering, explicitly identify the correct branch/block, or complete the decisive trace.
- Replace the thinking with the solution; direct attention to a method, not the result.

### 7.2 Explanations (mandatory)

Field: `explanation`

- Shown **after** answering.  
- Must clearly explain why the correct answer is right.  
- For code logic questions, walk step‑by‑step through the values.  
- Use this to reinforce the concept (arrays, conditions, mapping, etc.).

### 7.3 Definitions (optional)

Field: `definition`

- Optional extra field for key terms in some questions.  
- Format: `"TERM — short, child-friendly definition."`  
- These can feed into a vocabulary box in the UI.

---

## 8. JSON Structure Rules (Per Week)

Each week in the main `quiz.json` has the shape:

```json
"11": {
  "title": "Week 11: Ultrasonic Sensors & Echolocation",
  "description": "Ultrasonic input, mapping, constrain, and distance-based behaviour.",
  "locked": false,
  "questions": [
    { /* question 1 */ },
    { /* question 2 */ }
    // ...
  ]
}
```

Each question object must include:

- `id`
- `question`
- `type`
- `hint`
- `explanation`
- `difficulty`

Plus:

- `options` and `correct` for `multiple-choice` and `missing-line`.  
- `terms`, `definitions`, `correctMatches` for `drag-drop`.  
- `pieces` and `correctOrder` for `order`.
- `options`, `blockOptions`, `correct` for `block-choice`. Optional `blockOptionModes` is a same-length array, each value `"snippet"` (default for bare replacement instructions) or `"program"` (complete alternative including its startup wrapper). Verify both source and rendered mode against the task.
- `lit`, `code`, `makecode` for `led-grid`.
- Optional `codeLabel`, `code`, `makecode`, `preferredView`, `definition`.

`preferredView` is optional for questions with both `code` (TTC pseudocode) and `makecode` (native MakeCode source). Use `"pseudo"` when the exercise develops textual algorithm reading; use `"blocks"` when physical programming in MakeCode is the intended starting point. The initial view is set separately for that question; the learner can always toggle to its equivalent. Questions without the field retain the learner’s existing view preference. Never use a native equivalent if it would expose the answer or misrepresent an unverified extension.

Do **not** introduce new fields unless the quiz engine is updated accordingly.

---

## Topic practice and CS extension

- Keep all weekly questions in `questions.json` and preserve their IDs and original order. Topic practice uses them directly, not duplicate copies. Standalone original CS extension questions live in `topic-questions.json` (not a new week).
- `topic-index.json` assigns each stable ID one primary topic, one skill, difficulty, and optional secondary topic tags. Every source question must have exactly one metadata record, and no orphan metadata IDs are allowed. Counts for cross-topic tracks such as testing/debugging may overlap; "All topics" includes each question once.
- Skills: knowledge, trace/predict, debug, arrange, modify, complete, match, output-drawing. Topic practice offers 8, 12 or all available questions (where possible); short sets interleave different skills; All keeps every matching question accessible.
- Pathway: Foundations → Decisions → Control → Sensing → Larger programs, plus introductory upper KS2 / early KS3 enrichment in algorithms, decomposition, abstraction, searching and sorting, data representation, state and testing. This is not a claim of full curriculum coverage.
- Curriculum references for future expansion: [DfE statutory computing programmes](https://www.gov.uk/government/publications/national-curriculum-in-england-computing-programmes-of-study/national-curriculum-in-england-computing-programmes-of-study), [micro:bit first lessons](https://microbit.org/teach/lessons/first-lessons-with-makecode-and-the-microbit/), [Teach Computing sensing](https://teachcomputing.org/curriculum/key-stage-2/programming-b-sensing). These inform the topic progression; questions are original.
- Weekly and topic exercises share the same renderer and answer keys; switching exercise starts a new session. New content should add metadata and be checked in both modes.

## 9. Recommended Question Mix (Per Week)

For a 12‑question quiz, a balanced mix is:

- **6–8 multiple‑choice**  
- **2 drag‑drop**  
- **2 missing‑line**

This keeps variety without overwhelming learners.

Where possible:

- Ensure at least 3–4 questions focus on the **current week** concepts.  
- Ensure 3–5 questions provide **revision** from earlier weeks.

---

## 10. Quality Checklist Before Committing

Before committing a new week’s quiz, go through this checklist:

### 10.1 Content

- [ ] Uses only documented types.  
- [ ] Includes several questions on this week’s main concepts.  
- [ ] Includes genuine revision questions from earlier weeks.  
- [ ] No **project‑specific** questions (no requirement to know our named games).  
- [ ] No questions copied from previous weeks.

### 10.2 Structure & Style

- [ ] Every question has a `hint`.  
- [ ] Every question has an `explanation`.  
- [ ] Pseudocode follows TTC style (ALL CAPS keywords, `[sensor]` notation, etc.).  
- [ ] Difficulty is roughly medium to medium‑hard; suitable for Year 4–6.  
- [ ] Question wording is short and clear.
- [ ] Use a concrete, age-appropriate physical or computing purpose when it helps explain the task. Prefer meaningful variable names tied to that purpose; avoid unnecessary abstract jargon or decorative storytelling.

### 10.3 Answer & Logic

- [ ] Correct answers are well distributed across indices (0–3).  
- [ ] Distractors are plausible, not silly.  
- [ ] All loops, conditions, and mappings have been traced manually to confirm the right answer.  
- [ ] Arrays use 0‑based indexing consistently.  
- [ ] No unreachable branches or logic that is too confusing for KS2.
- [ ] For simulated sensor tests, explicitly state the injected reading (rather than assuming a physical sensor's first sample).
- [ ] A reviewer solves the question without access to the answer key, using only information visible to a learner before submission (including hints, block labels, diagrams, and alternatives).
- [ ] The stem and pre-answer materials do not repeat the exact answer, spell out the required sequence, expose a missing-line completion, or otherwise eliminate the need to reason. Specify the observable goal, constraints, or test cases rather than narrating the solution. Keep appropriate introductory questions, but avoid copying tasks.
- [ ] Ordering tasks admit exactly one required order under the stated assumptions; check all permutations or explicitly support all equivalent orders. Confirm other answer types likewise have one valid answer or an intentional complete set.
- [ ] Distractors represent plausible mistakes, not giveaway wording, absurd options, or answer-length patterns. Check that another question or its pre-answer labels do not directly reveal the key in the same fixed exercise.
- [ ] Native MakeCode blocks faithfully depict the given code or candidate only, never a completed solution in a missing-line prompt. Check the actual rendered stacks, not only valid JavaScript: the MakeCode decompiler may omit declarations initialised to 0, FALSE, or other defaults. Add an explicit assignment where the learner needs the initial state visible; a reset inside a repeated handler or function must remain a visible action on every call. Verify it in the rendered blocks, or omit the unsafe paired image until corrected. Keep the parallel pseudocode. External sensor extensions require explicit hardware, package and unit assumptions and verification; do not invent built-in blocks.
- [ ] Explanations that reveal the answer or worked reasoning remain visible only after submission.

If all boxes are ticked, the quiz for that week is ready to use.

---

*(Authoring reference. This file is part of the public source tree; do not store private data here.)*

### Adventure question provenance

Every independently graded adventure question must use a stable ID from `questions.json` or `topic-questions.json`, including the exact question, code, order labels, choices, hint, explanation and answer key. New assessed learning objectives require a normal canonical bank record, topic metadata and module eligibility. The hardware adventures use `hardware-world/question-bank.js`; game movement, collecting items, physically choosing a connection, writing simulated memory and operating a simulated circuit are gameplay actions, not separate quiz records. Do not hard-code alternative answer keys in a game. Hardware-specific records `hw-q1`–`hw-q4` include regulator, SWD, counter ordering and LED coordinate trace. Official sources for the two hardware records are listed in their `sourceUrls`; these are simplified architectural concepts, not physical wiring instructions.
