(() => {
'use strict';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion:reduce)'), body = document.body;
gsap.defaults({ overwrite: 'auto' });
const dur = d => calm.matches ? 0.001 : d;

/* ---------- word mark: the dot of the i is a fixed cobalt dot ---------- */
const wm = $('.wm');
wm.insertAdjacentHTML('afterbegin', [...'yeyıwon'].map(c => `<span class="iw" aria-hidden="true"><span class="c"><span>${c}</span></span>${c === 'ı' ? '<i class="d"></i>' : ''}</span>`).join(''));
const letters = $$('.c>span', wm), iEl = letters[3];

/* ---------- the floor: thread, ball and cat ---------- */
const trip = $('#trip'), lines = $$('polyline', trip), ballEl = $('.ball', trip), ballImg = $('.ball img', trip), catEl = $('.cat', trip);
const rig = new CatRig($('canvas', catEl)), pose = rig.s, sb = $('.sb', trip), sc = $('.sc', trip), yarn = new Yarn($('canvas', trip)); let gl = false;
let W = 0, H = 0, PX = [], PY = [], D = [], V = [], N = 0, I0 = 0, maxScroll = 1, catH = 120, R = 34, BIG = 2.2, BR = 60, TH = 3.6, STOPS = [], rowY = 0, rowH = 1, small = false;
const M0 = 110, OV = 140, STEP = 4;
const docTop = el => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
function catmull(P) {
  const Q = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], ...P, [2 * P.at(-1)[0] - P.at(-2)[0], 2 * P.at(-1)[1] - P.at(-2)[1]]], o = [];
  for (let i = 1; i < Q.length - 2; i++) for (let k = 0; k < 24; k++) {
    const p = Q.slice(i - 1, i + 3), t = [0]; for (let j = 1; j < 4; j++) t[j] = t[j - 1] + Math.max(.001, Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]) ** .5);
    const u = lerp(t[1], t[2], k / 24), L = (a, b, ta, tb) => [0, 1].map(d => a[d] * (tb - u) / (tb - ta) + b[d] * (u - ta) / (tb - ta));
    const A1 = L(p[0], p[1], t[0], t[1]), A2 = L(p[1], p[2], t[1], t[2]), A3 = L(p[2], p[3], t[2], t[3]), B1 = L(A1, A2, t[0], t[2]), B2 = L(A2, A3, t[1], t[3]);
    o.push(L(B1, B2, t[1], t[2]));
  }
  o.push(P.at(-1)); return o;
}
/* one path in page space. It stays near the middle: a short stretch on each section's floor, then a soft S down to the next one */
const SEC = ['#hero', '#projects', '#lab', '#side', '#about', '#skills', '#connect'].filter(q => $(q)); let span = 300, iEnd = 0, FL = [], K = [], BOX = [], KR = [], docH = 0, base = 0, lift = 0, TL = 300;
const gapOf = (r, big) => r + catH * big * .45;
function measure() {
  W = document.documentElement.clientWidth; H = innerHeight; small = W < 760;
  catH = small ? 72 : clamp(H * .122, 80, 112); R = catH * .26; BIG = clamp(H * (small ? .185 : .31), 120, 280) / catH; BR = catH * BIG * .2; TH = small ? 2.1 : 2.6; TL = Math.round(H * .60 / STEP);
  const hang = $('.swing'), z = small ? .60 : clamp((H - catH - 112) / 548, .6, 1); hang.style.zoom = z; $('.hang').style.height = (small ? 592 : 470) * z + 'px';
  docH = $('main').offsetHeight; maxScroll = Math.max(1, docH - H);
  const off = small ? 54 : 74, A = gapOf(R, 1) * .55, c = W / 2; FL = SEC.map(q => docTop($(q)) + $(q).offsetHeight - off);
  span = Math.min(W * .32, 320); const LF = small ? 150 : 240, hs = gapOf(BR, BIG) * .56, P = [[-90, FL[0]], [c * .45, FL[0] - 2], [c + hs, FL[0]]];
  for (let k = 1; k < FL.length; k++) { const y0 = FL[k - 1], y1 = FL[k], D = y1 - y0, e = k % 2 ? 1 : -1; const last = k === FL.length - 1; let X = last ? (small ? W - 24 : c + span) : c + e * LF * .62;
    if (0) { const cv = $('.cv'), l = docLeft($('.hang')) + $('.swing').offsetLeft * z + 143 * z, rr = docLeft(cv) + parseFloat(getComputedStyle(cv).paddingLeft); X = clamp((l + rr) / 2, W * .3, W * .62); } // through the gap beside the badge
    P.push([(P.at(-1)[0] - c) * 1 + c + e * 44, y0 + 9], [X + e * 8, y0 + D * .22], [X, y0 + D * .5], [X + e * 5, y1 - D * .15], [SEC[k] === '#about' ? c + e * LF * .5 : X - e * 6, y1 - 26], ...(k === FL.length - 1 ? [[X - e * 16, y1 - 8], [X - e * 48, y1], [c + e * 20, y1]] : [[c + e * LF * .30, y1 - 1]]), [c - e * A, y1]); if (k === FL.length - 1) P.push([c - span, y1]); }
  const raw = catmull(P); PX = []; PY = []; let left = 0, px = raw[0][0], py = raw[0][1];
  for (let i = 1; i < raw.length; i++) { const [x, z] = raw[i]; let d = Math.hypot(x - px, z - py); while (d >= STEP - left && d > 0) { const t = (STEP - left) / d; px = lerp(px, x, t); py = lerp(py, z, t); PX.push(px); PY.push(py); left = 0; d = Math.hypot(x - px, z - py); } left += d; px = x; py = z; }
  N = PX.length - 1; const find = (i, t) => { while (i < N && !t(i)) i++; return i; }, hx = P[2][0];
  I0 = PX.findIndex(x => x >= hx - 2); K = [[0, I0]]; KR = [I0]; let i = I0, s = 0;
  /* the pair keeps its place in the window while the page scrolls under it */
  for (let k = 1; k < FL.length; k++) { const last = k === FL.length - 1, t = last ? maxScroll : clamp(FL[k] - H + off, s + 1, maxScroll), D = FL[k] - FL[k - 1];
    const a = .13, b = .95; K.push([lerp(s, t, a), i]);
    for (const q of [.06, .14, .24, .34, .44, .54, .64, .74, .84, .92]) { const y = FL[k - 1] + D * q - H * .045 * Math.sin(Math.PI * q); i = find(i + 1, j => PY[j] >= y); K.push([lerp(s, t, lerp(a, b, q)), i]); }
    i = find(i, j => PY[j] >= FL[k] - 1.2 && Math.abs(PX[j] - (c + (k % 2 ? -1 : 1) * A)) < 5); K.push([lerp(s, t, b), i]); if (last) iEnd = i; KR.push(i); K.push([t, i]); s = t; }
  BOX = [];
  if (!kt.tl?.isActive()) kt.x = seat(kt.k);
  layH = 0; force = true; place();
  { const q = catH / 420, e = rig.cv.style; e.width = 640 * q + 'px'; e.height = 500 * q + 'px'; e.left = -320 * q + 'px'; e.top = -490 * q + 'px'; }
}
/* text without a panel of its own: everything on the floor fades back while it passes behind */
const veil = (x, y, m, lo) => { let v = 1; for (const [a, b, c, d] of BOX) { const q = clamp(1 - Math.max(a - x, x - c, b - y, y - d, 0) / m); v = Math.min(v, lerp(1, lo, ease(q))); } return v; };
/* the drawing layer lies on the floor the pair stands on, just high enough for a jump, and scrolls with the page by itself: nothing is drawn again for a scroll.
   Only while the ball is held or in the air does it cover the window */
