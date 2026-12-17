# Tower of Hanoi: The 20-Minute Challenge

UCSI DSA solo assignment. Due **19 Dec 2026**.
Brief (view-only Google Doc): https://docs.google.com/document/d/1o4QSztd3WLe3gLrXOYIdRrWr8mpdUmz6ICMY6pLN9Xg/edit
Read the brief with `/mobilebasic` at the end of the URL; the normal Docs view hides body text.

## Stack
- Plain HTML + CSS + JavaScript. No framework, no build step, no npm dependencies.
- Hosted on GitHub Pages (static files only), from `main`, folder `/`.
- Live: https://aungpaingtun.github.io/hanoi-20-minute-challenge/
- Repo: https://github.com/AungPaingTun/hanoi-20-minute-challenge (public)
- Look: "notebook" (Decision 11) in `css/notebook.css` on top of `css/style.css`. Fonts: IBM Plex Mono + IBM Plex Sans. Light graph paper by default, dark "blueprint" on the moon button.
- Code: `src/stack.js`, `solver.js`, `game.js`, `timer.js` = rules (tested); `ui.js`, `learn.js` = screen.

## Commands
- Run: `python3 -m http.server 8000`, then http://localhost:8000 (modules don't load from file://).
- Deploy: push to `main`; GitHub Pages rebuilds in about a minute.
- Tests: `node --test tests/` (built-in Node test runner, no install).
- Prototypes: `prototype/layout` (layouts), `prototype/fixes` (themes), `prototype/look` (3 looks; open `prototype/looks-compare.html` there).

## Marks
App 50 · Video 25 (strictly 8–10 min) · PDF report 25 (1,500–2,500 words).

@docs/RULES.md
@docs/TODO.md
