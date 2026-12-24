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
  if (p.media === 'wardrobe') return `<span class="mm mm-wd">${p.wear.map((s, i) => `<img class="g g${i}" src="assets/be2-${s}.webp" alt="" draggable="false">`).join('')}${p.phones.map((s, i) => `<img class="ph ph${i}" src="${s}" alt="" draggable="false">`).join('')}</span>`;
  return `<span class="mm mm-ph ${p.tone}"><img src="${p.src}" alt="" draggable="false" style="--p:${p.pos}"></span>`;
};
const cards = PROJECTS.map(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wk-card ' + p.tone; b.tabIndex = -1; b.setAttribute('aria-label', `${p.name}, ${p.kind}`); b.innerHTML = `<span class="wk-in">${media(p).replace(/<img ([^>]*?)src=/g, '<img decoding="async" $1data-src=')}<b>${p.name}</b></span>`; box.append(b); return b; });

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
const still = s => s.replace(/mp4$/, 'webp'), film = (s, n, c = '') => `<span class="film ${c}"><video src="${s}" poster="${still(s)}" muted loop playsinline preload="none" disablepictureinpicture aria-label="${n}, recording of the running project"></video><button type="button" class="vp" aria-label="Pause the recording"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pa" d="M9 6v12M15 6v12"/><path class="pl" d="M9 6l9 6-9 6z"/></svg></button></span>`;
/* what stands behind a project: what was done, the lines that do it, what was measured, and the file it comes from */
/* how a system is put together, as text in boxes: it can be read, searched and spoken like the rest */
const plan = e => `<div class="pl" role="img" aria-label="${esc(e.t)}: ${esc(e.a.map(r => Array.isArray(r) ? r.map(b => b[0] + ' ' + b[1]).join(', ') : r).join('. '))}">${e.a.map(r => Array.isArray(r) ? `<div class="pr">${r.map(b => `<div${b[2] ? ' class="plan"' : ''}><b lang="en">${esc(b[0])}</b><span>${esc(b[1])}</span></div>`).join('')}</div>` : `<p>${esc(r)}</p>`).join('')}</div>`;
const behind = p => `<div class="eng" lang="ko">${p.eng.map(e => `<section><div class="et"><h4>${esc(e.t)}</h4><p>${esc(e.p)}</p></div><div class="ex2">${e.a ? plan(e) : ''}${e.c ? `<pre lang="en" tabindex="0" aria-label="${e.f}"><code>${esc(e.c)}</code></pre>` : ''}${e.n ? `<dl>${e.n.map(q => `<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join('')}</dl>` : ''}<p class="ef" lang="en">${e.f}</p></div></section>`).join('')}<p class="wd-note">코드는 원본에서 필요한 줄만 옮긴 것이고, 수치는 각 프로젝트 문서에 적어 둔 측정값입니다.</p></div>`;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>', esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = p => `<article class="wd-in"><div class="wd-m" data-k="${p.media}">${media(p)}${p.compare ? `<div class="cmp2"><img src="${p.compare}" alt="Cycles render" style="--p:50% 50%"><input type="range" min="0" max="100" value="50" aria-label="Compare the Cycles render with the local AI result"><hr><span>Cycles</span><span>Local AI</span></div>` : ''}</div>
<div class="wd-g"><div class="wd-l"><h3 id="wd-t">${p.name}</h3><p lang="ko">${esc(p.about)}</p>${p.links.length ? `<div class="wd-a">${p.links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener" class="${l[0] === 'GitHub' ? 'line' : 'full'}">${l[0] === 'GitHub' ? gh : ext}<span>${l[0]}</span></a>`).join('')}</div>` : ''}</div>
<dl>${p.facts.map(f => `<div><dt>${f[0]}</dt><dd lang="ko">${Array.isArray(f[1]) ? `<ul>${f[1].map(s => `<li>${s}</li>`).join('')}</ul>` : esc(f[1])}</dd></div>`).join('')}</dl></div>
${p.eng ? `<div class="wd-v" role="tablist" aria-label="${p.name}"><button type="button" role="tab" id="v0" aria-controls="p0" aria-selected="true">Experience</button><button type="button" role="tab" id="v1" aria-controls="p1" aria-selected="false" tabindex="-1">Engineering</button><i aria-hidden="true"></i></div>` : ''}
<div class="wd-p"${p.eng ? ' id="p0" role="tabpanel" aria-labelledby="v0"' : ''}>${p.more.length ? `<div class="wd-more n${p.more.length}${p.tall ? ' tall' : ''}">${p.more.map(m => /mp4$/.test(m) ? film(m, p.name) : `<img src="${m}" alt="${p.name} screen" loading="lazy" decoding="async">`).join('')}</div>` : ''}${p.note ? `<p class="wd-note" lang="ko">${esc(p.note)}</p>` : ''}</div>${p.eng ? `<div class="wd-p" id="p1" role="tabpanel" aria-labelledby="v1" hidden>${behind(p)}</div>` : ''}</article>`;
/* recordings: silent, only while they can be seen, and each one can be stopped */
let watch = null; const stopped = new WeakSet();
const mind = v => { const w = v.parentNode, b = $('.vp', w), say = () => { w.classList.toggle('off', v.paused); b.setAttribute('aria-label', v.paused ? 'Play the recording' : 'Pause the recording'); }; v.addEventListener('play', say); v.addEventListener('pause', say); w.classList.add('off'); if (calm()) stopped.add(v); b.addEventListener('click', e => { e.stopPropagation(); if (v.paused) { stopped.delete(v); v.play().catch(() => {}); } else { stopped.add(v); v.pause(); } }); watch.observe(v); };
function films(on) { watch?.disconnect(); watch = null; $$('video', sc).forEach(v => v.pause()); if (!on) return; watch = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.intersectionRatio > .55 && !stopped.has(v)) v.play().catch(() => {}); else if (!v.paused) v.pause(); }), { root: sc, threshold: [0, .55, .6] }); $$('.film video', sc).forEach(mind); }
document.addEventListener('visibilitychange', () => { if (document.hidden) $$('video', sc).forEach(v => v.pause()); });
/* the page stands: the recording takes the place of the picture */
function settle(p) {
  const m = $('.wd-m', sc); if (p.clip) { const t = document.createElement('template'); t.innerHTML = film(p.clip, p.name, 'head'); const c = t.content.firstChild, to = p.media === 'wardrobe' ? $('.ph0', m) : null; if (to) c.classList.add('ph', 'ph0'); $('.mm', m).append(c); $('video', c).addEventListener('playing', () => c.classList.add('in'), { once: true }); }
  films(true); const inp = $('input', m); if (p.enter === 'wipe' && inp && !calm()) gsap.fromTo(m, { '--x': '100%' }, { '--x': '50%', duration: .95, ease: 'power3.inOut', overwrite: true });
  const tabs = $$('.wd-v button', sc), bar = $('.wd-v i', sc); if (!tabs.length) return; const pick = (n, f) => { tabs.forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; $('#p' + i, sc).hidden = i !== n; }); bar.style.transform = `translateX(${tabs[n].offsetLeft}px) scaleX(${tabs[n].offsetWidth / 100})`; if (f) tabs[n].focus({ preventScroll: true }); $$('#p0 video', sc).forEach(v => n && v.pause()); if (!calm()) gsap.fromTo($('#p' + n, sc), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, ease: 'power3.out', clearProps: 'all' }); };
  tabs.forEach((b, i) => { b.onclick = () => b.getAttribute('aria-selected') === 'true' || pick(i); b.onkeydown = e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); pick(1 - i, true); } }; }); document.fonts.ready.then(() => { bar.style.transform = `translateX(${tabs[0].offsetLeft}px) scaleX(${tabs[0].offsetWidth / 100})`; });
}
/* data finds its way: one line leaves the picture and reaches every row */
function flow(t, at) { const inn = $('.wd-in', sc), dl = $('.wd-g>dl', sc), o = inn.getBoundingClientRect(), m = $('.wd-m', sc).getBoundingClientRect(), d = dl.getBoundingClientRect(), x = d.left - o.left - (small ? 9 : 20), y0 = m.bottom - o.top, ys = [...dl.children].map((r, i) => { const b = r.getBoundingClientRect(); return b.top - o.top + (i ? 14 : 6) + 12; }), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'wd-f'); s.innerHTML = `<path pathLength="1" d="M${x} ${y0}V${ys.at(-1)}"/>` + ys.map(y => `<path pathLength="1" d="M${x} ${y}h${small ? 7 : 14}"/>`).join('') + '<circle r="3.4"/>'; inn.append(s);
  const [a, ...b] = $$('path', s), c = $('circle', s), L = ys.at(-1) - y0; gsap.set([a, ...b], { strokeDasharray: 1, strokeDashoffset: 1 }); gsap.set(c, { x, y: y0, opacity: 0 }); t.set(c, { opacity: 1 }, at); t.to(a, { strokeDashoffset: 0, duration: .62, ease: 'none' }, at).to(c, { y: ys.at(-1), duration: .62, ease: 'none' }, at); b.forEach((e, i) => t.to(e, { strokeDashoffset: 0, duration: .16, ease: 'power2.out' }, at + .62 * (ys[i] - y0) / L)); t.to(s, { opacity: 0, duration: .3, ease: 'none' }, at + .78); }
