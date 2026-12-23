/* The cat, cut from its own front picture into body, ears, arms, feet and eyes, and turned live as one round body.
   yaw: -1 looks left, 0 front, 1 right. ph: place in the running cycle. run: how much it runs. amp: length of the step. */
window.CatRig = (() => {
  const P = {"body": [0, 0, 431, 420, 0, 0], "eyeL": [434, 0, 83, 73, 124, 181], "eyeR": [520, 0, 82, 73, 225, 181], "earL": [605, 0, 122, 134, 49, 0], "earR": [730, 0, 120, 134, 263, 0], "armL": [0, 423, 77, 100, 0, 226], "armR": [80, 423, 76, 100, 355, 226], "footL": [159, 423, 100, 55, 110, 365], "footR": [262, 423, 100, 55, 221, 365]}, CX = 216, CY = 212, A = 190, OW = 640, OH = 500, DX = 104, DY = 70;
  return class {
    constructor(cv) { this.cv = cv; this.S = 1.1; cv.width = OW * this.S; cv.height = OH * this.S; this.c = cv.getContext('2d'); this.s = { yaw: 0, pitch: 0, ph: 0, run: 0, amp: 1, lean: 0, blink: 0, ear: 0, squash: 0, air: 0, tap: 0, nod: 0, joy: 0 }; this.last = ''; }
    async load(u) { const i = new Image(); i.src = u; await i.decode(); this.im = i; this.last = ''; this.draw(); }
    /* one part: moved, scaled about a pivot, tilted */
    p(k, dx = 0, dy = 0, sx = 1, sy = 1, rot = 0, px = .5, py = .5) { const [x, y, w, h, ox, oy] = P[k], c = this.c; c.save(); c.translate(ox + w * px + dx, oy + h * py + dy); if (rot) c.rotate(rot); c.scale(sx, sy); c.drawImage(this.im, x, y, w, h, -w * px, -h * py, w, h); c.restore(); }
    /* an arm is one piece: a limb from the shoulder, inside the body, to the paw at its end. Wherever the paw goes, the limb goes with it */
    limb(v, ax, ay, x, y, rot, sx) { const c = this.c, [px, py, w, h] = P[v < 0 ? 'armL' : 'armR'], ox = v < 0 ? 33 : 43; c.strokeStyle = '#0B0B0C'; c.lineCap = 'round'; c.lineWidth = 46; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + x) / 2, (ay + y) / 2 - 5, x, y); c.stroke(); c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, 1); c.beginPath(); c.ellipse(0, 0, 31, 26, 0, 0, Math.PI * 2); c.clip(); c.drawImage(this.im, px, py, w, h, -ox, -56, w, h); c.restore(); }
    puff(x, y, r) { const [a, b, w, h] = P.body; this.c.drawImage(this.im, a, b, w, h, x - r * 1.08, y - r * 1.05, r * 2.16, r * 2.1); }
    draw() {
      if (!this.im) return; const s = this.s, key = [s.yaw, s.pitch, s.ph, s.run, s.amp, s.lean, s.blink, s.ear, s.squash, s.air, s.tap, s.nod, s.joy].map(v => v.toFixed(3)).join(); if (key === this.last) return; this.last = key;
      const c = this.c, S = this.S, R = s.run, ph = s.ph, TAU = Math.PI * 2, th = (s.yaw + R * .06 * Math.sin(TAU * ph)) * 1.02, cos = Math.cos(th), sin = Math.sin(th), D = Math.max(-1, Math.min(1, sin * 1.3)); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(S, 0, 0, S, DX * S, DY * S);
      /* a run: one foot plants and pushes while the other folds and comes through. The body sinks as a foot takes the weight and is highest between two steps */
      const h = -Math.cos(TAU * ((ph * 2) % 1 - .33)), bob = -R * (25 + 14 * h * s.amp) + s.squash * 16, mixE = (a, b, u) => a + (b - a) * u * u * (3 - 2 * u);
      const X = (x, z) => x * cos + z * sin, Z = (x, z) => z * cos - x * sin, near = sin >= 0 ? -1 : 1, n = v => v < 0 ? 'L' : 'R', far = Math.abs(sin) > .06, own = v => (ph + (v < 0 ? 0 : .5)) % 1;
      const leg = v => { const p = own(v), ST = .35; let fx, fy, ro;
        if (p < ST) { const u = p / ST; fx = 1 - 2 * u; fy = 0; ro = u < .55 ? 0 : (u - .55) * .75; } else { const u = (p - ST) / (1 - ST); fx = -1 - .14 * Math.sin(Math.PI * Math.min(1, u * 3)) + 2 * (u * u * (3 - 2 * u)); fy = Math.sin(Math.PI * Math.pow(u, .72)); ro = u < .3 ? mixE(.34, .85, u / .3) : u < .8 ? mixE(.85, -.2, (u - .3) / .5) : mixE(-.2, 0, (u - .8) / .2); }
        const x0 = v * 62, dx = X(x0 * (1 - .35 * R), 18) - x0 + fx * 92 * s.amp * R * D, dy = Z(x0, 18) * .12 * (1 - R) + (v === near ? 0 : -7) * R * Math.abs(D) - 3 - fy * 58 * s.amp * R - s.air * 6;
        if (R > .02) { const hx = CX + X(v * 44, 0) + s.lean * 20, hy = 366 + bob, ax = CX + x0 + dx, ay = 389 + dy; c.strokeStyle = '#0B0B0C'; c.lineWidth = 50 * Math.min(1, R * 2); c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + ax) / 2 + D * (10 + 26 * fy) * R, (hy + ay) / 2 + 4, ax - D * 8 * R, ay - 6); c.stroke(); }
        this.p('foot' + n(v), dx, dy, 1 + Math.abs(sin) * .10, 1 - s.air * .1, ro * D * R + v * s.air * .25); };
      const arm = v => { const f = -Math.cos(TAU * (own(v) - .04)) * R * s.amp, x0 = v * 190, tap = s.tap * v > 0 ? Math.abs(s.tap) : 0; this.limb(v, CX + X(v * 140, 0), 268 + bob, CX + X(v * 183, 0) + f * D * 40 + tap * v * 22, 282 + bob + Z(x0, 0) * .10 - s.air * 40 - Math.max(0, f) * 24 + tap * 10, v * (-s.air * .5) - f * D * .5 + tap * v * .3, .86 + .14 * Math.abs(cos)); };
      const ear = v => { const x0 = v * 102; this.p('ear' + n(v), X(x0, -6) - x0, bob + Z(x0, -6) * .07 + Math.abs(sin) * 3, .74 + .26 * cos + v * sin * .06, 1 - R * .05 * Math.sin(TAU * (ph * 2 - .2)), s.ear * .16 + v * s.air * .10 - D * R * (.13 + .07 * Math.sin(TAU * (ph * 2 - .15))), .5, .92); };
      const st = R * h * .028 * s.amp, inBody = f => { c.save(); c.translate(CX, 384); c.rotate(s.nod + s.lean); c.scale(1 + s.squash * .05 - st, 1 - s.squash * .07 + st); c.translate(-CX, -384); f(); c.restore(); };
      if (far) inBody(() => { arm(-near); ear(-near); });
      leg(-near); leg(near);
      inBody(() => { this.p('body', 0, bob);
      /* eyes sit on the ball: they slide round it and narrow towards the edge */
      for (const [k, v] of [['eyeL', -1], ['eyeR', 1]]) { const f = v * .268, q = f + th, x0 = CX + A * Math.sin(f), vis = Math.cos(q); if (vis < .06) continue; const sx = Math.max(.05, vis / Math.cos(f)), dx = CX + A * Math.sin(q) - x0, dy = bob + s.pitch * 16;
        const J = s.joy > .5; if (s.blink < .98 && !J) this.p(k, dx, dy + s.blink * 8, sx, 1 - s.blink * .86); if (J || s.blink > .5) { c.save(); c.translate(x0 + dx, 222 + dy); c.scale(sx, 1); c.lineCap = 'round'; c.lineWidth = J ? 10 : 6; c.strokeStyle = '#ECE8E2'; c.beginPath(); if (J) { c.moveTo(-25, 12); c.quadraticCurveTo(0, -30, 25, 12); } else { c.moveTo(-25, 0); c.quadraticCurveTo(0, 17, 25, 0); } c.stroke(); c.restore(); } }
        if (far) { ear(near); arm(near); } else for (const v of [-1, 1]) { arm(v); ear(v); }
      });
    }
  };
})();
window.CatRig.box = { w: 640, h: 500, cx: 320, foot: 490 };
