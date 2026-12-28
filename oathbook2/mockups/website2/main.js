// Mock-up only: three looks for the same four screens. Nothing is rolled or saved here.
import { HEROES } from './data.js';
import alive from './alive.js';
import clash from './clash.js';
import cards from './cards.js';
const LOOKS = { alive, clash, cards }, NAME = { alive: 'Alive', clash: 'Clash', cards: 'Cards' }, app = document.getElementById('app'), pick = document.getElementById('pick');
export const st = { look: 'alive', at: 'home', hero: 0, tale: 0 };
let timer = 0;
const tall = () => app.clientHeight > app.clientWidth;
const film = (name, wide) => { const f = `film/${name}${!wide && tall() ? '-p' : ''}`; return `<video class="film" muted loop autoplay playsinline poster="${f}.jpg" src="${f}.mp4"></video>`; };
const fig = (h, k) => `<i class="fig" style="--k:${k};background-image:url(img/${h.id}.png)"></i>`, face = n => `<img src="img/${n}.png" alt="">`;
function draw(how = '') {
  clearInterval(timer); document.body.className = st.look; pick.innerHTML = Object.keys(LOOKS).map((k, i) => `<button data-look="${k}" aria-pressed="${k === st.look}">${i + 1}. ${NAME[k]}</button>`).join('');
  const L = LOOKS[st.look], h = HEROES[st.hero]; app.innerHTML = `<section class="scr ${st.at} ${how}" style="--c:${h.col}">${L[st.at]({ st, h, film, fig, face, tall: tall() })}</section>`; app.querySelectorAll('video').forEach(v => { v.muted = true; v.play?.().catch(() => {}); });
  if (L.every && st.at === 'home' && !matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setInterval(() => { st.hero = (st.hero + 1) % 4; draw('next'); }, L.every);
}
const route = () => { const [l, a] = location.hash.slice(1).split('-'); if (LOOKS[l]) { st.look = l; st.at = LOOKS[l][a] ? a : 'home'; } if (st.at === 'fight') st.hero = 0; draw('enter'); }, go = (l, a) => { const to = `#${l}-${a}`; if (location.hash === to) route(); else location.hash = to; };
const turn = d => { if (st.at === 'hero') { st.hero = (st.hero + d + 4) % 4; draw(d > 0 ? 'next' : 'prev'); } else if (st.at === 'home' && st.look === 'alive') { st.tale = (st.tale + d + 3) % 3; draw(d > 0 ? 'next' : 'prev'); } };
const strike = b => { const s = app.firstElementChild, n = b.dataset.act; s.querySelector('.pop')?.remove(); b.classList.remove('played'); void b.offsetWidth; b.classList.add('played'); const f = s.querySelector('.stagefilm') || s; f.classList.remove('shake'); void f.offsetWidth; if (n === 'Attack' || n === 'Powers') f.classList.add('shake'); const p = document.createElement('b'); p.className = 'pop'; p.textContent = { Attack: '14', Powers: '28' }[n] || n; s.append(p); setTimeout(() => p.remove(), 1300); };
app.addEventListener('click', e => { const q = s => e.target.closest(s); let b; if ((b = q('[data-turn]'))) return turn(+b.dataset.turn); if ((b = q('[data-hero]'))) { st.hero = +b.dataset.hero; if (st.at === 'hero') return draw('next'); return go(st.look, 'hero'); } if ((b = q('[data-act]'))) return strike(b); if ((b = q('[data-flip]'))) return b.classList.toggle('back'); if ((b = q('[data-go]'))) { const on = () => go(st.look, b.dataset.go); if (b.dataset.fly != null) { b.classList.add('played'); return setTimeout(on, 380); } return on(); } if ((b = q('.fig'))) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 750); } });
pick.addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (b) go(b.dataset.look, st.at); });
let x0 = null; app.addEventListener('pointerdown', e => { x0 = e.clientX; }); app.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) turn(e.clientX < x0 ? 1 : -1); x0 = null; }); addEventListener('keydown', e => { if (e.target.matches?.('input')) return; if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
// cards lean towards the finger
app.addEventListener('pointermove', e => { const r = app.getBoundingClientRect(); app.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); app.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
addEventListener('hashchange', route); let was = tall(); addEventListener('resize', () => { if (tall() !== was) { was = tall(); draw(); } }); route();
