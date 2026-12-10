# Tower of Hanoi: The 20-Minute Challenge

UCSI DSA solo assignment. Due **19 Dec 2026**.
Brief (view-only Google Doc): https://docs.google.com/document/d/1o4QSztd3WLe3gLrXOYIdRrWr8mpdUmz6ICMY6pLN9Xg/edit
Read the brief with `/mobilebasic` at the end of the URL; the normal Docs view hides body text.

## Stack
- Plain HTML + CSS + JavaScript. No framework, no build step, no npm dependencies.
- Hosted on GitHub Pages (static files only), from `main`, folder `/`.
- Live: https://aungpaingtun.github.io/hanoi-20-minute-challenge/
- Repo: https://github.com/AungPaingTun/hanoi-20-minute-challenge (public)
- Fonts: Fredoka (headings) + Nunito (body) from Google Fonts. Dark "game" theme (layout D).
- Code: `src/stack.js`, `solver.js`, `game.js`, `timer.js` = rules (tested); `ui.js`, `learn.js` = screen.

## Commands
- Run: `python3 -m http.server 8000`, then http://localhost:8000 (modules don't load from file://).
- Deploy: push to `main`; GitHub Pages rebuilds in about a minute.
- Tests: `node --test tests/` (built-in Node test runner, no install).
- Prototype: open `prototype/layout-prototype.html` (only on the `prototype/layout` branch).

## Marks
App 50 · Video 25 (strictly 8–10 min) · PDF report 25 (1,500–2,500 words).

@docs/RULES.md
@docs/TODO.md
