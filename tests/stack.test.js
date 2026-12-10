// Tests for the Stack class (src/stack.js).
// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Stack } from '../src/stack.js';

test('a new stack is empty', () => {
  const s = new Stack();
  assert.equal(s.isEmpty(), true);
  assert.equal(s.size(), 0);
});

test('push adds to the top, peek looks at the top without removing it', () => {
  const s = new Stack();
  s.push(3);
  s.push(2);
  s.push(1);
  assert.equal(s.peek(), 1);
  assert.equal(s.size(), 3);   // peek did not remove anything
  assert.equal(s.isEmpty(), false);
});

test('pop removes and returns the top: Last In, First Out', () => {
  const s = new Stack();
  s.push(3);
  s.push(2);
  s.push(1);
  assert.equal(s.pop(), 1);
  assert.equal(s.pop(), 2);
  assert.equal(s.pop(), 3);
  assert.equal(s.isEmpty(), true);
});

test('pop on an empty stack throws an error', () => {
  const s = new Stack();
  assert.throws(() => s.pop(), /empty/i);
});

test('peek on an empty stack throws an error', () => {
  const s = new Stack();
  assert.throws(() => s.peek(), /empty/i);
});

test('toArray lists bottom to top, and changing it does not change the stack', () => {
  const s = new Stack();
  s.push(3);
  s.push(2);
  s.push(1);
  const arr = s.toArray();
  assert.deepEqual(arr, [3, 2, 1]);
  arr.pop();                     // change the copy...
  assert.equal(s.size(), 3);     // ...the real stack is untouched
});
