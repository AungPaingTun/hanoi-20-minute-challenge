// Game rules: one puzzle at a time, plus totals for the whole challenge.
// No screen code here, so it can be tested with `node --test`.
import { Stack } from './stack.js';
import { minMoves, nextMove } from './solver.js';

export const PEG_NAMES = ['A', 'B', 'C'];
export const PEG_ROLES = ['Source', 'Spare', 'Target'];
export const TARGET = 2;

export class Game {
  constructor(disks = 3) {
    // Totals for the whole challenge (shown in the Time's up summary).
    this.stats = { solved: 0, cleared: [], totalMoves: 0, hints: 0, autoSolves: 0 };
    this.newPuzzle(disks);
  }

  // Start a fresh puzzle with `disks` disks, all on peg A.
  newPuzzle(disks = this.disks) {
    if (![3, 4, 5].includes(disks)) throw new Error('Disks must be 3, 4 or 5');
    this.disks = disks;
    this.pegs = [new Stack(), new Stack(), new Stack()];
    for (let d = disks; d >= 1; d--) this.pegs[0].push(d); // biggest at the bottom
    this.moves = 0;
    this.history = [];   // { disk, from, to, auto }
    this.rejected = [];  // illegal attempts in this puzzle, never counted (brief TC-02)
    this.won = false;
    this.autoUsed = false;
  }

  get minMoves() {
    return minMoves(this.disks);
  }

  // Plain copy of the pegs, e.g. [[3, 2], [1], []].
  pegArrays() {
    return this.pegs.map((p) => p.toArray());
  }

  // Can the top disk of `from` go onto `to`? Returns null if yes, or a reason code.
  check(from, to) {
    if (this.won) return 'won';
    if (from === to) return 'same-peg';
    if (this.pegs[from].isEmpty()) return 'empty';
    const disk = this.pegs[from].peek();
    if (!this.pegs[to].isEmpty() && this.pegs[to].peek() < disk) return 'bigger-on-smaller';
    return null;
  }

  // Picking an empty peg as the source: rejected before a target is chosen.
  rejectSource(peg) {
    this.rejected.push({ after: this.moves, reason: 'empty', from: peg, to: null, disk: null, onto: null });
  }

  // Try a move. Invalid moves change nothing and are not counted, but they are logged in `rejected`
  // (except picking the same peg twice or moving after the win, which are not attempts).
  // Returns { ok: true, disk, won } or { ok: false, reason, disk, onto }.
  move(from, to, auto = false) {
    const reason = this.check(from, to);
    if (reason) {
      const r = {
        ok: false,
        reason,
        disk: this.pegs[from].isEmpty() ? null : this.pegs[from].peek(),
        onto: this.pegs[to].isEmpty() ? null : this.pegs[to].peek(),
      };
      if (reason === 'empty' || reason === 'bigger-on-smaller') {
        this.rejected.push({ after: this.moves, reason, from, to, disk: r.disk, onto: r.onto });
      }
      return r;
    }
    const disk = this.pegs[from].pop();
    this.pegs[to].push(disk);
    this.moves++;
    if (!auto) this.stats.totalMoves++;
    this.history.push({ disk, from, to, auto });

    if (this.pegs[TARGET].size() === this.disks) {
      this.won = true;
      if (!this.autoUsed) {
        this.stats.solved++;
        if (!this.stats.cleared.includes(this.disks)) this.stats.cleared.push(this.disks);
      }
    }
    return { ok: true, disk, won: this.won };
  }

  // Take back the last move. Not allowed after the puzzle is solved.
  undo() {
    if (this.won || this.history.length === 0) return false;
    const last = this.history.pop();
    this.pegs[last.to].pop();
    this.pegs[last.from].push(last.disk);
    this.moves--;
    if (!last.auto) this.stats.totalMoves--;
    return true;
  }

  // Best next move from the current position (counts as a hint).
  hint() {
    if (this.won) return null;
    const m = nextMove(this.pegArrays(), this.disks, TARGET);
    if (m) this.stats.hints++;
    return m;
  }

  // One step of Auto Solve. Marks the puzzle as auto-solved (it won't count).
  autoStep() {
    if (this.won) return null;
    const m = nextMove(this.pegArrays(), this.disks, TARGET);
    if (!m) return null;
    if (!this.autoUsed) {
      this.autoUsed = true;
      this.stats.autoSolves++;
    }
    return { ...this.move(m.from, m.to, true), from: m.from, to: m.to };
  }

  // Stars for a solved puzzle: 3 = perfect, 2 = up to 1.5x the minimum, 1 = more.
  stars() {
    if (!this.won || this.autoUsed) return 0;
    if (this.moves === this.minMoves) return 3;
    return this.moves <= this.minMoves * 1.5 ? 2 : 1;
  }
}