let layH = 0, high = false, lieT = 0, gk = '', force = true; const LX = new Float32Array(M0), LY = new Float32Array(M0);
/* has the thread or the ball really moved since it was last drawn? */
function moved() { const k = ball.x.toFixed(1) + ',' + ball.y.toFixed(1) + ',' + ball.r + ',' + ball.al + ',' + line.n + ',' + layH + ',' + base; let m = force || k !== gk; for (let i = 0; !m && i < line.n; i++) m = Math.abs(line.X[i] - LX[i]) + Math.abs(line.Y[i] - LY[i]) > .16; if (m) { gk = k; force = false; for (let i = 0; i < line.n; i++) { LX[i] = line.X[i]; LY[i] = line.Y[i]; } } return m; }
const band = () => Math.round(catH * kt.big * 1.5 + catH * 1.2 + 110);
function place() {
  const b = band(); if (F.drag || F.y + ball.r * 2 + 90 > b) high = true; else if (high && (!F.on || F.rest > 20)) high = false;
  const h = Math.min(docH, high ? H + 2 * OV : b), y = Math.round(clamp(high ? scrollY - OV : FL[kt.k] + 76 - b, 0, Math.max(0, docH - h)));
  if (h !== layH) { layH = h; trip.style.height = h + 'px'; yarn.size(W, h); } if (y !== base || !trip.style.transform) { base = y; trip.style.transform = `translate3d(0,${y}px,0)`; } yarn.top = y;
}
const docLeft = el => { let x = 0; while (el) { x += el.offsetLeft; el = el.offsetParent; } return x; };
const at = i => { i = clamp(i, 0, N); const a = i | 0, f = i - a, b = Math.min(N, a + 1); return [lerp(PX[a], PX[b], f), lerp(PY[a], PY[b], f)]; };
const tanY = i => { const [a, b] = at(i - 5), [c, d] = at(i + 5); return (d - b) / (Math.hypot(c - a, d - b) || 1); };
const tanX = i => { const [a, b] = at(i - 5), [c, d] = at(i + 5); return (c - a) / (Math.hypot(c - a, d - b) || 1); };
const idxOf = y => { for (let k = 1; k < K.length; k++) { const [a, i] = K[k - 1], [b, j] = K[k]; if (y <= b || k === K.length - 1) return lerp(i, j, clamp((y - a) / Math.max(1, b - a))); } return I0; };
/* small signs of life while it waits: a blink, a glance to one side, eyes that follow the pointer */
let glance = 0, eye = null, lids = null; const blink = (t = .13) => { if (calm.matches || lids?.isActive()) return; lids = gsap.timeline().to(pose, { blink: 1, duration: .07, ease: 'none', onUpdate: wake }).to(pose, { blink: 0, duration: .09, ease: 'none', onUpdate: wake }, '+=' + (t - .07)); };
const bO = { x: 0 }; const idle = () => {
  gsap.delayedCall(3.6 + Math.random() * 3.4, idle); if (mode !== 'trip' || document.hidden) return; blink(); if ((P.on && !(F.on && F.rest > 60)) || gait > 0 || kt.tl?.isActive() || Math.abs(pos - KR[kt.k]) > 3) return; const q = Math.random(), sd = ball.x > cx0 ? 1 : -1;
  if (q < .30) { /* a paw on the ball: it rocks away and comes back */ glance = sd * .5; gsap.timeline({ onUpdate: wake, onComplete() { glance = 0; } }).to(pose, { tap: sd, duration: .32, ease: 'sine.inOut' }, .35).to(bO, { x: sd * 15, duration: .55, ease: 'power2.out' }, .58).to(pose, { tap: 0, duration: .40, ease: 'sine.inOut' }, .74).to(bO, { x: 0, duration: 1.0, ease: 'sine.inOut' }, 1.15); }
  else if (q < .55) { /* it looks up at the page with you */ glance = (Math.random() - .5) * .5; gsap.timeline({ onUpdate: wake, onComplete() { glance = 0; } }).to(pose, { pitch: -1, nod: .02, duration: .55, ease: 'sine.inOut' }).to(pose, { pitch: 0, nod: 0, duration: .6, ease: 'sine.inOut' }, '+=1.1'); }
  else if (q < .63) { /* it is simply happy */ cheer(kt.tl = gsap.timeline({ onUpdate: wake }), .1); }
};
const line = { X: [], Y: [], F: [], n: 0, a: 0, s0: 0, rad: 4, end: 0 }, ball = { x: 0, y: 0, r: 30 }; let rot = 0, lastRot = 0;
function gfx() {
  place();
  if (!trip.classList.contains('on')) trip.classList.add('on');
  const mv = moved(); if (mv) lieT = performance.now(); else return;
  if (gl && yarn.ok) return yarn.draw([line], [ball]);
  const o = []; for (let i = 0; i < line.n; i++) o.push(line.X[i].toFixed(1) + ',' + (line.Y[i] - base).toFixed(1)); const p = o.join(' '); for (const l of lines) l.setAttribute('points', p);
  ballEl.style.transform = `translate(${ball.x}px,${ball.y - base}px) scale(${ball.r / 50})`; ballImg.style.transform = `rotate(${rot}rad)`;
}
function paintBall(x, y, r, al = 1, tx = 1, ty = 0) { ball.x = x; ball.y = y; ball.r = r; ball.al = al; const d = rot - lastRot; lastRot = rot; if (d && Math.abs(d) < 6) yarn.spin(-ty, .25, tx, d); place(); let fl = FL[0], fd = 1e9; for (const f of FL) if (Math.abs(f - y - r) < fd) { fd = Math.abs(f - y - r); fl = f; } sb.style.opacity = al * clamp(1 - fd / (r * 3)); ballEl.style.opacity = al; sb.style.transform = `translate(${x + r * .16}px,${fl - 1 - base}px) scale(${r / 36 * (1 + fd / r * .12)},${r / 46})`; }
function paintCat(x, y, ro, sx, sy, ground, up = 0) { const wide = 1 - clamp(up / catH / sy) * .25; catEl.style.transform = `translate(${x}px,${y - up - base}px) rotate(${ro}rad) scale(${sx},${sy})`; sc.style.opacity = .95 * ground; sc.style.transform = `translate(${x + catH * sy * .08}px,${y - 1 - base}px) scale(${catH / 76 * sy * wide},${catH / 112 * sy})`; }

/* the thread is one real strand. One end is on the ball, the other is loose; it hangs, drags, falls and comes to rest on the floor by itself.
   The ball pays it out as it rolls away and winds it back in when it returns, so nothing is ever left lying about */
const M = 110, RX = new Float32Array(M), RY = new Float32Array(M), OX = new Float32Array(M), OY = new Float32Array(M); let RL = 200, ropeE = 0;
function lay(ax, y, to) { RL = Math.abs(to - ax); for (let i = 0; i < M; i++) { RX[i] = OX[i] = lerp(ax, to, i / (M - 1)); RY[i] = OY[i] = y; } }
function rope(ax, ay, dms, k, most) {
  const n = clamp(Math.round(dms / 8.4), 1, 4), h = clamp(dms, 4, 40) / n / 16.7, e = M - 1; ropeE = 0; const ax0 = RX[0], ay0 = RY[0];
  for (let q = 1; q <= n; q++) {
    const bx = lerp(ax0, ax, q / n), by = lerp(ay0, ay, q / n), chord = Math.hypot(RX[e] - bx, RY[e] - by), goal = clamp(chord * 1.02 + 5, k < 0 ? Math.min(most, small ? 115 : 155) : 90, most); RL += (goal - RL) * clamp((goal > RL ? .5 : .10) * h); const seg = RL / e, loose = 1 - clamp((chord / RL - .93) / .06) * .45;
    RX[0] = OX[0] = bx; RY[0] = OY[0] = by; const dmp = Math.pow(.90, h), rub = Math.pow(.55, h);
    for (let i = 1; i < M; i++) {
      let x = RX[i], y = RY[i]; const x0 = x, y0 = y, s = (e - i) * seg, wav = (Math.sin(s * .023) * 2.6 + Math.sin(s * .057 + 1) * 1.5) * loose * clamp((i * seg - 14) / 50);
      let vx = clamp(x - OX[i], -30, 30) * dmp, vy = clamp(y - OY[i], -30, 30) * dmp + .50 * h * h; let f = 1e9; for (const g of FL) if (g + 9 >= y) { f = g; break; }
      const on = y > f - 7; if (on) vx *= rub; x += vx; y += vy;
      /* it can never be longer than it is */
      const px = RX[i - 1], py = RY[i - 1], dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d > seg) { x = px + dx / d * seg; y = py + dy / d * seg; }
      /* it rests on the floor and slips over the edge only where the part before it already went */
      if (y > f + wav && (k >= 0 || py < f + 12)) y = f + wav; if (k >= 0 && y > FL[k] + 10) y += (FL[k] - y) * clamp(.22 * h);
      RX[i] = x; RY[i] = y; OX[i] = x0; OY[i] = y0; ropeE = Math.max(ropeE, Math.abs(x - x0) + Math.abs(y - y0));
    }
    for (let i = 1; i < e; i++) { RX[i] += (RX[i - 1] + RX[i + 1] - 2 * RX[i]) * .16; RY[i] += (RY[i - 1] + RY[i + 1] - 2 * RY[i]) * .16; }
    for (let i = 3; i < e - 2; i++) { RX[i] += (RX[i - 3] + RX[i + 3] - 2 * RX[i]) * .10; RY[i] += (RY[i - 3] + RY[i + 3] - 2 * RY[i]) * .10; } /* wool is a little stiff: it bends in curves, never in corners */
  }
  strand();
}
function strand() {
  let len = 0; for (let i = 0; i < M; i++) { const x = RX[i], y = RY[i]; if (i) len += Math.hypot(x - line.X[i - 1], y - line.Y[i - 1]); line.X[i] = x; line.Y[i] = y; line.F[i] = veil(x, y, 30, 0); } line.n = M; line.s0 = 4000 - len;
}
/* the pointer brushes the thread and it answers */
let mp = null; addEventListener('pointermove', e => {
  if (mode !== 'trip' || calm.matches || F.drag || e.pointerType === 'touch') { mp = null; return; } const x = e.clientX, y = e.clientY + scrollY;
  if (mp) { const vx = x - mp[0], vy = y - mp[1], sp = Math.hypot(vx, vy); if (sp > 1) { let hit = false; for (let i = 4; i < M; i++) { const qx = RX[i] - mp[0], qy = RY[i] - mp[1], t = clamp((qx * vx + qy * vy) / (sp * sp)), d = Math.hypot(qx - vx * t, qy - vy * t); if (d < 22) { const w = 1 - d / 22; OX[i] -= clamp(vx * .16, -3, 3) * w; OY[i] += Math.min(3.2, sp * .16) * w; hit = true; } } if (hit) wake(); } } mp = [x, y];
}, { passive: true });

