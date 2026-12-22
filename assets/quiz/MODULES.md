# Course assignment index

The separate module index maps every one of the 194 existing question IDs to an earliest teaching module, an assessed objective, a core/extension level and the preceding course prerequisites. The original bank, weekly navigation, topic practice and MakeCode renderer are untouched. The prerequisite list expresses conservative course sequence, not a claim that every previous lesson is individually essential for every question. Module 12 is cumulative after the preceding eleven modules and has no invented project questions. Physical project evidence is separate.

- `/quiz/?view=modules`: teacher catalogue with lesson resources, fixed shareable assignment links, levels, counts and assignment code.
- `/quiz/?module=m01&activity=practice&level=core&count=6&seed=class-A`: stable assignment. `embed=1` simplifies the shell for the map.
- `starter` (3), `practice` (6), `homework` (8), `checkpoint` (6). Counts 3–12; fixed codes 1–32 letters/digits/underscore/hyphen.
- Practice draws from the selected module only. Starter retrieves preceding material and allows hand-selected introductory prompts from the selected module. Homework/checkpoint target ~60% current, ~25% earlier and ~15% applied skill, subject to availability. Module 12 balances earlier modules. Core/extension never mix. No later question fills a gap. No accounts, names, central scores or data collection.
- The same code + module + activity + level + count yields identical IDs/order for the same version of the bank. There is no claim an old link will reproduce the same set after the bank changes. For a new set use another code.
- Thin pools show actual counts and shortfall. Checkpoint suppresses hints; feedback remains per submitted question in the existing engine. Completion includes an objective summary; it is local only.
- Current strongest gaps: M11 core state transitions (3 questions); M12 has no standalone design/test question yet; M09 search/sort is optional enrichment in the current bank. New questions need independent editorial/answer/MakeCode QA.

Browser test exercises actual quiz scripts/assets and page content in a minimal local fixture with the site's chrome selectors. It does not claim full Jekyll-generated deployment or device testing. Static assignment tests enumerate every module/activity/level across seeds and lengths.
