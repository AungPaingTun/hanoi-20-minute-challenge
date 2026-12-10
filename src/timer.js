// Challenge countdown. It never pauses once started.
// Time is worked out from a deadline (not by counting ticks), so it stays
// correct even if the browser slows down a background tab.

export const WARN_AT = 5 * 60; // 05:00 left
export const DANGER_AT = 60;   // 01:00 left

// "mm:ss" from seconds.
export function format(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Which alert (if any) fires when time goes from `before` to `after` seconds left.
// The 05:00 alert only makes sense when the challenge is longer than 5 minutes.
export function alertBetween(before, after, total) {
  if (total > WARN_AT && before > WARN_AT && after <= WARN_AT && after > DANGER_AT) return 'warn';
  if (before > DANGER_AT && after <= DANGER_AT && after > 0) return 'danger';
  return null;
}

// Visual level for the clock colour.
export function level(seconds, total) {
  if (seconds <= DANGER_AT) return 'danger';
  if (seconds <= WARN_AT && total > WARN_AT) return 'warn';
  return 'ok';
}

// createTimer(totalSeconds, { onTick, onAlert, onEnd }, now)
// `now` returns the time in ms; tests can pass a fake clock.
export function createTimer(total, { onTick, onAlert, onEnd } = {}, now = () => Date.now()) {
  let deadline = null;
  let left = total;
  let id = null;

  function tick() {
    const before = left;
    left = Math.max(0, (deadline - now()) / 1000);
    const alert = alertBetween(before, left, total);
    if (alert && onAlert) onAlert(alert);
    if (onTick) onTick(left);
    if (left <= 0) {
      clearInterval(id);
      id = null;
      if (onEnd) onEnd();
    }
  }

  return {
    start() {
      if (deadline !== null) return; // already started; there is no pause or restart
      deadline = now() + total * 1000;
      id = setInterval(tick, 250);
    },
    tick, // exposed for tests
    remaining: () => left,
    started: () => deadline !== null,
    stop() { clearInterval(id); id = null; }, // only for leaving the page / tests
  };
}
