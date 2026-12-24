/* Vibe coding: one gallery, built from APPS in data.js. Add a line there and it appears here.
   A thumbnail is a window onto a real screen. The screen itself never changes size; the window only opens sideways to 3:2, so nothing is stretched, and the same picture starts to run.
   Two kinds of numbers describe everything: o (0 compact, 1 open) for each window and b, where the row begins. All of them ride on the same spring,
   so the neighbours always travel in step with the opening one, and a move can be turned round at any moment without a jump. */
(() => {
'use strict';
const $ = (q, r = document) => r.querySelector(q), cl = (v, a, b) => Math.min(b, Math.max(a, v)), N = APPS.length, INFO = 78, NAME = 34;
const stage = $('.vb'), box = $('.aps');
let calm = () => false, on = -1, stick = null, want = -1, timer = 0, awake = false, s = 0, D = null, slid = false, touch = false, G = {};
const B = { x: 0, v: 0, to: 0 };

const all = APPS.map((p, n) => {
  const li = document.createElement('li'), name = p.full || p.name, ext = `href="${p.url}" target="_blank" rel="noopener"`; li.className = 'ap';
  li.innerHTML = `<${p.url ? 'a ' + ext : 'button type="button"'} class="ap-t" draggable="false" aria-label="${name}" aria-describedby="ap-d${n}"><span class="ap-i"><video muted playsinline preload="none" src="${p.preview}.mp4" tabindex="-1"></video><img src="${p.preview}.webp" alt="" draggable="false" loading="lazy" decoding="async"></span></${p.url ? 'a' : 'button'}>
<div class="ap-x"><div class="ap-r"><b>${p.name}</b><span class="ms"><${p.url ? 'a ' + ext : 'button type="button"'} class="ap-o" tabindex="-1" aria-hidden="true" draggable="false">Open</${p.url ? 'a' : 'button'}></span></div><p class="ms" lang="ko"><span id="ap-d${n}">${p.desc}</span></p></div>`;
  stage.append(li); return { n, p, li, a: $('.ap-t', li), pic: $('.ap-i', li), vid: $('video', li), still: $('img', li), info: $('.ap-x', li), ms: [$('.ap-o', li), $('p span', li)], go: $('.ap-o', li), f: p.focus || 0, o: 0, v: 0, ran: false };
});

function size() {
  const VW = document.documentElement.clientWidth, small = innerWidth < 760, L = box.getBoundingClientRect().left, pad = small ? L : Math.max(22, Math.min(L, 64)), few = !small && N < 4, H = small ? Math.min(168, (VW - pad * 2) / 1.5) : few ? cl(box.clientWidth * .228, 150, 246) : cl(VW * .156, 150, 216), gap = small ? 16 : 28, w = Math.round(H * (few ? 1.17 : .92)) /* three or fewer: wider windows, so the row still fills the page */, W = Math.round(H * 1.5), total = N * w + (N - 1) * gap;
  G = { VW, small, L, pad, H: Math.round(H), gap, w, W, total, min: Math.min(0, VW - pad - L - total), step: w + gap };
}
/* the settled row when window k is open (k = -1: none). It opens around its own middle and stays inside the screen */
const left = k => { if (k < 0) return G.L + s; const lo = s < 0 ? Math.max(G.pad, G.L + s) : G.L; return cl(G.L + s + k * G.step - (G.W - G.w) / 2, Math.min(lo, G.VW - G.pad - G.W), G.VW - G.pad - G.W) - k * G.step; };
const slot = (i, k = on) => { const x = left(k) + i * G.step + (k >= 0 && i > k ? G.W - G.w : 0); return [x, x + (i === k ? G.W : G.w)]; };

function draw() {
  let x = B.x;
  for (const it of all) {
    const o = it.o, w = G.w + (G.W - G.w) * o, r = cl((o - .42) / .52, 0, 1), st = it.li.style;
    st.transform = `translate3d(${x.toFixed(2)}px,0,0)`; st.width = w.toFixed(2) + 'px'; st.setProperty('--o', cl(o, 0, 1).toFixed(3)); it.pic.style.transform = `translate3d(${(-(G.W - G.w) * (1 + it.f) / 2 * (1 - o)).toFixed(2)}px,0,0)`;
    const e = r * r * (3 - 2 * r); it.ms[0].style.transform = `translateY(${(1 - e) * 110}%)`; it.ms[1].style.transform = `translateY(${(1 - cl(e * 1.25 - .25, 0, 1)) * 110}%)`; it.info.style.pointerEvents = r > .6 ? 'auto' : 'none';
    it.still.style.opacity = it.ran ? cl((1 - o) * 2.2, 0, 1) : 1; x += w + G.gap;
  }
}
/* one spring for everything, just short of critical damping: it settles in about a third of a second and does not bounce */
const K = 230, C = 2 * Math.sqrt(K) * .94;
function spring(q, x, v, to, dt) { q[v] += (-K * (q[x] - to) - C * q[v]) * dt; q[x] += q[v] * dt; }
function tick(_, ms) {
  if (!awake) return; let still = true; const T = Math.min(ms, 64) / 1000, n = Math.max(1, Math.ceil(T * 240)), dt = T / n;
  for (let j = 0; j < n; j++) { if (!D?.live) spring(B, 'x', 'v', B.to, dt); for (const it of all) if (it.o !== (it.n === on ? 1 : 0) || it.v) spring(it, 'o', 'v', it.n === on ? 1 : 0, dt); }
  if (!D?.live && (Math.abs(B.x - B.to) > .05 || Math.abs(B.v) > 2)) still = false; else if (!D?.live) { B.x = B.to; B.v = 0; }
  for (const it of all) { const to = it.n === on ? 1 : 0; if (Math.abs(it.o - to) > .0008 || Math.abs(it.v) > .02) { still = false; } else { it.o = to; it.v = 0; } if (!to && it.o < .03 && it.ran) { it.ran = false; try { it.vid.currentTime = 0; } catch {} } if (to && it.o > .92 && it.due) { it.due = false; play(it); } }
  draw(); if (still && !D?.live) awake = false;
}
function wake() { B.to = left(on); if (calm()) { B.x = B.to; B.v = 0; all.forEach(it => { it.o = it.n === on ? 1 : 0; it.v = 0; }); draw(); return; } awake = true; }
function play(it) { if (calm() || document.hidden) return; try { it.vid.currentTime = 0; } catch {} it.vid.play().then(() => { if (it.n === on) { it.ran = true; draw(); } }).catch(() => {}); }
function set(k, hand) {
  clearTimeout(timer); want = k; if (k === on) return; if (k < 0 && window.Work?.detail) { timer = setTimeout(() => set(-1), 300); return; }
  if (on >= 0) { const it = all[on]; it.due = false; it.vid.pause(); it.li.classList.remove('on'); } stick = hand && k >= 0 ? slot(k) : null; on = k; if (k >= 0) { if (all[k].p.page && !all[k].pre) { all[k].pre = new Image(); all[k].pre.src = all[k].p.page.src; } all[k].due = true; all[k].li.classList.add('on'); } wake();
}

/* what the pointer means is read from where the row is going, not from where it happens to be on the way. That is what keeps quick moves steady */
function pick(x, y) {
  const inX = (r, m = 0) => r && x >= r[0] - m && x <= r[1] + m;
  if (stick && on >= 0 && inX(slot(on), -4)) stick = null; /* the place where it was entered counts only until the pointer is inside the open window */
  if (on >= 0 && y > -10 && y < G.H + INFO && (inX(slot(on), 6) || (inX(stick) && y < G.H + NAME))) return on;
  if (y < 0 || y > G.H + NAME) return -1; for (let i = 0; i < N; i++) if (inX(slot(i))) return i;
  return on >= 0 && x > slot(0)[0] && x < slot(N - 1)[1] ? on : -1; /* between two of them */
}
function aim(k) { if (k === on) { clearTimeout(timer); want = k; return; } if (k === want && timer) return; clearTimeout(timer); want = k; if (k >= 0 && on >= 0) return set(k, true); timer = setTimeout(() => { timer = 0; set(k, true); }, k < 0 ? 110 : 60); }
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || D?.live || e.buttons) return; const r = stage.getBoundingClientRect(); aim(pick(e.clientX, e.clientY - r.top)); });
stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !D?.live) aim(-1); });

