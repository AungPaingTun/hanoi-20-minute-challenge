// Screen code (the "view"). It reads the game state from game.js,
// draws it, and turns clicks/taps into game.move(), game.undo(), etc.
import { Game, PEG_NAMES as N, PEG_ROLES as R } from './game.js';
import { createTimer, format, level } from './timer.js';
import { mountLearn } from './learn.js';

const $ = (id) => document.getElementById(id);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICONS = {
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8L19 13M17.8 6.2L19 5M3 21l9-9M12.2 6.2L11 5"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
  star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor"/>',
};
const ico = (n) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const TIMES = [5, 10, 15, 20];   // minutes; 20 is the standard challenge

// ---- PROTOTYPE: three versions on this page, ?variant=A|B|C ----
const VARIANTS = { A: 'Dark · 20 min only', B: 'Light projector · practice behind a link', C: 'Light/dark toggle · practice small', D: 'Mix: C toggle (top right) + B practice link' };
let variant = new URLSearchParams(location.search).get('variant');
if (!VARIANTS[variant]) variant = 'A';
let theme = variant === 'A' ? 'dark' : 'light';
let showPractice = false; // B: the "practice with less time" link opens the short times
function applyVariant() {
  document.body.classList.toggle('light', theme === 'light');
  document.getElementById('pv-label').textContent = variant + ' · ' + VARIANTS[variant];
}
const AUTO_SPEED = 600;          // ms between Auto Solve moves

let game = new Game(3);
const ui = {
  total: 20 * 60,      // chosen challenge length in seconds
  timer: null,
  started: false,
  over: false,
  selected: null,      // peg index picked as the source, or null
  hintMove: null,
  solving: null,       // Auto Solve interval id
  lastOp: '',
  msg: null,           // { kind, text }
  alert: null,         // timer alert { kind, text }
  msgTimeout: null,
  alertTimeout: null,
  rejected: [],        // PROTOTYPE fix 1: illegal attempts in this puzzle (brief TC-02 "invalid move log")
};
const learn = mountLearn($('panel-learn'));

/* ---------------- messages ---------------- */
function say(kind, text, ms = 4500) {
  ui.msg = { kind, text };
  clearTimeout(ui.msgTimeout);
  if (ms) ui.msgTimeout = setTimeout(() => { ui.msg = null; renderToasts(); }, ms);
  renderToasts();
}
function hush() { ui.msg = null; renderToasts(); }
function renderToasts() {
  const items = [ui.alert, ui.msg].filter(Boolean);
  $('toasts').innerHTML = items.map((m) => `<p class="msg ${m.kind}" ${m.kind === 'danger' ? 'role="alert"' : ''}>${m.text}</p>`).join('');
}
const REASON = {
  empty: (from) => `Peg ${N[from]} has no disks. The source peg must contain a disk.`,
  'bigger-on-smaller': (_, r) => `Disk ${r.disk} can't go on Disk ${r.onto}: a larger disk can never sit on a smaller one. Move not counted.`,
  won: () => 'This puzzle is solved. Restart or pick a level.',
  'same-peg': () => 'Pick a different peg.',
};

/* ---------------- drawing ---------------- */
function renderChips() {
  const s = game.stats;
  $('chips').innerHTML = [
    ['Moves', game.moves], ['Minimum (2ⁿ−1)', game.minMoves], ['Hints', s.hints], ['Solved', s.solved],
  ].map(([k, v]) => `<div class="chip"><small>${k}</small><b>${v}</b></div>`).join('');
}

function renderLevels() {
  $('levels').innerHTML = [3, 4, 5].map((n) => `
    <button class="lvl" type="button" data-level="${n}" aria-pressed="${game.disks === n}" ${ui.over ? 'disabled' : ''}
      aria-label="${n} disks, ${2 ** n - 1} moves minimum${game.stats.cleared.includes(n) ? ', cleared' : ''}">
      <b>${n}</b><small>disks</small>${game.stats.cleared.includes(n) ? `<i class="got">${ico('star')}</i>` : ''}
    </button>`).join('');
}

