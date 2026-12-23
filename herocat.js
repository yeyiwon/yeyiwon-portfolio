/* The hero cat: the original character on its two feet, as in every other section. Body, ears, eyes, arms and feet are the original artwork.
   One pose is a handful of numbers, so every state flows into the next. Units: 420 tall; y = 0 is the floor.
   yaw: -1 looks left, 0 at you, 1 right */
window.HeroCat = (() => {
  const P = { body: [0, 0, 431, 420, 0, 0], eyeL: [434, 0, 83, 73, 124, 181], eyeR: [520, 0, 82, 73, 225, 181], earL: [605, 0, 122, 134, 49, 0], earR: [730, 0, 120, 134, 263, 0], armL: [0, 423, 77, 100, 0, 226], armR: [80, 423, 76, 100, 355, 226], footL: [159, 423, 100, 55, 110, 365], footR: [262, 423, 100, 55, 221, 365] };
  const CX = 216, A = 190, OW = 900, OH = 660, OX = 450, OY = 610, TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, me = (a, b, u) => mix(a, b, u * u * (3 - 2 * u));
  const POSE = { yaw: 1, pitch: 0, ph: 0, run: 0, amp: 1, gal: 1, crouch: 0, loaf: 0, squash: 0, lean: 0, pull: 0, reach: 0, rx: 0, ry: 0, blink: 0, wide: 0, air: 0, ear: 0, breathe: 0, lx: 0, ly: 0, wag: 0, puff: 0 };
  return class {
    constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.s = { ...POSE }; this.last = ''; this.scale(1); }
    scale(k) { this.S = k; this.cv.width = Math.round(OW * k); this.cv.height = Math.round(OH * k); this.last = ''; }
    async load(u) { const i = new Image(); i.src = u; await i.decode(); this.im = i; this.last = ''; }
    p(k, dx = 0, dy = 0, sx = 1, sy = 1, r = 0, px = .5, py = .5) { const [x, y, w, h, ox, oy] = P[k], c = this.c; c.save(); c.translate(ox + w * px + dx, oy + h * py + dy); if (r) c.rotate(r); c.scale(sx, sy); if (k[0] === 'f') { c.beginPath(); c.ellipse(0, -h * .02, w * .455, h * .50, 0, 0, TAU); c.clip(); } c.drawImage(this.im, x, y, w, h, -w * px, -h * py, w, h); c.restore(); }
    /* an arm is one piece: a limb from the shoulder, inside the body, to the paw at its end. Wherever the paw goes, the limb goes with it */
    limb(v, ax, ay, x, y, rot, sx) { const c = this.c, [px, py, w, h] = P[v < 0 ? 'armL' : 'armR'], ox = v < 0 ? 33 : 43; c.strokeStyle = '#0B0B0C'; c.lineCap = 'round'; c.lineWidth = 46; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + x) / 2, (ay + y) / 2 - 5, x, y); c.stroke(); c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, 1); c.beginPath(); c.ellipse(0, 0, 31, 26, 0, 0, Math.PI * 2); c.clip(); c.drawImage(this.im, px, py, w, h, -ox, -56, w, h); c.restore(); }
    /* where the reaching paw stands, in floor units from the middle of the cat: this is the point that holds the thread */
    paw() { const s = this.s; return [Math.sign(s.yaw || 1) * (150 + 84 * s.reach) + s.rx * s.reach, -7 - s.ry * s.reach]; }
    draw() {
      if (!this.im) return; const s = this.s; let key = ''; for (const k in s) key += (s[k] * 400 | 0) + ','; if (key === this.last) return; this.last = key;
      const c = this.c, S = this.S, R = s.run, ph = s.ph, th = (s.yaw + R * .06 * Math.sin(TAU * ph)) * .93, cos = Math.cos(th), sin = Math.sin(th), D = cl(sin * 1.3, -1, 1);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(S, 0, 0, S, (OX - CX) * S, (OY - 420) * S);
      /* a run on two feet: one plants and pushes while the other folds and comes through; the body sinks under the weight and is highest between steps */
      const h = -Math.cos(TAU * ((ph * 2) % 1 - .33)), bob = -R * (25 + 14 * h * s.amp) + s.squash * 18 + s.crouch * 30 + s.loaf * 50 - s.breathe * 1.8, st = R * h * .028 * s.amp, bx = -s.pull * 22 * D;
      const X = (x, z) => x * cos + z * sin, Z = (x, z) => z * cos - x * sin, near = sin >= 0 ? -1 : 1, n = v => v < 0 ? 'L' : 'R', far = Math.abs(sin) > .06, own = v => (ph + (v < 0 ? 0 : .5)) % 1;
      const inBody = f => { c.save(); c.translate(CX + bx, 384); c.rotate(s.lean); c.scale(1 + s.squash * .05 - st + s.loaf * .09 + s.crouch * .025, 1 - s.squash * .07 + st - s.loaf * .13 - s.crouch * .05 + s.breathe * .006); c.translate(-CX, -384); f(); c.restore(); };
      const leg = v => { const p = own(v), ST = .35; let fx, fy, ro; if (p < ST) { const u = p / ST; fx = 1 - 2 * u; fy = 0; ro = u < .55 ? 0 : (u - .55) * .75; } else { const u = (p - ST) / (1 - ST); fx = -1 - .14 * Math.sin(Math.PI * Math.min(1, u * 3)) + 2 * (u * u * (3 - 2 * u)); fy = Math.sin(Math.PI * Math.pow(u, .72)); ro = u < .3 ? me(.34, .85, u / .3) : u < .8 ? me(.85, -.2, (u - .3) / .5) : me(-.2, 0, (u - .8) / .2); }
        const sit = Math.max(s.crouch * .8, s.loaf), x0 = v * 62, kick = s.air * (v === near ? 1 : -.8), dx = X(x0 * (1 - .35 * R), 18 + sit * 54) - x0 + fx * 92 * s.amp * R * D + kick * 40 * D + v * s.air * 22 * (1 - Math.abs(D)), dy = Z(x0, 18) * .12 * (1 - R) + (v === near ? 0 : -7) * R * Math.abs(D) - 3 - fy * 58 * s.amp * R - s.air * (v === near ? 4 : 18), lift = Math.max(R, s.air);
        if (lift > .02) { const hx = CX + bx + X(v * 44, 0) + s.lean * 20, hy = 366 + bob, ax = CX + x0 + dx, ay = 389 + dy; c.strokeStyle = '#0B0B0C'; c.lineWidth = 50 * Math.min(1, lift * 2); c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + ax) / 2 + D * (10 + 26 * fy) * R, (hy + ay) / 2 + 4, ax - D * 8 * R, ay - 6); c.stroke(); }
        this.p('foot' + n(v), dx, dy, 1 + Math.abs(sin) * .10, 1 - s.air * .05, ro * D * R + kick * -.4 * D); };
      const hold = near; const arm = v => { if (v === hold && s.reach > .01) return; const f = -Math.cos(TAU * (own(v) - .04)) * R * s.amp, x0 = v * 190; this.limb(v, CX + X(v * 140, 0), 268 + bob, CX + X(v * 183, 0) + f * D * 40, 282 + bob + Z(x0, 0) * .10 - s.air * 46 - Math.max(0, f) * 24, v * (-s.air * .5) - f * D * .5, .86 + .14 * Math.abs(cos)); };
      const ear = v => { const x0 = v * 102; this.p('ear' + n(v), X(x0, -6) - x0, bob + Z(x0, -6) * .07 + Math.abs(sin) * 3, .74 + .26 * cos + v * sin * .06, 1 - R * .05 * Math.sin(TAU * (ph * 2 - .2)) - s.ear * .12, v * s.ear * .30 - D * R * (.13 + .07 * Math.sin(TAU * (ph * 2 - .15))), .5, .92); };
      if (far) inBody(() => { arm(-near); ear(-near); });
      leg(-near); leg(near);
      inBody(() => { this.p('body', 0, bob);
        for (const [k, v] of [['eyeL', -1], ['eyeR', 1]]) { const f = v * .268, q = f + th, x0 = CX + A * Math.sin(f), vis = Math.cos(q); if (vis < .06) continue; const sx = Math.max(.05, vis / Math.cos(f)), dx = CX + A * Math.sin(q) - x0 + s.lx * 4, dy = bob + s.pitch * 22;
          if (s.wide > .02) { const r = mix(30, 42, s.wide); c.save(); c.translate(x0 + dx, 214 + dy); c.scale(sx, 1); for (const [col, a, x, y] of [['#0B0B0C', r + 7, 0, 0], ['#F3F0EB', r, 0, 0], ['#060607', r * .60, s.lx * 7, s.ly * 7 + 2], ['rgba(255,255,255,.92)', 6, s.lx * 7 - 8, s.ly * 7 - 8]]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, a, 0, TAU); c.fill(); } c.restore(); continue; }
          if (s.blink < .98) this.p(k, dx, dy + s.blink * 8, sx, 1 - s.blink * .86);
          if (s.blink > .5) { c.save(); c.translate(x0 + dx, 222 + dy); c.scale(sx, 1); c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = '#ECE8E2'; c.beginPath(); c.moveTo(-25, 0); c.quadraticCurveTo(0, 17, 25, 0); c.stroke(); c.restore(); } }
        if (far) { ear(near); arm(near); } else for (const v of [-1, 1]) { arm(v); ear(v); }
      });
      /* the arm that reaches down to the thread */
      if (s.reach > .01) { const v = hold, g = Math.sign(s.yaw || 1), [px, py] = this.paw(), u = cl(s.reach * 1.5), sxx = CX + bx + X(v * 120, 96), syy = 286 + bob, rest = [CX + X(v * 190, 0), 292 + bob], x = mix(rest[0], CX + px, me(0, 1, u)), y = mix(rest[1], 420 + py - 22, me(0, 1, u)); c.strokeStyle = '#0B0B0C'; c.lineCap = 'round'; c.lineWidth = 54; c.beginPath(); c.moveTo(sxx, syy); c.quadraticCurveTo(mix(sxx, x, .62), mix(syy, y, .30), x - g * 6, y); c.stroke(); c.save(); c.translate(x - g * 2, y + 1); c.rotate(-.08 * g); c.fillStyle = '#0B0B0C'; c.beginPath(); c.ellipse(0, 0, 41, 27, 0, 0, TAU); c.fill(); c.restore(); }
    }
  };
})();
HeroCat.box = { w: 900, h: 660, x: 450, y: 610 };
