/* Work: a frosted folder, the cards inside it, the rail they line up on, and the page a card grows into.
   Every part has one set of numbers. A state only names where those numbers should go, so a click in the middle of a move simply turns it round. */
(() => {
'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const root = $('.wk'), stage = $('.wk-stage'), back = $('.wk-back'), front = $('.wk-front'), glass = $('.wk-glass'), sh = $('.wk-sh'), box = $('.wk-cards'), hit = $('.wk-hit'), nav = $('.wk-nav'), [prev, next] = nav.children, all = $('.wk-all');
const N = PROJECTS.length, CW = 232, CH = 296, FW = 440, FH = 176;
let U = 0, calm = () => false, moved = () => {}, W = 0, H = 0, small = false, pad = 20, k = 1, S = 'rest', act = Math.min(N > 5 ? 2 : 1, N - 1), tl = null, dirty = true;

/* one picture, used for the card, for the flight and for the head of the page. --t runs from 0 (card) to 1 (page) */
const media = p => {
  if (p.media === 'console') return `<span class="mm mm-con"><i class="tb"><u></u><u></u><u></u></i><span class="tx">${p.lines.map(l => `<em><s>&gt;</s> autonomy ${l}</em>`).join('')}</span><img class="sc" src="${p.src}" alt="" draggable="false"></span>`;
  if (p.media === 'glasses') return `<span class="mm mm-gl"><img class="gg" src="${p.src}" alt="" draggable="false">${p.phones.map((s, i) => `<img class="ph ph${i}" src="${s}" alt="" draggable="false">`).join('')}</span>`;
  return `<span class="mm mm-ph ${p.tone}"><img src="${p.src}" alt="" draggable="false" style="--p:${p.pos}"></span>`;
};
const cards = PROJECTS.map(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wk-card ' + p.tone; b.tabIndex = -1; b.setAttribute('aria-label', `${p.name}, ${p.kind}`); b.innerHTML = `<span class="wk-in">${media(p)}<b>${p.name}</b></span>`; box.append(b); return b; });

const F = { x: 0, y: 0, s: 1, rx: 0, ry: 0, o: 0, bl: 9, sh: 1 }, C = cards.map(() => ({ x: 0, y: 0, r: 0, ry: 0, s: .5 })), R = { p: act };
/* where things belong. x is measured from the middle of the stage, y from the ground line, upwards is negative */
/* the folder is full: three cards stand in front, the next three behind them and a head taller. From the seventh on only the edges show at the back, however many there are */
const ROW = Math.min(3, N), LIFT = [110, 134, 116, 126, 112, 130], POP = [0, 9, 3, 6, 2, 8];
const row = i => { const b = i < ROW ? 0 : i < 6 ? 1 : 2, m = [ROW, Math.min(3, N - ROW), Math.min(4, N - 6)][b], j = b === 2 ? (i - 6) % m : i - ROW * b; return { b, m, q: j - (m - 1) / 2 }; };
const BUP = [0, 44, 66], FUP = [0, 74, 104];
const at = {
  rest: i => { const { b, m, q } = row(i); return { x: q * Math.min(134, [268, 272, 284][b] / Math.max(1, m - 1)) * k, y: U - (74 + POP[i % 6] + BUP[b]) * k, r: 0, ry: 0, s: .555 * k }; },
  peek: i => { const { b, q } = row(i); return { ...at.rest(i), y: at.rest(i).y - (16 + b * 9 + POP[i % 6] * .7) * k, r: q * .9 }; },
  fan: i => { const { b, m, q } = row(i), w = Math.min(small ? 118 : 146, 470 / Math.max(1, m - 1)) * (b ? 1.06 : 1); return { x: q * w * k, y: U - (LIFT[i % 6] + 8 + FUP[b] - q * q * 9) * k, r: q * (b ? 7.4 : 6), ry: 0, s: (small ? .60 : .64) * k }; },
  rail: i => { const a = slots(R.p); return { x: a.x[i], y: a.y, r: 0, ry: a.ry[i], s: a.s[i] }; },
};
/* the rail: the chosen card stands forward, the others give way just enough */
function slots(p) {
  const gap = small ? 14 : 20, tall = (H - 30) / CH, fit = (W - 138 - gap * (N - 1)) / (CW * (1 + .8 * (N - 1))), free = !small && fit >= .84;
  const big = small ? Math.min(1, (H - 74) / CH, W * .60 / CW) : Math.min(1.06, tall, free ? fit : 9), s = [], w = [], x = [], ry = []; let sum = 0;
  for (let i = 0; i < N; i++) { const d = Math.min(1, Math.abs(i - p)), e = d * d * (3 - 2 * d); s[i] = big * mix(1, .80, e); w[i] = CW * s[i]; ry[i] = -cl(i - p, -1, 1) * 3; x[i] = sum + w[i] / 2; sum += w[i] + gap; }
  sum -= gap; const j = cl(Math.floor(p), 0, N - 1), f = mix(x[j], x[Math.min(N - 1, j + 1)], cl(p - j)), dock = free ? 128 : 0, kf = free ? .22 : 1, over = p < 0 ? -p * 70 : p > N - 1 ? (N - 1 - p) * 70 : 0;
  let sh = mix(sum / 2, f, kf) - (free ? dock / 2 : 0) - over; if (free) sh = Math.min(W / 2 - dock - 4, Math.max(sum - W / 2 + 4, sh)); else if (!small && sum > W) sh = Math.min(sum - W / 2, Math.max(W / 2, sh)) - over; return { x: x.map(v => v - sh), s, ry, y: small ? -26 : -14 - Math.max(0, H - 30 - CH * big) * (free ? .42 : .5), left: -sh, free, pitch: CW * big * .9 + gap, kf };
}
const mini = () => { const a = slots(R.p); return !a.free ? { x: W / 2 - (small ? pad : 0) - all.offsetWidth - (small ? 60 : 78), y: -H + 14, s: small ? .20 : .24, rx: 0, ry: 0, o: 0, bl: 3, sh: 0 } : { x: Math.max(-W / 2 + 46, a.left - 80), y: a.y - 6, s: .235, rx: 0, ry: 0, o: 0, bl: 3, sh: 0 }; };
const home = () => ({ x: 0, y: U, s: k, rx: 0, ry: 0, o: 0, bl: 9, sh: 1 });

function paint() {
  if (!dirty) return; dirty = false; const P = 'perspective(1150px)';
  const base = `translate3d(${F.x}px,${F.y}px,0)`, tilt = `rotateX(${F.rx}deg) rotateY(${F.ry}deg) scale(${F.s})`;
  back.style.transform = `${base} ${P} ${tilt}`; front.style.transform = `${base} ${P} rotateX(${F.rx - F.o}deg) rotateY(${F.ry}deg) scale(${F.s})`;
  hit.style.transform = `translate3d(${F.x}px,${F.y}px,0) scale(${F.s < .3 * k ? Math.max(F.s, small ? .24 : .27) : F.s})`; glass.style.setProperty('--bl', F.bl + 'px'); sh.style.opacity = F.sh; sh.style.transform = `translate3d(${F.x}px,${F.y}px,0) scale(${F.s})`;
  cards.forEach((c, i) => { const q = C[i]; c.style.transform = `translate3d(${q.x}px,${q.y}px,0) ${P} rotateY(${q.ry + (S === 'rest' ? F.ry * .8 : 0)}deg) rotate(${q.r}deg) scale(${q.s})`; });
}
const touch = () => { dirty = true; };
gsap.ticker.add(paint);

function measure() {
  W = stage.clientWidth; H = stage.clientHeight; small = innerWidth < 760; pad = $('.wk').offsetLeft; k = small ? Math.min(W / 620, H / 330, 1) * 1 : Math.min(1.15, H / 392, W / 700); if (small) k = Math.min((W - 40) / FW, H / 400, 1); U = -Math.max(0, H - 322 * k) * (small ? .40 : .24);
}
const order = (rail = S === 'rail' || S === 'toRail') => cards.forEach((c, i) => { c.style.zIndex = rail ? 30 - Math.round(Math.abs(i - R.p) * 2) : [12, 6, 1][row(i).b] + i % ROW; });
const pocket = on => { front.style.zIndex = on ? 40 : 1; hit.style.zIndex = on ? 50 : 2; }; /* the cards sit inside the folder, or have left it */
function mark() { cards.forEach((c, i) => { c.classList.toggle('on', S === 'rail' && i === act); c.tabIndex = S === 'rail' && i === act ? 0 : -1; if (S === 'rail' && i === act) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }); root.dataset.s = S; const open = S === 'rail' || S === 'toRail'; for (const [b, end] of [[prev, act <= 0], [next, act >= N - 1]]) { b.tabIndex = open ? 0 : -1; b.setAttribute('aria-disabled', end); } all.tabIndex = open ? 0 : -1; all.setAttribute('aria-hidden', !open); hit.setAttribute('aria-expanded', open); hit.setAttribute('aria-label', open ? 'Put the projects back in the folder' : 'Open the project folder'); }
const snap = () => { const to = S === 'rail' || S === 'toRail'; Object.assign(F, to ? mini() : home()); C.forEach((c, i) => Object.assign(c, to ? at.rail(i) : at.rest(i))); pocket(!to); order(); touch(); paint(); };

/* rest -> open -> fan -> rail */
function openFolder(focus) {
  tl?.kill(); gsap.killTweensOf([F, R, ...C]); S = 'toRail'; hov = false; mark(); if (calm()) { S = 'rail'; snap(); mark(); if (focus) cards[act].focus({ preventScroll: true }); return; }
  const t = tl = gsap.timeline({ onUpdate: touch, onComplete() { S = 'rail'; order(); mark(); touch(); if (focus) cards[act].focus({ preventScroll: true }); } });
  const inside = front.style.zIndex !== '1', a = inside ? .98 : 0;
  if (inside) {
    t.to(F, { o: 34, rx: 2, ry: 0, y: U + 18 * k, bl: 11, duration: .62, ease: 'power3.out' }, 0);
    C.forEach((c, i) => { const f = at.fan(i), d = .08 + (row(i).b ? .02 : .12) + (i % ROW) * .06; t.to(c, { y: f.y, s: f.s, duration: .60, ease: 'back.out(1.15)' }, d).to(c, { x: f.x, r: f.r, duration: .66, ease: 'power3.out' }, d + .05); });
    C.forEach((c, i) => t.to(c, { y: at.fan(i).y - (row(i).b ? 40 : 58) * k, duration: .34, ease: 'power2.in' }, a + i * .02)); t.to(F, { y: U + 58 * k, o: 40, duration: .34, ease: 'power2.in' }, a).add(() => pocket(false), a + .34).add(() => order(true), a + .58);
  }
  const b = inside ? a + .34 : 0, m = mini(); if (!inside) order(true);
  t.to(F, { ...m, duration: .74, ease: 'power3.inOut' }, b); C.forEach((c, i) => t.to(c, { ...at.rail(i), duration: .72, ease: 'power3.out' }, b + Math.min(3, Math.abs(i - act)) * .045));
}
/* and back. The cards gather above the folder, slip in one after another, and the front closes over them */
function closeFolder(focus) {
  tl?.kill(); gsap.killTweensOf([F, R, ...C]); S = 'toRest'; mark(); const end = () => { S = 'rest'; mark(); order(); touch(); if (focus) hit.focus({ preventScroll: true }); };
  if (calm()) { S = 'rest'; snap(); return end(); }
  const out = front.style.zIndex === '1', t = tl = gsap.timeline({ onUpdate: touch, onComplete: end }), a = out ? .60 : 0;
  if (out) { t.to(F, { ...home(), y: U + 54 * k, o: 38, duration: .60, ease: 'power3.inOut' }, 0); C.forEach((c, i) => { const f = at.fan(i); t.to(c, { ...f, y: f.y - (row(i).b ? 42 : 60) * k, duration: .58, ease: 'power3.inOut' }, 0); }); t.add(() => order(false), .26).add(() => pocket(true), a); }
  C.forEach((c, i) => t.to(c, { ...at.rest(i), duration: .50, ease: 'power3.inOut' }, a + (row(i).b ? .12 : 0) + (i % ROW) * .045)); t.to(F, { ...home(), duration: .62, ease: 'power3.inOut' }, a + .10);
}
hit.addEventListener('click', e => { const k = e.detail === 0; S === 'rest' || S === 'toRest' ? openFolder(k) : closeFolder(k); });

/* hover: the folder leans, the cards rise a little */
let hov = false;
const lean = (on, e) => { if (S !== 'rest' || calm()) return; const b = hit.getBoundingClientRect(), mx = e ? cl((e.clientX - b.left) / b.width) - .5 : 0; gsap.to(F, { rx: on ? -3 : 0, ry: on ? mx * 9 : 0, o: on ? 7 : 0, bl: on ? 6.5 : 9, duration: .5, ease: 'power2.out', overwrite: true, onUpdate: touch }); if (on !== hov) { hov = on; C.forEach((c, i) => gsap.to(c, { ...at[on ? 'peek' : 'rest'](i), duration: .5, delay: on ? i * .028 : 0, ease: on ? 'back.out(1.5)' : 'power2.out', overwrite: true, onUpdate: touch })); } };
hit.addEventListener('pointerenter', e => e.pointerType === 'mouse' && lean(true, e)); hit.addEventListener('pointermove', e => e.pointerType === 'mouse' && lean(true, e)); hit.addEventListener('pointerleave', () => lean(false));
hit.addEventListener('focus', () => hit.matches(':focus-visible') && lean(true)); hit.addEventListener('blur', () => lean(false));

/* the rail: drag, swipe, arrow keys. One number, R.p, says which card is in front */
const put = () => { C.forEach((c, i) => Object.assign(c, at.rail(i))); Object.assign(F, mini()); order(); touch(); };
function go(i, d = .52) { act = cl(i, 0, N - 1); mark(); gsap.to(R, { p: act, duration: calm() ? .001 : d, ease: 'power3.out', overwrite: true, onUpdate: put, onComplete: put }); }
prev.addEventListener('click', () => S === 'rail' && go(act - 1)); next.addEventListener('click', () => S === 'rail' && go(act + 1));
const FAR = N > 8 ? 4 : 2; let D = null, slid = false, wt = 0;
stage.addEventListener('wheel', e => { if (S !== 'rail' || D || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); gsap.killTweensOf(R); R.p = cl(R.p + e.deltaX / slots(R.p).pitch, -.12, N - .88); const a = cl(Math.round(R.p), 0, N - 1); if (a !== act) { act = a; mark(); } put(); clearTimeout(wt); wt = setTimeout(() => S === 'rail' && !D && go(act, .4), 110); }, { passive: false });
stage.addEventListener('pointerdown', e => { slid = false; if (S !== 'rail' || e.button || e.target === hit || e.target.closest('.wk-nav')) return; gsap.killTweensOf(R); D = { id: e.pointerId, x: e.clientX, y: e.clientY, p: R.p, lx: e.clientX, t: performance.now(), v: 0, step: slots(R.p).pitch * (slots(R.p).free ? .62 : 1) }; });
addEventListener('pointermove', e => { if (!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x; if (!slid) { if (Math.abs(dx) < 7) return; slid = true; stage.classList.add('drag'); try { stage.setPointerCapture(D.id); } catch {} } const t = performance.now(); if (t > D.t) { D.v = mix(D.v, (e.clientX - D.lx) / (t - D.t), .4); D.t = t; D.lx = e.clientX; } const p = D.p - dx / D.step; R.p = p < 0 ? p * .35 : p > N - 1 ? N - 1 + (p - N + 1) * .35 : p; const a = cl(Math.round(R.p), 0, N - 1); if (a !== act) { act = a; mark(); } put(); });
const drop = e => { if (!D || e.pointerId !== D.id) return; const g = D; D = null; stage.classList.remove('drag'); if (!slid) return go(act); const v = e.type === 'pointerup' && performance.now() - g.t < 80 ? g.v : 0; go(cl(Math.round(R.p - cl(v * 170 / g.step, -FAR + 1, FAR - 1)), Math.round(g.p) - FAR, Math.round(g.p) + FAR)); setTimeout(() => { slid = false; }, 0); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
cards.forEach((c, i) => { c.addEventListener('dragstart', e => e.preventDefault()); c.addEventListener('click', e => { if (slid) { e.preventDefault(); return; } if (S === 'rail') show(i); }); });
stage.addEventListener('keydown', e => { if (S !== 'rail') return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(act + d); cards[act].focus({ preventScroll: true }); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : N - 1); cards[act].focus({ preventScroll: true }); } else if (e.key === 'Escape') closeFolder(true); });

/* ---------- the page of a project. The picture of the card is the picture of the page ---------- */
const wd = $('.wd'), bg = $('.wd-bg'), sc = $('.wd-sc'), xb = $('.wd-x'), main = $('main');
/* coming back must not move the page: the place is kept here, not left to the browser */
let Y = 0; const keep = () => { if (cur === null && !L) Y = scrollY; try { history.scrollRestoration = 'manual'; } catch {} }, hold = () => { if (Math.abs(scrollY - Y) > 1) scrollTo({ top: Y, behavior: 'instant' }); };
let cur = null, dt = null, fly = null, pushed = false, wantBack = 0;
const ext = '<svg class="ex" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 5H6.500A2.500 2.500 0 0 0 4 7.500v10A2.500 2.500 0 0 0 6.500 20h10a2.500 2.500 0 0 0 2.500-2.500v-4"/><path class="mv" d="M14.500 4H20v5.500M20 4l-8.500 8.500"/></svg>', gh = `<svg class="gh" viewBox="${ICONS.github.vb}" aria-hidden="true">${ICONS.github.p.map(d => `<path d="${d}"/>`).join('')}</svg>`;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>', esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = p => `<article class="wd-in"><div class="wd-m" data-k="${p.media}">${media(p)}${p.compare ? `<div class="cmp2"><img src="${p.compare}" alt="Cycles render" style="--p:50% 50%"><input type="range" min="0" max="100" value="50" aria-label="Compare the Cycles render with the local AI result"><hr><span>Cycles</span><span>Local AI</span></div>` : ''}</div>
<div class="wd-g"><div class="wd-l"><h3 id="wd-t">${p.name}</h3><p lang="ko">${esc(p.about)}</p>${p.links.length ? `<div class="wd-a">${p.links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener" class="${l[0] === 'GitHub' ? 'line' : 'full'}">${l[0] === 'GitHub' ? gh : ext}<span>${l[0]}</span></a>`).join('')}</div>` : ''}</div>
<dl>${p.facts.map(f => `<div><dt>${f[0]}</dt><dd lang="ko">${Array.isArray(f[1]) ? `<ul>${f[1].map(s => `<li>${s}</li>`).join('')}</ul>` : esc(f[1])}</dd></div>`).join('')}</dl></div>
${p.more.length ? `<div class="wd-more n${p.more.length}">${p.more.map(m => `<img src="${m}" alt="${p.name} screen">`).join('')}</div>` : ''}${p.note ? `<p class="wd-note" lang="ko">${esc(p.note)}</p>` : ''}</article>`;
const rect = e => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
const put2 = (e, r) => { for (const q in r) e.style[q] = r[q] + 'px'; };
/* numbers from N on are the apps of the gallery that have a page of their own: the same page, only it starts from a thumbnail */
const XT = APPS.filter(a => a.page), P = i => i < N ? PROJECTS[i] : XT[i - N].page, ap = i => Apps.el(XT[i - N].name), out = i => i >= N;
const src = i => out(i) ? ap(i).a : L ? L.li[i].firstChild : cards[i], cardRect = i => rect(out(i) ? ap(i).a : $('.wk-in', src(i))), rad = i => out(i) ? 20 : 16 * cardRect(i).width / (CW - 12), under = i => out(i) ? $('.aps') : L ? wlg : box, free = v => { main.inert = v || !!L; $('.totop').inert = v || !!L; wl.inert = v && !!L; document.body.classList.toggle('lock', v || !!L); };
const parts = () => $$('.wd-l>p,.wd-a,.wd-in dl>div,.wd-more,.wd-note', sc);
function makeFly(p, r, t) { const f = document.createElement('div'); f.className = 'wd-fly'; f.innerHTML = media(p); f.style.setProperty('--t', t); put2(f, r); wd.append(f); return f; }
/* the name travels too: from the top of the card to the heading */
function nameFly(i, h) { const b = out(i) ? $('b', ap(i).li) : $('b', src(i)), n = document.createElement('div'); n.className = 'wd-name'; n.textContent = P(i).name; wd.append(n); const cs = getComputedStyle(h); n.style.fontSize = cs.fontSize; n.style.letterSpacing = cs.letterSpacing; const nr = rect(n), a = rect(b), z = rect(h); if (out(i)) requestAnimationFrame(() => { if (cur === i) b.style.visibility = 'hidden'; }); return { n, from: { x: a.left, y: a.top, scale: a.width / nr.width, color: getComputedStyle(b).color }, to: { x: z.left, y: z.top + (z.height - nr.height) / 2, scale: 1, color: '#111318' } }; }
function show(i, quick) {
  if (cur !== null) return; keep(); cur = i; const p = P(i); if (i !== act && !out(i)) { act = i; gsap.killTweensOf(R); }
  const A = quick || calm() ? null : cardRect(i); sc.innerHTML = page(p); wd.hidden = false; sc.scrollTop = 0; free(true);
  const m = $('.wd-m', sc), inp = $('input', m); m.style.setProperty('--t', 1); if (inp) inp.oninput = () => m.style.setProperty('--x', inp.value + '%');
  try { history.pushState({ wk: p.id }, '', '#' + p.id); pushed = true; } catch { pushed = false; }
  if (!A) { gsap.set([bg, xb], { clearProps: 'all' }); m.classList.add('done'); if (S === 'rail' && !out(i)) { R.p = i; put(); mark(); } xb.focus({ preventScroll: true }); return; }
  const z = rect(m), h = $('h3', sc), nf = nameFly(i, h); fly = makeFly(p, A, 0); fly.style.borderRadius = rad(i) + 'px'; const card = src(i), bx = under(i); m.style.visibility = h.style.visibility = 'hidden'; card.style.visibility = 'hidden'; const ps = parts();
  gsap.set(ps, { opacity: 0 }); gsap.set(xb, { opacity: 0 });
  dt = gsap.timeline({ onComplete() { fly?.remove(); fly = null; nf.n.remove(); m.style.visibility = h.style.visibility = ''; m.classList.add('done'); card.style.visibility = ''; if (S === 'rail' && !out(i)) { R.p = i; put(); mark(); } dt = null; }, onReverseComplete() { nf.n.remove(); finish(); } });
  dt.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .42, ease: 'power1.inOut' }, .04).fromTo(bx, { scale: 1, filter: 'blur(0px)' }, { scale: .965, filter: 'blur(7px)', duration: .42, ease: 'power2.out' }, 0)
    .to(fly, { left: z.left, top: z.top, width: z.width, height: z.height, borderRadius: 22, '--t': 1, duration: .78, ease: 'expo.inOut' }, 0)
    .fromTo(nf.n, nf.from, { ...nf.to, duration: .78, ease: 'expo.inOut' }, 0)
    .fromTo(ps, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .46, ease: 'power3.out', stagger: .035, clearProps: 'transform,opacity' }, .52).fromTo(xb, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .32, ease: 'back.out(2)', clearProps: 'all' }, .56).set(bx, { clearProps: 'transform,filter' }, .9);
  xb.focus({ preventScroll: true });
}
function finish(focus = true) { const i = cur; dt = null; $$('.wd-fly,.wd-name', wd).forEach(e => e.remove()); fly = null; wd.hidden = true; sc.innerHTML = ''; gsap.set([bg, xb], { clearProps: 'all' }); gsap.set([box, wlg, $('.aps')], { clearProps: 'transform,filter' }); if (i !== null) { src(i).style.visibility = ''; if (out(i)) $('b', ap(i).li).style.visibility = ''; else cards[i].style.visibility = ''; } free(false); cur = null; if (focus && i !== null) (L || S === 'rail' || out(i) ? src(i) : hit).focus({ preventScroll: true }); }
function hide() {
  if (cur === null) return; if (dt) { if (!dt.closing) dt.timeScale(1.35).reverse(); return; } if (calm()) return finish();
  const i = cur, p = P(i), m = $('.wd-m', sc), h = $('h3', sc); if (S !== 'rail' && !out(i)) return finish(); if (!out(i)) { R.p = act = i; put(); mark(); paint(); } const card = src(i), bx = under(i); card.style.visibility = '';
  let a = rect(m); if (a.top + a.height < 0) a.top = -a.height - 20; const z = cardRect(i), nf = nameFly(i, h); fly = makeFly(p, a, 1); m.style.visibility = h.style.visibility = 'hidden'; card.style.visibility = 'hidden';
  dt = gsap.timeline({ onComplete() { finish(); } }); dt.closing = true;
  dt.to([...parts(), xb], { opacity: 0, duration: .16, ease: 'none' }, 0).fromTo(bx, { scale: .965, filter: 'blur(7px)' }, { scale: 1, filter: 'blur(0px)', duration: .5, ease: 'power2.out' }, .16).to(bg, { opacity: 0, duration: .40, ease: 'power1.inOut' }, .14)
    .fromTo(fly, { borderRadius: 22 }, { left: z.left, top: z.top, width: z.width, height: z.height, borderRadius: rad(i), '--t': 0, duration: .66, ease: 'expo.inOut' }, 0).fromTo(nf.n, nf.to, { ...nf.from, duration: .66, ease: 'expo.inOut' }, 0);
}
/* ---------- every project at once. The cards of the rail fly to their places in the grid, and back ---------- */
const wl = $('.wl'), wlb = $('.wl-bg'), wls = $('.wl-sc'), wlg = $('.wl-g'), wlx = $('.wl-x'); let L = null, lp = false, wantL = 0;
function grid() { const room = wlg.clientWidth, g = small ? 14 : 24, n = Math.max(2, Math.floor((room + g) / (CW + g))), z = (room - g * (n - 1)) / n / CW; wlg.style.cssText = `--n:${n};--g:${g}px;--z:${z}`; }
/* where card i of the grid would have to be to lie on card i of the rail. Those far outside wait just past the edge */
const lay = i => { const li = L.li[i], a = rect(cards[i]), x0 = wlg.getBoundingClientRect(), z = a.width / li.offsetWidth; return { x: cl(a.left, -a.width - 60, innerWidth + 60) - x0.left - li.offsetLeft, y: a.top - x0.top - li.offsetTop, scale: z }; };
const seen = () => L.li.map((_, i) => i).filter(i => { const t = L.li[i].offsetTop - wls.scrollTop + wlg.offsetTop; return t < innerHeight + 40 && t + L.li[i].offsetHeight > -40; });
function openAll(quick) {
  if (L || cur !== null || S !== 'rail') return; keep(); gsap.killTweensOf(R); R.p = act; put(); paint(); wl.hidden = false; wls.scrollTop = 0;
  wlg.innerHTML = PROJECTS.map((p, i) => `<li><button type="button" class="wk-card ${p.tone}" aria-label="${p.name}, ${p.kind}"><span class="wk-in">${media(p)}<b>${p.name}</b></span></button></li>`).join('');
  L = { li: [...wlg.children], tl: null }; L.li.forEach((li, i) => { li.firstChild.onclick = () => { if (L && !L.tl) { cards[act].style.visibility = ''; show(i); } }; }); grid(); free(false);
  if (!quick) try { history.pushState({ wl: 1 }, '', '#all'); lp = true; } catch { lp = false; }
  if (quick || calm()) { wlx.focus({ preventScroll: true }); return; }
  const v = seen(); box.style.visibility = 'hidden'; const t = L.tl = gsap.timeline({ onComplete() { L.tl = null; box.style.visibility = ''; gsap.set(L.li, { clearProps: 'transform,zIndex' }); }, onReverseComplete() { shut(); } });
  t.fromTo(wlb, { opacity: 0 }, { opacity: 1, duration: .30, ease: 'none' }, 0).fromTo([$('.wl h2'), wlx], { opacity: 0 }, { opacity: 1, duration: .28 }, .26);
  v.forEach(i => { gsap.set(L.li[i], { zIndex: 40 - Math.abs(i - act) }); t.fromTo(L.li[i], lay(i), { x: 0, y: 0, scale: 1, duration: .62, ease: 'power3.inOut' }, Math.min(5, Math.abs(i - act)) * .022); }); wlx.focus({ preventScroll: true });
}
function shut(focus = true) { L?.tl?.kill(); L = null; wl.hidden = true; wlg.innerHTML = ''; box.style.visibility = ''; gsap.set([wlb, wlx, $('.wl h2')], { clearProps: 'all' }); free(false); wl.inert = false; if (focus) all.focus({ preventScroll: true }); }
function closeAll() {
  if (!L) return; if (L.tl) { if (!L.tl.closing) L.tl.timeScale(1.3).reverse(); return; } if (calm() || S !== 'rail') return shut();
  R.p = act; put(); paint(); const v = seen(); box.style.visibility = 'hidden'; const t = L.tl = gsap.timeline({ onComplete() { shut(); } }); t.closing = true;
  L.li.forEach((li, i) => { if (!v.includes(i)) li.style.visibility = 'hidden'; });
  v.forEach(i => { gsap.set(L.li[i], { zIndex: 40 - Math.abs(i - act) }); t.to(L.li[i], { ...lay(i), duration: .56, ease: 'power3.inOut' }, Math.min(5, Math.abs(i - act)) * .016); });
  t.to([$('.wl h2'), wlx], { opacity: 0, duration: .16 }, 0).to(wlb, { opacity: 0, duration: .30, ease: 'none' }, .30);
}
const leaveAll = () => { if (!L) return; if (lp) { lp = false; clearTimeout(wantL); wantL = setTimeout(closeAll, 140); try { history.back(); } catch { closeAll(); } } else closeAll(); };
all.addEventListener('click', () => { if (S === 'toRail') { tl?.progress(1); } openAll(); }); wlx.addEventListener('click', leaveAll);

