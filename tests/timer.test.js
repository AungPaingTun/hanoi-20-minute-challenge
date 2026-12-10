import { test } from 'node:test';
import assert from 'node:assert/strict';
import { format, alertBetween, level, createTimer } from '../src/timer.js';

test('format shows mm:ss', () => {
  assert.equal(format(1200), '20:00');
  assert.equal(format(299.2), '05:00');
  assert.equal(format(0), '00:00');
});

test('alerts fire once at 05:00 and 01:00', () => {
  assert.equal(alertBetween(301, 300, 1200), 'warn');
  assert.equal(alertBetween(300, 299, 1200), null);
  assert.equal(alertBetween(61, 60, 1200), 'danger');
  assert.equal(alertBetween(500, 400, 1200), null);
});

test('a 5-minute challenge skips the 05:00 alert', () => {
  assert.equal(alertBetween(300, 299, 300), null);
  assert.equal(level(299, 300), 'ok');
  assert.equal(level(30, 300), 'danger');
});

test('TC-03: timer counts from a deadline and ends at 00:00', () => {
  let t = 0;
  const alerts = [];
  let ended = false;
  const timer = createTimer(600, { onAlert: (a) => alerts.push(a), onEnd: () => { ended = true; } }, () => t);
  timer.start();
  t = 301_000; timer.tick();          // 299 s left
  assert.deepEqual(alerts, ['warn']);
  t = 541_000; timer.tick();          // 59 s left
  assert.deepEqual(alerts, ['warn', 'danger']);
  t = 600_000; timer.tick();
  assert.equal(timer.remaining(), 0);
  assert.equal(ended, true);
  timer.stop();
});

test('start twice does not restart the clock (no pause, no reset)', () => {
  let t = 0;
  const timer = createTimer(1200, {}, () => t);
  timer.start();
  t = 10_000; timer.start(); timer.tick();
  assert.equal(timer.remaining(), 1190);
  timer.stop();
});
