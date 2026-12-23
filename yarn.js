/* Thread and yarn ball. One small WebGL canvas that rides with the page and draws only what is on screen. */
window.Yarn = (() => {
  const VT = `attribute vec4 a;attribute vec3 b;uniform vec2 res;uniform vec4 o;uniform float wide,rad;varying float v,s,fa;varying vec2 nr;
void main(){vec2 p=a.xy+b.xy*a.z*rad*wide+o.xy;p.y-=o.z;v=a.z*wide;s=a.w;nr=b.xy;fa=b.z;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
  const FT = `precision highp float;varying float v,s,fa;varying vec2 nr;uniform float rad,shade,dpr,end;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float k=i.x+i.y*57.;return mix(mix(h(k),h(k+1.),f.x),mix(h(k+57.),h(k+58.),f.x),f.y);}
void main(){
 if(shade>0.){float g=exp(-v*v*.62)*smoothstep(0.,rad*5.,end-s)*fa;gl_FragColor=vec4(vec3(.05,.09,.28)*g*shade,g*shade);return;}
 float aa=1./(rad*dpr),L=s/rad,thick=(.90+.20*n2(vec2(L*.23,3.)))*mix(.42,1.,smoothstep(0.,rad*8.,end-s)),V=v/thick,th=L*1.13,best=-9.,cov=0.,q0=0.,sl=0.,id=0.;
 for(int k=0;k<3;k++){float a=th+float(k)*2.0944,of=.47*cos(a),q=(V-of)/.58;cov=max(cov,clamp((1.-abs(q))*.56/aa+.5,0.,1.));
  if(abs(q)<1.){float z=.47*sin(a)+.56*sqrt(1.-q*q);if(z>best){best=z;q0=q;sl=.47*1.13*sin(a);id=float(k);}}}
 float z0=sqrt(max(0.,1.-q0*q0));vec2 T=vec2(nr.y,-nr.x);
 float fib=n2(vec2(L*2.1+id*9.,(q0+L*.32)*7.))-.5;
 vec3 N=normalize(vec3(nr*(q0*.95+fib*.34)+T*(q0*sl*.9+fib*.16),z0+.12));
 vec3 li=normalize(vec3(-.42,-.66,.62));float d=dot(N,li)*.5+.5;d*=d;
 float ao=smoothstep(-.45,.62,best)*.50+.50;ao*=mix(.74,1.,smoothstep(1.,.45,abs(q0)));
 vec3 c=mix(vec3(.045,.105,.54),vec3(.150,.320,1.),clamp(d*1.34,0.,1.))*ao;c+=vec3(.40,.52,1.)*pow(max(dot(N,li),0.),3.)*.07*ao;c+=fib*.17;c*=.93+.14*n2(vec2(L*.6,v*3.+20.));
 float al=cov,av=abs(v);
 /* a soft nap round the strand, and single hairs standing off it */
 float nap=(.06+.55*n2(vec2(L*2.6,v*2.+7.)))*smoothstep(1.55,.80,av);vec3 fc=vec3(.13,.27,.93);
 if(rad*dpr>2.4)for(int k=0;k<2;k++){float g=float(k),cell=floor(L*(.9+g*.7)),e=fract(L*(.9+g*.7))-.5,sd=(v>0.?1.:-1.)+g*5.,r1=h(cell+sd*17.);float len=.35+.95*h(cell*3.1+sd),yy=(av-.80)/len;
  if(r1>.30&&yy>0.&&yy<1.){float x=(h(cell*7.7+sd)-.5)*.6+yy*yy*(r1-.65)*1.5;nap=max(nap,smoothstep(.075+aa*.55,.0,abs(e-x))*(1.-yy)*.66);}}
 c=mix(fc,c,cov);al=max(cov,nap*(1.-cov));
 al*=smoothstep(0.,rad*1.1,end-s)*fa;gl_FragColor=vec4(c*al,al);}`;
  const VB = `attribute vec2 a;uniform vec2 res,c;uniform float r;varying vec2 p;void main(){p=a*1.10;vec2 q=c+p*r;gl_Position=vec4(q.x/res.x*2.-1.,1.-q.y/res.y*2.,0,1);}`;
  const FB = `precision highp float;varying vec2 p;uniform float r,dpr,alp;uniform mat3 M;uniform samplerCube nt,at;
void main(){float l=length(p);if(l>1.09)discard;vec3 e=vec3(p/max(l,.001),0.)*M;float ed=.945+.085*textureCube(at,e).g;float al=clamp((ed-l)*r*dpr+.5,0.,1.);if(al<=0.)discard;
 vec2 u=p/ed;vec3 g=vec3(u,sqrt(max(0.,1.-dot(u,u))));vec3 o=g*M;vec3 N=normalize(M*(textureCube(nt,o).rgb*2.-1.));N=normalize(mix(g,N,.86));float ao=textureCube(at,o).g/.9;
 vec3 li=normalize(vec3(-.46,-.62,.64));float d=dot(N,li)*.5+.5;d=d*d;float big=dot(g,li)*.5+.5;d*=mix(.62,1.12,big);
 vec3 c=mix(vec3(.030,.070,.42),vec3(.140,.300,1.),clamp(d*1.16,0.,1.));c*=mix(.16,1.08,smoothstep(.10,1.,ao));
 c+=vec3(.42,.54,1.)*pow(max(dot(N,li),0.),6.)*.26*ao;c+=vec3(.20,.32,.95)*pow(1.-max(g.z,0.),3.)*.16*(g.y>0.?.6:1.);
 al*=alp;gl_FragColor=vec4(c*al,al);}`;
  class Y {
    constructor(cv) { this.cv = cv; this.ok = false; this.buf = new Float32Array(7 * 12000); this.M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.spin(.6, .3, .5, .7); this.top = 0;
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); cv.addEventListener('webglcontextrestored', () => { this.init(); this.onback?.(); }); }
    init() {
      const gl = this.gl = this.gl || this.cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return false;
      const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); return { p, u: new Proxy({}, { get: (c, k) => c[k] ??= gl.getUniformLocation(p, k) }), a: k => gl.getAttribLocation(p, k) }; };
      try { this.pt = prog(VT, FT); this.pb = prog(VB, FB); } catch (e) { console.warn(e); return false; }
      this.vb = gl.createBuffer(); this.qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      this.tx = this.imgs.map((im, k) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); const S = im.width / 3, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
        for (let i = 0; i < 6; i++) { x.drawImage(im, -(i % 3) * S, -(i / 3 | 0) * S); gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); }
        gl.generateMipmap(gl.TEXTURE_CUBE_MAP); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; });
      this.ok = true; if (this.w) { const w = this.w; this.w = 0; this.size(w, this.h); } return true;
    }
    /* both canvases use the same two pictures: they are fetched and decoded once */
    async load(a, b) { this.imgs = await Promise.all([a, b].map(u => Y.pics[u] ||= (async () => { const i = new Image(); i.src = u; await i.decode(); return i; })())); return this.init(); }
    size(w, h) { const d = Math.min(devicePixelRatio || 1, Y.cap, Math.sqrt(4.6e6 / Math.max(1, w * h))); if (w === this.w && h === this.h && d === this.dpr) return; this.w = w; this.h = h; this.dpr = d; this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; if (this.ok) this.gl.viewport(0, 0, this.cv.width, this.cv.height); }
    spin(x, y, z, a) { const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const c = Math.cos(a), s = Math.sin(a), t = 1 - c, R = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c], M = this.M, o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = R[j] * M[i * 3] + R[3 + j] * M[i * 3 + 1] + R[6 + j] * M[i * 3 + 2];
      if ((this.k = (this.k || 0) + 1) % 200 === 0) { const n = (a, b, c) => { const l = Math.hypot(o[a], o[b], o[c]); o[a] /= l; o[b] /= l; o[c] /= l; }; n(0, 1, 2); n(3, 4, 5); n(6, 7, 8); } this.M = o; }
    draw(strands, balls) {
      const gl = this.gl, T = this.top, B = T + this.h, f = this.buf; let m = 0; const runs = []; gl.clear(gl.COLOR_BUFFER_BIT);
      for (const S of strands) { const { X, Y, n, rad } = S, oy = S.oy || 0; let s = S.s0 || 0, on = false; const first = runs.length;
        for (let i = 0; i < n; i++) { if (i) s += Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); const yy = Y[i] + oy, vis = yy > T - 60 && yy < B + 60;
          if (vis && m < 11990) { if (!on) { runs.push({ a: m, n: 0, rad }); on = true; } const p = Math.max(0, i - 2), q = Math.min(n - 1, i + 2); let tx = X[q] - X[p], ty = Y[q] - Y[p]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
            for (const e of [-1, 1]) { const k = m * 7; f[k] = X[i]; f[k + 1] = yy; f[k + 2] = e; f[k + 3] = s; f[k + 4] = -ty; f[k + 5] = tx; f[k + 6] = S.F ? S.F[i] : 1; m++; } runs[runs.length - 1].n += 2; } else on = false; }
        for (let i = first; i < runs.length; i++) runs[i].end = s; }
      if (m) { const p = this.pt; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, f.subarray(0, m * 7), gl.DYNAMIC_DRAW); const a = p.a('a'), b = p.a('b'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 3, gl.FLOAT, false, 28, 16);
        gl.uniform2f(p.u.res, this.w, this.h); gl.uniform1f(p.u.dpr, this.dpr);
        // short pieces, shadow then rope, so a later loop casts on the one below it
        const PIECE = 120, go = (r, a, n) => { gl.uniform1f(p.u.rad, r.rad); gl.uniform1f(p.u.end, r.end); for (const [sh, w, x, y] of [[.16, 2.6, r.rad * .3, r.rad * 1.0], [0, 2.05, 0, 0]]) { gl.uniform1f(p.u.shade, sh); gl.uniform1f(p.u.wide, w); gl.uniform4f(p.u.o, x, y, T, 0); gl.drawArrays(gl.TRIANGLE_STRIP, a, n); } };
        for (const r of runs) for (let k = 0; k < r.n - 2; k += PIECE) go(r, r.a + k, Math.min(PIECE + 2, r.n - k)); gl.disableVertexAttribArray(b); gl.disableVertexAttribArray(a); }
      for (const ball of balls) if (ball.y > T - 200 && ball.y < B + 200) { const p = this.pb; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); const a = p.a('a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.uniform2f(p.u.res, this.w, this.h); gl.uniform2f(p.u.c, ball.x, ball.y - T); gl.uniform1f(p.u.r, ball.r); gl.uniform1f(p.u.alp, ball.al ?? 1); gl.uniform1f(p.u.dpr, this.dpr); gl.uniformMatrix3fv(p.u.M, false, ball.M || this.M); gl.uniform1i(p.u.nt, 0); gl.uniform1i(p.u.at, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(a); }
    }
  }
  Y.pics = {}; Y.cap = 2; /* sharpness; app.js lowers it on a device that cannot keep up */
  return Y;
})();
