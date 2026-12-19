# Changelog

## 2026-12-19
- Video done: 5 parts recorded in Zoom, joined to 8:57 with ffmpeg, repeated sentences cut (found by turning the speech into text). Uploaded to Google Drive.
- Failed try: the first joined file played black in QuickTime; one clean re-encode fixed it. The first edit also kept 4 repeated sentences, because only pictures and sound levels were checked, not the words.
- Report: 4 screenshots (Fig 2, 3, 4, 6) replaced with the new look, 2 captions fixed, cover filled, exported to PDF.
- Fix: the Learn "Pause" button was white text on a light background while the mouse was over it. Primary buttons now keep the dark fill on hover. Checked in Chrome. 25 tests pass.

## 2026-12-17
- Merged `learn-always-open` into main: Learn always on screen, title without "//", and the 10 UI fixes are live.
- UI review fixes (10): demo look for the Learn board, dark focus outline, message strip above the board, plain Hint button, grey dashed locked buttons + "Press Start Challenge" note, level change says the puzzle was reset, Learn step buttons on one row, pegs sized to the disk count + move log under the buttons, plain help tip, bigger small labels. Checked before/after in Chrome (light, dark, 360 px phone, no sideways scroll, no console errors). 25 tests pass.
- Failed try: the first demo board was 170 px tall and its disks got too thin to read; back to 205 px.
- Removed the "// " before the title.
- Learn always on screen (Decision 12): buttons moved to the left, Learn / History panel docked on the right (under the game on phones), Learn and Close buttons removed. Prototype of 3 options on branch `prototype/learn-open`. Checked in Chrome: start, 5 disks, History via "All 3 moves", dark mode, 390 px phone; no console errors. 25 tests pass.
- New look (Decision 11): notebook style in `css/notebook.css` (light = graph paper, dark = blueprint), IBM Plex Mono + Sans fonts, old light-theme block removed from `style.css`. Prototype of 3 looks kept on branch `prototype/look`.
- Checked in Chrome: start box, playing, hint, Learn panel, Solved popup, dark mode, red low-time clock, 390 px phone. 25 tests pass.
- Failed try: the first check showed old colours because Chrome kept the old style.css in its cache; a forced reload fixed it. Phone score boxes stacked one per row with the wider font, so they are smaller on phones now.
- Merged `look-notebook` into main: the notebook look is live.

## 2026-12-16
- Report drafted (with Claude) in the Google Doc "DSA Report - Tower of Hanoi 20-Minute Challenge" and in `report/` (report.html, report.pdf, figures). 5 sections per the brief, 6 figures (architecture + n=3 call tree made with /figure-studio; 4 live-site screenshots), 20-row test table. Body text 2,245 words (2,939 if tables count). 25 tests pass.
- Checked by hand on the live site for the report: illegal move blocked and not counted; Learn Next and Autoplay while the clock keeps running (TC-05, TC-16); 390 px phone layout fits.
- Failed tries: a headless-Chrome phone screenshot looked cut off (headless quirk; a real 390 px frame fits). The Time's up summary screenshot was missed (Play again was pressed first), so TC-03 is marked unit-tested only.

## 2026-12-10
- Review against the brief (with Claude): game strong; gaps = no invalid-move log (TC-02), "Start 20:00" not "Start Challenge", "Best possible" not "Minimum 2ⁿ−1", small text for projectors, Learn top bar scrolled away, dark theme on projectors. Writing check (/avoid-ai-writing): clean.
- Prototype `prototype/fixes`: 4 versions (A dark only, B light + practice link, C light/dark + practice on one screen, D mix). Picked C (Decision 9).
- Built into main: rejected-move log in `Game` + History (Decision 10), Start Challenge label, Minimum (2ⁿ−1) chip, bigger projector text, sticky drawer top bar, light theme by default with a sun/moon button. 25 tests pass (new: TC-02 rejected log). Checked in Chrome: light + dark, start, illegal moves, History, Auto Solve win screen, Learn scroll, phone width 375 px; no console errors. Time's up screen not re-checked by hand (unchanged code; covered by the timer tests).
- Failed tries: the theme button first sat on its own row (looked lonely), then overlapped the clock and the subtitle on phones; now top right on PC and at the end of the 3/4/5 row on phones.
- Project set up: folder, git, the 5 memory files.
- Layout prototype with 3 variants (on branch `prototype/layout`).
- Prototype: added layout D (Game) with Auto Solve, flying disks, star rating, and a 5/10/15/20-minute time picker.
- Tried: drag-and-drop / disk-follows-mouse. Dropped: tap-tap is enough (Decision 2 stays).
- Planning round 2 done: layout D + game rules (Decisions 6, 7).
- Built the real game (layout D): Stack, recursive solver, rules, never-pausing timer, board with stack arrays, hint, undo, restart, auto solve, 3/4/5 levels, time picker, learn panel (mini board, call tree, 2ⁿ − 1), win screen with stars, Time's up summary with Play again. 24 tests pass.
- Live on GitHub Pages: https://aungpaingtun.github.io/hanoi-20-minute-challenge/
- Fixed while testing: Auto Solve message stayed after the win; learn mini board disks too thin; auto-focus on Peg A after Start looked like a selection (removed).
- Fixed on the live site: keyboard handler crashed when a key event had no element target. Final check on the live link: perfect 3-disk solve by mouse, 3 stars, no console errors.