let asleep = false, lastS = -1, quiet = 0, pv = 0, sY = 0, mode = 'load', lastI = 0, hop = 0, vel = 0, still = 0, dir = 1, turn = 1, pos = 0, cat = 0, step = 0, gait = 0, back = 0, rest = 0, running = false, poke = 0;
const seg = (v, a, b) => ease(clamp((v - a) / (b - a)));
/* the game. Tap the ball, or the floor, and it rolls there with the cat after it. At the end of the page the cat plays on its own */
const P = { on: false, w: 0, b: 0, c: 0, j: 0, yaw: 0, h: 0, s: 0, tl: null };
const big1 = k => k === 0 || k === SEC.length - 1, szOf = k => big1(k) ? BIG : 1, gapK = k => (big1(k) ? gapOf(BR, BIG) : gapOf(R, 1)) * 1.28; /* the pair is large on the first and the last page */
const kt = { k: 0, x: 0, big: 1, j: 0, tl: null, hold: 0 }, /* where the pair sits in each section, and on which side the cat is. A section may come or go without moving the others */ SIT = { '#hero': [-1, 0, 0], '#projects': [1, .70, .40], '#lab': [-1, .68, .58], '#side': [-1, .46, .58], '#about': [1, .56, .40], '#skills': [-1, .50, .58], '#connect': [1, .58, .29] }, sideOf = k => SIT[SEC[k]][0], restX = k => k === 0 ? PX[I0] : W * SIT[SEC[k]][small ? 2 : 1], seat = k => restX(k) + sideOf(k) * gapK(k);
const reach = () => Math.min(small ? 999 : 460, W / 2 - gapK(kt.k) - catH * kt.big * .62), take = () => { if (!P.on) { if (P.w < .01) { P.b = ball.x; P.c = cx0; P.j = 0; P.yaw = 0; } P.on = true; } gsap.killTweensOf(P); P.tl?.kill(); P.w = 1; P.s = scrollY; gsap.killTweensOf(pose, 'squash,tap,pitch,nod'); gsap.to(pose, { squash: 0, tap: 0, pitch: 0, nod: 0, duration: .2 }); gsap.killTweensOf(bO); bO.x = 0; };
const chase = (t, E, at = 0) => { const g = gapK(kt.k), d = E > P.b ? 1 : -1, len = Math.abs(E - P.b), T = .55 + len / 380, near = (P.c - P.b) * d > 0;
  t.to(P, { yaw: d * .92, duration: .32, ease: 'sine.inOut' }, at).to(P, { b: E, duration: T, ease: 'power2.out' }, at + (near ? .16 : .06)).to(pose, { squash: .8, duration: .16, ease: 'sine.inOut' }, at).to(pose, { squash: 0, duration: .16, ease: 'power2.out' }, at + .18);
  if (near) t.to(P, { j: .8, duration: .27, ease: 'power2.out', yoyo: true, repeat: 1 }, at + .17); /* the ball comes straight at it: it hops, lets it through and turns after it */
  t.to(P, { c: E - d * g, duration: T + .45, ease: 'sine.inOut' }, at + (near ? .60 : .24)); return at + T + (near ? 1.05 : .9); };
