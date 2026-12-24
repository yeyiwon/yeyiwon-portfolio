/* The space of OUN LAB: one window, and the names of what can be seen in it. One recording runs at a time, and only while the window is on screen */
(() => {
'use strict';
const sec = document.querySelector('#lab'); if (!window.LAB?.on || !LAB.items.length) { sec?.remove(); return; }
const $ = q => sec.querySelector(q), v = $('.lb-v'), n = $('.lb-n'), d = $('.lb-d'), calm = matchMedia('(prefers-reduced-motion:reduce)'); $('.lb-o').href = LAB.url; $('.lb-o').setAttribute('aria-label', 'Open OUN LAB');
v.innerHTML = LAB.items.map(i => `<div class="lb-i" id="lb-${i.id}" role="tabpanel" aria-label="${i.name}">${i.src.endsWith('mp4') ? `<video src="${i.src}" poster="${i.src.replace(/mp4$/, 'webp')}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" style="object-position:${i.pos || '50% 50%'}"></video>` : `<img src="${i.src}" alt="${i.name}" loading="lazy" decoding="async" style="${i.whole ? `object-fit:contain;background:${i.whole}` : `object-position:${i.pos || '50% 50%'}`}">`}</div>`).join('');
n.innerHTML = '<i aria-hidden="true"></i>' + LAB.items.map(i => `<button type="button" role="tab" aria-controls="lb-${i.id}">${i.name}</button>`).join('');
const B = [...n.querySelectorAll('button')], I = [...v.children], line = n.querySelector('i'); let cur = -1, on = false, t = null;
const bar = () => { const b = B[cur]; line.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop + b.offsetHeight}px) scaleX(${b.offsetWidth / 100})`; };
const run = () => I.forEach((e, i) => { const q = e.querySelector('video'); if (!q) return; if (i === cur && on && !calm.matches && !document.hidden) q.play().catch(() => {}); else if (!q.paused) q.pause(); });
function pick(k, focus) { if (k === cur) return; const first = cur < 0, old = I[cur], e = I[k]; cur = k; B.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; }); I.forEach((x, i) => { x.setAttribute('aria-hidden', i !== k); }); d.textContent = LAB.items[k].desc; bar(); if (focus) B[k].focus({ preventScroll: true });
  t?.progress(1); gsap.set(I, { zIndex: 0 }); gsap.set(e, { zIndex: 2, visibility: 'visible' }); if (old) gsap.set(old, { zIndex: 1 }); const end = () => I.forEach((x, i) => { if (i !== cur) x.style.visibility = 'hidden'; }); run();
  if (first || calm.matches) end(); else t = gsap.fromTo(e, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .62, ease: 'power3.inOut', clearProps: 'clipPath', onComplete: end }); }
B.forEach((b, i) => { b.onclick = () => pick(i); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pick(i)); b.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick((i + k + B.length) % B.length, true); } }; });
new IntersectionObserver(es => { on = es.at(-1).intersectionRatio > .4; run(); }, { threshold: [0, .4, .5] }).observe(v); document.addEventListener('visibilitychange', run); addEventListener('resize', () => bar()); document.fonts.ready.then(bar); pick(0);
})();
