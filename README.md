# Tower of Hanoi: The 20-Minute Challenge!

An educational web game for Data Structures & Algorithms: solve the Tower of Hanoi against a 20-minute clock, and learn how **stacks** and **recursion** solve it.

**Play it:** https://aungpaingtun.github.io/hanoi-20-minute-challenge/

## How to play
1. Press **Start Challenge** (20 minutes is the standard; 5, 10 and 15 minutes are practice). The page starts light for classroom projectors; the sun/moon button top right switches to dark.
2. Click a peg to pick up its top disk, then click the peg where it should go. Keys **1, 2, 3** work too.
3. Move every disk from **Peg A** to **Peg C**. A larger disk can never sit on a smaller one.
4. Finish early? Move on to 4 or 5 disks. The clock keeps running until 00:00.

**Hint** shows the best next move. **Undo** takes back your last move. **Auto Solve** finishes the puzzle for you (it won't count). **Learn** opens a step-by-step walkthrough of the 3-disk solution, the recursion call tree, and why the minimum is 2ⁿ − 1 moves.

## How the code is organised
Plain HTML, CSS and JavaScript. No framework, no build step.

| File | Job |
|---|---|
| `src/stack.js` | `Stack` class: `push`, `pop`, `peek`, `isEmpty` (each O(1)). Every peg is one Stack. |
| `src/solver.js` | Recursive solver `solve(n, from, to, spare)`, plus `nextMove` for Hint and Auto Solve. |
| `src/game.js` | Game rules: legal moves, undo, hints, auto solve, stars, challenge totals. |
| `src/timer.js` | Countdown that never pauses, with alerts at 05:00 and 01:00. |
| `src/ui.js` | Draws the game and handles clicks (the "view"). |
| `src/learn.js` | Step-by-step learning mode on its own small board. |

The rules (`stack`, `solver`, `game`, `timer`) don't touch the page, so they are tested on their own.

## Run the tests
Needs Node.js 18 or newer. Nothing to install.

```
node --test tests/
```

## Run it locally
Browsers block JavaScript modules opened straight from a file, so start a small local server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.