/* the ball is a toy: pick it up, drag it, throw it, or just tap it. It falls, bounces and rolls to a stop, and the cat chases it for real */
const F = { on: false, drag: false, x: 0, y: 0, vx: 0, vy: 0, cv: 0, rest: 0, wait: 0, tr: [] };
function loose() {
  if (F.on) return; const k = KR.findIndex(i => Math.abs(pos - i) < 3); if (k < 0) return; take(); gsap.to(P, { h: 0, duration: .3 }); const late = false; RO.x = 0; kt.tl?.kill(); kt.j = 0; pose.joy = 0;
  if (late) { kt.k = k; kt.big = szOf(k); P.c = cx0 = sideOf(k) > 0 ? W + catH * .6 * kt.big : -catH * .6 * kt.big; } else P.c = cx0; kt.x = seat(k); Object.assign(F, { on: true, x: ball.x, y: 0, vx: 0, vy: 0, cv: 0, rest: 0, wait: 20 }); bO.x = 0; P.b = ball.x; wake();
}
const wall = () => { const e = small ? ball.r + 10 : ball.r + 18; return [e, W - e]; };
function toy(T) {
  const r = ball.r, [a, b] = wall(), top = H * .9; if (F.drag) { F.x = lerp(F.x, clamp(F.tx, a, b), 1 - Math.pow(.45, T)); F.y = lerp(F.y, clamp(F.ty, 0, top), 1 - Math.pow(.45, T)); F.rest = 0; }
  else { F.vy -= .62 * T; F.x += F.vx * T; F.y += F.vy * T; if (F.y <= 0) { F.y = 0; F.vy = F.vy < -2.2 ? -F.vy * .46 : 0; if (F.vy) F.vx *= .86; } const g = F.y === 0; F.vx *= Math.pow(g ? .974 : .995, T); if (g && Math.abs(F.vx) < .12) F.vx = 0; if (F.x < a) { F.x = a; F.vx = Math.abs(F.vx) * .55; } if (F.x > b) { F.x = b; F.vx = -Math.abs(F.vx) * .55; } F.rest = g && !F.vx ? F.rest + T : 0; if (g) body.classList.remove('hold'); }
  /* the cat steers itself: it speeds up, slows down, waits under a ball held high and jumps for it, and hops over one that rolls at it */
  const big = kt.big, u = catH * big, g = (r + u * .45) * 1.2, rel = F.x - P.c, side = rel < 0 ? 1 : -1, high = F.y > u * .75, lo = u * .5, hi = W - u * .5; let to = F.x + side * g * (high ? .25 : 1); if (to < lo || to > hi) to = high ? clamp(to, lo, hi) : F.x - side * g;
  F.wait -= T; const far = to - P.c, vm = u * 4.3 / 60, calmB = Math.abs(F.vx) < 1 && !F.drag, idleOk = Math.abs(far) < g * (Math.abs(F.cv) > .2 ? .03 : calmB ? .22 : .10), want = F.wait > 0 || idleOk ? 0 : clamp(far * .085, -vm, vm), acc = u * .0050 * T; F.cv += clamp(want - F.cv, -acc * 1.5, acc); if (!want && Math.abs(F.cv) < .05) F.cv = 0; if (P.j > .03) F.cv *= Math.pow(.97, T); P.c = clamp(P.c + F.cv * T, -u, W + u);
  if (!F.hop?.isActive()) { const over = F.y < u * .3 && Math.abs(rel) < g * 1.5 && F.vx * Math.sign(rel) < -2.2, swat = high && F.y < u * 1.9 && Math.abs(rel) < g * .75; if (over) F.hop = gsap.timeline().to(P, { j: .95 * big * .8, duration: .22, ease: 'power2.out' }).to(P, { j: 0, duration: .24, ease: 'power2.in' }); else if (swat) F.hop = gsap.timeline().to(pose, { squash: 1, duration: .20, ease: 'sine.inOut' }, .25).to(pose, { squash: -.3, duration: .10 }, .45).to(P, { j: .62 * big, duration: .26, ease: 'power2.out' }, .47).to(P, { j: 0, duration: .25, ease: 'power2.in' }, .73).to(pose, { squash: .9, duration: .08 }, .97).to(pose, { squash: 0, duration: .4, ease: 'back.out(2)' }, 1.05).to({}, { duration: .5 }); }
  P.yaw = high && Math.abs(rel) < g ? clamp(rel / g) * .4 : F.rest > 40 && !F.cv ? 0 : clamp(rel / g * 1.2, -1, 1) * .94; pose.pitch = lerp(pose.pitch, high ? -1 : 0, 1 - Math.pow(.86, T)); if (Math.abs(pose.pitch) < .01) pose.pitch = 0; P.b = F.x;
}
const push = (vx, vy) => { loose(); if (!F.on) return; F.vx = vx; F.vy = vy; F.wait = 9; F.rest = 0; if (vy) F.y = Math.max(F.y, .1); wake(); };
const onBall = (x, y, m) => mode === 'trip' && kt.k > 0 && !calm.matches && Math.hypot(x - ball.x, y + scrollY - ball.y) < ball.r + m, skipT = t => t.closest?.('a,button,input,.mw,.card,.badge,.detail');
function play(d, again) {
  const mid = W / 2, room = Math.min(span * .92, reach()), g = gapK(kt.k), E = small ? (d < 0 ? Math.max(BR + 16, mid - room) : W - BR - 70) : mid + d * room, t = P.tl = gsap.timeline({ onUpdate: wake });
  t.to(pose, { tap: d, duration: .22, ease: 'sine.inOut' }, .1).to(pose, { tap: 0, duration: .3 }, .4); const e = chase(t, E, .34);
  t.to(P, { yaw: 0, duration: .55, ease: 'sine.inOut' }, e);
  const u = e + 1.7; t.add(() => blink(), e + .9).to(P, { yaw: d * .7, duration: .35, ease: 'sine.inOut' }, u).to(pose, { squash: 1, duration: .20, ease: 'power2.out' }, u + .4).to(pose, { squash: 0, duration: .14 }, u + .60)
    .to(P, { c: E + d * g, duration: .62, ease: 'sine.inOut' }, u + .60).to(P, { j: 1, duration: .31, ease: 'power2.out', yoyo: true, repeat: 1 }, u + .60).to(pose, { squash: .7, duration: .10, ease: 'power2.out' }, u + 1.22).to(pose, { squash: 0, duration: .35, ease: 'power2.out' }, u + 1.32).to(P, { yaw: -d * .5, duration: .45, ease: 'sine.inOut' }, u + 1.25).add(() => P.on && play(-d), u + 4.5);
}
/* a finger on the ball holds the ball; anywhere else the page scrolls at once, without asking this script first */
const tg = document.createElement('div'); tg.className = 'tgrab'; { const w = document.createElement('div'); w.className = 'tgbox'; w.setAttribute('aria-hidden', 'true'); w.append(tg); $('main').append(w); } let tgOn = null;
const handle = () => { const on = kt.k > 0 && !calm.matches && (F.drag || F.y < 60); if (on !== tgOn) { tgOn = on; tg.style.pointerEvents = on ? 'auto' : 'none'; } tg.style.transform = `translate3d(${ball.x}px,${ball.y}px,0) scale(${(ball.r + 20) / 50})`; };
addEventListener('mousedown', e => { if (!skipT(e.target) && onBall(e.clientX, e.clientY, 14)) e.preventDefault(); });
addEventListener('pointerdown', e => {
  if (mode !== 'trip' || kt.k === 0 || calm.matches || e.button || skipT(e.target)) return; const x = e.clientX, y = e.clientY + scrollY;
  if (onBall(x, e.clientY, e.pointerType === 'touch' ? 22 : 14)) { loose(); if (!F.on) return; F.drag = true; F.id = e.pointerId; F.gx = x - ball.x; F.gy = e.clientY + scrollY - ball.y; F.tx = F.x; F.ty = F.y; F.vx = F.vy = 0; F.from = [x, y, performance.now()]; F.tr = [[x, y, performance.now()]]; body.classList.add('hold'); return; }
  const f = FL.find(q => y > q - catH * 1.05 && y < q + 46); if (f === undefined || Math.abs(ball.y + ball.r - f) > 40 || Math.abs(x - cx0) < catH * .5) return; const [a, b] = wall(); push((clamp(x, a, b) - ball.x) * .0268, 0);
});
addEventListener('pointermove', e => { if (!F.drag || e.pointerId !== F.id) return; const x = e.clientX, y = e.clientY + scrollY; F.tx = x - F.gx; F.ty = FL[kt.k] - ball.r * .92 - (y - F.gy); F.tr.push([x, y, performance.now()]); if (F.tr.length > 6) F.tr.shift(); wake(); }, { passive: true });
const letGo = e => { if (!F.drag || e.pointerId !== F.id) return; F.drag = false; const now = performance.now(), [x0, y0, t0] = F.from, x = e.clientX, y = e.clientY + scrollY; F.wait = 7;
  if (now - t0 < 260 && Math.hypot(x - x0, y - y0) < 8) { const d = F.gx <= 0 ? 1 : -1; F.vx = d * (small ? 6.5 : 9.5); F.vy = 3.2; F.y = Math.max(F.y, .1); return; } /* a tap sends it off, away from the finger */
  const old = F.tr.find(q => now - q[2] < 90); if (old && now - old[2] > 4) { const q = 16.7 / (now - old[2]); F.vx = clamp((x - old[0]) * q, -24, 24); F.vy = clamp((old[1] - y) * q, -20, 17); } };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
let bx0 = 0, cx0 = 0;
/* the running cycle is driven by the ground it covers, so a planted foot stays planted. Lean is a spring: it tips into a start, rocks back when it brakes, then settles */
let leanV = 0, pvx = 0; const CYCLE = 92 * 2 / .35;
function stride(vx, T, big) {
  T = clamp(T, .01, 2.5); const u = catH * big / 420, sp = Math.abs(vx) * 60 / (420 * u), acc = (vx - pvx) / u / T; pvx = vx;
  pose.run = lerp(pose.run, clamp(sp / 1.3), 1 - Math.pow(.84, T)); if (pose.run < .012) pose.run = 0; pose.amp = lerp(pose.amp, clamp(.40 + sp * .16, .40, 1), 1 - Math.pow(.85, T));
  if (pose.run) pose.ph = (pose.ph + Math.abs(vx) * T / (u * CYCLE * pose.amp)) % 1; else pose.ph = .08;
  const to = clamp(Math.sign(vx) * .036 * Math.min(sp, 4) + clamp(acc, -1.2, 1.2) * .13, -.2, .2); for (let i = 0; i < 2; i++) { leanV += ((to - pose.lean) * .085 - leanV * .27) * T / 2; pose.lean += leanV * T / 2; } if (!vx && Math.abs(pose.lean) + Math.abs(leanV) < .0015) pose.lean = leanV = 0;
}
/* one real jump: it gathers, goes up, comes down, gives way and recovers */
const cheer = (t, at) => t.to(pose, { squash: 1, duration: .20, ease: 'sine.inOut' }, at).set(pose, { joy: 1 }, at + .16).to(pose, { squash: -.35, duration: .12, ease: 'power2.out' }, at + .22).to(kt, { j: 1, duration: .25, ease: 'power2.out' }, at + .24).to(kt, { j: 0, duration: .23, ease: 'power2.in' }, at + .49).to(pose, { squash: 1, duration: .09, ease: 'power2.out' }, at + .71).to(pose, { squash: 0, duration: .5, ease: 'back.out(2)' }, at + .80).set(pose, { joy: 0 }, at + 1.5);
/* nothing travels with the scroll. The pair stays on its floor and leaves with the page. When a new section has come to rest, the ball rolls in along that floor,
   slowly and once, and the cat trots in behind it. A section seen before simply has them sitting there */