const rect = e => { const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
const put2 = (e, r) => { for (const q in r) e.style[q] = r[q] + 'px'; };
/* numbers from N on are the apps of the gallery that have a page of their own: the same page, only it starts from a thumbnail */
const XT = APPS.filter(a => a.page), P = i => i < N ? PROJECTS[i] : XT[i - N].page, ap = i => Apps.el(XT[i - N].name), out = i => i >= N;
const src = i => out(i) ? ap(i).a : L ? L.li[i].firstChild : cards[i], cardRect = i => rect(out(i) ? ap(i).a : $('.wk-in', src(i))), rad = i => out(i) ? 20 : 16 * cardRect(i).width / (CW - 12), under = i => out(i) ? $('.aps') : L ? wlg : box, free = v => { main.inert = v || !!L; $('.totop').inert = v || !!L; wl.inert = v && !!L; document.body.classList.toggle('lock', v || !!L); };
const parts = () => $$('.wd-l>p,.wd-a,.wd-g>dl>div,.wd-v,.wd-p:not([hidden])', sc);
function makeFly(p, r, t) { const f = document.createElement('div'); f.className = 'wd-fly'; f.innerHTML = media(p); f.style.setProperty('--t', t); put2(f, r); wd.append(f); return f; }
/* the name travels too: from the top of the card to the heading */
function nameFly(i, h) { const b = out(i) ? $('b', ap(i).li) : $('b', src(i)), n = document.createElement('div'); n.className = 'wd-name'; n.textContent = P(i).name; wd.append(n); const cs = getComputedStyle(h); n.style.fontSize = cs.fontSize; n.style.letterSpacing = cs.letterSpacing; const nr = rect(n), a = rect(b), z = rect(h); if (out(i)) requestAnimationFrame(() => { if (cur === i) b.style.visibility = 'hidden'; }); return { n, from: { x: a.left, y: a.top, scale: a.width / nr.width, color: getComputedStyle(b).color }, to: { x: z.left, y: z.top + (z.height - nr.height) / 2, scale: 1, color: '#111318' } }; }
function show(i, quick) {
  if (cur !== null) return; keep(); cur = i; const p = P(i); if (i !== act && !out(i)) { act = i; gsap.killTweensOf(R); }
  const A = quick || calm() ? null : cardRect(i); sc.innerHTML = page(p); wd.hidden = false; sc.scrollTop = 0; free(true);
  const m = $('.wd-m', sc), inp = $('input', m); m.style.setProperty('--t', 1); if (inp) inp.oninput = () => m.style.setProperty('--x', inp.value + '%');
  try { history.pushState({ wk: p.id }, '', '#' + p.id); pushed = true; } catch { pushed = false; }
  if (!A) { gsap.set([bg, xb], { clearProps: 'all' }); m.classList.add('done'); settle(p); if (S === 'rail' && !out(i)) { R.p = i; put(); mark(); } xb.focus({ preventScroll: true }); return; }
  const z = rect(m), h = $('h3', sc), nf = nameFly(i, h); fly = makeFly(p, A, 0); const fx = p.enter === 'snow' || p.enter === 'water' ? World.open(fly, p.src, p.pos, p.enter) : null; fly.style.borderRadius = rad(i) + 'px'; const card = src(i), bx = under(i); m.style.visibility = h.style.visibility = 'hidden'; card.style.visibility = 'hidden'; const ps = parts(); if (fx) { h.style.visibility = ''; ps.unshift(h); }
  gsap.set(ps, { opacity: 0 }); gsap.set(xb, { opacity: 0 });
  dt = gsap.timeline({ onComplete() { fx?.end(); fly?.remove(); fly = null; nf.n.remove(); $('.wd-f', sc)?.remove(); m.style.visibility = h.style.visibility = ''; m.classList.add('done'); settle(p); card.style.visibility = ''; if (S === 'rail' && !out(i)) { R.p = i; put(); mark(); } dt = null; }, onReverseComplete() { fx?.end(); nf.n.remove(); finish(); } });
  dt.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .42, ease: 'power1.inOut' }, .04).fromTo(bx, { scale: 1, filter: 'blur(0px)' }, { scale: .965, filter: 'blur(7px)', duration: .42, ease: 'power2.out' }, 0);
  const E = fx ? .92 : .52; if (fx) { /* first the picture becomes the place, then the place becomes the head of the page */ const q = { k: 0 }, w = innerWidth, hh = innerHeight; dt.to(fly, { left: 0, top: 0, width: w, height: hh, borderRadius: 0, '--t': .6, duration: .62, ease: 'power3.inOut' }, 0).to(fly, { left: z.left, top: z.top, width: z.width, height: z.height, borderRadius: 22, '--t': 1, duration: .66, ease: 'power3.inOut' }, .70).to(q, { k: 1, duration: 1.36, ease: 'none', onUpdate() { fx.draw(q.k, parseFloat(fly.style.width), parseFloat(fly.style.height), parseFloat(fly.style.getPropertyValue('--t'))); } }, 0).fromTo(nf.n, { ...nf.from, opacity: 1 }, { ...nf.from, opacity: 0, duration: .2, ease: 'none' }, 0); }
  else { dt.to(fly, { left: z.left, top: z.top, width: z.width, height: z.height, borderRadius: 22, '--t': 1, duration: p.enter === 'wear' ? .92 : .78, ease: 'expo.inOut' }, 0).fromTo(nf.n, nf.from, { ...nf.to, duration: .78, ease: 'expo.inOut' }, 0); if (p.enter === 'flow') flow(dt, .60); }
  dt    .fromTo(ps, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .46, ease: 'power3.out', stagger: .035, clearProps: 'transform,opacity' }, E).fromTo(xb, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .32, ease: 'back.out(2)', clearProps: 'all' }, E + .04).set(bx, { clearProps: 'transform,filter' }, .9);
  xb.focus({ preventScroll: true });
}
function finish(focus = true) { const i = cur; dt = null; films(false); $$('.wd-fly,.wd-name', wd).forEach(e => e.remove()); fly = null; wd.hidden = true; sc.innerHTML = ''; gsap.set([bg, xb], { clearProps: 'all' }); gsap.set([box, wlg, $('.aps')], { clearProps: 'transform,filter' }); if (i !== null) { src(i).style.visibility = ''; if (out(i)) $('b', ap(i).li).style.visibility = ''; else cards[i].style.visibility = ''; } free(false); cur = null; if (focus && i !== null) (L || S === 'rail' || out(i) ? src(i) : hit).focus({ preventScroll: true }); }
function hide() {
  if (cur === null) return; films(false); if (dt) { if (!dt.closing) dt.timeScale(1.35).reverse(); return; } if (calm()) return finish();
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

/* the main projects can be opened straight from the title of the section, without opening the folder */
const openId = id => { const i = PROJECTS.findIndex(p => p.id === id); if (i >= 0 && cur === null) show(i, S !== 'rail'); };
$('.wk-q').innerHTML = QUICK.map(id => `<li><button type="button" data-id="${id}">${PROJECTS.find(p => p.id === id).name}</button></li>`).join(''); $('.wk-q').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openId(b.dataset.id); });
window.Work = { open: openId,
  /* the pictures of the cards come once the first screen has what it needs */
  pictures() { $$('img[data-src]', box).forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); },
  app(name) { const i = XT.findIndex(a => a.name === name); if (i >= 0) show(N + i); },
  get state() { return S; }, get detail() { return cur !== null; }, get act() { return act; }, get list() { return !!L; }, F, C, R,
  init(o) { calm = o.calm; moved = o.moved; measure(); snap(); mark(); },
  resize() { measure(); if (cur !== null && dt) { dt.progress(1); } if (S === 'toRail') { tl?.kill(); S = 'rail'; } if (S === 'toRest') { tl?.kill(); S = 'rest'; } gsap.killTweensOf([F, ...C]); if (S === 'rail') R.p = act; snap(); mark(); if (L) { if (L.tl) L.tl.progress(1); if (L) grid(); } },
  /* a link such as #bello opens that project */
  deep() { const i = PROJECTS.findIndex(p => '#' + p.id === location.hash); if (i < 0) return; const y = $('#projects').getBoundingClientRect().top + scrollY; scrollTo({ top: y, behavior: 'instant' }); act = R.p = i; S = 'rail'; snap(); mark(); try { history.replaceState(null, '', '#projects'); } catch {} show(i, true); },
};
})();