/* the close button, Esc and the browser's Back button all end in the same place */
const leave = () => { if (cur === null) return; if (pushed) { pushed = false; clearTimeout(wantBack); wantBack = setTimeout(hide, 140); try { history.back(); } catch { hide(); } } else hide(); };
xb.addEventListener('click', leave); addEventListener('keydown', e => { if (e.key === 'Escape' && (cur !== null || L)) { e.preventDefault(); cur !== null ? leave() : leaveAll(); } });
addEventListener('popstate', e => { if ((cur !== null || L) && !e.state?.wk) { hold(); requestAnimationFrame(hold); } clearTimeout(wantBack); clearTimeout(wantL); if (cur === null && !e.state?.wk) { if (e.state?.wl) { if (!L && S === 'rail') { openAll(true); lp = true; } } else if (L) { lp = false; closeAll(); } return; } if (e.state?.wk) { const i = [...PROJECTS, ...XT.map(a => a.page)].findIndex(p => p.id === e.state.wk); if (cur === null && i >= 0) { const push = history.pushState; history.pushState = () => {}; show(i, S !== 'rail' && !out(i)); history.pushState = push; } } else if (cur !== null) { pushed = false; hide(); } });
$$('.bar a').forEach(a => a.addEventListener('click', () => { if (cur !== null) { dt?.kill(); pushed = false; finish(false); } if (L) { lp = false; shut(false); } }));

window.Work = {
  app(name) { const i = XT.findIndex(a => a.name === name); if (i >= 0) show(N + i); },
  get state() { return S; }, get detail() { return cur !== null; }, get act() { return act; }, get list() { return !!L; }, F, C, R,
  init(o) { calm = o.calm; moved = o.moved; measure(); snap(); mark(); },
  resize() { measure(); if (cur !== null && dt) { dt.progress(1); } if (S === 'toRail') { tl?.kill(); S = 'rail'; } if (S === 'toRest') { tl?.kill(); S = 'rest'; } gsap.killTweensOf([F, ...C]); if (S === 'rail') R.p = act; snap(); mark(); if (L) { if (L.tl) L.tl.progress(1); if (L) grid(); } },
  /* a link such as #bello opens that project */
  deep() { const i = PROJECTS.findIndex(p => '#' + p.id === location.hash); if (i < 0) return; const y = $('#projects').getBoundingClientRect().top + scrollY; scrollTo({ top: y, behavior: 'instant' }); act = R.p = i; S = 'rail'; snap(); mark(); try { history.replaceState(null, '', '#projects'); } catch {} show(i, true); },
};
})();
