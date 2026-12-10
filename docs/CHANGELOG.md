# Changelog

## 2026-12-10
- Project set up: folder, git, the 5 memory files.
- Layout prototype with 3 variants (on branch `prototype/layout`).
- Prototype: added layout D (Game) with Auto Solve, flying disks, star rating, and a 5/10/15/20-minute time picker.
- Tried: drag-and-drop / disk-follows-mouse. Dropped: tap-tap is enough (Decision 2 stays).
- Planning round 2 done: layout D + game rules (Decisions 6, 7).
- Built the real game (layout D): Stack, recursive solver, rules, never-pausing timer, board with stack arrays, hint, undo, restart, auto solve, 3/4/5 levels, time picker, learn panel (mini board, call tree, 2ⁿ − 1), win screen with stars, Time's up summary with Play again. 24 tests pass.
- Live on GitHub Pages: https://aungpaingtun.github.io/hanoi-20-minute-challenge/
- Fixed while testing: Auto Solve message stayed after the win; learn mini board disks too thin; auto-focus on Peg A after Start looked like a selection (removed).
- Fixed on the live site: keyboard handler crashed when a key event had no element target. Final check on the live link: perfect 3-disk solve by mouse, 3 stars, no console errors.