function renderBoard() {
  const pegs = game.pegArrays();
  const n = game.disks;
  const playable = ui.started && !ui.over && !game.won && !ui.solving;
  $('board').style.setProperty('--n', n);
  $('board').innerHTML = pegs.map((p, i) => {
    const hint = ui.hintMove && (ui.hintMove.from === i || ui.hintMove.to === i);
    return `<button class="peg ${ui.selected === i ? 'sel' : ''} ${hint ? 'hint' : ''}" type="button" data-peg="${i}"
        aria-label="Peg ${N[i]}, ${R[i]}, ${p.length ? `disks ${p.join(', ')}, top disk ${p.at(-1)}` : 'empty'}"
        aria-pressed="${ui.selected === i}" ${playable ? '' : 'disabled'}>
      <div class="tower"><div class="rod"></div>
        <div class="stack">${p.map((d, j) => `<div class="disk d${d} ${ui.selected === i && j === p.length - 1 ? 'lift' : ''}" data-disk="${d}" style="width:${28 + (68 * d) / n}%">${d}</div>`).join('')}</div>
        <div class="base"></div></div>
      <div class="peglabel"><b>Peg ${N[i]}</b><span>${R[i]}</span></div>
      <code class="arr">[${p.join(', ')}]${p.length ? ' ← top' : ''}</code>
    </button>`;
  }).join('');
  $('lastop').textContent = ui.lastOp || 'Stack operations show here: pop() from one peg, push() onto another';
}

function renderControls() {
  const live = ui.started && !ui.over;
  $('btn-hint').disabled = !live || game.won || !!ui.solving;
  $('btn-undo').disabled = !live || game.won || !!ui.solving || game.history.length === 0;
  $('btn-restart').disabled = !live;
  $('btn-solve').disabled = !live || (game.won && !ui.solving);
  $('btn-solve').innerHTML = ui.solving ? `${ico('stop')}Stop` : `${ico('wand')}Auto Solve`;
  $('btn-learn').disabled = ui.over;
  const practice = ui.started && ui.total !== 20 * 60;
  $('practice').hidden = !practice;
  $('practice').textContent = practice ? `Practice mode: ${ui.total / 60}-minute timer` : '';
}

function moveText(m, i) {
  return `Move ${i + 1}: Disk ${m.disk} from Peg ${N[m.from]} to Peg ${N[m.to]}${m.auto ? ' (auto)' : ''}`;
}
function renderLog() {
  const h = game.history;
  $('log').innerHTML = h.length
    ? h.slice(-3).map((m, k) => `<span>${moveText(m, h.length - Math.min(3, h.length) + k)}</span>`).join('') +
      `<button type="button" data-act="history">All ${h.length} moves</button>`
    : `<span>${ui.started ? 'Click a peg to pick up its top disk, then click where it goes. Keys 1, 2, 3 work too.' : 'Pick a time and press Start.'}</span>`;
  $('panel-history').innerHTML = `<h2>Move history (${game.disks} disks)</h2>` + (h.length
    ? `<ol class="hist">${h.map((m, i) => `<li class="${m.auto ? 'auto' : ''}">${moveText(m, i)}</li>`).join('')}</ol>`
    : '<p class="empty">No moves yet in this puzzle.</p>') +
    `<h2>Rejected moves (${ui.rejected.length}, not counted)</h2>` + (ui.rejected.length
    ? `<ol class="hist rejlist">${ui.rejected.map((x) => `<li class="rej">After move ${x.after}: ${x.text}</li>`).join('')}</ol>`
    : '<p class="empty">No rejected moves in this puzzle.</p>');
}

function renderReady() {
  $('ready').hidden = ui.started;
  if (ui.started) return;
  const label = '<span id="picker-label">Challenge time</span>';
  const pt = (m, cls = '') => `<button class="pt ${cls}" type="button" data-mins="${m}" aria-pressed="${ui.total === m * 60}">${m} min${m === 20 ? '<small>standard</small>' : ''}</button>`;
  if (variant === 'A') {          // 20:00 only, as the brief says
    ui.total = 20 * 60;
    $('picker').innerHTML = '';
    $('picker').hidden = true;
  } else if (variant === 'B' || variant === 'D') {   // 20:00 first; shorter times only after "Practice with less time"
    $('picker').hidden = !showPractice;
    $('picker').innerHTML = showPractice ? label + TIMES.map((m) => pt(m)).join('') : '';
    if (!showPractice) ui.total = 20 * 60;
  } else {                        // C: 20 big, the rest small
    $('picker').hidden = false;
    $('picker').innerHTML = label + pt(20) + TIMES.filter((m) => m !== 20).map((m) => pt(m, 'small')).join('');
  }
  const startText = ui.total === 20 * 60 ? 'Start Challenge (20:00)' : `Start practice (${format(ui.total)})`;
  $('btn-start').innerHTML = `${ico('play')}${startText}`;
  let link = document.getElementById('practice-link');
  if (variant === 'B' || variant === 'D') {
    if (!link) { link = document.createElement('button'); link.id = 'practice-link'; link.type = 'button'; link.className = 'practice-link'; $('btn-start').after(link); link.onclick = () => { showPractice = !showPractice; if (!showPractice) ui.total = 20 * 60; renderReady(); }; }
    link.textContent = showPractice ? 'Back to the 20-minute challenge' : 'Practice with less time';
  } else if (link) link.remove();
}