const RO = { x: 0 }, seenF = new Set([0]);
function settle(k) { trip.classList.remove('away');
  const sd = sideOf(k), first = !seenF.has(k) && !calm.matches; seenF.add(k); kt.tl?.kill(); F.hop?.kill(); P.tl?.kill(); gsap.killTweensOf([P, pose, RO, bO]); Object.assign(P, { on: false, w: 0, b: 0, c: 0, j: 0, yaw: 0, h: 0 }); F.on = F.drag = false; F.y = 0; bO.x = 0; body.classList.remove('hold'); Object.assign(pose, { squash: 0, tap: 0, pitch: 0, nod: 0, joy: 0, blink: 0, run: 0, lean: 0, yaw: 0 }); leanV = pvx = 0; glance = 0;
  kt.k = k; kt.big = szOf(k); kt.j = 0; pos = lastI = KR[k]; const rx = restX(k), y = FL[k], off = first ? (sd > 0 ? W + R * 1.6 * kt.big - rx : -R * 1.6 * kt.big - rx) : 0; RO.x = off; bx0 = rx + off; kt.x = cx0 = seat(k) + off;
  lay(rx + off, y, k ? rx + off + sd * most(k) * .82 : -110); still = 0;
  if (first) { const T = clamp(Math.abs(off) / 235, 1.5, 3.4); pose.yaw = -sd * .9; kt.tl = gsap.timeline({ onUpdate: wake }).to(RO, { x: 0, duration: T, ease: 'sine.out' }, .1).to(kt, { x: () => seat(k), duration: T + .12, ease: 'sine.out' }, .22).to({}, { duration: .5 }); }
  wake();
}
const most = k => k === 0 ? W + 260 : k === FL.length - 1 ? span * 1.75 : small ? 150 : 230;
function frame(_, dms) {
  if (mode !== 'trip') return; const T = dms / 16.7, soft = k => calm.matches ? 1 : 1 - Math.pow(k, T);
  const goal = sY = scrollY;
  const end = sY / maxScroll, want = clamp(idxOf(sY), I0, iEnd);
  /* which floor is on screen? The pair moves there only when its own floor is out of sight and the page is still */
  { const inV = f => f > scrollY + H * .30 && f < scrollY + H + 6, a = FL.findIndex((f, i) => i && inV(f)), gone = !inV(FL[kt.k]); if (Math.abs(scrollY - lastS) > .5) quiet = 0; else quiet += dms; lastS = scrollY; if (gone && a >= 0 && quiet > 140) settle(a); pos = KR[kt.k]; }
  const home = true, busy = !!kt.tl?.isActive(), fk = kt.k;
  /* out of sight, or asleep on its floor: the page may scroll, there is nothing to work out or to draw */
  { const f = FL[kt.k], out = f < scrollY - 90 || f - band() > scrollY + H; if (asleep || (out && !busy && !F.drag)) { if (quiet > 400) { gsap.ticker.remove(frame); running = false; } return; } }
  const k = big1(kt.k) ? 0 : 1;
  const px = restX(kt.k), py = kt.k ? FL[kt.k] : at(pos)[1], tx = tanX(pos), ty = tanY(pos), r = lerp(BR, R, k), ds = pos - lastI; lastI = pos; vel = lerp(vel, ds * STEP, soft(.75));
  const big = kt.big, ax = kt.x, ay = FL[kt.k];
  if (!P.on && !calm.matches && end > .985 && kt.k === KR.length - 1 && still > 700 && P.w < .01 && home && !busy) { take(); play(-1); }
  if (F.on) { toy(Math.min(T, 2.4)); if (kt.k === KR.length - 1 && F.rest > 170 && !F.cv) { F.on = false; play(P.b > P.c ? 1 : -1); } }
  if (P.on && F.on === false && !P.tl?.isActive() && Math.abs(scrollY - P.s) > 1e9) { P.on = F.on = F.drag = false; body.classList.remove('hold'); P.tl?.kill(); F.hop?.kill(); gsap.killTweensOf(pose, 'squash,tap'); gsap.to(pose, { squash: 0, tap: 0, duration: .2 }); gsap.killTweensOf(P); gsap.to(P, { w: 0, j: 0, duration: .8, ease: 'sine.inOut', onUpdate: wake }); gsap.to(P, { h: 0, duration: .3 }); }
  const bx = lerp(px + RO.x, P.b, P.w) + bO.x, cx = lerp(ax, P.c, P.w), db = bx - bx0; bx0 = bx; rot += db / r;
  if (F.y > 0 && !F.on) F.y = P.w < .02 ? 0 : F.y; const lift = F.y * P.w, floorY = P.w > .5 ? lerp(py, FL[kt.k], P.w) : py, by = floorY - r * .92 - lift;
  paintBall(bx, by, r, P.w > .5 ? 1 : veil(bx, py - r, 40, .12), 1, 0); line.rad = lerp(TH * 1.25, TH, k);
  const len = most(kt.k); if (calm.matches) { lay(bx, FL[Math.max(0, fk)], bx + (fk ? sideOf(fk) : -1) * (fk ? len * .8 : bx + 80)); strand(); } else rope(bx, by + r * .86, dms, lift > 4 ? -1 : fk, len);
  const vx = (cx - cx0) / Math.max(T, .01), cv = Math.abs(vx); cx0 = cx; stride(vx, T, kt.big); const hopT = clamp(P.j * 6);
  gait = pose.run; if (cv > .3) still = 0; else still += dms;
  /* it turns as a round body: sideways when it goes sideways, to the front when it comes down the page or rests */
  const look = eye !== null && gait < .05 ? clamp((eye - cx) / (W * .5), -1, 1) * .5 : 0, turnTo = lerp(gait > .06 ? Math.sign(vx) * .90 : home ? glance || look : clamp((bx - cx) / (W * .3), -1, 1) * .5, P.yaw * .96, P.w), y0 = pose.yaw;
  pose.yaw = calm.matches ? 0 : lerp(pose.yaw, turnTo, soft(.80)); if (Math.abs(pose.yaw - turnTo) < .004) pose.yaw = turnTo; pose.ear = lerp(pose.ear, clamp((pose.yaw - y0) / Math.max(T, .01) * -14, -1, 1), soft(.80)); if (Math.abs(pose.ear) < .004) pose.ear = 0;
  const low = SEC[kt.k] === '#side' && H < 740 ? .35 : 1; /* stays under the buttons when the window is short */ const up = P.j * catH * .92 * P.w + (Math.sin(Math.PI * poke) * .14 + kt.j * .24 * low) * catH * big; pose.air = Math.max(hopT, kt.j * .7); rig.draw();
  const al = veil(cx, ay - catH * .5, 54, 0); catEl.style.opacity = al;
  paintCat(cx, ay + 3, 0, big, big, (1 - clamp(up / catH / big) * .55) * al, up); gfx(); handle();
  if ((!P.w || (F.on && F.rest > 60 && !F.cv && !P.j && !F.hop?.isActive())) && performance.now() - lieT > 300 && !bO.x && !busy && Math.abs(vel) < .02 && gait === 0 && pose.lean === 0 && still > 900 && pose.yaw === turnTo && pose.ear === 0 && pose.air === 0 && !poke) asleep = true;
}
 addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { eye = e.clientX; const on = mode === 'trip' && !calm.matches && Math.hypot(e.clientX - ball.x, e.clientY + scrollY - ball.y) < ball.r + 14; if (on !== body.classList.contains('grab')) body.classList.toggle('grab', on); wake(); } }, { passive: true }); document.addEventListener('pointerleave', () => { eye = null; wake(); });
const run = () => { if (!running && mode === 'trip') { running = true; gsap.ticker.add(frame); } }, wake = () => { if (asleep || !running) still = 0; asleep = false; run(); };
addEventListener('scroll', run, { passive: true });
/* a small answer when you tap near the cat */
addEventListener('pointerdown', e => { if (mode !== 'trip' || kt.k === 0 || calm.matches || poke || e.target.closest('a,button,input')) return; const m = sc.getBoundingClientRect(), x = m.left + m.width / 2; if (Math.abs(e.clientX - x) < catH * .7 && e.clientY < m.bottom && e.clientY > m.top - catH * BIG) { const o = { v: 0 }; wake(); gsap.to(o, { v: 1, duration: .5, ease: 'sine.inOut', onUpdate() { poke = o.v; }, onComplete() { poke = 0; } }); } });

