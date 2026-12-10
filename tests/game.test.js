import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';

test('start: all disks on peg A, biggest at the bottom', () => {
  const g = new Game(3);
  assert.deepEqual(g.pegArrays(), [[3, 2, 1], [], []]);
  assert.equal(g.minMoves, 7);
});

test('TC-01: empty source peg is rejected and not counted', () => {
  const g = new Game(3);
  assert.deepEqual(g.move(1, 2), { ok: false, reason: 'empty', disk: null, onto: null });
  assert.equal(g.moves, 0);
});

test('TC-02: bigger disk onto smaller is blocked, counter unchanged', () => {
  const g = new Game(3);
  g.move(0, 2); // disk 1 to C
  const r = g.move(0, 2); // disk 2 onto disk 1
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'bigger-on-smaller');
  assert.equal(r.disk, 2);
  assert.equal(r.onto, 1);
  assert.equal(g.moves, 1);
  assert.deepEqual(g.pegArrays(), [[3, 2], [], [1]]);
});

test('TC-04: undo after 5 moves goes back to the move-4 state', () => {
  const g = new Game(4);
  const seq = [[0, 1], [0, 2], [1, 2], [0, 1], [2, 0]];
  const states = [];
  for (const [f, t] of seq) { g.move(f, t); states.push(JSON.stringify(g.pegArrays())); }
  assert.equal(g.moves, 5);
  assert.equal(g.undo(), true);
  assert.equal(g.moves, 4);
  assert.equal(JSON.stringify(g.pegArrays()), states[3]);
  assert.equal(g.history.length, 4);
});

test('perfect solve: won, 3 stars, counted in stats', () => {
  const g = new Game(3);
  for (const [f, t] of [[0, 2], [0, 1], [2, 1], [0, 2], [1, 0], [1, 2], [0, 2]]) g.move(f, t);
  assert.equal(g.won, true);
  assert.equal(g.stars(), 3);
  assert.equal(g.stats.solved, 1);
  assert.deepEqual(g.stats.cleared, [3]);
  assert.equal(g.stats.totalMoves, 7);
  assert.equal(g.undo(), false, 'no undo after a win');
});

test('auto solve: finishes, does not count, auto moves left out of total', () => {
  const g = new Game(3);
  g.move(0, 1); // one move by the player
  while (!g.won) assert.ok(g.autoStep().ok);
  assert.deepEqual(g.pegArrays(), [[], [], [3, 2, 1]]);
  assert.equal(g.stars(), 0);
  assert.equal(g.stats.solved, 0);
  assert.equal(g.stats.autoSolves, 1);
  assert.equal(g.stats.totalMoves, 1);
});

test('hint gives the best next move and is counted', () => {
  const g = new Game(3);
  assert.deepEqual(g.hint(), { disk: 1, from: 0, to: 2 });
  assert.equal(g.stats.hints, 1);
});

test('stats carry over to the next puzzle', () => {
  const g = new Game(3);
  g.move(0, 2);
  g.newPuzzle(4);
  assert.deepEqual(g.pegArrays(), [[4, 3, 2, 1], [], []]);
  assert.equal(g.moves, 0);
  assert.equal(g.stats.totalMoves, 1);
});

test('TC-02: rejected moves are logged (not counted) and cleared by a new puzzle', () => {
  const g = new Game(3);
  g.rejectSource(1);  // click empty Peg B as the source
  g.move(0, 2);       // disk 1 to C (valid)
  g.move(0, 2);       // disk 2 onto disk 1 (rejected)
  g.move(0, 0);       // same peg: not an attempt, not logged
  assert.equal(g.moves, 1);
  assert.deepEqual(g.rejected, [
    { after: 0, reason: 'empty', from: 1, to: null, disk: null, onto: null },
    { after: 1, reason: 'bigger-on-smaller', from: 0, to: 2, disk: 2, onto: 1 },
  ]);
  g.newPuzzle(4);
  assert.deepEqual(g.rejected, []);
});