function renderClock(left = ui.timer ? ui.timer.remaining() : ui.total) {
  $('time').textContent = format(left);
  const clock = $('clock');
  clock.style.setProperty('--p', Math.max(0, left / ui.total));
  clock.className = `clock ${level(left, ui.total)}`;
}

function renderAll() {
  renderChips(); renderLevels(); renderBoard(); renderControls(); renderLog(); renderReady(); renderClock();
}

/* ---------------- animation ---------------- */
function diskRects() {
  const map = {};
  document.querySelectorAll('#board .disk').forEach((el) => { map[el.dataset.disk] = el.getBoundingClientRect(); });
  return map;
}
function fly(disk, from) {
  const el = document.querySelector(`#board .disk[data-disk="${disk}"]`);
  if (!el || !from || calm()) return;
  const to = el.getBoundingClientRect();
  const dx = from.left - to.left, dy = from.top - to.top;
  const up = Math.min(from.top, to.top) - to.top - 70;
  el.animate([
    { transform: `translate(${dx}px, ${dy}px)` },
    { transform: `translate(${dx / 2}px, ${up}px)` },
    { transform: 'translate(0, 0)' },
  ], { duration: 420, easing: 'ease-in-out' });
}
function shake() {
  if (calm()) return;
  $('board').animate([
    { transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' },
    { transform: 'translateX(-6px)' }, { transform: 'translateX(0)' },
  ], { duration: 320 });
}

/* ---------------- game actions ---------------- */
function reject(text) { ui.rejected.push({ after: game.moves, text }); renderLog(); }
function afterMove(r, from, to, before) {
  if (!r.ok) {
    ui.selected = null;
    if (r.reason !== 'same-peg' && r.reason !== 'won') reject(`Disk ${r.disk} onto Disk ${r.onto} (Peg ${N[from]} to Peg ${N[to]}): a larger disk can't sit on a smaller one`);
    say('err', REASON[r.reason](from, r));
    shake();
    renderBoard();
    return;
  }
  ui.selected = null;
  ui.hintMove = null;
  ui.lastOp = `${N[from]}.pop() → ${r.disk}    ${N[to]}.push(${r.disk})`;
  renderAll();
  fly(r.disk, before[r.disk]);
  if (r.won) {
    stopSolve();
    hush();
    setTimeout(showWin, calm() ? 0 : 500);
  }
}

function pickPeg(i) {
  if (!ui.started || ui.over || game.won) return;
  if (ui.solving) { say('info', 'Auto Solve is running. Press Stop to play yourself.'); return; }
  ui.hintMove = null;
  if (ui.selected === null) {
    if (game.pegs[i].isEmpty()) {
      reject(`Peg ${N[i]} picked as source: it has no disks`);
      say('err', REASON.empty(i));
      shake();
      renderBoard();
      return;
    }
    ui.selected = i;
    hush();
    renderBoard();
    return;
  }
  if (ui.selected === i) { ui.selected = null; renderBoard(); return; }
  const from = ui.selected;
  const before = diskRects();
  afterMove(game.move(from, i), from, i, before);
}

function hint() {
  const m = game.hint();
  if (!m) return;
  ui.selected = null;
  ui.hintMove = m;
  say('ok', `Hint: move Disk ${m.disk} from Peg ${N[m.from]} to Peg ${N[m.to]}.`, 6000);
  renderAll();
}

function undo() {
  const last = game.history.at(-1);
  if (!game.undo()) return;
  ui.selected = null;
  ui.hintMove = null;
  ui.lastOp = `Undo: ${N[last.to]}.pop() → ${last.disk}    ${N[last.from]}.push(${last.disk})`;
  say('info', `Move ${game.moves + 1} undone.`, 2500);
  renderAll();
}

function newPuzzle(disks, note) {
  stopSolve();
  closeModal();
  game.newPuzzle(disks);
  ui.rejected = [];
  ui.selected = null;
  ui.hintMove = null;
  ui.lastOp = '';
  if (note) say('info', note, 3000);
  renderAll();
}

function startSolve() {
  ui.selected = null;
  ui.hintMove = null;
  say('info', 'Auto Solve: watch the recursive solution from this position. This puzzle won\'t count as completed.', 0);
  const step = () => {
    if (ui.over || game.won) { stopSolve(); return; }
    const before = diskRects();
    const r = game.autoStep();
    if (!r) { stopSolve(); return; }
    afterMove(r, r.from, r.to, before);
  };
  ui.solving = setInterval(step, AUTO_SPEED);
  step();
  renderControls();
  renderBoard();
}
function stopSolve() {
  if (!ui.solving) return;
  clearInterval(ui.solving);
  ui.solving = null;
  if (!game.won && !ui.over) say('info', 'Auto Solve stopped. Your turn!', 3000);
  renderControls();
  renderBoard();
}

/* ---------------- timer ---------------- */
function start() {
  ui.started = true;
  ui.timer = createTimer(ui.total, {
    onTick: (left) => renderClock(left),
    onAlert: (kind) => {
      ui.alert = kind === 'warn'
        ? { kind: 'warn', text: '5 minutes left! Keep going.' }
        : { kind: 'danger', text: '1 minute left!' };
      clearTimeout(ui.alertTimeout);
      ui.alertTimeout = setTimeout(() => { ui.alert = null; renderToasts(); }, 8000);
      renderToasts();
    },
    onEnd: timeUp,
  });
  ui.timer.start();
  say('info', 'Go! Click a peg to pick up its top disk.', 3000);
  renderAll();
}

function timeUp() {
  ui.over = true;
  stopSolve();
  learn.lock();
  closeDrawer();
  ui.selected = null;
  ui.alert = null;
  hush();
  renderAll();
  const s = game.stats;
  openModal(`
    <h2 id="modal-title">Time's up!</h2>
    <table>
      <tr><td>Challenge time</td><td>${ui.total / 60} min</td></tr>
      <tr><td>Puzzles completed</td><td>${s.solved}</td></tr>
      <tr><td>Levels cleared</td><td>${s.cleared.length ? s.cleared.sort().map((n) => `${n} disks`).join(', ') : 'none'}</td></tr>
      <tr><td>Total moves</td><td>${s.totalMoves}</td></tr>
      <tr><td>Hints used</td><td>${s.hints}</td></tr>
      <tr><td>Auto Solve used</td><td>${s.autoSolves}</td></tr>
    </table>
    <div class="row"><button class="btn primary" type="button" data-act="again">Play again</button></div>`, 'timeup');
}

function playAgain() {
  ui.timer?.stop();
  game = new Game(3);
  Object.assign(ui, { rejected: [], timer: null, started: false, over: false, selected: null, hintMove: null, lastOp: '', msg: null, alert: null });
  learn.unlock();
  closeModal();
  renderToasts();
  renderAll();
  $('btn-start').focus();
}

/* ---------------- popups and drawer ---------------- */
function openModal(html, kind = '') {
  $('modal').className = `modal ${kind}`;
  $('modal').innerHTML = html;
  $('overlay').hidden = false;
  $('modal').querySelector('button')?.focus();
}
function closeModal() { $('overlay').hidden = true; }

function showWin() {
  if (ui.over) return;
  const stars = game.stars();
  const next = game.disks < 5 && !game.autoUsed;
  openModal(`
    <h2 id="modal-title">${game.autoUsed ? 'Auto-solved' : 'Solved!'}</h2>
    <div class="stars" aria-label="${stars} of 3 stars">${[1, 2, 3].map((k) => `<span class="${k <= stars ? '' : 'off'}">${ico('star')}</span>`).join('')}</div>
    <p>${game.autoUsed
      ? 'Auto Solve finished this one, so it doesn\'t count. Try it yourself!'
      : `You used <b>${game.moves}</b> moves. The minimum is <b>${game.minMoves}</b> (2<sup>${game.disks}</sup> − 1)${game.moves === game.minMoves ? '. Perfect!' : '.'}`}</p>
    <div class="row">
      ${next ? `<button class="btn primary" type="button" data-level="${game.disks + 1}">Next: ${game.disks + 1} disks</button>` : ''}
      <button class="btn ${next ? '' : 'primary'}" type="button" data-act="restart">Play this level again</button>
      <button class="btn" type="button" data-act="close">Close</button>
    </div>`);
}

function openDrawer(tab = 'learn') {
  setTab(tab);
  $('drawer').classList.add('open');
  $('drawer').inert = false;
  $('btn-learn').setAttribute('aria-expanded', 'true');
  $(`tab-${tab}`).focus();
}
function closeDrawer() {
  $('drawer').classList.remove('open');
  $('drawer').inert = true;
  $('btn-learn').setAttribute('aria-expanded', 'false');
}
function setTab(tab) {
  for (const t of ['learn', 'history']) {
    $(`tab-${t}`).setAttribute('aria-selected', String(t === tab));
    $(`panel-${t}`).hidden = t !== tab;
  }
}

/* ---------------- events ---------------- */
$('btn-hint').innerHTML = `${ico('bulb')}Hint`;
$('btn-undo').innerHTML = `${ico('undo')}Undo`;
$('btn-restart').innerHTML = `${ico('restart')}Restart`;
$('btn-learn').innerHTML = `${ico('book')}Learn`;

$('btn-start').addEventListener('click', start);
$('btn-hint').addEventListener('click', hint);
$('btn-undo').addEventListener('click', undo);
$('btn-restart').addEventListener('click', () => newPuzzle(game.disks, 'Puzzle restarted. The clock keeps running.'));
$('btn-solve').addEventListener('click', () => (ui.solving ? stopSolve() : startSolve()));
$('btn-learn').addEventListener('click', () => ($('drawer').classList.contains('open') ? closeDrawer() : openDrawer('learn')));
$('btn-close').addEventListener('click', closeDrawer);
$('tab-learn').addEventListener('click', () => setTab('learn'));
$('tab-history').addEventListener('click', () => setTab('history'));

document.addEventListener('click', (e) => {
  const peg = e.target.closest('[data-peg]');
  if (peg) return pickPeg(Number(peg.dataset.peg));
  const lvl = e.target.closest('[data-level]');
  if (lvl && !ui.over) return newPuzzle(Number(lvl.dataset.level), `${lvl.dataset.level} disks. Minimum ${2 ** lvl.dataset.level - 1} moves.`);
  const mins = e.target.closest('[data-mins]');
  if (mins && !ui.started) { ui.total = Number(mins.dataset.mins) * 60; renderReady(); renderClock(); return; }
  const act = e.target.closest('[data-act]');
  if (!act) return;
  const a = act.dataset.act;
  if (a === 'history') openDrawer('history');
  if (a === 'restart') newPuzzle(game.disks);
  if (a === 'close') closeModal();
  if (a === 'again') playAgain();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('overlay').hidden && !ui.over) closeModal();
    else if ($('drawer').classList.contains('open')) closeDrawer();
    return;
  }
  const typing = e.target instanceof Element && e.target.closest('input, textarea, select');
  if (!$('overlay').hidden || typing || e.metaKey || e.ctrlKey || e.altKey) return;
  const i = { 1: 0, 2: 1, 3: 2, a: 0, b: 1, c: 2 }[e.key.toLowerCase()];
  if (i !== undefined) pickPeg(i);
});

