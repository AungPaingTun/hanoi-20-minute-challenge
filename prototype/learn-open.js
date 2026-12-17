// PROTOTYPE ONLY (branch prototype/learn-open): ?opt=A|B|C, arrow keys or the pink bar switch. ?bar=0 hides the bar.
const OPTS = { A: 'Learn docked right', B: 'Drawer opens by itself', C: 'Learn in left sidebar' };
const keys = Object.keys(OPTS);
const params = new URLSearchParams(location.search);
const cur = keys.includes(params.get('opt')) ? params.get('opt') : 'A';
document.documentElement.dataset.opt = cur;
const go = (s) => { params.set('opt', keys[(keys.indexOf(cur) + s + 3) % 3]); location.search = params.toString(); };
addEventListener('load', () => {
  const app = document.querySelector('.app'), drawer = document.getElementById('drawer');
  if (cur === 'A') app.appendChild(drawer);
  if (cur === 'C') document.querySelector('.controls').appendChild(drawer);
  document.getElementById('btn-learn').click(); // open Learn on load
  document.getElementById('btn-start').focus();
  if (params.get('bar') === '0') return;
  const bar = document.createElement('div');
  bar.className = 'proto-bar';
  bar.innerHTML = `<button type="button" aria-label="Previous">&larr;</button><span>${cur} (${OPTS[cur]})</span><button type="button" aria-label="Next">&rarr;</button>`;
  const [p, n] = bar.querySelectorAll('button'); p.onclick = () => go(-1); n.onclick = () => go(1);
  document.body.appendChild(bar);
});
addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
