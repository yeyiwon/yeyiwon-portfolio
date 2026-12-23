/* Loading and Hero. One continuous scene:
   CHASE > STOP > SURPRISED > RUN_AWAY > PEEK > APPROACH > PIN_YARN > RELEASE > IDLE, and then real play: WATCH, FOLLOW, TAP, LIE.
   The first ball ends as the dot of the i. The second one is a toy with weight, friction and a thread that can be held down. */
window.Hero = (() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a), damp = (k, T) => 1 - Math.pow(k, T);
  const hero = $('#hero'), sc = $('.hstage'), yCv = $('.hy', sc), cCv = $('.hc', sc), sB = $('.hsb', sc), sC = $('.hsc', sc), pct = $('.hpct'), grab = $('.hgrab', sc), fx = $('.hfx', sc), skipB = $('.hskip'), late = [$('.vert'), $('.role')], bar = $('.bar');
  const yarn = new Yarn(yCv), cat = new HeroCat(cCv), pose = cat.s;
  let letters = [], dot, calm, onDone, W = 0, H = 0, u = .4, tall = 160, rb = 34, F = 0, small = false, dotC = [0, 0], dotR = 14, r0 = 30, F0 = 0, nameR = 0, base = 0, LMAX = 400, last = 0, on = false, vis = true, intro = true, tl = null, dirty = true;

  /* ---------- geometry: everything is read from the real word mark ---------- */
  function measure() {
    W = document.documentElement.clientWidth; H = hero.offsetHeight; small = W < 760; tall = small ? cl(H * .165, 112, 146) : cl(H * .245, 138, 212); u = tall / 410; rb = tall * .215; F = H - (small ? 78 : cl(H * .105, 58, 96)); LMAX = small ? W * .50 : Math.min(W * .40, 460);
    const h = hero.getBoundingClientRect(), d = dot.getBoundingClientRect(), n = letters.at(-1).parentNode.getBoundingClientRect(); dotC = [(d.left + d.right) / 2 - h.left, (d.top + d.bottom) / 2 - h.top]; dotR = dot.offsetWidth / 2; r0 = Math.max(dotR * 1.25, tall * .185); F0 = dotC[1] + r0; nameR = n.right - h.left; base = n.bottom - h.top - (n.height * .17);
    yarn.size(W, H); const B = HeroCat.box; cat.scale(u * Math.min(devicePixelRatio || 1, 2)); cCv.style.width = B.w * u + 'px'; cCv.style.height = B.h * u + 'px'; dirty = true;
  }

  /* ---------- the thread: position based, a fixed length, and one point of it can be held to the floor ---------- */
  const N = 100, X = new Float32Array(N), Y = new Float32Array(N), OX = new Float32Array(N), OY = new Float32Array(N), line = { X: [], Y: [], F: [], n: 0, s0: 0, rad: 2.6, end: 0 };
  const R = { la: 0, lb: 100, p: 0, pin: null, most: 400, floor: 0, energy: 0, show: false };
  function lay(x0, y, x1) { R.p = 0; R.la = 0; R.lb = Math.abs(x1 - x0); R.pin = null; for (let i = 0; i < N; i++) { X[i] = OX[i] = mix(x0, x1, i / (N - 1)); Y[i] = OY[i] = y; } }
  /* give the held part most of the points, without moving the thread */
  function resample(cut, k) { const S = [0]; for (let i = 1; i < N; i++) S[i] = S[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); const T = S[N - 1] || 1; cut = cl(cut, 0, T * .98); const nx = [], ny = [], ox = [], oy = []; let j = 1;
    for (let i = 0; i < N; i++) { const s = k ? (i <= k ? cut * i / k : cut + (T - cut) * (i - k) / (N - 1 - k)) : T * i / (N - 1); while (j < N - 1 && S[j] < s) j++; const f = cl((s - S[j - 1]) / (S[j] - S[j - 1] || 1)); nx.push(mix(X[j - 1], X[j], f)); ny.push(mix(Y[j - 1], Y[j], f)); ox.push(mix(OX[j - 1], OX[j], f)); oy.push(mix(OY[j - 1], OY[j], f)); }
    X.set(nx); Y.set(ny); OX.set(ox); OY.set(oy); R.la = cut; R.lb = T - cut; R.p = k; return T; }
  function rope(ax, ay, T, air) {
    const n = T > 1.4 ? 3 : 2, h = T / n, e = N - 1, x0 = X[0], y0 = Y[0]; R.energy = 0;
    for (let q = 1; q <= n; q++) {
      const bx = mix(x0, ax, q / n), by = mix(y0, ay, q / n), P = R.pin, p = P ? R.p : 0; X[0] = OX[0] = bx; Y[0] = OY[0] = by;
      if (P) { X[p] += (P[0] - X[p]) * cl(.30 * h); Y[p] += (P[1] - Y[p]) * cl(.30 * h); OX[p] = X[p]; OY[p] = Y[p]; const c = Math.hypot(X[p] - bx, Y[p] - by), tn = B.ten, g = cl(c * (1 + .02 * (1 - tn)) + 5 * (1 - tn), 14, LMAX + rb + 30); R.la += (g - R.la) * cl((g > R.la ? .8 : .12 + tn * .6) * h); R.la = Math.max(R.la, c); R.lb += (R.tail - R.lb) * cl(.05 * h); }
      else { const c = Math.hypot(X[e] - bx, Y[e] - by), g = cl(c * 1.02 + 5, air ? Math.min(R.most, tall * .95) : R.least ?? 90, R.most); R.lb += (g - R.lb) * cl((g > R.lb ? .5 : R.wind || .10) * h); }
      const sA = P ? R.la / p : 0, sB = R.lb / (e - p), dm = Math.pow(.90, h), rub = Math.pow(.52, h), fl = R.floor;
      for (let i = 1; i < N; i++) { if (P && i === p) continue; const x = X[i], y = Y[i], held = y > fl - 6; let vx = cl(x - OX[i], -34, 34) * dm, vy = cl(y - OY[i], -34, 34) * dm + .50 * h * h; if (held) vx *= rub; OX[i] = x; OY[i] = y; X[i] = x + vx; Y[i] = y + vy; }
      const lim = (i, j, s, wi, wj) => { const dx = X[j] - X[i], dy = Y[j] - Y[i], d = Math.hypot(dx, dy); if (d > s && d > 1e-4) { const k = (d - s) / d / (wi + wj || 1); X[i] += dx * k * wi; Y[i] += dy * k * wi; X[j] -= dx * k * wj; Y[j] -= dy * k * wj; } };
      if (P) for (let r = 0; r < 12; r++) { for (let i = 0; i < p; i++) lim(i, i + 1, sA, i ? 1 : 0, i + 1 === p ? 0 : 1); for (let i = p - 1; i >= 0; i--) lim(i, i + 1, sA, i ? 1 : 0, i + 1 === p ? 0 : 1); }
      if (P && B.ten > .01) for (let i = 1; i < p; i++) { const k = i / p, a = cl(B.ten * 1.3) * .6; X[i] += (mix(bx, X[p], k) - X[i]) * a; Y[i] += (mix(by, Y[p], k) - Y[i]) * a; } /* pulled tight, it is a straight line */
      for (let i = p + 1; i < N; i++) lim(i - 1, i, sB, 0, 1);
      for (let i = 1; i < e; i++) { if (P && i === p) continue; X[i] += (X[i - 1] + X[i + 1] - 2 * X[i]) * .16; Y[i] += (Y[i - 1] + Y[i + 1] - 2 * Y[i]) * .16; }
      for (let i = 3; i < e - 2; i++) { if (P && Math.abs(i - p) < 3) continue; X[i] += (X[i - 3] + X[i + 3] - 2 * X[i]) * .09; Y[i] += (Y[i - 3] + Y[i + 3] - 2 * Y[i]) * .09; }
      let s = 0; for (let i = e; i > 0; i--) { s += i > p ? sB : sA; if (P && i === p) continue; const a = i > p ? (i - p) * sB : Math.min(i, p - i) * sA, w = (Math.sin(s * .023) * 2.4 + Math.sin(s * .057 + 1) * 1.4) * cl((a - 12) / 50) * (1 - .7 * (B.ten || 0)); if (Y[i] > fl + w) Y[i] = fl + w; if (i % 4 === 0) R.energy = Math.max(R.energy, Math.abs(X[i] - OX[i]) + Math.abs(Y[i] - OY[i])); }
    }
  }
  function strand() { line.X.length = line.Y.length = line.F.length = 0; let len = 0, px = 0, py = 0; for (let i = 0; i < N; i++) { const x = X[i], y = Y[i], d = Math.hypot(x - px, y - py); if (i && d < .7) continue; if (i) len += d; line.X.push(x); line.Y.push(y); line.F.push(1); px = x; py = y; } line.n = line.X.length; line.s0 = 6000 - len; }

  /* ---------- the toy ball ---------- */
  const B = { x: -99, y: 0, vx: 0, vy: 0, drag: false, id: 0, gx: 0, gy: 0, px: 0, py: 0, tr: [], ten: 0, strain: 0, here: false, rest: 0 };
  const paw = () => { const [a, b] = cat.paw(); return [K.x + a * u, F + b * u]; };
  function ball(T) {
    if (B.roll) return; const x0 = B.x, lo = rb + 8, hi = W - rb - 8; let want = 0;
    if (B.drag) { const r = hero.getBoundingClientRect(); let tx = cl(B.px - r.left - B.gx, lo, hi), ty = cl(F - rb * .94 - (B.py - r.top - B.gy), 0, F - rb * 2 - 70);
      if (R.pin) { const dx = tx - R.pin[0], dy = -(ty + rb * .94), d = Math.hypot(dx, dy), m = R.max; if (d > m) { want = d - m; const a = m + 24 * (1 - Math.exp(-want / 110)); tx = R.pin[0] + dx / d * a; ty = Math.max(0, -dy / d * a - rb * .94); } }
      const k = damp(.48, T); B.x += (tx - B.x) * k; B.y += (ty - B.y) * k; B.vx = B.vy = 0; B.rest = 0; }
    else { B.vy -= .62 * T; B.x += B.vx * T; B.y += B.vy * T; if (B.y <= 0) { B.y = 0; B.vy = B.vy < -2.4 ? -B.vy * .42 : 0; if (B.vy) B.vx *= .88; } const g = B.y === 0; B.vx *= Math.pow(g ? .976 : .995, T); if (g && Math.abs(B.vx) < .10) B.vx = 0; if (B.x < lo) { B.x = lo; B.vx = Math.abs(B.vx) * .5; } if (B.x > hi) { B.x = hi; B.vx = -Math.abs(B.vx) * .5; }
      /* held by the paw, it can go no further than the thread */
      if (R.pin) { const dx = B.x - R.pin[0], dy = B.y + rb * .94, d = Math.hypot(dx, dy); if (d > R.max) { const nx = dx / d, ny = dy / d, v = B.vx * nx + B.vy * ny; B.x = R.pin[0] + nx * R.max; B.y = Math.max(0, ny * R.max - rb * .94); if (v > 0) { want = v * 22; B.vx -= nx * v * 1.32; B.vy -= ny * v * 1.32; } } }
      B.rest = g && !B.vx ? B.rest + T : 0; }
    /* the paw on the thread is also in the way of the ball */
    if (R.pin && B.y < tall * .45) { const s = R.side, m = R.pin[0] + s * (rb + 6); if ((B.x - m) * s < 0) { B.x = m; if (B.vx * s < 0) B.vx *= -.35; } }
    const t = R.pin ? 1 - Math.exp(-want / 90) : 0; B.ten += (t - B.ten) * damp(t > B.ten ? .55 : .82, T); if (B.ten < .004) B.ten = 0; B.pull = want; if (B.x !== x0) yarn.spin(0, .22, 1, (B.x - x0) / rb);
  }

  /* ---------- the body of the cat ---------- */
  const K = { x: -300, g: 0, z: 0, v: 0, face: 1, home: 0 }; let lean = 0, leanV = 0, pv = 0;
  /* the paws are driven by the ground they cover, so they never slide */
  function stride(dx, T) { const un = u * 92 * 2 / .35, sp = Math.abs(dx) / Math.max(T, .01) * 60 / (460 * u); pose.run += (cl(sp / .55) - pose.run) * damp(.80, T); if (pose.run < .012) pose.run = 0; pose.amp += (cl(.42 + sp * .20, .42, 1) - pose.amp) * damp(.85, T); if (pose.run) { if (pose.run < .2 && !dx) return; pose.ph = (pose.ph + Math.abs(dx) / (un * pose.amp)) % 1; } }
  function go(x, vmax, T, acc = 1) { const far = x - K.x, m = vmax * 460 * u / 60, a = m * .055 * acc * T, w = Math.abs(far) < 1.2 ? 0 : cl(far * .10, -m, m); K.v += cl(w - K.v, -a * 1.7, a * (Math.sign(w) === Math.sign(K.v) || !K.v ? 1 : 1.7)); if (!w && Math.abs(K.v) < .25) { K.v = 0; return true; } return false; }
  const halt = T => { K.v *= Math.pow(.78, T); if (Math.abs(K.v) < .05) K.v = 0; };
  const gap = () => rb + 14 + 234 * u, sideX = s => B.x + s * gap(), fits = x => x > 215 * u && x < W - 215 * u;
  const to = {}; /* where the pose is heading; it eases there by itself */
  const aim = o => Object.assign(to, o);
  function settle(T) { for (const k in to) { const q = k === 'yaw' ? .84 : k === 'reach' || k === 'air' || k === 'wide' ? .74 : .87, d = to[k] - pose[k]; pose[k] = Math.abs(d) < .003 ? to[k] : pose[k] + d * damp(q, T); } }

  /* ---------- states ---------- */
  let st = '', t = 0, plan = {}; const log = []; const set = (s, p = {}) => { st = s; t = 0; plan = p; log.push([s, Math.round(last)]); if (log.length > 60) log.shift(); sc.dataset.state = s; };
  let nextBlink = 2; const blink = (d = .12) => { if (pose.wide > .1) return; gsap.timeline().to(pose, { blink: 1, duration: .07, ease: 'none' }).to(pose, { blink: 0, duration: .10, ease: 'none' }, '+=' + d); };
  const toBall = () => Math.sign(B.x - K.x) || 1, near = () => Math.abs(Math.abs(K.x - B.x) - gap()) < 26 && B.y < 4, slow = () => !B.drag && Math.abs(B.vx) < .8 && B.y < 2;
  function pinDown() { /* the paw comes down on the thread wherever it lies; next to the ball it draws a little of it out from underneath */
    const P = paw(); let k = 0, best = 1e9, s = 0, at = 0; for (let i = 0; i < N; i++) { if (i) s += Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); const d = Math.hypot(X[i] - P[0], Y[i] - P[1]); if (d < best) { best = d; k = i; at = s; } }
    if (best > 90) return false; resample(Math.max(at, 8), 62); R.pin = P; R.side = Math.sign(B.x - K.x) || 1; R.tail = 18; { const room = R.side < 0 ? P[0] - rb - 8 : W - rb - 8 - P[0]; R.max = cl(room * .80, 90, LMAX); } /* there is always room left to pull it tight */ X[62] = OX[62]; B.strain = 0; return true; }
  function letGo() { if (!R.pin) return; const dir = Math.sign(B.x - R.pin[0]), k = B.ten; R.pin = null; const L = resample(0, 0); R.lb = L; R.p = 0; if (!B.drag && k > .05) B.vx += dir * k * 5; if (B.rest && !B.drag) B.vx += dir * .9; }
  function brain(T, dt) {
    t += dt; const d = toBall();
    switch (st) {
      case 'PEEK': break;
      case 'APPROACH': { const s = K.x > B.x ? 1 : -1, g = sideX(s), half = plan.half ??= mix(K.x, g, .52); aim({ yaw: -s, crouch: .16, pitch: .35 }); if (!plan.wait) { if (go(half, 1.25, T, .8) || (s > 0 ? K.x < half + 4 : K.x > half - 4)) { plan.wait = t; blink(.18); } } else if (t - plan.wait < .42) { halt(T); aim({ crouch: .62, pitch: .55 }); } else if (go(g, 1.0, T, .8)) set('PIN_YARN'); if (B.drag) set('WATCH', { d: .7 }); break; }
      case 'PIN_YARN': { halt(T); const s = -d; if (!plan.at) { plan.at = 1; aim({ crouch: .95, pitch: .7, yaw: d, wide: 0, loaf: 0 }); const q = Math.max(0, Math.abs(paw()[0] - B.x) - rb * .55) * 0; pose.rx = d * (plan.free ? 0 : rb * .55 + 12) / u; pose.ry = 58; gsap.timeline().to(pose, { reach: 1, duration: .30, ease: 'power2.out' }, .12).to(pose, { ry: 0, duration: .17, ease: 'power2.in', onComplete() { if (st !== 'PIN_YARN') return; if (pinDown()) plan.on = 1; else set('RELEASE'); } }, .34).to(pose, { squash: .5, duration: .08 }, .50).to(pose, { squash: 0, duration: .3, ease: 'power2.out' }, .58).to(pose, { rx: 0, duration: .55, ease: 'power2.inOut' }, .62); }
        if (plan.on) { R.pin = paw(); pose.pull += (B.ten - pose.pull) * damp(.80, T); aim({ yaw: d * mix(1, .92, B.ten), pitch: B.y > tall * .6 ? -.8 : .45, ear: B.ten * .55, crouch: .95 }); B.strain += (B.ten > .12 ? B.ten * (B.pull > W * .28 ? 2.4 : 1) : -.4) * dt; B.strain = Math.max(0, B.strain);
          if (B.strain > .95) set('RELEASE', { slip: 1 }); else if (!B.drag && B.ten < .02 && t > (plan.hold ??= rnd(5.5, 9))) set('RELEASE'); } break; }
      case 'RELEASE': { if (!plan.a) { plan.a = 1; gsap.killTweensOf(pose, 'reach,rx,ry'); letGo(); gsap.timeline().to(pose, { ry: 46, duration: .14, ease: 'power2.out' }).to(pose, { reach: 0, duration: .34, ease: 'power2.inOut' }, .04).set(pose, { rx: 0, ry: 0 }, .42); if (plan.slip) { gsap.timeline().to(pose, { wide: .8, duration: .10 }).to(pose, { wide: 0, duration: .22 }, .55); leanV -= d * .035; } }
        pose.pull += (0 - pose.pull) * damp(.70, T); aim({ crouch: .40, pitch: .2, ear: 0 }); halt(T); if (t > .75) { pose.pull = 0; set(slow() && near() ? 'IDLE' : 'WATCH', { d: rnd(.5, .95) }); } break; }
      case 'IDLE': case 'LIE': { halt(T); const lie = st === 'LIE'; plan.x ??= B.x; plan.next ??= rnd(4.2, 8); const e = eye ? cl((eye[0] - K.x) / (W * .4), -1, 1) : 0; aim({ yaw: lie ? d * .42 : t > 2.4 && Math.sin(t * .9 + K.x) > .35 ? (eye ? e * .8 : d * .25) : d * .86, crouch: lie ? 0 : .52, loaf: lie ? 1 : 0, pitch: lie ? .1 : .15, ear: 0, wide: 0, air: 0, lx: eye ? e : 0 });
        if (B.drag || Math.abs(B.x - plan.x) > rb * .9 || B.y > rb) set('WATCH', { d: lie ? rnd(.8, 1.3) : rnd(.40, .85) });
        else if (!lie && t > plan.next) { const q = Math.random(); if (near() && q < .34) set('TAP'); else if (near() && q < .62) set('PIN_YARN'); else set('LIE'); } else if (lie && t > (plan.up ??= rnd(9, 15))) set('IDLE'); break; }
      case 'WATCH': { halt(T); const hi = B.y > tall * .7; aim({ yaw: Math.abs(B.x - K.x) < 60 * u ? d * .2 : d * .9, crouch: hi ? .15 : .5, loaf: 0, pitch: hi ? -1 : .25, ear: 0, lx: 0 }); /* it studies the ball first, and sets off when that makes sense */
        const far = Math.abs(K.x - B.x) > gap() + 24 || Math.abs(K.x - B.x) < gap() - 24; if (t > plan.d) { if (slow() || Math.abs(B.vx) > 1.2 ? far : t > plan.d + .9 && far) set('FOLLOW'); else if (slow() && !far) set(Math.random() < .35 ? 'PIN_YARN' : 'IDLE'); } break; }
      case 'FOLLOW': { let s = plan.s ??= K.x > B.x ? 1 : -1; if (!fits(sideX(s))) s = -s; const keep = B.drag ? 60 + 80 * u : 0, x = cl(sideX(s) + s * keep, 215 * u, W - 215 * u), a = Math.abs(x - K.x), fast = a > 560 * u; pose.gal += ((fast ? 1 : 0) - pose.gal) * damp(.92, T);
        const at = go(x, fast ? 2.9 : 1.55, T); aim({ yaw: (at || a < 30 ? d : Math.sign(x - K.x)) * .96, crouch: 0, loaf: 0, pitch: B.y > tall * .8 ? -.6 : .15 }); if (Math.abs(K.x - B.x) < 210 * u && Math.abs(K.v) > .8 && B.y < tall * .4) jump(.62);
        if (at && slow() && t > .3) { plan.s = null; const q = Math.random(); set(q < .42 ? 'PIN_YARN' : q < .66 ? 'TAP' : 'IDLE'); } else if (at && B.drag && t > (plan.pounce ??= rnd(.7, 1.5)) && B.y < rb * 1.5) set('PIN_YARN', { free: 1 }); else if (at && B.drag && t > 3.4) set('WATCH', { d: rnd(.6, 1.2) }); break; }
      case 'TAP': { halt(T); aim({ yaw: d, crouch: .55, pitch: .5 }); if (!plan.a) { plan.a = 1; pose.rx = d * 10 / u; pose.ry = 70; gsap.timeline().to(pose, { reach: 1, duration: .26, ease: 'power2.out' }, .18).to(pose, { rx: d * 34 / u, ry: 44, duration: .10, ease: 'power2.in', onComplete() { if (st === 'TAP' && !B.drag && near()) { B.vx = d * rnd(3.2, 6); } } }, .44).to(pose, { reach: 0, duration: .36, ease: 'power2.inOut' }, .64).set(pose, { rx: 0, ry: 0 }, 1.0); } if (t > 1.15) set('WATCH', { d: rnd(.35, .8) }); break; }
    }
    if (st !== 'RUN_AWAY' && t > .2 && B.here && !B.drag && !R.pin && !K.jump && Math.abs(B.vx) > 4 && Math.sign(B.vx) === Math.sign(K.x - B.x) && Math.abs(K.x - B.x) < 300 * u + rb + Math.abs(B.vx) * 9 && B.y < tall * .35) jump(.8); /* it rolls straight at the cat: over it */
  }
  function jump(h) { if (K.jump) return; K.jump = gsap.timeline({ onComplete() { K.jump = null; } }).to(pose, { squash: .8, duration: .10, ease: 'power2.out' }).to(pose, { squash: 0, air: .75, duration: .12 }, .10).to(K, { z: h * tall, duration: .24, ease: 'power2.out' }, .10).to(K, { z: 0, duration: .24, ease: 'power2.in' }, .34).to(pose, { air: 0, duration: .10 }, .50).to(pose, { squash: .9, duration: .08 }, .57).to(pose, { squash: 0, duration: .34, ease: 'power2.out' }, .65); }

  /* ---------- the frame ---------- */
  const L = { x: 0, dy: 0, v: 0, r: 0, al: 1, goal: 0, live: false }; let eye = null;
  /* resting, only the breath moves: half the frames are enough. The thread and the ball are drawn again only when they moved */
  let held = 0, bk = '', DX = new Float32Array(N), DY = new Float32Array(N);
  const resting = () => !intro && (st === 'IDLE' || st === 'LIE') && !B.drag && B.rest > 30 && !K.v && !K.jump && !R.pin && pose.blink === 0 && pose.reach < .01 && t > .8;
  function moved(balls) { let k = dirty ? 'x' : ''; for (const b of balls) k += (+b.x).toFixed(1) + ',' + (+b.y).toFixed(1) + ',' + b.r.toFixed(1) + ',' + b.al.toFixed(2) + ';'; k += line.n > 2; let m = k !== bk; if (!m) for (let i = 0; i < N; i++) if (Math.abs(X[i] - DX[i]) + Math.abs(Y[i] - DY[i]) > .12) { m = true; break; } if (m) { bk = dirty ? '' : k; dirty = false; DX.set(X); DY.set(Y); } return m; }
  function frame(_, dms) {
    if (resting()) { held += dms; if (held < 30) return; dms = held; } held = 0;
    const dt = Math.min(dms, 50) / 1000, T = dt * 60, x0 = K.x; last += dms;
    if (L.live) chase(dt, T); if (B.here && !calm) { ball(T); }
    if (!calm) { if (!intro || st === 'APPROACH' || st === 'PIN_YARN' || st === 'RELEASE') brain(T, dt); else t += dt; } else if (B.here) { const d = toBall(); aim({ yaw: d * .8 }); if (B.drag) ball(T); else if (B.y > 0 || B.vx) ball(T); }
    if (!Number.isFinite(K.x + K.v)) { K.x = W * .7; K.v = 0; } K.x += K.v * T; if (!K.fly) stride(K.x - x0, T); settle(T);
    const v = (K.x - x0) / Math.max(T, .01) / u, acc = (v - pv) / Math.max(T, .01); pv = v; const lt = K.fly ? 0 : cl(cl(acc, -1.5, 1.5) * .05 + cl(v, -30, 30) * .0014, -.13, .13); for (let i = 0; i < 2; i++) { leanV += ((lt - lean) * .08 - leanV * .26) * T / 2; lean += leanV * T / 2; } pose.lean = lean + (K.tilt || 0) - pose.pull * .07 * (Math.sign(pose.yaw) || 1);
    pose.breathe = calm ? 0 : Math.sin(last / 1000 * (st === 'LIE' ? 1.25 : 1.7)) * (1 - pose.run); { const w = st === 'LIE' ? 1.0 : st === 'IDLE' ? 1.7 : 2.6 + pose.run * 5; pose.wag = calm ? .6 : pose.wag + w * dt; } nextBlink -= dt; if (nextBlink < 0 && !calm) { if (['IDLE', 'LIE', 'WATCH', 'PIN_YARN', 'STOP'].includes(st)) blink(st === 'LIE' ? .55 : .10); nextBlink = rnd(2.4, 5.4); }
    paint(T);
  }
  function paint(T) {
    cat.draw(); const b = HeroCat.box; cCv.style.transform = `translate3d(${K.x - b.x * u}px,${K.g - K.z - b.y * u}px,0)`; const hgt = cl(K.z / tall); sC.style.transform = `translate3d(${K.x}px,${K.g}px,0) scale(${u * 4.3 * (.9 + .1 * Math.abs(pose.yaw)) * (1 - hgt * .3)},${u * 2.3})`; sC.style.opacity = K.hideS ? 0 : (1 - cl(hgt * 1.3) * .75) * (1 - .18 * pose.run);
    const balls = []; let shx = 0, shy = 0, shr = 0, sho = 0;
    if (L.al > .004 && L.r) { balls.push({ x: L.x, y: dotC[1] + (F0 - r0 - dotC[1]) + (L.dy || 0), r: L.r, al: L.al }); shx = L.x; shy = F0; shr = L.r; sho = L.live || st === 'STOP' ? 1 : L.al * .5; }
    if (B.here) { balls.push({ x: B.x, y: F - rb * .94 - B.y, r: rb, al: 1 }); shx = B.x; shy = F; shr = rb; sho = 1 - cl(B.y / (rb * 4)) * .85; const g = grab.style; g.transform = `translate3d(${B.x}px,${F - rb * .94 - B.y}px,0)`; }
    sB.style.opacity = sho; sB.style.transform = `translate3d(${shx + shr * .14}px,${shy}px,0) scale(${shr / 34 * (1 + (1 - sho) * .5)},${shr / 40})`;
    if (R.show) { if (L.live || st === 'STOP') { R.floor = F0 - 1; rope(L.x, F0 - r0 * .14, T, false); } else if (B.here) { R.floor = F; if (calm) { const s = K.x > B.x ? -1 : 1; if (!B.drag && !B.y) lay(B.x, F, B.x + s * (small ? 90 : 190)); else rope(B.x, F - B.y - rb * .16, T, B.y > 6); } else rope(B.x, F - B.y - rb * .10, T, B.y > 6 && !R.pin); } strand(); } else line.n = 0;
    line.rad = small ? 2.1 : 2.7; if (yarn.ok) { if (moved(balls)) yarn.draw(line.n > 2 ? [line] : [], balls); } else if (B.here || L.al > .01) flat(balls);
  }
  /* no WebGL: the same scene with a plain 2D line and the still picture of the ball */
  let c2 = null, im2 = null; function flat(balls) { if (!c2) { const c = document.createElement('canvas'); c.className = 'hy'; yCv.replaceWith(c); c2 = c.getContext('2d'); im2 = new Image(); im2.src = 'assets/yarn.webp'; } const c = c2.canvas, d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, W, H); if (line.n > 2) { c2.beginPath(); for (let i = 0; i < line.n; i++) c2.lineTo(line.X[i], line.Y[i]); c2.strokeStyle = '#1F45FF'; c2.lineWidth = line.rad * 1.7; c2.lineJoin = c2.lineCap = 'round'; c2.stroke(); } for (const b of balls) if (im2.complete && im2.naturalWidth) { c2.save(); c2.globalAlpha = b.al; c2.translate(b.x, b.y); c2.rotate(b.x / b.r); c2.drawImage(im2, -b.r, -b.r, b.r * 2, b.r * 2); c2.restore(); } }

  /* ---------- 01 chase: the distance the ball has covered is the share of the page that has really arrived ---------- */
  let got = () => 1;
  function chase(dt, T) {
    const a = -r0 * 1.2, d = dotC[0] - a, p = got(), goal = a + d * (p >= 1 ? 1 : Math.min(p, .97)), V = d / 1.25, brake = V * V / (2 * d * .42), left = goal - L.x, w = left > .3 ? Math.min(V, Math.sqrt(2 * brake * left) + 10) : 0; L.v += cl(w - L.v, -9e3 * dt, V * 5 * dt); const x = Math.min(goal, L.x + L.v * dt); if (x !== L.x) yarn.spin(0, .22, 1, (x - L.x) / r0); L.x = x;
    pose.gal = 1; const cx = L.x - r0 - 12 - 228 * u, at = go(cx, 4.2, T, 2.6); aim({ yaw: 1, pitch: .2 }); K.g = F0 + 2;
    const n = Math.round(cl((L.x - a) / d) * 100); pct.textContent = n + '%'; pct.setAttribute('aria-valuenow', n); pct.style.transform = `translate3d(${L.x}px,${F0 - r0 * 2 - 16}px,0) translate(-50%,-100%)`; pct.style.opacity = 1;
    if (p >= 1 && dotC[0] - L.x < .4 && at) { L.live = false; L.x = dotC[0]; stop(); }
  }
  /* 02 stop, 03 surprise, 04 identity, 05 new yarn */
  function stop() {
    set('STOP'); aim({ yaw: 1, pitch: .75, crouch: .30 }); R.least = 2; R.wind = .16; R.most = 4; const j = { k: 0 }; let ex, ey, sy, jh = 0; const D = small ? .70 : .80;
    tl = gsap.timeline(); tl.call(() => blink(.10), null, .16).to(pct, { opacity: 0, duration: .25 }, .42);
    const S = .74; /* the name comes up under its paws */
    /* the dot is thrown up by the letters, lands on the i, and bounces twice more, a little flatter each time it lands. The i gives way under it */
    const hi = cl(dotC[1] - dotR - 14, dotR * 2, dotR * 7.5), stem = letters[3], hop = (h, a, b, at) => tl.to(L, { dy: -h, duration: a, ease: 'power2.out', onUpdate: lift }, at).to(L, { dy: 0, duration: b, ease: 'power2.in', onUpdate: lift }, at + a), lift = () => gsap.set(dot, { y: L.dy });
    const land = (q, at) => { tl.to(dot, { scaleX: 1 + q, scaleY: 1 - q, duration: .06, ease: 'power2.out' }, at - .01).to(dot, { scaleX: 1, scaleY: 1, duration: .16, ease: 'power2.out' }, at + .05); if (stem) tl.to(stem, { scaleY: 1 - q * .32, transformOrigin: '50% 100%', duration: .06, ease: 'power2.out' }, at).to(stem, { scaleY: 1, duration: .30, ease: 'back.out(2.4)' }, at + .06); };
    hop(hi, .36, .31, S + .03); land(.26, S + .70); hop(hi * .40, .23, .20, S + .73); land(.16, S + 1.16); hop(hi * .13, .13, .12, S + 1.18); land(.08, S + 1.43);
    tl.call(() => { set('SURPRISED'); R.show = false; dot.style.visibility = 'visible'; }, null, S)
      .fromTo(letters, { yPercent: 140, fontWeight: 300 }, { yPercent: 0, duration: .66, ease: 'back.out(1.9)', stagger: { each: .032, from: 3 } }, S).to(letters, { fontWeight: 700, duration: .5, ease: 'power2.out', stagger: { each: .032, from: 3 } }, S)
      .to(L, { al: 0, duration: .42, ease: 'power1.inOut' }, S + .04).fromTo(dot, { scale: () => r0 / dotR }, { scale: 1, duration: .46, ease: 'back.out(1.6)' }, S).to(L, { r: () => dotR, duration: .46, ease: 'back.out(1.6)' }, S)
      .call(() => { K.fly = true; K.v = 0; pose.run = 0; aim({ yaw: .30, pitch: -.1, crouch: 0, wide: 1, air: 1, ear: .8, puff: 1, ly: .4, lx: -.5 }); pose.wide = .5; ex = Math.max(nameR + 150 * u, dotC[0] + 420 * u); sy = K.g; ey = base; j.x = K.x; jh = tall * .62; for (let q = .1; q < .95; q += .05) jh = Math.min(jh, Math.max(tall * .12, (mix(sy, ey, sm(q)) - tall * 1.16 - 6) / (4 * q * (1 - q)))); /* the ears stay on screen */ }, null, S + .07)
      .to(pose, { squash: -.5, duration: .10 }, S + .07).to(j, { k: 1, duration: D, ease: 'none', onUpdate() { const q = j.k; K.x = mix(j.x, ex, q); K.g = mix(sy, ey, sm(q)); K.z = 4 * q * (1 - q) * jh; K.tilt = mix(-.20, .16, q); K.hideS = q < .55; } }, S + .07)
      .fromTo(fx, { opacity: 0 }, { opacity: 1, duration: .06, onUpdate: mark }, S + .16).to(fx, { opacity: 0, duration: .16, onUpdate: mark }, S + .44).call(() => aim({ yaw: 1 }), null, S + .07 + D * .55)
      .call(() => { set('RUN_AWAY'); K.fly = false; K.z = 0; K.tilt = 0; K.hideS = false; pose.gal = 1; aim({ air: 0, yaw: 1, ear: .5, crouch: 0, puff: .8 }); K.v = 460 * u / 60 * 2.4; }, null, S + .07 + D).to(pose, { squash: .8, duration: .07 }, S + .07 + D).to(pose, { squash: 0, duration: .3, ease: 'power2.out' }, S + .14 + D)
      .to(late[0], { opacity: 1, x: 0, duration: .5, ease: 'power2.out' }, S + .78).to(late[1], { opacity: 1, y: 0, duration: .55, ease: 'power2.out' }, S + .98).call(open, null, S + 1.5).fromTo(bar, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: .55, ease: 'power2.out', clearProps: 'all' }, S + 1.54)
      .call(() => { gsap.set(letters, { clearProps: 'all' }); lock(false); gsap.set(dot, { clearProps: 'transform' }); letters.forEach(l => l.style.willChange = 'auto'); }, null, S + 1.85).call(newYarn, null, S + 1.75);
  }
  /* the letters keep the room of their final weight, so nothing, least of all the dot, shifts while they grow bold */
  const lock = on => letters.forEach(l => { const p = l.parentNode; p.style.width = ''; }) || (on && letters.map(l => l.getBoundingClientRect().width).forEach((w, i) => { letters[i].parentNode.style.width = w / parseFloat(getComputedStyle(letters[i]).fontSize) + 'em'; }));
  const mark = () => { fx.style.transform = `translate3d(${K.x - 150 * u}px,${K.g - K.z - 400 * u}px,0) scale(${u * 2.1})`; };
  let opened = false, unstay = () => {}; function open() { if (opened) return; opened = true; unstay(); onDone(); }
  function newYarn() {
    const x = plan.x = W * (small ? .47 : .56), a = -rb * 1.3; B.here = true; grab.hidden = false; B.x = a; B.y = 0; B.roll = true; R.show = true; R.least = 90; R.wind = .10; R.most = Math.max(120, x - W * (small ? .06 : .14)); lay(a, F, a - 60); const o = { x: a }, D = cl((x - a) / 330, 1.3, 2.5);
    tl = gsap.timeline().to(o, { x, duration: D, ease: 'sine.out', onUpdate() { yarn.spin(0, .22, 1, (o.x - B.x) / rb); B.x = o.x; } }, 0).call(() => { B.roll = false; }, null, D)
      .call(() => { set('PEEK'); K.v = 0; K.g = F + 2; K.x = W + 262 * u; pose.gal = 0; pose.yaw = -1; aim({ yaw: -1, ear: 0, puff: 0, wide: 0, crouch: .10, pitch: .3, lx: 0, ly: 0 }); }, null, Math.max(.7, D - .75));
    const s = Math.max(.7, D - .75) + .05, q = { x: 0 }; /* only the face and the ears look round the edge */
    tl.fromTo(K, { x: () => W + 262 * u }, { x: () => W + 78 * u, duration: .75, ease: 'power2.out' }, s).to(K, { tilt: -.07, duration: .8, ease: 'sine.inOut' }, s).call(() => blink(.14), null, s + .92).to(K, { x: () => W + 104 * u, duration: .28, ease: 'power2.inOut' }, s + 1.18).to(K, { x: () => W + 70 * u, duration: .6, ease: 'sine.inOut' }, s + 1.48).to(K, { tilt: 0, duration: .5 }, s + 1.75).call(() => { set('APPROACH'); }, null, s + 2.0).call(done, null, s + 2.05);
  }
  function done() { intro = false; skipB.hidden = true; }

  /* the finished Hero, at once: skipped, reduced motion, or a link into the page */
  function finish() {
    if (!intro) return; tl?.kill(); gsap.killTweensOf([K, pose, L, dot, fx, pct, bar, ...late, ...letters]); L.live = false; L.al = 0; L.dy = 0; K.fly = false; K.z = 0; K.tilt = 0; K.hideS = false; K.v = 0; fx.style.opacity = 0; pct.style.opacity = 0; dot.style.visibility = 'visible'; gsap.set([dot, bar, ...late, ...letters], { clearProps: 'all' }); lock(false); measure();
    B.here = true; B.roll = false; grab.hidden = false; B.x = W * (small ? .40 : .54); B.y = 0; B.vx = B.vy = 0; R.show = true; R.least = 90; R.wind = .10; R.most = small ? 130 : 300; lay(B.x, F, B.x - R.most * .8); K.g = F + 2; K.x = sideX(1); if (!fits(K.x)) K.x = W - 215 * u; Object.assign(pose, { yaw: -.9, run: 0, reach: 0, air: 0, wide: 0, squash: 0, crouch: .5, blink: 0, rx: 0, ry: 0, pull: 0, ear: 0, puff: 0, pitch: .15, gal: 0 }); pv = lean = leanV = 0; for (const k in to) delete to[k]; set('IDLE'); open(); done();
  }

  /* ---------- hands ---------- */
  grab.addEventListener('pointerdown', e => { if (e.button || !B.here || B.roll) return; e.preventDefault(); grab.setPointerCapture(e.pointerId); const r = hero.getBoundingClientRect(); B.drag = true; B.id = e.pointerId; B.px = e.clientX; B.py = e.clientY; B.gx = e.clientX - r.left - B.x; B.gy = e.clientY - r.top - (F - rb * .94 - B.y); B.tr = [[e.clientX, e.clientY + scrollY, performance.now()]]; B.t0 = performance.now(); grab.classList.add('on'); wake(); });
  grab.addEventListener('pointermove', e => { if (!B.drag || e.pointerId !== B.id) return; B.px = e.clientX; B.py = e.clientY; B.tr.push([e.clientX, e.clientY + scrollY, performance.now()]); if (B.tr.length > 8) B.tr.shift(); });
  const up = e => { if (!B.drag || (e && e.pointerId !== undefined && e.pointerId !== B.id)) return; B.drag = false; grab.classList.remove('on'); const now = performance.now(), end = B.tr.at(-1), a = B.tr[0], far = Math.hypot(end[0] - a[0], end[1] - a[1]); if (now - B.t0 < 260 && far < 7) { if (!calm) { B.vx = (B.gx <= 0 ? 1 : -1) * (small ? 5.5 : 8); B.vy = 2.6; B.y = Math.max(B.y, .1); } return; }
    const o = B.tr.find(q => now - q[2] < 90); if (calm || !o || now - o[2] < 4) return; const k = 16.7 / (now - o[2]); B.vx = cl((end[0] - o[0]) * k, -22, 22); B.vy = cl((o[1] - end[1]) * k, -20, 15); };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up); grab.addEventListener('lostpointercapture', up);
  addEventListener('pointermove', e => { eye = e.pointerType === 'mouse' && e.clientY + scrollY < H ? [e.clientX, e.clientY] : null; }, { passive: true }); document.addEventListener('pointerleave', () => eye = null);
  function wake() { const need = L.r && vis && !document.hidden; if (need && !on) { on = true; gsap.ticker.add(frame); } else if (!need && on) { on = false; gsap.ticker.remove(frame); if (B.drag) up(); } }
  new IntersectionObserver(es => { vis = es.at(-1).intersectionRatio > .01; if (on || L.r) wake(); }, { threshold: [0, .012, .05] }).observe(hero); document.addEventListener('visibilitychange', wake);
  addEventListener('resize', () => { if (!L.r || (W === document.documentElement.clientWidth && H === hero.offsetHeight)) return; /* the address bar of a phone coming and going is not a new size */ const w = W, f = F; measure(); if (W !== w || F !== f) { const k = W / (w || W); if (B.here) { B.x = cl(B.x * k, rb + 8, W - rb - 8); if (!L.live && K.g > F0 + 60 || !intro) K.g = F + 2; if (!intro) { K.x = cl(K.x * k, 215 * u, W - 215 * u); if (R.pin) letGo(); if (st === 'PIN_YARN') set('RELEASE'); lay(B.x, F, B.x - (small ? 90 : 200)); } } if (!L.live && L.al > 0) L.x = dotC[0]; } });

  return { cat, yarn, sharp() { if (L.r && W) { yarn.size(W, H); dirty = true; if (!on) paint(1); } }, measure, finish, wake, state: () => st, log, B, K, R, pose, get geo() { return { dotC, dotR, F, F0, rb, r0, LMAX, u, W, H, L }; }, frame,
    /* the two things the scene itself needs */
    ready: () => Promise.all([cat.load('assets/cat-rig.webp'), yarn.load('assets/yarn-n2.webp', 'assets/yarn-a2.webp').catch(() => false)]),
    begin(o) { calm = o.calm; onDone = o.done; got = o.progress; letters = o.letters; dot = o.dot; intro = true; measure(); L.r = r0; yarn.onback = () => { dirty = true; };
      if (calm || o.jump) { L.al = 0; L.r = r0; finish(); vis = scrollY < H; wake(); if (!vis) paint(1); return; }
      lock(true); gsap.set(letters, { yPercent: 140, fontWeight: 300 }); dot.style.visibility = 'hidden'; gsap.set(late[0], { opacity: 0, x: -6 }); gsap.set(late[1], { opacity: 0, y: 8 }); measure(); L.r = r0; L.x = -r0 * 1.2; L.al = 1; L.live = true; K.x = L.x - r0 - 12 - 236 * u; K.v = 3; pose.run = 1; K.g = F0 + 2; pose.yaw = 1; R.show = true; R.floor = F0 - 1; R.least = 60; R.most = W + 400; lay(L.x, F0 - 1, L.x - 60); set('CHASE'); skipB.hidden = false;
      skipB.onclick = finish; addEventListener('keydown', e => e.key === 'Escape' && finish()); /* scrolling does not cut the scene short: the page waits until the name stands. Only Skip and Esc do */ const stay = e => { if (!opened) e.preventDefault(); }; for (const n of ['wheel', 'touchmove']) addEventListener(n, stay, { passive: false }); unstay = () => { for (const n of ['wheel', 'touchmove']) removeEventListener(n, stay, { passive: false }); }; wake(); } };
})();
