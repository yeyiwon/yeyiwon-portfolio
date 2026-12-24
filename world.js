/* Going into a world. While the picture of a card grows over the window, one small shader draws that same picture with what belongs to the place:
   snow and light from its edges (WINTERLIGHT), or water that bends it (PELAGIA). At the end it is the plain picture again. Without WebGL the picture simply grows. */
window.World = (() => {
'use strict';
const V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const F = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,i,o;uniform float k,z,m,c;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 pic(vec2 u){vec2 s=vec2(r.x/r.y,1.)/vec2(i.x/i.y,1.);s/=max(s.x,s.y);vec2 q=(u-.5)/z+.5;q=q*s+(1.-s)*vec2(o.x,1.-o.y);return texture2D(t,clamp(q,.001,.999)).rgb;}
float wave(vec2 p,out vec2 g){float e=0.;g=vec2(0.);float a=1.,f=3.;for(int n=0;n<5;n++){float w=float(n)*2.4+.6;vec2 d=vec2(cos(w),sin(w));float x=dot(p,d)*f+c*(1.6+float(n)*.5);e+=a*sin(x);g+=d*a*f*cos(x);a*=.58;f*=1.72;}return e;}
void main(){float s=sin(3.14159*clamp(k,0.,1.));vec2 q=(v-.5)*vec2(r.x/r.y,1.);vec3 col;
if(m>.5){vec2 g;float e=wave(q*2.,g);vec2 d=g*s*.0030;vec3 a=vec3(pic(v+d*1.12).r,pic(v+d).g,pic(v+d*.88).b);
 vec2 g2;float b=wave(q*3.4+7.,g2);float ca=pow(max(0.,1.-abs(e+b)*.36),6.);col=a*(1.-s*.16*vec3(1.4,.8,.3))+vec3(.55,.78,1.)*ca*s*.20*(.35+v.y);}
else{col=pic(v);vec2 b=min(v,1.-v)*r/min(r.x,r.y);float ed=exp(-min(b.x,b.y)*8.);col+=vec3(.42,.66,1.)*ed*s*.46;
 for(int n=0;n<5;n++){float f=float(n),sc=5.+f*3.6;vec2 p=q*(1.-k*(.55-f*.07))*sc+vec2(f*7.3+sin(c*.7+f)*.12,c*(.55+f*.10));vec2 id=floor(p),w=fract(p)-.5;float u=h(id+f*17.);vec2 j=(vec2(h(id+3.1+f),h(id+8.7+f))-.5)*.62;float R=(.045+.10*u)*(1.-f*.09);float d=length(w-j);col+=vec3(.93,.97,1.)*smoothstep(R,R*.25,d)*step(.42,u)*s*(.95-f*.12);}}
gl_FragColor=vec4(col,1.);}`;
let ok = null;
function open(fly, src, pos, mode) {
  if (ok === false) return null; const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) { ok = false; return null; }
  const im = new Image(); im.src = src; if (!im.complete || !im.naturalWidth) return null; /* the picture of the card is in the cache; if it is not, nobody waits for it */
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(); gl.attachShader(p, sh(35633, V)); gl.attachShader(p, sh(35632, F)); gl.linkProgram(p); if (!gl.getProgramParameter(p, 35714)) { ok = false; return null; } ok = true; gl.useProgram(p);
  gl.bindBuffer(34962, gl.createBuffer()); gl.bufferData(34962, new Float32Array([-1, -1, 3, -1, -1, 3]), 35044); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, 5126, false, 0, 0);
  gl.bindTexture(3553, gl.createTexture()); gl.pixelStorei(37440, 1); gl.texImage2D(3553, 0, 6407, 6407, 5121, im); for (const [n, x] of [[10241, 9729], [10240, 9729], [10242, 33071], [10243, 33071]]) gl.texParameteri(3553, n, x);
  const q = Math.min(1, Math.sqrt(1.3e6 / (innerWidth * innerHeight))) * Math.min(devicePixelRatio || 1, 1.25); cv.width = Math.round(innerWidth * q); cv.height = Math.round(innerHeight * q); gl.viewport(0, 0, cv.width, cv.height);
  const U = n => gl.getUniformLocation(p, n), u = { r: U('r'), i: U('i'), o: U('o'), k: U('k'), z: U('z'), m: U('m'), c: U('c') }, [ox, oy] = pos.split(' ').map(x => parseFloat(x) / 100); gl.uniform2f(u.i, im.naturalWidth, im.naturalHeight); gl.uniform2f(u.o, ox, oy); gl.uniform1f(u.m, mode === 'water' ? 1 : 0);
  cv.className = 'fxw'; fly.querySelector('.mm').append(cv);
  return { draw(k, w, h, t) { gl.uniform2f(u.r, w, h); gl.uniform1f(u.k, k); gl.uniform1f(u.z, 1.1 - t * .1); gl.uniform1f(u.c, k * 1.5); gl.drawArrays(4, 0, 3); }, end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); } };
}
return { open };
})();
