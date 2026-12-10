import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, minMoves, nextMove } from '../src/solver.js';

const name = (m) => `Disk ${m.disk}: ${'ABC'[m.from]}→${'ABC'[m.to]}`;

test('3 disks: the 7-step solution from the brief', () => {
  assert.deepEqual(solve(3).map(name), [
    'Disk 1: A→C', 'Disk 2: A→B', 'Disk 1: C→B', 'Disk 3: A→C',
    'Disk 1: B→A', 'Disk 2: B→C', 'Disk 1: A→C',
  ]);
});

test('solve(n) uses exactly 2^n - 1 moves for n = 1..5', () => {
  for (let n = 1; n <= 5; n++) {
    assert.equal(solve(n).length, minMoves(n));
    assert.equal(minMoves(n), 2 ** n - 1);
  }
});

test('nextMove from the start follows the optimal solution', () => {
  assert.deepEqual(nextMove([[3, 2, 1], [], []], 3), { disk: 1, from: 0, to: 2 });
});

test('nextMove from a non-optimal position still reaches the goal (5 disks)', () => {
  const pegs = [[5, 4, 3, 2], [1], []]; // player made a "wrong" first move
  let steps = 0;
  for (let m; (m = nextMove(pegs, 5)); steps++) {
    const d = pegs[m.from].pop();
    assert.equal(d, m.disk);
    const top = pegs[m.to].at(-1);
    assert.ok(top === undefined || top > d, 'never bigger on smaller');
    pegs[m.to].push(d);
  }
  assert.deepEqual(pegs, [[], [], [5, 4, 3, 2, 1]]);
  assert.ok(steps <= 32);
});

test('nextMove returns null when solved', () => {
  assert.equal(nextMove([[], [], [3, 2, 1]], 3), null);
});