/* ---------- loading and hero live in hero.js; here only the real progress of the page is counted ---------- */
const load = {};
function loader() {
  const urls = ['assets/yarn.webp']; /* what the first screen is made of. The pictures of the projects load behind it and hold nobody up */ let ok = 0; const jobs = [...urls.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; })), document.fonts.ready, yarnReady, rigReady], t0 = performance.now();
  jobs.forEach(p => p.then(() => ok++)); const progress = () => performance.now() - t0 > 9000 ? 1 : ok / jobs.length; Promise.all(jobs).then(() => Work.pictures()); setTimeout(() => Work.pictures(), 9000);
  /* the whole entrance is for the first visit. ?intro plays it again */ let been = false; try { been = !!localStorage.getItem('yw') && !/[?&]intro/.test(location.search); localStorage.setItem('yw', '1'); } catch {}
  Hero.begin({ calm: calm.matches, jump: been || scrollY > innerHeight * .5 || location.hash.length > 1, letters, dot: $('.wm .d'), progress, done() { body.classList.remove('loading'); start(); Work.deep(); } });
}
/* a phone that falls behind gets a slightly softer thread and a plain folder front instead of dropped frames */
function pace() { let n = 0, sum = 0, last = 0; gsap.ticker.add((_, d) => { if (document.hidden || d > 250) return; if (!running && scrollY > H) return; sum += d; if (++n < 70) return; const a = sum / n; n = sum = 0; if (a < 25 || last > 1) return; last++; Yarn.cap = [1.5, 1.2][last - 1]; if (last > 1) body.classList.add('lite'); layH = 0; force = true; if (mode === 'trip') { place(); asleep = false; wake(); } Hero.sharp(); }); }
function start() { setTimeout(pace, 2500); mode = 'trip'; lift = 0; measure(); trip.classList.add('away'); sY = scrollY; pos = cat = lastI = clamp(idxOf(sY), I0, N); dir = turn = 1; vel = gait = 0; still = 0; bx0 = PX[Math.round(pos)]; kt.big = szOf(kt.k); kt.x = cx0 = seat(kt.k); P.w = 0; P.on = false; pos = lastI = KR[0]; bx0 = restX(kt.k); if (!RX[0]) lay(PX[Math.round(pos)], PY[Math.round(pos)], PX[Math.round(pos)] - 90); wake(); if (!calm.matches) idle(); }

/* the margins of an observer are ignored when the page is shown inside another site's frame, unless the root is named */
const Seen = (cb, o) => { try { return new IntersectionObserver(cb, { ...o, root: document }); } catch { return new IntersectionObserver(cb, o); } };
/* ---------- navigation ---------- */
const links = $$('nav a'), thumb = $('.thumb'); let onNav = null;
function navTo(a) { onNav = a; links.forEach(l => { l.classList.toggle('on', l === a); a === l ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); }); thumb.style.opacity = a ? 1 : 0; if (a) { thumb.style.width = a.offsetWidth + 'px'; thumb.style.transform = `translateX(${a.offsetLeft}px)`; } }
let goal = null, goalT = 0; const free = () => { clearTimeout(goalT); goal = null; navTo(seenNav); }; let seenNav = null; const lit = a => { seenNav = a; if (!goal) navTo(a); };
links.forEach(a => a.addEventListener('click', () => { goal = a; navTo(a); clearTimeout(goalT); goalT = setTimeout(free, 1400); })); addEventListener('scrollend', () => goal && free()); addEventListener('wheel', () => goal && free(), { passive: true });
/* the lit word is read from where the sections really stand: the last one whose top has passed a line a little above the middle; at the very end, the last one */
const secs = [['#hero', -1], ['#projects', 0], ['#about', 1], ['#skills', 2], ['#connect', 3]].map(([q, i]) => [$(q), links[i] || null]); let whereT = 0;
const where = () => { whereT = 0; let a = null; for (const [s, l] of secs) if (s.getBoundingClientRect().top <= innerHeight * .42) a = l; if (scrollY > innerHeight * .5 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4) a = links[3]; if (a !== seenNav || (!goal && a !== onNav)) lit(a); };
const whereSoon = () => { whereT ||= requestAnimationFrame(where); }; addEventListener('scroll', whereSoon, { passive: true }); addEventListener('resize', whereSoon); where();
const lv = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { threshold: .3 }); $$('main>section').forEach(s => lv.observe(s));

const sm = () => innerWidth < 760;

/* ---------- about: a badge that hangs, swings and turns ---------- */
const swing = $('.swing'), badge = $('.badge'), flip = $('.flip'); const b = { th: 0, w: 0, rx: 0, ry: 0, tx: 0, ty: 0, f: 0, fv: 0, ft: 0 }; let bRun = false, over = false;
function bStep(_, d) {
  const h = Math.min(d, 40) / 1000 / 2; for (let k = 0; k < 2; k++) { b.w += (-34 * Math.sin(b.th) - 2.1 * b.w) * h; b.th += b.w * h; b.fv += (-95 * (b.f - b.ft) - 13 * b.fv) * h; b.f += b.fv * h; }
  b.rx = lerp(b.rx, b.tx, .12); b.ry = lerp(b.ry, b.ty, .12); swing.style.transform = `rotate(${b.th}rad)`; flip.style.transform = `rotateX(${b.rx}deg) rotateY(${b.f + b.ry}deg)`;
  if (!over && Math.abs(b.th) + Math.abs(b.w) < .0015 && Math.abs(b.f - b.ft) + Math.abs(b.fv) < .05 && Math.abs(b.rx) + Math.abs(b.ry) < .05) { gsap.ticker.remove(bStep); bRun = false; }
}
const bWake = () => { if (!bRun) { bRun = true; gsap.ticker.add(bStep); } };
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); if (!calm.matches) { b.th = .20; b.w = -.5; bWake(); } } }), { threshold: .35 }).observe($('.hang'));
if (!calm.matches) { swing.style.transform = 'rotate(.2rad)'; }
badge.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || calm.matches) return; over = true; b.w += clamp(e.movementX * .03, -.8, .8); bWake(); });
badge.addEventListener('pointermove', e => { if (!over) return; const r = badge.getBoundingClientRect(); b.ty = ((e.clientX - r.left) / r.width - .5) * 13; b.tx = -((e.clientY - r.top) / r.height - .5) * 10; b.w += clamp(e.movementX * .0022, -.12, .12); });
badge.addEventListener('pointerleave', () => { over = false; b.tx = b.ty = 0; });
badge.addEventListener('click', () => { const on = badge.getAttribute('aria-pressed') !== 'true'; badge.setAttribute('aria-pressed', on); badge.setAttribute('aria-label', on ? 'About. Cloud engineering, creative tools, automation. Now studying AWS. Turn the badge back' : 'YEYIWON. Frontend, Cloud, Automation. Turn the badge over'); b.ft = on ? 180 : 0; if (calm.matches) { b.f = b.ft; flip.style.transform = `rotateY(${b.f}deg)`; return; } b.w += on ? .55 : -.55; bWake(); });

