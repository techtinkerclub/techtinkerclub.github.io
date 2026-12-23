# 99 Studio puzzle engines — Lost Signal integration

Reviewed the actual Online Play generator catalogue loaded from [99 Studio source, commit 844972216acfe71d251b6699c77c43ec3d57544c](https://github.com/techtinkerclub/99club/tree/844972216acfe71d251b6699c77c43ec3d57544c/assets/99club). The catalogue contains 42 engine IDs, of which 41 are visible and one is a deliberately hidden classroom activity. The older inventory in `docs/99club/GAMES.md` does not list all recent additions. The following assessment covers every catalogue entry, not just the older document.

## Selection criteria

For players aged about 11, a mandatory puzzle should make sense as an action in the story, have readable rules, work with taps on a small phone, admit fair logical deductions, and take a few meaningful moves rather than arbitrary fiddling. It must not require advanced maths to progress through an introductory computing lesson. We use the actual generator, validator and deduction gate where available; the game supplies a themed interaction and reward only. Quiz questions still come from the canonical 194-question bank; these are separately labelled fictional repairs and logic activities, not new graded quiz entries or actual micro:bit electrical networks.

| Engine (ID) | Best role in Lost Signal | Decision |
|---|---|---|
| Maths Word Search (wordsearch) | Recover words from a corrupted dictionary | Optional vocabulary room; weaker repair fit |
| Maths Crossword (crossword) | Restore technical vocabulary archive | Optional; typing and clue reading take longer |
| Number Pyramid (pyramid) | Rebuild a recursive number stack | Optional starter maths station, concise inverse reasoning |
| Magic Squares (magic) | Calibrate equal-sum control matrix | Optional; 3×3 first, check variants not answer-led |
| Sudoku & Latin Squares (sudoku) | Allocate unique register addresses | Optional 4×4/6×6; effective but familiar and slower |
| Arithmagons (arithmagon) | Deduce values on connected components | Optional repair variation; start triangle/addition |
| Magic Number Shapes (magicshape) | Calibrate sensor ring with equal totals | Optional; small diagrams, rule clarity important |
| Correct-Answer Maze (maze) | Maze where calculation selects a safe path | Optional maths dungeon; don't repeat navigation for its own sake |
| Maths Crossnumber (crossnumber) | Unlock numerical archive | Optional; larger amount of writing/time |
| Number Search (numbersearch) | Trace a calculated identifier | Optional short collectible room; less computing-specific |
| Arithmetic Equation Crossgrid (equationcrossgrid) | Restore corrupted arithmetic processor | Optional or later ALU challenge; keypad entry |
| Number Trails & Snakes (numbertrail) | Repair a sequence of readings | Good later sensor/algorithm task; small progression first |
| Target Number Challenge (target) | Combine values to meet a target | Optional bonus; accept all valid solutions |
| Broken Calculator (brokencalc) | Restore calculation with limited operations | Excellent optional maintenance challenge; avoid forced arithmetic speed |
| Symbol Decoder (symbols) | Decode a lost message from linked equations | Strong candidate for Radio Relay/security doors; A1Z26, STEM vocabulary |
| Arithmetic Domino Chain (domino) | Match printed dominoes | Hidden classroom activity; not a current one-player game |
| Operation Codebreaker (operationgrid) | Restore missing operation symbols | Strong later ALU/algorithm challenge |
| Number Connections (numberwheels) | Repair related factor/sum/product values | Optional calibration room; age-appropriate arithmetic |
| Function Machines (functionmachine) | Predict, reverse or debug input/output transformations | Strong later Control Room teaching puzzle |
| Balance the Equation (balance) | Balance power loads | Optional engineering-themed maths room; equality and equal-partition, not literal Kirchhoff laws |
| Colour Logic (colourlogic) | Decode maintenance access colour code | Strong future access puzzle; include symbols/text for colour-blind players; deduction gate; avoid pure colour guessing |
| Mobile Balance (mobilebalance) | Calibrate mechanical counterweights | Optional Maker Workshop; arithmetic weights, not a real mechanical model |
| Number Property Maze (propertymaze) | Route through factor/multiple/prime filters | Optional sensor data sorting challenge; longer path |
| Target Square Search (squaresearch) | Scan clusters that total a target | Optional reward room; arithmetic and search |
| Insert the Operations (insertops) | Fix missing operators | Strong later instruction/ALU activity; make operator precedence explicit |
| Kakuro / Cross Sums (kakuro) | Restore numeric checksum grid | Optional challenge; harder and more time-consuming |
| Futoshiki (futoshiki) | Calibrate ranked registers | Already used in archive/store optional workshop; small grid |
| Arithmetic Cages (arithmeticcages) | Restore constrained data blocks | Already used in optional workshop; larger variants later |
| Nonogram (nonogram) | Reconstruct the LED image | Already used for scanner reward; especially natural in Light & Sound |
| Number Path (numberpath) | Reconstruct ordered register addresses | Already used for lamp reward; good sequence reasoning |
| Diagonal Number Path (diagonalpath) | Reconstruct a higher-difficulty path | Optional variant after ordinary Number Path; explain diagonal rule |
| Perimeter Regions (perimeterregions) | Divide an enclosure into component zones | Optional geometry dungeon; not a literal PCB design tool |
| Number Towers / Skyscrapers (numbertowers) | Reconstruct stack heights from observations | Optional spatial reasoning; clue direction learning barrier |
| Binary Puzzle / Takuzu (takuzu) | Restore the robot's missing binary bits | **Implemented**; 4×4 introduction, tougher 4×4/6×6 later; unique and deduction-solvable |
| Killer Sudoku (killersudoku) | Constrain a memory bank with sums | Optional challenge only; avoid mandatory heavy arithmetic |
| Bridges / Hashi (hashi) | Reconnect a fictional locked access network | **Implemented**; 7 terminals then 10; real connected graph, no crossing, unique and deduction-solvable |
| Maths Mines / Hidden Gems (mathsmines) | Locate buried defective parts or resources | Strong optional exploration dungeon; deduction rather than luck |
| Word Codes / Alphametics (alphametics) | Decode a message with digit substitutions | Optional advanced challenge; too hard for early mandatory progress |
| Sumplete / Cross-Out Sums (sumplete) | Filter unwanted data entries to match row/column checksums | Strong future data/filtering puzzle, optional at first |
| Shikaku / Rectangle Division (shikaku) | Plan rectangular storage/floor regions | Strong optional spatial puzzle; needs touch region-selection adaptation |
| Corner Sum Grid (cornersum) | Match local area sum readings | Optional compact maths/logic puzzle |
| Linked Sum Grid (linkedsum) | Restore linked cell totals | Optional diagnostic challenge; inverse reasoning |

## Immediate change

- Replace every old rotatable conduit repair (main station, processor access, two optional wings) with original **Hashi** generation. Start with 7 terminals; later access network and archive have 10. Each chosen puzzle must have both optional unused links and a double link, as well as the upstream unique-solution and deduction checks. Two terminals tapped in sequence cycle zero, one or two connections; counts, highlighted neighbours and a general strategy hint make the rules playable without exposing answers.
- Replace all one-row relay bot repairs with original **Takuzu** generation. Chapter 1's first robot has more clues in a 4×4 grid; later robots use fewer clues or 6×6 grids. Blank cells cycle 0→1→blank; fixed bits are visually distinct. Use the original no-three, balance and unique-row/column rules, not just a recoloured toggle puzzle.
- Seed per chapter, campaign and repair location; drafts persist. Existing solved gates/robots remain solved, XP/rewards unchanged, incomplete old rotation drafts do not carry over into the new puzzle. Reset clears the current draft only. A finished robot stops blocking; a finished gate opens. Incorrect puzzle answers cost no energy or XP; general hints are free. Ordinary power/programming-path exercises and the four existing optional puzzles are unchanged.
- The game now carries the original upstream modules as a bundled immutable file (byte-for-byte module contents, provenance listed in the bundle). Modules: number logic v1.1.2; Takuzu v1.39 + logical deduction guard; puzzle pack v1.40 + Hashi reliability layer; main engine v1.9.1 and v2.10 deduction-quality gate. The bundle is cached with the PWA; no dependency on the live 99 Studio website, no iframe, no new generator rewritten by Lost Signal. The game uses only Hashi/Takuzu from that bundle for these repairs.

## Roadmap

Keep main-path repairs varied in later chapters: introduce Function Machines in Control Room; Symbol Decoder/Colour Logic for Radio Relay access; Nonogram for LED output; Number Trails/Connections/Sumplete for sensor readings; operation puzzles for CPU/arithmetic. Avoid making every door a different unexplained puzzle: teach a small version first and increase difficulty as the mechanic becomes familiar. Put ambitious mathematics, geometry and long multi-step puzzles in optional vaults with useful rewards, not in the core hardware lesson. Seed variety within each tier, while keeping hardware-specific simulations and actual canonical quiz checks intact.

No hard timer, paid rewards or forced penalties for wrong answers. The 2.10 deduction gate improves fairness but does not prove that a puzzle is enjoyable or that it takes a particular age group a specific number of minutes. Collect target-age playtest observations before making larger grids mandatory.