/* drag and swipe */
stage.addEventListener('pointerdown', e => { slid = false; touch = e.pointerType !== 'mouse'; if (e.button) return; D = { id: e.pointerId, x: e.clientX, lx: e.clientX, t: performance.now(), v: 0, live: false }; });
addEventListener('pointermove', e => {
  if (!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x; if (!D.live) { if (Math.abs(dx) < 7) return; D.live = slid = true; set(-1); D.s = B.x - G.L - dx; B.v = 0; stage.classList.add('drag'); try { stage.setPointerCapture(D.id); } catch {} }
  const t = performance.now(); if (t > D.t) { D.v = D.v * .6 + (e.clientX - D.lx) / (t - D.t) * .4; D.t = t; D.lx = e.clientX; }
  const q = D.s + dx; s = q > 0 ? q * .3 : q < G.min ? G.min + (q - G.min) * .3 : q; B.x = B.to = G.L + s; awake = true;
});
const drop = e => { if (!D || e.pointerId !== D.id) return; const d = D; D = null; stage.classList.remove('drag'); if (!d.live) return; const v = e.type === 'pointerup' && performance.now() - d.t < 80 ? d.v : 0; s = s + v * 190; if (G.small) s = Math.round(s / G.step) * G.step; s = cl(s, G.min, 0); B.v = v * 1000; wake(); setTimeout(() => { slid = false; }, 0); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); stage.addEventListener('dragstart', e => e.preventDefault());
stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !G.min) return; e.preventDefault(); if (on >= 0) set(-1); s = cl(s - e.deltaX, G.min, 0); wake(); }, { passive: false });