/* ---------- skills: a small tool tray, built from data ---------- */
const OWN = {
  net: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M8.600 11 15.500 7M8.600 13.200l6.900 4"/><circle class="nd" cx="6" cy="12" r="2.700"/><circle class="nd" cx="18" cy="5.700" r="2.700"/><circle class="nd" cx="18" cy="18.300" r="2.700"/></g>',
  api: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="l" d="M8 3.500H7a2.500 2.500 0 0 0-2.500 2.500v3.200c0 1.500-1 2.800-2.500 2.800 1.500 0 2.500 1.300 2.500 2.800V18A2.500 2.500 0 0 0 7 20.500h1"/><path class="r" d="M16 3.500h1A2.500 2.500 0 0 1 19.500 6v3.200c0 1.500 1 2.800 2.500 2.800-1.500 0-2.500 1.300-2.500 2.800V18a2.500 2.500 0 0 1-2.500 2.500h-1"/></g><g class="pt"><circle cx="8.800" cy="12" r="1.250"/><circle cx="12" cy="12" r="1.250"/><circle cx="15.200" cy="12" r="1.250"/></g>' };
const glyph = k => { if (OWN[k]) return `<svg viewBox="0 0 24 24" aria-hidden="true">${OWN[k]}</svg>`; const g = ICONS[k]; return `<svg viewBox="${g.vb}" aria-hidden="true">${g.p.map((d, i) => `<path d="${d}" fill="${g.c[i]}" fill-rule="evenodd"/>`).join('')}</svg>`; };

const O = { transformOrigin: '50% 50%' }, MOVES = {
  turn60: s => gsap.fromTo(s, { rotation: 0, ...O }, { rotation: 60, duration: .8, ease: 'back.out(1.6)' }), turn180: s => gsap.fromTo(s, { rotation: 0, ...O }, { rotation: 180, duration: .8, ease: 'back.out(1.3)', onComplete() { gsap.set(s, { rotation: 0 }); } }),
  orbit: s => gsap.fromTo(s, { rotation: 0, ...O }, { rotation: 180, duration: 1.2, ease: 'power2.inOut' }), burst: s => gsap.timeline().to(s, { scale: .72, rotation: -18, duration: .16, ...O }).to(s, { scale: 1, rotation: 0, duration: .7, ease: 'elastic.out(1.2,.45)' }),
  twinkle: s => gsap.timeline().to(s, { scale: .35, rotation: 45, duration: .22, ease: 'power2.in', ...O }).to(s, { scale: 1, rotation: 90, duration: .55, ease: 'back.out(2.2)' }).set(s, { rotation: 0 }),
  caret: s => gsap.fromTo(s.children[2], { opacity: 1 }, { opacity: 0, duration: .01, repeat: 5, yoyo: true, repeatDelay: .2 }), nod: s => gsap.timeline().to(s, { y: -7, duration: .17, ease: 'power2.out' }).to(s, { y: 0, duration: .5, ease: 'bounce.out' }),
  wipe: s => gsap.fromTo(s, { clipPath: 'polygon(0 0,0 0,0 0)' }, { clipPath: 'polygon(0 0,210% 0,0 210%)', duration: .7, ease: 'power2.inOut', clearProps: 'clipPath' }), type: s => gsap.fromTo(s, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'steps(5)', clearProps: 'clipPath' }),
  drop: s => gsap.fromTo(s, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'bounce.out' }),
  steam: s => gsap.fromTo([s.children[2], s.children[6]].filter(Boolean), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .75, stagger: .13, ease: 'power2.out' }),
  sway: s => gsap.timeline().to(s, { rotation: -16, transformOrigin: '30% 92%', duration: .2 }).to(s, { rotation: 0, duration: .9, ease: 'elastic.out(1.1,.35)' }), waddle: s => gsap.timeline().to(s, { rotation: -11, duration: .13, transformOrigin: '50% 95%' }).to(s, { rotation: 11, duration: .2, repeat: 2, yoyo: true }).to(s, { rotation: 0, duration: .25 }),
  smile: s => gsap.fromTo([...s.children].slice(-2), { x: -5, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'back.out(2)', stagger: .06 }), ping: s => gsap.timeline().fromTo($('path', s), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .45, clearProps: 'all' }, .1).fromTo($$('.nd', s), { scale: .4, ...O }, { scale: 1, duration: .5, ease: 'back.out(3)', stagger: .14 }, 0),
  stack: s => { const k = [...s.children].filter(c => { const q = c.getBBox(); return q.width < 22 && q.height < 22; }).sort((p, q) => q.getBBox().y - p.getBBox().y); return gsap.fromTo(k, { y: -34, opacity: 0 }, { y: 0, opacity: 1, duration: .42, ease: 'bounce.out', stagger: .05 }); },
  link: s => gsap.fromTo(s, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .75, ease: 'power2.inOut', clearProps: 'clipPath' }), braces: s => gsap.timeline().fromTo($('.l', s), { x: 5 }, { x: 0, duration: .5, ease: 'back.out(3)' }, 0).fromTo($('.r', s), { x: -5 }, { x: 0, duration: .5, ease: 'back.out(3)' }, 0).fromTo($$('.pt circle', s), { opacity: 0 }, { opacity: 1, duration: .1, stagger: .12 }, .15) };
SKILLS.push({ group: 'All', all: true, items: SKILLS.flatMap(g => g.items) });
const shelf = $('#shelf'), tabs = $('.tabs'), tdot = $('.tdot'); let grp = -1;
const tabB = SKILLS.map((g, i) => { const t = document.createElement('button'); t.type = 'button'; t.className = 'tab'; t.id = 'tab' + i; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', 'shelf'); t.textContent = g.group; t.onclick = () => showG(i); tabs.append(t); return t; });
function dotTo(i, now) { const t = tabB[i]; if (!t) return; gsap.to(tdot, { x: t.offsetLeft, width: t.offsetWidth, duration: now ? 0 : dur(.45), ease: 'power3.out', overwrite: true }); }
document.fonts?.ready.then(() => dotTo(grp, true));
/* the room follows what is in it; the floor and the cat below come along */
function fitShelf(now) { const u = $('.grp:not(.gone)', shelf); if (!u) return; const h = u.offsetHeight + 6; gsap.killTweensOf(shelf, 'height'); if (now || calm.matches) { shelf.style.height = h + 'px'; return; } gsap.to(shelf, { height: h, duration: .5, ease: 'power3.inOut', onUpdate: tripMoved, onComplete: tripMoved }); }
function showG(i, quiet) {
  if (i === grp) return; const way = i > grp ? 1 : -1, old = [...shelf.children]; grp = i; tabB.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); shelf.setAttribute('aria-labelledby', 'tab' + i); dotTo(i);
  old.forEach(o => { o.setAttribute('aria-hidden', 'true'); o.classList.add('gone'); calm.matches ? o.remove() : gsap.to(o.children, { x: -way * 26, opacity: 0, duration: .22, ease: 'power2.in', stagger: { each: .014, from: way > 0 ? 'start' : 'end' }, onComplete: () => o.remove() }); });
  const ul = document.createElement('ul'); ul.className = SKILLS[i].all ? 'grp all' : 'grp n' + SKILLS[i].items.length; const step = SKILLS[i].all ? .014 : .04; SKILLS[i].items.forEach((k, n) => { const e = document.createElement('li'); e.className = 'tool'; e.tabIndex = 0; e.style.setProperty('--d', -n * .47 + 's'); e.innerHTML = `<span class="lev">${glyph(k.icon)}</span><b>${k.name}${k.learning ? '<small>Learning</small>' : ''}</b>`; const play = () => { if (calm.matches || e.pl?.isActive()) return; e.pl = MOVES[k.move]?.($('svg', e)); }; e.play = play; ['pointerenter', 'focus', 'click'].forEach(v => e.addEventListener(v, play)); ul.append(e); }); shelf.append(ul); fitShelf(quiet);
  if (!calm.matches && !quiet) [...ul.children].forEach((e, n) => gsap.fromTo(e, { x: way * 30, y: 12, opacity: 0, scale: .88 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: .55, delay: .20 + (way > 0 ? n : ul.children.length - 1 - n) * step, ease: 'power3.out', clearProps: 'transform,opacity' }));
}
tabs.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const i = (grp + d + tabB.length) % tabB.length; showG(i); tabB[i].focus(); } });
/* one icon at a time does its own little move */
let turnI = 0; const nextIcon = () => { gsap.delayedCall(1.9, nextIcon); if (!$('#skills').classList.contains('live') || document.hidden || Work.detail) return; const it = $$('.grp:not(.gone) .tool', shelf); if (it.length && !it.some(e => e.pl?.isActive())) it[turnI++ % it.length].play(); }; if (!calm.matches) gsap.delayedCall(2.4, nextIcon);
showG(0, true); if (!calm.matches) { gsap.set(shelf, { opacity: 0 }); new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); gsap.set(shelf, { opacity: 1 }); const k = grp; grp = -1; shelf.innerHTML = ''; showG(k); } }), { threshold: .4 }).observe(shelf); }

