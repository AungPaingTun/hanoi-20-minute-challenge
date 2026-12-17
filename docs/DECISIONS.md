# Decisions

Never edit old entries. Add new ones at the bottom.

## 1. Plain HTML/CSS/JS on GitHub Pages (2026-12-10)
The lecturer must click a link and play. Only JS runs in the browser; static hosting is free and always awake. Java would need a server (paid or slow to wake). React/TypeScript add a build step the brief doesn't need.

## 2. Click-to-select, no drag (2026-12-10)
The brief allows either. Click is simpler, works the same on touch and mouse, and is easier to test.

## 3. I write Stack + solver, Claude builds the rest (2026-12-10)
The video has a 3-minute code walkthrough and 10 marks for explaining stacks and recursion.

## 4. Fonts: Lexend + Source Sans 3, light theme (2026-12-10)
The design tool suggested a clay, toy-like style with Comic-style fonts, meant for children's apps. The users are bachelor's students and the screen is a projector, so I picked readable fonts and a light, high-contrast theme instead.

## 5. Time picker 5 / 10 / 15 / 20 minutes, 20 is the default (2026-12-10)
I want players to choose a shorter challenge. The brief requires a 20:00 timer, so 20 min is pre-selected and marked "standard"; other times show "Practice mode". The 05:00 alert only fires when the chosen time is longer than 5 minutes. Time can't change after Start.

## 6. Layout D "Game" is the design (2026-12-10)
Night-sky arena, ring clock, 3D buttons, stack arrays under each peg, star rating, Ready box with the time picker. Fits one laptop screen; stacks and scrolls on phones. Prototype kept on branch `prototype/layout`.

## 7. Game rules settled in planning round 2 (2026-12-10)
- Auto Solve: solves from the current position; that puzzle doesn't count (0 stars); its moves are left out of "Total moves"; the summary shows "Auto Solve used: N".
- Hint: best next move from the current position; counted; doesn't change stars.
- Undo: unlimited inside the current puzzle; move counter −1 and last log line removed (brief TC-04); no undo after a win.
- Levels 3/4/5 open any time; switching starts the new level at once, no popup.
- Board locked until Start; Learn works any time.
- Time's up summary has "Play again" (fresh challenge).
- Learning mode plays on its own small 3-disk board in the Learn panel.
- Code split: `stack.js`, `solver.js`, `game.js` (rules, tested with `node --test`) and `ui.js` (screen). This is the model-view split for the report.
- Stars: 3 = minimum moves, 2 = up to 1.5× minimum, 1 = more.

## 8. Claude writes all the code, including Stack and solver (2026-12-10)
Replaces Decision 3. I want the live version first so everyone can see it. Risk: the video's 3-minute code walkthrough and rubric item 6 (10 marks) need me to explain stacks and recursion. So stack.js and solver.js stay short with comments, and I study them before recording.

## 9. Light theme by default, dark on a button; fonts stay Fredoka + Nunito (2026-12-10)
Replaces Decision 4. The game starts light (white board, dark text, same disk colours) because dark backgrounds wash out on classroom projectors, which the brief names. A sun/moon button (top right; on phones at the end of the 3/4/5 row) switches to the night-sky dark theme and is saved on this device. Fonts stay Fredoka + Nunito from layout D (Decision 6), not Lexend. Picked from prototype `prototype/fixes` (A dark only, B light + hidden practice, C light/dark + practice on one screen, D mix): I picked C because one screen and one click is friendlier than D's extra "practice" step.

## 10. Brief-gap fixes from the 2026-12-10 review (2026-12-10)
- Rejected attempts are logged in `Game.rejected` (empty source, larger on smaller) and shown in History as "Rejected moves (N, not counted)". Brief TC-02 expects an invalid move log. Picking the same peg twice and clicks after a win are not attempts.
- Start button says "Start Challenge (20:00)"; a shorter time says "Start practice (05:00)". 20 min is first and big; 5/10/15 are small practice buttons (Decision 5 stays).
- The minimum chip says "Minimum (2ⁿ−1)".
- Bigger text on PC for projectors (chips, clock label, stack arrays, stack-operation line, move log); phones keep the smaller stack arrays so 5 disks fit.
- The Learn/History top bar stays visible while the panel scrolls.

## 11. Notebook look: graph paper, ink lines, IBM Plex fonts (2026-12-17)
Replaces the look parts of Decisions 6 and 9 (night sky, 3D buttons, Fredoka + Nunito). The old look was too close to other students' games. Picked A from prototype `prototype/look` (A notebook, B wooden toy, C Swiss poster) because it fits a data structures course: the stack arrays look like code, and dark ink on paper is clear on a projector. Buttons sit in a column right of the board on PC. Light stays the default; the dark button now gives a navy "blueprint" version of the same look. Disk colours (brief) and numbers on disks are unchanged.

## 12. Learn panel always on screen, no Learn button; buttons on the left (2026-12-17)
The lecturer might never press "Learn", and learning mode is part of the marks. So the Learn / History panel is always visible: on a laptop the page is three columns (buttons | board | Learn), on a phone the panel sits under the game. The Learn and Close buttons are gone; the History tab and the "All N moves" link still work. Picked option A from prototype `prototype/learn-open` (A docked right, B drawer that opens by itself, C Learn in the left sidebar); B was dropped because it covered the board. The timer still never pauses.

