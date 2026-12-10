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
