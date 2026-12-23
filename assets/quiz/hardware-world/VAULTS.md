# Processor Lab side vaults

Two optional fictional security rooms add puzzles and equipment while leaving the 14 micro:bit learning tasks and original question bank unchanged. The 99 Club Studio numeric logic engine is copied byte-for-byte (v1.1.2) from [the source repository](https://github.com/techtinkerclub/99club/blob/master/assets/99club/games-number-logic.js), Git blob `9f92c67d9ca27de9713f62a9890f238dd3225525`. Its 5×5 nonogram and 4×4 number-path generators are directly invoked and validated; the adaptation/UI is separately implemented here. No new attribution or license is asserted.

The scanner expands map discovery radius from 6 to 9 tiles. The fictional robot jammer removes rogue robot collision. Each task awards 25 XP, the scanner vault 100 XP and jammer dungeon 150 XP; total 600 XP. Scores derive from distinct completed tasks and reward IDs, not clicks or attempts, and are stored locally. Both rooms can be skipped or visited after the airlock; neither gate depends on score. v1/v2 save migration preserves mission history and coordinates on the expanded map (existing room locations and floors unchanged). New vaults are discoverable via purple map markers or the Find a vault control.

The two upgrades and side rooms are game fiction, not features of the micro:bit chip or circuit. No account, leaderboard or tracking is used.
