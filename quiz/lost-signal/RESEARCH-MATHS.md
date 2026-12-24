# Maths in Lost Signal: design evidence and 99 Studio selection
24 December 2026 · recommendations for future iterations, not claims that Lost Signal improves attainment

## Evidence
1. [Brezovszky et al. (2019), Number Navigation Game](https://doi.org/10.1016/j.compedu.2018.09.011) ([University of Turku record](https://www.utupub.fi/items/713aa825-ffdc-469e-8183-0369479c835f/full)): 1,168 pupils in grades 4–6; classes randomised to ordinary mathematics teaching or teaching enriched with the game. Adaptive number knowledge and arithmetic fluency improved overall; effects differed by grade. This supports exploring combinations and relationships between numbers/operations, not treating single-answer timed drills as the sole mechanic. It was an intervention alongside lessons, not proof that an unrelated game or a few minutes of play causes gains.
2. [Habgood & Ainsworth (2011), intrinsic integration](https://doi.org/10.1080/10508406.2010.508029): two studies of a KS2 maths game compared learning embedded in mechanics with separate quiz tasks. In that implementation, learning and voluntary play favoured integrated maths. [A later different-domain Battleship study](https://escholarship.org/uc/item/8453p0gf) found similar motivation and greater learning in the extrinsic version. Intrinsic integration is a design hypothesis, not a universal law; clarity of instruction and the actual mathematical thinking still matter.
3. [Current England mathematics programme](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study): upper KS2 mental calculations using the four operations; prior times-table facts to 12×12 and related division; factors/multiples, simple sequences, fractions, decimals, equivalence and problem-solving. Use prior secure skills to introduce mechanics; distinguish new instructions, arithmetic difficulty and logical depth. Do not assume all 11-year-olds have reached the end-of-Year-6 standard.
4. [EEF KS2/KS3 maths guidance](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/Maths-ks-2-3): appropriate representations, modelling strategies, worked examples, practice and feedback are useful design principles. Do not equate fast tapping with mathematical fluency.

## Three distinct interaction lengths
- A **quick calibration** (one or two mental calculations, not a timer): choose or enter the correct number of fictional units, use factor pairs to split a load, or select a tile that meets a rule. Give immediate visible world effect and optional hint; no loss of suit energy, no forced speed. E.g. partition 72 into equal groups of 8 to energise nine indicators. Fictional units, not claimed electrical behaviour.
- A **short repair** (two to six meaningful moves): route a number through valid transformations, make a target in more than one way, fill a missing input or output, or reconstruct a small stack. Keep a visible rule and accept any valid solution if the generator supports multiple answers. Let children work it out, not just guess a highlighted answer.
- A **dungeon puzzle** (longer, optional): combine constraints, inverse operations and flexible reasoning; let players leave/resume, Undo, use a strategy hint or practise. Award a useful upgrade or cosmetic once, not infinite XP. Mandatory computing progression must not depend on an unrelated hard maths puzzle.

## Which existing engines?
The full audited list is [PUZZLE-ENGINE-REVIEW.md](PUZZLE-ENGINE-REVIEW.md). For first implementation use original 99 Studio engines and validators, not rewritten puzzles.

| Priority | Actual 99 Studio type | Game role / upper-KS2 focus |
|---|---|---|
| 1 | Number Trails & Snakes (numbertrail) | Traverse tiles under a numerical rule; sequences, operation relationships and planning. This is the type Bogdan remembered. |
| 1 | Function Machines (functionmachine) | Recover missing values or infer a transformation from examples; input/output, inverse operations, algorithms. |
| 1 | Number Pyramid (pyramid) | Reconstruct missing layers; start additive and then use inverse calculations, not huge numbers. |
| 1 | Target Number Challenge (target) / Broken Calculator (brokencalc) | Use available operations to obtain a required value; reward alternative valid strategies. |
| 2 | Arithmagons (arithmagon) / Number Connections (numberwheels) / Balance the Equation (balance) | Repair a network of quantities or balance fictional units; addition/subtraction, products, equality and inverse reasoning. |
| 2 | Number Property Maze (propertymaze) / Correct-Answer Maze (maze) | Navigate through multiples, factors, primes or valid calculations; keep choices meaningful, avoid duplicating ordinary exploration. |
| 2 | Operation Codebreaker (operationgrid) / Insert the Operations (insertops) / Arithmetic Equation Crossgrid (equationcrossgrid) | Fix missing operators, show operator precedence explicitly; strongest for a CPU/ALU-themed repair. |
| 2 | Sumplete (sumplete) / Arithmetic Cages (arithmeticcages) / Corner Sum (cornersum) / Linked Sum (linkedsum) | Check or filter numerical records; small grids first, arithmetic plus inference. |
| 3 | Magic Squares (magic), Magic Number Shapes (magicshape), Kakuro (kakuro), Crossnumber (crossnumber), Killer Sudoku (killersudoku), Symbol Decoder (symbols) | Optional deeper rooms; larger writing or deduction burden. |
| 3 | Shikaku (shikaku), Perimeter Regions (perimeterregions), Number Towers (numbertowers), Maths Mines (mathsmines) | Optional spatial or hidden-resource challenges; clear rules and compact touch interfaces. |

Do not confuse Number Towers/Skyscrapers with Number Pyramid; the former is view/height deduction, the latter hierarchical arithmetic.

## Recommended progression
First pilot **Number Trails & Snakes** and **Number Pyramid** in optional cache/archive rooms, using a short visible example, 3–5 steps or a three/four-layer pyramid, small whole numbers and mental-friendly operands. Next use Function Machines in the Control Room and Target Number/Broken Calculator in the Maker Workshop. Start with addition/subtraction, then times-table operations, then combinations and inversion. Only after a child is comfortable add fractions/decimals where appropriate. Puzzles may be solved without timing; record no student data, and test with age-appropriate volunteers only with consent. Measure strategy and delayed recall/transfer independently, not XP or time. Verify uniqueness or all acceptable solutions, generator age settings, feedback, touch targets, no answer giveaway, and stable saved progress before each addition.

**Owner decision (24 December):** keep every existing game puzzle unchanged. These maths encounters are additive optional content, not replacements for existing repair locks, vault puzzles, robot diagnostics, or arcade games.