/* ---------- connect: the end of the thread. It is drawn in under the address, the letters rise behind it; it can be plucked, and it ties itself into a tick when the address is copied ---------- */
const MAIL = '4576874@gmail.com', press = e => { if (!calm.matches) gsap.timeline().to(e, { scale: .95, duration: .08 }).to(e, { scale: 1, duration: .45, ease: 'elastic.out(1.1,.5)', clearProps: 'transform' }); };
(() => {
  const cx = $('.cx'), m = $('.cx-m'), cv = $('.cx-t'), c = cv.getContext('2d'), say = $('.say'); m.innerHTML = [...MAIL].map(q => `<span aria-hidden="true">${q}</span>`).join(''); $('[data-k=mail]').href = 'mailto:' + MAIL; const ch = $$('span', m), N = 44, Y = new Float32Array(N), VY = new Float32Array(N);
  let w = 0, h = 0, x0 = 0, x1 = 0, y = 0, T = 26, near = [], on = false, seen = false; const q = { d: 0, tick: 0, slack: 0 };
  /* the end of the thread: a loop at rest, a tick when it is done */
  const LOOP = [], TICK = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = clamp((u - .22) / .56) * Math.PI * 2; LOOP.push([u < .22 ? u / .22 * .95 : u < .78 ? .95 + Math.sin(a) * .5 : .95 + (u - .78) / .22 * .95, u < .22 ? 0 : u < .78 ? -(1 - Math.cos(a)) * .52 : -Math.sin((u - .78) / .22 * 1.6) * .16]); const v = u * 1.55; TICK.push(v < .5 ? [.25 + v, v - .5] : [.75 + (v - .5) * 1.25, -(v - .5) * 1.55]); }
  function size() { const a = cx.getBoundingClientRect(), b = m.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = document.documentElement.clientWidth; T = clamp(b.height * .46, 17, 30); h = Math.round(b.height + T * 3.2); cv.style.left = -a.left + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; c.setTransform(d, 0, 0, d, 0, 0); x0 = -6; x1 = Math.min(b.right + 6, w - T * 2.3); y = b.height + 5; near = ch.map(e => { const r = e.getBoundingClientRect(); return (r.left + r.width / 2 - x0) / (x1 - x0); }); draw(); }
  function draw() {
    c.clearRect(0, 0, w, h); if (q.d <= 0) return; const P = [], L = x1 - x0; for (let i = 0; i < N; i++) { const u = i / (N - 1); P.push([x0 + L * u, y + Y[i] + Math.sin(u * Math.PI) * q.slack * 26 + Math.sin(u * 9 + 1) * 1.1 * (1 - q.tick)]); }
    const e = P.at(-1); for (let i = 1; i <= 30; i++) { const a = LOOP[i], b = TICK[i], k = q.tick; P.push([e[0] + lerp(a[0], b[0], k) * T, e[1] + lerp(a[1], b[1], k) * T + q.slack * i * .7]); }
    const n = Math.max(2, Math.ceil(P.length * q.d)), path = () => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(...P[n - 1]); };
    c.lineCap = c.lineJoin = 'round'; path(); c.strokeStyle = '#1B3DEB'; c.lineWidth = small ? 4.2 : 5; c.stroke(); path(); c.setLineDash([2.2, 3.4]); c.strokeStyle = 'rgba(150,176,255,.62)'; c.lineWidth = small ? 1.7 : 2; c.stroke(); c.setLineDash([]);
  }
  function step() { let e = 0; for (let s = 0; s < 3; s++) { for (let i = 1; i < N - 1; i++) VY[i] = (VY[i] + ((Y[i - 1] + Y[i + 1]) / 2 - Y[i]) * .62 - Y[i] * .012) * .965; for (let i = 1; i < N - 1; i++) { Y[i] += VY[i]; e = Math.max(e, Math.abs(Y[i]) + Math.abs(VY[i])); } } draw(); if (e < .06 && !gsap.isTweening(q)) { Y.fill(0); VY.fill(0); on = false; gsap.ticker.remove(step); draw(); } }
  const go = () => { if (!on) { on = true; gsap.ticker.add(step); } }, pluck = (px, f) => { if (calm.matches) return; const k = clamp((px - x0) / (x1 - x0)) * (N - 1); for (let i = 1; i < N - 1; i++) VY[i] += f * Math.exp(-((i - k) ** 2) / 7); go(); };
  function show() { if (seen) return; seen = true; size(); if (calm.matches) { q.d = 1; draw(); cx.classList.add('in'); return; } cx.classList.add('in'); gsap.set(ch, { yPercent: 112 }); go(); gsap.to(q, { d: 1, duration: .95, ease: 'power2.inOut' }); ch.forEach((e, i) => gsap.to(e, { yPercent: 0, duration: .55, ease: 'back.out(1.7)', delay: .12 + near[i] * .58 })); gsap.fromTo('.cx-r>*', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, ease: 'power3.out', stagger: .06, delay: .62, clearProps: 'all' }); setTimeout(() => pluck(x1 - 60, 5), 980); }
  Seen(es => es.forEach(e => e.isIntersecting && show()), { rootMargin: '0px 0px -22% 0px', threshold: 0 }).observe(cx); addEventListener('resize', () => seen && setTimeout(size, 140)); document.fonts.ready.then(() => seen && size());
  let lx = 0; m.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (Math.abs(e.clientX - lx) > 26) { lx = e.clientX; pluck(lx, 1.7); } }, { passive: true });
  /* the clipboard may be closed to a page inside a frame or without https: then the old way, and if that fails too, the address is selected and the page says so */
  const old = () => { const t = document.createElement('textarea'); t.value = MAIL; t.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok; };
  let back; async function copy(e) { const el = e.currentTarget; press(el === m ? $('[data-k=copy]') : el); let ok = false; try { await navigator.clipboard.writeText(MAIL); ok = true; } catch { ok = old(); if (ok) el.focus({ preventScroll: true }); }
    clearTimeout(back); gsap.killTweensOf(q); q.d = 1; if (ok) { say.textContent = '메일 주소를 복사했어요.'; go(); gsap.to(q, { tick: 1, slack: 0, duration: dur(.42), ease: 'back.out(1.5)', onUpdate: draw, onComplete: draw }); pluck((x0 + x1) / 2, -4); } else { say.textContent = '복사하지 못했어요. 주소를 선택해 두었으니 직접 복사해 주세요.'; try { getSelection().selectAllChildren(m); } catch {} go(); gsap.to(q, { slack: 1, tick: 0, duration: dur(.5), ease: 'power2.out', onUpdate: draw, onComplete: draw }); }
    say.classList.add('on'); cx.classList.toggle('ok', ok); back = setTimeout(() => { say.classList.remove('on'); cx.classList.remove('ok'); go(); gsap.to(q, { tick: 0, slack: 0, duration: dur(.5), ease: 'power2.inOut', onUpdate: draw, onComplete() { draw(); say.textContent = ''; } }); }, ok ? 2600 : 6000); }
  m.addEventListener('click', copy); $('[data-k=copy]').addEventListener('click', copy); $$('.cx-r a').forEach(a => a.addEventListener('click', () => press(a)));
  window.__cx = { q, get on() { return on; } };
})();
const up = $('.totop'), upR = $('.totop .go'); up.onclick = () => { scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); $('.brand').focus({ preventScroll: true }); }; const upd = () => { up.classList.toggle('on', scrollY > innerHeight * .6); upR.style.strokeDashoffset = 1 - clamp(scrollY / maxScroll); }; addEventListener('scroll', upd, { passive: true }); upd();

/* ---------- section titles: they spring up once, the way the name does ---------- */
$$('main .sec h2').forEach(e => { const t = e.textContent; e.setAttribute('aria-label', t); e.innerHTML = [...t].map(q => q === ' ' ? ' ' : `<span aria-hidden="true">${q}</span>`).join(''); const q = $$('span', e); if (calm.matches) return; gsap.set(q, { scaleY: 0, scaleX: 1.3, transformOrigin: '50% 82%' });
  Seen((es, o) => es.forEach(v => { if (!v.isIntersecting) return; o.disconnect(); const k = { each: .04, from: 'start' }; gsap.to(q, { scaleY: 1, duration: 1.0, ease: 'elastic.out(1,.55)', stagger: k, delay: .05 }); gsap.to(q, { scaleX: 1, duration: 1.0, ease: 'elastic.out(1,.55)', stagger: k, delay: .09, onComplete: () => gsap.set(q, { clearProps: 'all', willChange: 'auto' }) }); }), { rootMargin: '0px 0px -30% 0px', threshold: 0 }).observe(e); });

/* ---------- start ---------- */
function tripMoved() { if (mode !== 'trip') return; measure(); wake(); }
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (matchMedia('(pointer:coarse)').matches && document.documentElement.clientWidth === W && Math.abs(innerHeight - H) < 140 && scrollY > 4) return; navTo(onNav); Work.resize(); Apps.resize(); fitShelf(true); tripMoved(); dotTo(grp, true); }, 120); });
const rigReady = rig.load('assets/cat-rig.webp').catch(() => {});
const yarnReady = yarn.load('assets/yarn-n2.webp', 'assets/yarn-a2.webp').then(o => { gl = o; trip.classList.toggle('gl', o); force = true; yarn.onback = () => { force = true; gfx(); }; }, () => {}).then(() => { if (mode === 'trip') wake(); });
Work.init({ calm: () => calm.matches, moved: () => tripMoved() }); Apps.init({ calm: () => calm.matches });
document.fonts.ready.then(() => { navTo(onNav); measure(); Hero.ready().then(loader); });
window.__t = { frame, get why() { return { ropeE, bO: bO.x, tl: !!kt.tl?.isActive(), vel, gait, lean: pose.lean, still, yaw: pose.yaw, ear: pose.ear, air: pose.air, poke, Pw: P.w, on: F.on, rest: F.rest, cv: F.cv, asleep, running, quiet }; }, F, P, kt, get ball() { return [ball.x, ball.y]; }, get mode() { return mode; }, get state() { return Work.state; } };
})();