// ---- PROTOTYPE switcher and C's light/dark button ----
function drawThemeButton() {
  let b = document.getElementById('themebtn');
  if (variant !== 'C' && variant !== 'D') { b?.remove(); return; }
  if (!b) {
    b = document.createElement('button'); b.id = 'themebtn'; b.type = 'button'; b.className = 'themebtn';
    if (variant === 'D') { document.querySelector('.hud').append(b); b.classList.add('corner'); } else $('chips').after(b);
    b.onclick = () => { theme = theme === 'light' ? 'dark' : 'light'; applyVariant(); drawThemeButton(); };
  }
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const moon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${theme === 'light' ? moon : sun}</svg>`;
  b.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
}
function goVariant(step) {
  const keys = Object.keys(VARIANTS);
  variant = keys[(keys.indexOf(variant) + step + keys.length) % keys.length];
  theme = variant === 'A' ? 'dark' : 'light';
  showPractice = false;
  const u = new URL(location.href); u.searchParams.set('variant', variant); history.replaceState(null, '', u);
  document.getElementById('themebtn')?.remove();
  applyVariant(); drawThemeButton(); renderAll();
}
$('pv-prev').onclick = () => goVariant(-1);
$('pv-next').onclick = () => goVariant(1);
document.addEventListener('keydown', (e) => {
  if (e.target instanceof Element && e.target.closest('input, textarea, select')) return;
  if (e.key === 'ArrowLeft') goVariant(-1);
  if (e.key === 'ArrowRight') goVariant(1);
});
applyVariant(); drawThemeButton();

renderAll();
