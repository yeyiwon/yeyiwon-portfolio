/* Loading and Hero. One continuous scene, in the place where the page goes on:
   WRITE  the yarn on the floor pays out one long thread, and the thread writes the name. How far it has come is how much of the page has arrived.
   TAP    the cat has been following the end of the thread. When the name is written it pats the ball, the thread pulls tight, and the thin line swells into the letters.
   Then it is already the Hero: the same cat and the same ball go on playing (WATCH, FOLLOW, TAP, PIN_YARN, RELEASE, IDLE, LIE). The ball has weight, friction and a thread that can be held down. */
window.Hero = (() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a), damp = (k, T) => 1 - Math.pow(k, T);
  const hero = $('#hero'), sc = $('.hstage'), yCv = $('.hy', sc), cCv = $('.hc', sc), sB = $('.hsb', sc), sC = $('.hsc', sc), grab = $('.hgrab', sc), skipB = $('.hskip'), late = [$('.vert'), $('.role')], bar = $('.bar');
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
    if (Z.on) write(dt, T); if (Z.hang) hang(T); if (B.here && !calm) { ball(T); }
    if (!calm) { if (!intro) brain(T, dt); else t += dt; } else if (B.here) { const d = toBall(); aim({ yaw: d * .8 }); if (B.drag) ball(T); else if (B.y > 0 || B.vx) ball(T); }
    if (!Number.isFinite(K.x + K.v)) { K.x = W * .7; K.v = 0; } K.x += K.v * T; if (!K.fly) stride(K.x - x0, T); settle(T);
    const v = (K.x - x0) / Math.max(T, .01) / u, acc = (v - pv) / Math.max(T, .01); pv = v; const lt = K.fly ? 0 : cl(cl(acc, -1.5, 1.5) * .05 + cl(v, -30, 30) * .0014, -.13, .13); for (let i = 0; i < 2; i++) { leanV += ((lt - lean) * .08 - leanV * .26) * T / 2; lean += leanV * T / 2; } pose.lean = lean + (K.tilt || 0) - pose.pull * .07 * (Math.sign(pose.yaw) || 1);
    pose.breathe = calm ? 0 : Math.sin(last / 1000 * (st === 'LIE' ? 1.25 : 1.7)) * (1 - pose.run); { const w = st === 'LIE' ? 1.0 : st === 'IDLE' ? 1.7 : 2.6 + pose.run * 5; pose.wag = calm ? .6 : pose.wag + w * dt; } nextBlink -= dt; if (nextBlink < 0 && !calm) { if (['IDLE', 'LIE', 'WATCH', 'PIN_YARN', 'STOP'].includes(st)) blink(st === 'LIE' ? .55 : .10); nextBlink = rnd(2.4, 5.4); }
    paint(T);
  }
  function paint(T) {
    cat.draw(); const b = HeroCat.box; cCv.style.transform = `translate3d(${K.x - b.x * u}px,${K.g - K.z - b.y * u}px,0)`; const hgt = cl(K.z / tall); sC.style.transform = `translate3d(${K.x}px,${K.g}px,0) scale(${u * 4.3 * (.9 + .1 * Math.abs(pose.yaw)) * (1 - hgt * .3)},${u * 2.3})`; sC.style.opacity = K.hideS ? 0 : (1 - cl(hgt * 1.3) * .75) * (1 - .18 * pose.run);
    const balls = []; let shx = 0, shy = 0, shr = 0, sho = 0;
    if (L.al > .004 && L.r) { balls.push({ x: L.x, y: L.y, r: L.r, al: L.al }); }
    if (B.here) { balls.push({ x: B.x, y: F - rb * .94 - B.y, r: rb, al: 1 }); shx = B.x; shy = F; shr = rb; sho = 1 - cl(B.y / (rb * 4)) * .85; const g = grab.style; g.transform = `translate3d(${B.x}px,${F - rb * .94 - B.y}px,0)`; }
    sB.style.opacity = sho; sB.style.transform = `translate3d(${shx + shr * .14}px,${shy}px,0) scale(${shr / 34 * (1 + (1 - sho) * .5)},${shr / 40})`;
    if (Z.hang) both(); else if (R.show) { if (!B.here) line.n = 0; else { R.floor = F; if (calm) { const s = K.x > B.x ? -1 : 1; if (!B.drag && !B.y) lay(B.x, F, B.x + s * (small ? 90 : 190)); else rope(B.x, F - B.y - rb * .16, T, B.y > 6); } else rope(B.x, F - B.y - rb * .10, T, B.y > 6 && !R.pin); } strand(); } else line.n = 0;
    line.rad = word.rad = small ? (Z.on || word.n ? 1.8 : 2.1) : 2.7; const ls = [line, word].filter(q => q.n > 2); if (Z.on || word.n) dirty = true; if (yarn.ok) { if (moved(balls)) yarn.draw(ls, balls); } else if (B.here || L.al > .01) flat(balls, ls);
  }
  /* no WebGL: the same scene with a plain 2D line and the still picture of the ball */
  let c2 = null, im2 = null; function flat(balls, ls) { if (!c2) { const c = document.createElement('canvas'); c.className = 'hy'; yCv.replaceWith(c); c2 = c.getContext('2d'); im2 = new Image(); im2.src = 'assets/yarn.webp'; } const c = c2.canvas, d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, W, H); for (const l of ls) { c2.beginPath(); for (let i = 0; i < l.n; i++) c2.lineTo(l.X[i], l.Y[i]); c2.strokeStyle = '#1F45FF'; c2.lineWidth = l.rad * 1.7; c2.lineJoin = c2.lineCap = 'round'; c2.stroke(); } for (const b of balls) if (im2.complete && im2.naturalWidth) { c2.save(); c2.globalAlpha = b.al; c2.translate(b.x, b.y); c2.rotate(b.x / b.r); c2.drawImage(im2, -b.r, -b.r, b.r * 2, b.r * 2); c2.restore(); } }

  /* ---------- the name, written by one thread ---------- */
  /* for each letter its outline and the line a hand would follow inside it, in units of the typeface */
  const GL = { y: ['M127 220Q105 220 84 216Q63 213 46 204V95Q59 98 77 101Q96 104 112 104Q157 104 178 83Q198 63 214 29L250 -55L248 55L11 -544H152L318 -102H268L433 -544H574L338 55Q317 107 287 144Q257 182 217 201Q178 220 127 220Z', 'M80 -544 L290 -72 L268 34 C236 112 192 162 116 162 Q80 162 52 152 C24 142 22 178 58 182 C104 187 152 176 190 150 C230 122 254 80 274 26 L503 -544'], e: ['M319 12Q235 12 172 -26Q108 -64 74 -129Q38 -194 38 -273Q38 -355 74 -418Q110 -482 171 -519Q232 -556 309 -556Q372 -556 421 -535Q470 -514 504 -477Q538 -440 556 -392Q574 -345 574 -290Q574 -276 572 -261Q571 -246 567 -234H147V-334H493L430 -288Q440 -334 427 -370Q413 -406 382 -427Q352 -448 309 -448Q268 -448 236 -427Q204 -406 188 -367Q171 -328 175 -272Q170 -222 188 -183Q206 -145 240 -124Q274 -103 320 -103Q365 -103 396 -122Q428 -141 446 -172L552 -121Q536 -82 502 -52Q468 -22 421 -5Q374 12 319 12Z', 'M112 -284 H470 Q506 -284 505 -300 C500 -420 420 -502 309 -502 C190 -502 107 -400 107 -273 C107 -140 196 -45 320 -45 C404 -45 464 -84 499 -146'], ı: ['M48 0V-544H180V0Z', 'M114 -544 V0'], w: ['M198 0 11 -544H148L286 -131L238 -132L384 -544H500L645 -132L597 -131L734 -544H872L684 0H568L420 -431H464L314 0Z', 'M80 -544 L256 -66 L442 -487 L627 -66 L803 -544'], o: ['M326 12Q247 12 181 -25Q116 -62 77 -126Q38 -190 38 -272Q38 -354 77 -418Q116 -482 181 -519Q246 -556 326 -556Q407 -556 472 -519Q536 -482 575 -418Q614 -354 614 -272Q614 -190 575 -126Q536 -62 471 -25Q406 12 326 12ZM326 -108Q371 -108 404 -129Q438 -150 458 -187Q477 -224 477 -272Q477 -320 458 -356Q438 -393 404 -414Q371 -436 326 -436Q282 -436 248 -414Q214 -393 194 -356Q175 -320 175 -272Q175 -224 194 -187Q214 -150 248 -129Q282 -108 326 -108Z', 'M326 -496 C447 -496 545 -396 545 -272 C545 -148 447 -48 326 -48 C205 -48 107 -148 107 -272 C107 -396 205 -496 326 -496'], n: ['M60 0V-544H184V-436L174 -456Q193 -505 236 -530Q280 -556 338 -556Q398 -556 444 -530Q491 -504 517 -457Q543 -411 543 -350V0H412V-319Q412 -355 398 -381Q384 -407 359 -421Q335 -436 302 -436Q270 -436 245 -421Q220 -407 206 -381Q192 -355 192 -319V0Z', 'M122 -544 V0 V-300 C122 -420 200 -496 318 -496 C420 -496 477 -420 477 -319 V0'] }, /* the first letter is begun at its tail, where the thread comes up from the floor */ FIRST = 'M10 350 C4 226 16 158 68 157 Q90 162 116 162 C192 162 236 112 268 34 L290 -72 L80 -544 L290 -72 L503 -544', NS = 'http://www.w3.org/2000/svg', INK = [17, 19, 24], BLUE = [27, 61, 235];
  const word = { X: [], Y: [], F: [], n: 0, s0: 0, rad: 2.6 }, Z = { on: false, hang: false, t: 0, s: 0, w: 0, S: 0, P: [], seg: [], dot: [0, 0], len: 0 }, M = 56, HX = new Float32Array(M), HY = new Float32Array(M), GX = new Float32Array(M), GY = new Float32Array(M);
  const pen = $('.hw', sc), up1 = (a, b, k) => a + (b - a) * k; let glyph = [];
  function script() {
    const h = hero.getBoundingClientRect(), Q = [], step = cl(parseFloat(getComputedStyle(letters[0]).fontSize) * .026, 1.8, 6), probe = document.createElementNS(NS, 'path'); pen.innerHTML = ''; pen.setAttribute('viewBox', `0 0 ${W} ${H}`); Z.seg = []; glyph = [];
    const put = (x, y) => Q.push([x, y]), join = (to, d1) => { const n = Q.length, a = Q[n - 1], b = Q[Math.max(0, n - 4)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, D = Math.hypot(to[0] - a[0], to[1] - a[1]), k = D * .42, c1 = [a[0] + (a[0] - b[0]) / l * k, a[1] + (a[1] - b[1]) / l * k], c2 = [to[0] - d1[0] * k, to[1] - d1[1] * k], m = Math.max(4, Math.round(D / step)); for (let i = 1; i < m; i++) { const t = i / m, q = 1 - t; put(q * q * q * a[0] + 3 * q * q * t * c1[0] + 3 * q * t * t * c2[0] + t * t * t * to[0], q * q * q * a[1] + 3 * q * q * t * c1[1] + 3 * q * t * t * c2[1] + t * t * t * to[1]); } };
    letters.forEach((el, i) => { const r = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize), k = fs / 1000, ox = r.left - h.left, oy = r.top - h.top + fs * .908, [out, m0] = GL[el.textContent.trim()] || GL.o, mid = i ? m0 : FIRST; probe.setAttribute('d', mid); const T = probe.getTotalLength(), n = Math.ceil(T * k / step), at = u => { const p = probe.getPointAtLength(u * T); return [ox + p.x * k, oy + p.y * k]; };
      const a = at(0), b = at(.02), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      if (i === 3) { /* on its way to the i the thread winds itself into the dot */ const [cx, cy] = dotC, q = dotR * .72; join([cx - q, cy], [0, -1]); Z.dot[0] = Q.length; for (let t = 0; t <= 1; t += 1 / 46) { const g = Math.PI + t * Math.PI * 5, R = q * (1 - t * .8); put(cx + Math.cos(g) * R, cy + Math.sin(g) * R); } Z.dot[1] = Q.length; }
      if (Q.length) join(a, dir); const s0 = Q.length; for (let j = 0; j <= n; j++) put(...at(j / n)); Z.seg.push([s0, Q.length]);
      const g = document.createElementNS(NS, 'g'); g.style.display = 'none'; g.innerHTML = `<clipPath id="hw${i}"><path d="${out}"/></clipPath><path d="${mid}" clip-path="url(#hw${i})" fill="none" stroke-linecap="square" stroke-linejoin="round"/>`; pen.append(g); glyph.push({ g, p: g.lastChild, ox, oy, k, fs, on: false }); });
    for (let r = 0; r < 3; r++) for (let i = 1; i < Q.length - 1; i++) if (i < Z.dot[0] || i > Z.dot[1]) { Q[i][0] = (Q[i - 1][0] + Q[i][0] * 2 + Q[i + 1][0]) / 4; Q[i][1] = (Q[i - 1][1] + Q[i][1] * 2 + Q[i + 1][1]) / 4; } /* a thread does not turn a sharp corner */
    let s = 0; Z.P = Q.map((q, i) => { if (i) s += Math.hypot(q[0] - Q[i - 1][0], q[1] - Q[i - 1][1]); return [q[0], q[1], s]; }); Z.S = s;
  }
  /* the part between the ball and the first letter: it hangs from the name, lies on the floor and is held at both ends */
  function hang(T) {
    const n = T > 1.4 ? 3 : 2, h = T / n, e = M - 1; if (Z.tight) { const c = Math.hypot(HX[e] - B.x, HY[e] - F); Z.len += (c * .985 - Z.len) * damp(.50, T); }
    for (let q = 0; q < n; q++) { HX[0] = GX[0] = B.x; HY[0] = GY[0] = F - B.y - rb * .10; const g = Z.len / e, dm = Math.pow(.93, h);
      for (let i = 1; i < e; i++) { const x = HX[i], y = HY[i], held = y > F - 4; let vx = cl(x - GX[i], -26, 26) * dm, vy = cl(y - GY[i], -26, 26) * dm + .46 * h * h; if (held) vx *= .6; GX[i] = x; GY[i] = y; HX[i] = x + vx; HY[i] = y + vy; }
      for (let r = 0; r < 26; r++) { for (let j = 0; j < e; j++) { const i = r & 1 ? e - 1 - j : j, dx = HX[i + 1] - HX[i], dy = HY[i + 1] - HY[i], d = Math.hypot(dx, dy); if (d > g) { const a = i ? 1 : 0, b = i + 1 === e ? 0 : 1, k = (d - g) / d / (a + b || 1); HX[i] += dx * k * a; HY[i] += dy * k * a; HX[i + 1] -= dx * k * b; HY[i + 1] -= dy * k * b; } } }
      for (let i = 1; i < e; i++) { HX[i] += (HX[i - 1] + HX[i + 1] - 2 * HX[i]) * .14; HY[i] += (HY[i - 1] + HY[i + 1] - 2 * HY[i]) * .14; const f = F + Math.sin(i * .9) * 1.5; if (HY[i] > f) HY[i] = f; } }
  }
  const upto = (P, s) => { let a = 0, b = P.length - 1; while (a < b) { const m = (a + b) >> 1; if (P[m][2] < s) a = m + 1; else b = m; } return a; };
  /* one line out of the hanging part and what is written so far. The wool itself runs along with the end of the thread */
  function both() { const A = line; A.X.length = A.Y.length = A.F.length = 0; let len = 0; const add = (x, y) => { const n = A.X.length; if (n) len += Math.hypot(x - A.X[n - 1], y - A.Y[n - 1]); A.X.push(x); A.Y.push(y); A.F.push(1); }, m = Math.max(2, Math.ceil(M * Z.rise)); for (let i = 0; i < m; i++) add(HX[i], HY[i]); if (Z.rise >= 1) { const j = upto(Z.P, Z.s); for (let i = 1; i <= j; i++) add(Z.P[i][0], Z.P[i][1]); } A.n = A.X.length; A.s0 = 6000 - len; }
  function rest() { const i = upto(Z.P, Z.w); word.X = []; word.Y = []; word.F = []; for (let j = i; j < Z.P.length; j++) { word.X.push(Z.P[j][0]); word.Y.push(Z.P[j][1]); word.F.push(1); } word.n = word.X.length; word.s0 = 6000 - (Z.S - Z.P[i][2]); }

  let got = () => 1; const DUR = 1.5, RISE = .26;
  function write(dt, T) {
    Z.t += dt; Z.rise = sm(cl(Z.t / RISE)); const p = got(), q = cl((Z.t - RISE) / DUR), e = q * .45 + sm(q) * .55, s0 = Z.s; Z.s = Math.min(Z.S * (p >= 1 ? e : Math.min(e, p * .96)), Z.s + Z.S / DUR * 2.4 * dt); const v = (Z.s - s0) / Math.max(dt, .001) + (Z.rise < 1 ? 1500 : 0);
    Z.turn = (Z.turn || 0) + (cl(v / 260, 0, 11) - (Z.turn || 0)) * damp(.86, T); yarn.spin(.1, .25, -1, Z.turn * dt); B.y = Math.abs(Math.sin(Z.t * 21)) * Z.turn * .16; /* it rocks a little as the thread runs off it */
    const i = upto(Z.P, Z.s), tip = Z.P[i], [d0, d1] = Z.dot; { const k = cl((i - d0) / (d1 - d0)); L.r = Math.max(.01, dotR * sm(k)); L.al = k > 0 ? 1 : 0; L.x = dotC[0]; L.y = dotC[1]; }
    if (!Z.pat) { const lx = cl((tip[0] - K.x) / (W * .34), -1, 1); aim({ yaw: lx * .86, pitch: -.95, crouch: .18 + Math.abs(lx) * .1, lx: lx * .6 }); if (p >= 1 && q > .80) pat(); }
  }
  /* the pat: a look at the ball, the paw goes up, and down on it */
  function pat() {
    Z.pat = true; set('PAT'); aim({ yaw: 1, pitch: .5, crouch: .55, lx: 0 }); pose.rx = 8 / u; pose.ry = 74;
    tl = gsap.timeline().to(pose, { reach: 1, duration: .24, ease: 'power2.out' }, .04).to(pose, { rx: 34 / u, ry: 40, duration: .09, ease: 'power2.in', onComplete: pull }, .29).to(pose, { reach: 0, duration: .34, ease: 'power2.inOut' }, .50).set(pose, { rx: 0, ry: 0 }, .86);
  }
  function pull() {
    Z.s = Z.S; Z.on = false; Z.tight = true; L.r = dotR; B.roll = false; B.y = 0; B.vx = small ? 2.7 : cl(W * .0046, 4.4, 7); if (Z.rise < 1) Z.rise = 1;
    const G = gsap.timeline(), j = { w: 0 }; tl2 = G;
    G.call(release, null, .13).to(j, { w: 1, duration: .46, ease: 'sine.in', onUpdate() { Z.w = Z.S * j.w; rest(); glyph.forEach((g, i) => { if (!g.on && Z.w >= Z.P[Z.seg[i][0]][2] - 30) swell(g, i); }); if (!Z.dotted && upto(Z.P, Z.w) >= Z.dot[0]) land(); }, onComplete() { word.n = 0; dirty = true; } }, .11)
      .to(late[0], { opacity: 1, x: 0, duration: .5, ease: 'power2.out' }, .50).to(late[1], { opacity: 1, y: 0, duration: .5, ease: 'power2.out' }, .56).call(open, null, .74).fromTo(bar, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: .5, ease: 'power2.out', clearProps: 'all' }, .60).call(() => { set('WATCH', { d: .5 }); done(); }, null, .80);
  }
  /* the first letter lets go, and the thread falls to the floor behind the ball */
  function release() { Z.hang = Z.tight = false; let k = 0; const S = [0]; for (let i = 1; i < M; i++) S[i] = S[i - 1] + Math.hypot(HX[i] - HX[i - 1], HY[i] - HY[i - 1]); const T = S[M - 1]; for (let i = 0, j = 1; i < N; i++) { const s = T * i / (N - 1); while (j < M - 1 && S[j] < s) j++; k = cl((s - S[j - 1]) / (S[j] - S[j - 1] || 1)); X[i] = mix(HX[j - 1], HX[j], k); Y[i] = mix(HY[j - 1], HY[j], k); OX[i] = X[i] - (i / N) * 3; OY[i] = Y[i] - (i / N) * 2; } R.pin = null; R.p = 0; R.la = 0; R.lb = T; R.least = 90; R.wind = .10; R.most = small ? 130 : 300; R.show = true; }
  /* the line grows inside the letter until it fills it */
  function swell(g, i) {
    g.on = true; g.g.style.display = ''; const o = { v: 0 }, el = letters[i], w0 = (small ? 4.2 : 5.4) / g.k, c = $('path', g.g); const put = () => { const v = o.v, a = 1 - Math.pow(1 - cl(v / .8), 2.2), y = Math.sin(Math.PI * cl(v)) * g.fs * .055 * (1 - v * .35), sy = 1 + Math.sin(Math.PI * cl(v * 1.15)) * .05, m = sm(cl((v - .30) / .62)); g.p.setAttribute('stroke-width', w0 + (250 - w0) * a); g.p.setAttribute('stroke', `rgb(${BLUE.map((b, k) => Math.round(mix(b, INK[k], m)))})`); g.g.setAttribute('transform', `translate(${g.ox} ${g.oy - y}) scale(${g.k} ${g.k * sy})`); };
    put(); G2.push(gsap.to(o, { v: 1, duration: .50, ease: 'power1.out', onUpdate: put, onComplete() { el.style.visibility = ''; g.g.style.display = 'none'; } }));
  }
  function land() { Z.dotted = true; L.al = 0; L.r = r0; dot.style.visibility = 'visible'; const h = dotR * 1.5, a = gsap.timeline(); G2.push(a); a.to(dot, { y: -h, scaleY: 1.06, duration: .17, ease: 'power2.out' }).to(dot, { y: 0, duration: .17, ease: 'power2.in' }).to(dot, { scaleX: 1.18, scaleY: .80, duration: .06, ease: 'power2.out' }).to(dot, { y: -h * .22, scaleX: 1, scaleY: 1, duration: .13, ease: 'power2.out' }).to(dot, { y: 0, duration: .10, ease: 'power2.in', clearProps: 'transform' }); }
  let tl2 = null; const G2 = [];
  let opened = false, unstay = () => {}; function open() { if (opened) return; opened = true; unstay(); onDone(); }
  function done() { intro = false; skipB.hidden = true; }
  /* the pair is in its place from the first frame */
  function stage() { script(); B.here = true; B.roll = true; grab.hidden = false; B.x = homeX(); B.y = 0; K.x = B.x - gap(); K.g = F + 2; K.v = 0; Object.assign(pose, { yaw: -.7, run: 0, gal: 0, crouch: .2, pitch: -.8 }); Object.assign(Z, { on: true, hang: true, tight: false, pat: false, dotted: false, t: 0, s: 0, w: 0, rise: 0, turn: 0 });
    const x = Z.P[0][0] - 4, y = Z.P[0][1], A = [], r = Math.min(70, (F - y) * .3); for (let q = B.x; q > x + r; q -= 6) A.push([q, F]); for (let a = 0; a < 1.57; a += .12) A.push([x + r - Math.sin(a) * r, F - (1 - Math.cos(a)) * r]); for (let q = F - r; q > y; q -= 6) A.push([x + (F - r - q) / (F - r - y) * 4, q]); A.push([Z.P[0][0], y]); const S = [0]; for (let i = 1; i < A.length; i++) S[i] = S[i - 1] + Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]); Z.len = S.at(-1) * 1.10; for (let i = 0, j = 1; i < M; i++) { const s = S.at(-1) * i / (M - 1); while (j < A.length - 1 && S[j] < s) j++; const k = cl((s - S[j - 1]) / (S[j] - S[j - 1] || 1)); HX[i] = GX[i] = mix(A[j - 1][0], A[j][0], k); HY[i] = GY[i] = mix(A[j - 1][1], A[j][1], k); } R.show = true; }
  const homeX = () => Math.max(W * (small ? .44 : .40), 215 * u + gap() + 6);

  /* the finished Hero, at once: skipped, reduced motion, or a link into the page */
  function finish() {
    if (!intro) return; tl?.kill(); tl2?.kill(); G2.forEach(t => t.kill()); gsap.killTweensOf([K, pose, L, dot, bar, ...late]); Z.on = Z.hang = Z.tight = false; word.n = 0; pen.innerHTML = ''; letters.forEach(l => l.style.visibility = ''); L.al = 0; L.r = r0; K.fly = false; K.z = 0; K.tilt = 0; K.hideS = false; K.v = 0; dot.style.visibility = 'visible'; gsap.set([dot, bar, ...late], { clearProps: 'all' }); measure();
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
  addEventListener('resize', () => { if (!L.r || (W === document.documentElement.clientWidth && H === hero.offsetHeight)) return; /* the address bar of a phone coming and going is not a new size */ const w = W, f = F; if (intro) { finish(); return; } measure(); if (W !== w || F !== f) { const k = W / (w || W); if (B.here) { B.x = cl(B.x * k, rb + 8, W - rb - 8); K.g = F + 2; if (!intro) { K.x = cl(K.x * k, 215 * u, W - 215 * u); if (R.pin) letGo(); if (st === 'PIN_YARN') set('RELEASE'); lay(B.x, F, B.x - (small ? 90 : 200)); } } } });

  return { cat, yarn, sharp() { if (L.r && W) { yarn.size(W, H); dirty = true; if (!on) paint(1); } }, measure, finish, wake, state: () => st, log, B, K, R, pose, get geo() { return { dotC, dotR, F, F0, rb, r0, LMAX, u, W, H, L }; }, frame,
    /* the two things the scene itself needs */
    ready: () => Promise.all([cat.load('assets/cat-rig.webp'), yarn.load('assets/yarn-n2.webp', 'assets/yarn-a2.webp').catch(() => false)]),
    begin(o) { calm = o.calm; onDone = o.done; got = o.progress; letters = o.letters; dot = o.dot; intro = true; measure(); L.r = r0; yarn.onback = () => { dirty = true; };
      if (calm || o.jump) { L.al = 0; L.r = r0; finish(); vis = scrollY < H; wake(); if (!vis) paint(1); return; }
      letters.forEach(l => l.style.visibility = 'hidden'); dot.style.visibility = 'hidden'; gsap.set(late[0], { opacity: 0, x: -6 }); gsap.set(late[1], { opacity: 0, y: 8 }); L.al = 0; L.r = r0; stage(); set('WRITE'); skipB.hidden = false; gsap.fromTo(sc, { opacity: 0 }, { opacity: 1, duration: .16, ease: 'none', clearProps: 'opacity' });
      skipB.onclick = finish; addEventListener('keydown', e => e.key === 'Escape' && finish()); /* scrolling does not cut the scene short: the page waits until the name stands. Only Skip and Esc do */ const stay = e => { if (!opened) e.preventDefault(); }; for (const n of ['wheel', 'touchmove']) addEventListener(n, stay, { passive: false }); unstay = () => { for (const n of ['wheel', 'touchmove']) removeEventListener(n, stay, { passive: false }); }; wake(); } };
})();
