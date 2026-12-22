# MakeCode render fidelity audit — 22 December 2026

Baseline: `accb1f3469ae70f8c8c0f3f4460472fdfecf7ee3`. The question bank retains all 194 question IDs, order and answers. This is a visual fidelity audit, not a new question bank or a replacement for testing hardware.

## Scope and method

- All 180 source occurrences as displayed by the quiz were enumerated by exact native source and snippet/full-program mode: 162 distinct baseline inputs, 161 distinct final inputs.
- Official MakeCode iframe output was captured as PNG in an actual browser-based GitHub Actions QA harness. The baseline artifact is [17558123620](https://github.com/techtinkerclub/techtinkerclub.github.io/actions/runs/51087537654/artifacts/17558123620). Candidate artifact: [17561060609](https://github.com/techtinkerclub/techtinkerclub.github.io/actions/runs/51089697385/artifacts/17561060609) (QA PR #175, independent of this release).
- Reviewers visually compared operations, visible values, control nesting, event/initialization context, loops, and instruction order against the authored source and paired question intent. Exact PNG identity to previously visually reviewed prospective screenshots was accepted for 14 candidate inputs. Transport success or OCR alone was not accepted.
- Baseline 162/162 inputs reviewed; final 161/161 inputs verified, zero gaps. 126 retained baseline keys; 36 baseline keys no longer needed; 35 new unique keys from 38 verified candidate occurrences (three already-existing source/mode keys).
- The default-zero/false declaration elision in MakeCode was confirmed visually. Explicit same-value assignment makes initialization visible, including inside repeated handlers or functions when necessary. Complete-program choices now use full-program rendering, whereas standalone/order pieces use snippet rendering. No correct choice or scoring was modified here.
- Light-reading scenarios explicitly identify simulated test values; on real hardware, the first light reading may be zero during sensor activation.
- All 38 candidate pairs rendered and passed review. This does not certify future MakeCode versions or all hardware conditions. Interactive web scoring and accessibility are separate test obligations. Screenshots are retained in Actions artifacts subject to normal retention.

Input key = first 16 hex characters of SHA-256 of the UTF-8 JSON encoding of `[snippetMode, source]`. True is snippet mode; false is a complete program. Multiple occurrences can share an exact renderer input.

## Final verified inputs (161)

| Input key | Occurrences | Visual evidence |
|---|---|---|
| `00221996595e0353` | cs-q105:option:0 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `0155fcce25886d3b` | cs-q17:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `02e7fb225c1abfb7` | cs-q110:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `033954b811cd2141` | cs-q31:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `06077986bd4ea312` | w12-q5:program | Baseline PNG — weekly-main visual check |
| `076026109edca2e9` | cs-q7:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `0820a4d70eb1865b` | cs-q34:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `0835a261bb030fc1` | cs-q10:piece:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `087ac8935bfadd38` | w3-q4:program | Baseline PNG — weekly-main visual check |
| `0eff1dd1b07457db` | cs-q17:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `114c45960b567145` | w13-q4:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `115a9a8f4eb6a6d7` | cs-q108:option:0 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `121d29ff9a61c557` | w13-q3:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `1223a52efb1d4540` | cs-q9:piece:3, cs-q14:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `139b178816aaee2c` | cs-q111:option:1 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `13aa4dbc6e859cd2` | cs-q18:program | Baseline PNG — main-program visual check |
| `157ff45fbb7b87a8` | w12-q1:program | Baseline PNG — weekly-main visual check |
| `159b0b31e5eb23f6` | w5-q2:program | Baseline PNG — weekly-main visual check |
| `16ea0be1a435de6c` | cs-q26:program, cs-q26:option:0 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `1795910f50f808bf` | w12-q2:program | Baseline PNG — weekly-main visual check |
| `18db101ba8c51cbe` | w13-q5:program | Baseline PNG — weekly-main visual check |
| `19156cbe9445b327` | w8-q7:program | Baseline PNG — weekly-main visual check |
| `1d3deadd75947469` | w9-q2:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `1db06bf253945b1f` | cs-q26:option:3 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `20221e49daa4ca1d` | cs-q24:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `22be1b442fe75378` | cs-q17:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `23300251709d44ac` | cs-q16:option:3 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `247ebdafb0abaed1` | cs-q22:program | Baseline PNG — main-program visual check |
| `271c97e36eb71ba9` | cs-q16:option:0 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `27a38111b09c7c3b` | w5-q5:program | Baseline PNG — weekly-main visual check |
| `27c5bd4fc6fc1d62` | cs-q23:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `280ac2eec39cd68d` | w12-q3:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `28600fd911e4f3eb` | cs-q15:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `28b0bf244be7d8e0` | cs-q28:program | Baseline PNG — main-program visual check |
| `2a2d129432e2b36f` | w5-q9:program | Baseline PNG — weekly-main visual check |
| `317924291d9fed29` | cs-q16:option:1 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `3613bb4b3f244b58` | cs-q25:program, cs-q25:option:1 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `38c084bdfb841562` | cs-q25:option:2 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `39cff94f7ab55c38` | cs-q15:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `3a02842b18b0eabb` | w13-q2:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `3ad0c0201053fd88` | cs-q14:piece:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `3bb7913bd1536ef5` | cs-q22:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `449ca020bbc543fb` | w13-q4:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `4701d8e1b5bf4dd4` | cs-q23:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `47884e97d8b18600` | w13-q6:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `494126fbafef0900` | cs-q6:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `4d3c8e384b2d784d` | cs-q104:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `4daa715bcf23096d` | cs-q15:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `4edf16fb90fb80d0` | cs-q23:program | Baseline PNG — main-program visual check |
| `517799686f00c9e5` | cs-q101:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `54d0ae2c5dab6ff4` | cs-q17:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `552e70a838f25432` | cs-q111:option:0 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `568bf5bd4e34ab55` | w13-q6:program | Baseline PNG — weekly-main visual check |
| `56c9eedd9875ab5f` | w12-q6:program | Baseline PNG — weekly-main visual check |
| `56e1e5379c83a923` | cs-q8:piece:2, cs-q22:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `5765b9426c56da7e` | cs-q24:program | Baseline PNG — main-program visual check |
| `598f1899e77eadcb` | cs-q10:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `59f461e8d62eaede` | w9-q7:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `5c4c02e8b784759a` | w13-q1:piece:2, w13-q3:piece:1, w13-q4:option:2, cs-q13:piece:1, cs-q18:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `5d1e4c7677632f9b` | cs-q37:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `5e6faa92ca6caed9` | w13-q3:piece:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `61816eb2bf4343a2` | cs-q20:program | Baseline PNG — main-program visual check |
| `6356a6b286d804ec` | w6-q6:program | Baseline PNG — weekly-main visual check |
| `63b651d016169564` | cs-q15:program, cs-q25:option:0 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `642a8b3b38fa41c2` | cs-q21:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `64366fb81754c815` | cs-q26:option:2 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `65958cbe394b35b4` | cs-q22:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `65ea3cc019dd1168` | cs-q12:piece:1 | Baseline PNG — array and loop visible together |
| `66847e7775f47413` | cs-q21:program | Baseline PNG — main-program visual check |
| `6687b8becb9d4b15` | cs-q17:program | Baseline PNG — main-program visual check |
| `67e93d5b61a6862f` | w5-q4:program | Baseline PNG — weekly-main visual check |
| `69700cfc82978d89` | cs-q7:piece:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `698488b5051cd9c8` | cs-q111:option:2 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `69c8fa8fc7010a03` | cs-q20:option:1 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `6cacb1a3db41983b` | w10-q12:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `6e373f2ea897c88f` | cs-q106:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `6f64c4c3ef13f9b9` | w1-q4:program | Baseline PNG — weekly-main visual check |
| `6ff89db932d57493` | cs-q33:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `7bfefb8200cbf040` | cs-q35:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `7d76db85ecb44a66` | cs-q16:program | Baseline PNG — main-program visual check |
| `7f454ede37eb30fe` | cs-q20:option:3 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `8047bc23f11880cb` | w10-q7:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `812615b043600514` | cs-q11:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `812afe371c21ffef` | cs-q21:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `81ec0de55d94952c` | cs-q18:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `828885812ea35007` | w13-q6:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `83b2560177d11a82` | cs-q19:option:1 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `86c36d5b762cef8a` | cs-q21:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `8802c6b5f9c7ca2c` | cs-q7:piece:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `896cb51ab76de372` | w10-q4:program | Baseline PNG — weekly-main visual check |
| `89a6f4daff5bedd7` | cs-q11:piece:1 | Baseline PNG — function definition and call both visible |
| `8de45e08af6188ac` | cs-q19:option:3 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `93a363235fbdaf21` | w9-q11:program | Baseline PNG — weekly-main visual check |
| `9872c12645833610` | w7-q2:program | Baseline PNG — weekly-main visual check |
| `98d4216c1bbe09b7` | w4-q12:program | Baseline PNG — weekly-main visual check |
| `9c06a5db9e8b0020` | w2-q1:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `9cb15ecec091d6a8` | cs-q3:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `9f6a177415c3feb6` | cs-q105:option:2 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `a156d08b9a2f3088` | cs-q15:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `a53d71adb75f2bbd` | cs-q18:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `a6f57e2ae821dd79` | w13-q2:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `a74dd9ae1044b00b` | cs-q111:option:3 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `a92f2f26cb69a8e7` | w1-q8:program | Baseline PNG — weekly-main visual check |
| `ac0599036811ab31` | cs-q29:program | Baseline PNG — main-program visual check |
| `aecb1f36ac1c1359` | cs-q101:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b21bfe77f50abf3f` | cs-q20:option:2 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `b2d4c2bc137445dc` | w4-q7:program | Baseline PNG — weekly-main visual check |
| `b3712c31d255bf2b` | w4-q5:program | Baseline PNG — weekly-main visual check |
| `b407ea8fca2ed54d` | cs-q12:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b41e1c39e6a7e92c` | cs-q108:option:1 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `b49b90301758b89f` | cs-q101:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b4f34e068d9afe0b` | cs-q8:piece:0, cs-q22:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b613a6d9c4a78185` | cs-q10:piece:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b690cb31f6fe8aff` | w13-q1:piece:0, w13-q2:option:0, w13-q3:piece:3, cs-q9:piece:2, cs-q12:piece:2, cs-q13:piece:0, cs-q14:piece:2, cs-q24:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b7fa0de5706c4cbd` | w13-q6:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b83a0a405bf65ef4` | cs-q107:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `b93e7a8b754af82e` | cs-q7:piece:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `b9869a99de881c95` | w11-q7:program | Baseline PNG — weekly-main visual check |
| `bb3b105dd3c84617` | w13-q6:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `bc33a524b8a20dac` | cs-q9:piece:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `bc361131787986c9` | cs-q27:program | Baseline PNG — main-program visual check |
| `bddb37f856666843` | cs-q23:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `bf46bf0fac2cf55e` | w13-q2:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `c02ed1c6d1b492f1` | cs-q30:program | Baseline PNG — main-program visual check |
| `c08fd2bbace32b7d` | cs-q23:option:0 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `c197ce44bcc6b0bc` | cs-q19:option:2 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `c470aa76c23cdd0c` | cs-q11:piece:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `c89566e3a6491daf` | cs-q108:option:3 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `c92c959407f38e15` | cs-q19:program | Baseline PNG — main-program visual check |
| `c9cb8456ee5a8c54` | w13-q4:program | Baseline PNG — weekly-main visual check |
| `cc85d1c71175235b` | cs-q102:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `cd6d350272b782f9` | cs-q109:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `ce490967b689cf60` | w8-q10:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `cedb3b3c7380e4f5` | cs-q25:option:3 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `d0f1222580e7bd51` | cs-q16:option:2 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `d1821cfd1040edf5` | cs-q24:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `d18c163f8dbc617d` | cs-q36:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `d6032bf92a23a856` | cs-q38:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `d9126817c68aea46` | cs-q105:option:1 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `dabc6597da4f0dbc` | cs-q14:piece:4 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `db696be04face59d` | cs-q8:piece:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `dc6b7c56415e4565` | cs-q24:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `e12c9a2989cf4859` | w5-q7:program | Baseline PNG — weekly-main visual check |
| `e26fe613cf2aae85` | cs-q19:option:0 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `e28aa52acce78c63` | cs-q13:piece:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `e2c065f3086d63b3` | w13-q2:program | Baseline PNG — weekly-main visual check |
| `e2dba9062c58b199` | cs-q112:program | Candidate PNG — Candidate PNG byte-identical to already visually reviewed prospective PNG, explicit startup assignment visible. |
| `e31858b93d5aec3a` | cs-q26:option:1 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `e58f1e4aa02b712d` | cs-q108:option:2 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `e6cce23a43408e14` | cs-q21:option:3 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `e89b6dbadac96292` | cs-q14:piece:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `e8a1ada60f227bfc` | w13-q1:piece:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `ecc15e0e4fb687bf` | cs-q105:option:3 | Candidate PNG — Actual candidate PNG manually compared to source; complete-program stacking, all values/operators/events and calls preserved. |
| `efca3e95bdda1c1e` | cs-q32:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `f0a3fddabb1edfb2` | cs-q10:piece:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `f1b821e48077cea5` | cs-q103:program | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `f3e4a64d6881306b` | w13-q4:option:3, cs-q9:piece:1, cs-q18:option:1 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `f8b8b6b76ac6e72d` | cs-q101:option:2 | Baseline PNG — all values, operations, order, nesting and wrapper faithful |
| `f9fce1df0f26400a` | cs-q4:program | Baseline PNG — main-program visual check |
| `fd12aa7783a88610` | cs-q20:option:0 | Baseline PNG — Personally visually compared actual baseline PNG to exact source; critical values/operations and nesting correct. |
| `febd7018cca043fc` | w12-q4:program | Baseline PNG — weekly-main visual check |

## Superseded baseline inputs (36)

All baseline keys still in the final manifest are accounted for above. These keys were visually reviewed but are no longer inputs in the release. The changes address visible initialization or complete-program context; supersession does not imply that every baseline screenshot was semantically wrong.

| Input key | Baseline occurrences | Disposition |
|---|---|---|
| `011ba24087544df4` | cs-q108:option:1 | Superseded by reviewed candidate source/mode |
| `033e0046e82e79a4` | cs-q104:program | q104 low/found omitted |
| `06d936abe053a944` | cs-q25:option:1 | Superseded by reviewed candidate source/mode |
| `0829f0c12a4bdad5` | cs-q111:option:1 | Superseded by reviewed candidate source/mode |
| `10d7519011931fc0` | cs-q26:option:1 | Superseded by reviewed candidate source/mode |
| `14666798e7a629d9` | cs-q112:program | q112 state omitted |
| `15c0d7bc4837efee` | cs-q111:option:2 | Superseded by reviewed candidate source/mode |
| `26941f8c870cd89b` | w2-q1:program | Superseded by reviewed candidate source/mode |
| `26ef7bc0a508f60f` | cs-q111:option:0 | Superseded by reviewed candidate source/mode |
| `32a3420408e17899` | cs-q19:option:2 | Superseded by reviewed candidate source/mode |
| `32eb2702f27b84b1` | cs-q105:option:0 | Superseded by reviewed candidate source/mode |
| `3b05349a9ce25006` | cs-q108:option:2 | Superseded by reviewed candidate source/mode |
| `3eae22729bc4c1c8` | w9-q7:program | Superseded by reviewed candidate source/mode |
| `4310c75331a0414d` | w10-q12:program | Superseded by reviewed candidate source/mode |
| `4cdb713e3817aea0` | cs-q37:program | Superseded by reviewed candidate source/mode |
| `4f92b30a11bbebbf` | cs-q26:option:0 | Superseded by reviewed candidate source/mode |
| `52ecf16ebdd18db0` | cs-q108:option:3 | Superseded by reviewed candidate source/mode |
| `62a207d64fd6b669` | w9-q2:program | Superseded by reviewed candidate source/mode |
| `697a444aa7af3ae3` | cs-q6:program | Superseded by reviewed candidate source/mode |
| `6d5e1d29787757d2` | w10-q7:program | Superseded by reviewed candidate source/mode |
| `9324c3bee3aabc0f` | cs-q105:option:1 | Superseded by reviewed candidate source/mode |
| `aa0d5130f9c0d495` | cs-q19:option:0 | Superseded by reviewed candidate source/mode |
| `adf72b635b2c5a68` | cs-q106:program | q106 smallest omitted |
| `b8097b03e9e9de82` | cs-q105:option:3 | Superseded by reviewed candidate source/mode |
| `c4d712eceb9c94e7` | w8-q10:program | Superseded by reviewed candidate source/mode |
| `c4ee5c70c384f086` | cs-q108:option:0 | Superseded by reviewed candidate source/mode |
| `c75ec023cc3d52f7` | w12-q3:program | Superseded by reviewed candidate source/mode |
| `cd0c52173227160b` | cs-q19:option:1 | Superseded by reviewed candidate source/mode |
| `cddcc8793f316700` | cs-q3:program | Superseded by reviewed candidate source/mode |
| `ce2e7c78bd898221` | cs-q111:option:3 | Superseded by reviewed candidate source/mode |
| `ceda6ab89b153dbd` | cs-q109:program | q109 ones omitted |
| `cf64f972c2ab5ca1` | cs-q26:option:2 | Superseded by reviewed candidate source/mode |
| `d9193853eb7e5ba6` | cs-q105:option:2 | Superseded by reviewed candidate source/mode |
| `e89a273057859774` | cs-q25:option:2 | Superseded by reviewed candidate source/mode |
| `ed56313a75a61526` | cs-q26:option:3 | Superseded by reviewed candidate source/mode |
| `f481a6cd8efb44b9` | cs-q19:option:3 | Superseded by reviewed candidate source/mode |