all.forEach(it => {
  const go = e => { if (slid) return e.preventDefault(); if (!it.p.url) { e.preventDefault(); Work.app(it.p.name); } };
  it.go.addEventListener('click', go); it.a.addEventListener('click', e => { if (touch && on !== it.n && !slid && e.detail) { e.preventDefault(); return set(it.n); } go(e); });
  it.a.addEventListener('focus', () => { if (!it.a.matches(':focus-visible')) return; touch = false; const x = G.L + s + it.n * G.step; if (x < G.pad) s = cl(s + G.pad - x, G.min, 0); if (x + G.w > G.VW - G.pad) s = cl(s - (x + G.w - G.VW + G.pad), G.min, 0); set(it.n); }); it.a.addEventListener('blur', () => { if (on === it.n && !Work.detail) set(-1); });
});
document.addEventListener('pointerdown', e => { if (on >= 0 && e.pointerType !== 'mouse' && !all[on].li.contains(e.target)) set(-1); });
addEventListener('keydown', e => { if (e.key === 'Escape' && on >= 0 && !Work.detail) set(-1); }); document.addEventListener('visibilitychange', () => { if (document.hidden && on >= 0) all[on].vid.pause(); });

function layout() { const k = G.step ? s / G.step : 0; if (on >= 0) { all[on].vid.pause(); all[on].li.classList.remove('on'); } on = -1; clearTimeout(timer); want = -1; size(); s = cl(k * G.step, G.min, 0); const q = stage.style; q.setProperty('--h', G.H + 'px'); q.setProperty('--w', G.W + 'px'); q.height = G.H + INFO + 'px'; all.forEach(i => { i.o = i.v = 0; i.ran = i.due = false; }); B.x = B.to = left(-1); B.v = 0; awake = false; draw(); }
window.Apps = { init(o) { calm = o.calm; layout(); gsap.ticker.add(tick); new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (matchMedia('(hover:hover)').matches) all.forEach(i => { i.vid.preload = 'auto'; }); } else if (on >= 0 && !Work.detail) set(-1); }), { rootMargin: '80px' }).observe(stage); }, resize() { layout(); }, el: name => all.find(i => i.p.name === name), set, slot, get on() { return on; }, get s() { return s; }, get awake() { return awake; }, G: () => G, all };
})();
