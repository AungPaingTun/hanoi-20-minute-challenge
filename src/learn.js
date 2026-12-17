// Step-by-step learning mode: its own small 3-disk board, so it never
// changes the player's game. The challenge clock keeps running meanwhile.
import { solve } from './solver.js';
import { PEG_NAMES as N } from './game.js';

const STEPS = solve(3); // the 7 optimal moves

const NOTES = [
  'Goal: move the 3-disk tower from Peg A to Peg C. Recursion splits the job: move the top 2 disks out of the way, move Disk 3, then put the 2 disks back on top.',
  'Sub-problem: to move the top 2 disks from A to B, Disk 1 first goes to C, out of the way.',
  'Disk 2 can now leave A. It goes to B, the spare peg of the big problem.',
  'Disk 1 joins Disk 2 on B. The 2-disk sub-tower moved in 3 moves = 2² − 1.',
  'The biggest disk moves only once: pop() from A, push() onto C. This is the "+1" in T(n) = 2·T(n−1) + 1.',
  'Now solve the same 2-disk sub-problem again, from B to C, using A as the spare.',
  'Disk 2 lands on Disk 3: a larger disk is always under a smaller one.',
  'Done in 7 moves = 2³ − 1. Every extra disk doubles the work and adds one move.',
];

// Call tree lines; `move` links a line to the step number it performs.
const TREE = [
  { text: 'hanoi(3, A→C)' },
  { text: '├─ hanoi(2, A→B)' },
  { text: '│  ├─ hanoi(1, A→C)    move 1', move: 1 },
  { text: '│  ├─ move Disk 2      move 2', move: 2 },
  { text: '│  └─ hanoi(1, C→B)    move 3', move: 3 },
  { text: '├─ move Disk 3         move 4', move: 4 },
  { text: '└─ hanoi(2, B→C)' },
  { text: '   ├─ hanoi(1, B→A)    move 5', move: 5 },
  { text: '   ├─ move Disk 2      move 6', move: 6 },
  { text: '   └─ hanoi(1, A→C)    move 7', move: 7 },
];

function pegsAt(step) {
  const pegs = [[3, 2, 1], [], []];
  for (let i = 0; i < step; i++) {
    const m = STEPS[i];
    pegs[m.to].push(pegs[m.from].pop());
  }
  return pegs;
}

function miniBoard(pegs, last) {
  return `<div class="mini" aria-label="Demo board, watch only"><span class="demo-tag" aria-hidden="true">Demo board · watch only</span>${pegs.map((p, i) => `
    <div class="peg ${last && last.to === i ? 'hint' : ''}">
      <div class="tower"><div class="rod"></div>
        <div class="stack">${p.map((d) => `<div class="disk d${d}" style="width:${28 + (68 * d) / 3}%">${d}</div>`).join('')}</div>
        <div class="base"></div></div>
      <div class="peglabel"><b>Peg ${N[i]}</b></div>
      <code class="arr">[${p.join(', ')}]</code>
    </div>`).join('')}</div>`;
}

export function mountLearn(root) {
  let step = 0;      // 0 = start position, 7 = solved
  let auto = null;   // autoplay interval id
  let locked = false;

  function stopAuto() {
    if (auto) { clearInterval(auto); auto = null; }
  }

  function render() {
    const last = step > 0 ? STEPS[step - 1] : null;
    root.innerHTML = `
      <h2>Watch the 3-disk solution</h2>
      ${miniBoard(pegsAt(step), last)}
      <div class="stepbar">
        <button class="btn" data-l="prev" type="button" ${step === 0 || locked ? 'disabled' : ''}>Previous</button>
        <button class="btn primary" data-l="auto" type="button" ${locked ? 'disabled' : ''}>${auto ? 'Pause' : 'Autoplay'}</button>
        <button class="btn" data-l="next" type="button" ${step === 7 || locked ? 'disabled' : ''}>Next</button>
        <button class="btn" data-l="reset" type="button" ${step === 0 || locked ? 'disabled' : ''}>Reset</button>
        <span class="count">Step ${step} of 7</span>
      </div>
      <p class="note">${NOTES[step]}</p>
      ${last ? `<p class="op">Stack view: ${N[last.from]}.pop() → ${last.disk} &nbsp; ${N[last.to]}.push(${last.disk})</p>` : ''}
      <ol class="steps">${STEPS.map((m, i) => `<li class="${i === step - 1 ? 'now' : i < step - 1 ? 'done' : ''}">${i + 1}. Move Disk ${m.disk} from Peg ${N[m.from]} to Peg ${N[m.to]}</li>`).join('')}</ol>

      <h2>Recursion: the call tree</h2>
      <pre class="tree">${TREE.map((l) => (l.move === step ? `<span class="now">${l.text}</span>` : l.text)).join('\n')}</pre>
      <p>Each call <b>hanoi(n, from→to)</b> makes two smaller calls with n−1 disks, and moves one disk in between. hanoi(1) just moves one disk: that is the base case.</p>

      <h2>Why 2ⁿ − 1 moves?</h2>
      <p class="formula">T(1) = 1, &nbsp; T(n) = 2·T(n−1) + 1</p>
      <p>Moving n disks = move n−1 disks away, move 1 big disk, move n−1 disks back. So:</p>
      <p class="formula">T(1)=1 → T(2)=3 → T(3)=7 → T(4)=15 → T(5)=31 = 2ⁿ − 1</p>
      <p>The work doubles with every extra disk, so the time is O(2ⁿ).</p>

      <h2>Pegs are stacks</h2>
      <p>Each peg is a <b>Stack</b>: you can only touch the top disk (Last In, First Out). One move is always <span class="op">pop()</span> from one peg, then <span class="op">push()</span> onto another. <span class="op">peek()</span> checks the top disk to stop a larger disk going onto a smaller one. Each of these is O(1).</p>
      <p class="note">The challenge clock keeps running while you learn.</p>`;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]');
    if (!b || locked) return;
    const a = b.dataset.l;
    if (a === 'prev') { stopAuto(); step = Math.max(0, step - 1); }
    if (a === 'next') { stopAuto(); step = Math.min(7, step + 1); }
    if (a === 'reset') { stopAuto(); step = 0; }
    if (a === 'auto') {
      if (auto) stopAuto();
      else {
        if (step === 7) step = 0;
        auto = setInterval(() => {
          step++;
          if (step >= 7) stopAuto();
          render();
        }, 1200);
      }
    }
    render();
  });

  render();
  return {
    stop() { stopAuto(); render(); },
    lock() { locked = true; stopAuto(); render(); }, // used at 00:00
    unlock() { locked = false; step = 0; render(); },
  };
}
