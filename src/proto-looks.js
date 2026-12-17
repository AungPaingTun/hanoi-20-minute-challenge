// PROTOTYPE ONLY (branch prototype/look): picks a look from ?look=A|B|C and shows a switcher bar.
// Left/right arrow keys also switch. Throw away after picking.
const LOOKS = { A: 'Graph-paper notebook', B: 'Wooden toy', C: 'Swiss poster' };
const keys = Object.keys(LOOKS);
const params = new URLSearchParams(location.search);
const cur = keys.includes(params.get('look')) ? params.get('look') : 'A';
document.documentElement.classList.add('light');
document.documentElement.dataset.look = cur;

const fonts = document.createElement('link');
fonts.rel = 'stylesheet';
fonts.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=IBM+Plex+Sans:wght@400;600;700&family=Fraunces:ital,wght@0,600;0,700;1,600&family=Source+Sans+3:wght@400;600;700&family=Archivo:wght@500;700;800;900&display=swap';
document.head.appendChild(fonts);

function go(step) {
  const next = keys[(keys.indexOf(cur) + step + keys.length) % keys.length];
  params.set('look', next);
  location.search = params.toString();
}
addEventListener('DOMContentLoaded', () => {
  if (params.get('bar') === '0') return; // ?bar=0 hides the bar for screenshots
  const bar = document.createElement('div');
  bar.className = 'proto-bar';
  bar.innerHTML = `<button type="button" aria-label="Previous look">&larr;</button><span>${cur} (${LOOKS[cur]})</span><button type="button" aria-label="Next look">&rarr;</button>`;
  const [prev, next] = bar.querySelectorAll('button');
  prev.onclick = () => go(-1);
  next.onclick = () => go(1);
  document.body.appendChild(bar);
});
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea, [contenteditable]')) return;
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});
