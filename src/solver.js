// Recursive Tower of Hanoi solver.
// Pegs are numbered 0 = A (Source), 1 = B (Spare), 2 = C (Target).

// solve(n, from, to, spare) returns the list of moves that carries
// disks 1..n from peg `from` to peg `to`.
//
// The idea (recursion):
//   1. Move the top n-1 disks out of the way, onto the spare peg.
//   2. Move the biggest disk (n) to the target peg.
//   3. Move the n-1 disks from the spare peg onto the target, on top of disk n.
// Base case: n = 0 means nothing to move.
//
// Moves: T(n) = 2·T(n-1) + 1 with T(1) = 1, so T(n) = 2^n - 1.  Time O(2^n).
export function solve(n, from = 0, to = 2, spare = 1, moves = []) {
  if (n === 0) return moves;                  // base case
  solve(n - 1, from, spare, to, moves);       // step 1
  moves.push({ disk: n, from, to });          // step 2
  solve(n - 1, spare, to, from, moves);       // step 3
  return moves;
}

// Minimum number of moves for n disks.
export function minMoves(n) {
  return 2 ** n - 1;
}

// nextMove(pegs, n, target) gives the best next move from ANY position
// (used by Hint and Auto Solve), or null when disks 1..n are already on target.
// `pegs` is an array of 3 arrays, bottom to top, e.g. [[3, 2], [1], []].
//
// Same recursion, but starting from where the disks are now:
//   - If disk n is already on the target, just solve disks 1..n-1 onto the target.
//   - Otherwise disks 1..n-1 must first go to the "other" peg; once they are there,
//     the next move is disk n itself.
export function nextMove(pegs, n, target = 2) {
  if (n === 0) return null;
  const at = pegs.findIndex((peg) => peg.includes(n));
  if (at === target) return nextMove(pegs, n - 1, target);
  const other = 3 - at - target;              // pegs are 0, 1, 2, so this is the third one
  return nextMove(pegs, n - 1, other) ?? { disk: n, from: at, to: target };
}
