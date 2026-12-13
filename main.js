(() => {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const links = (ls) => ls.map((l) => `<a class="text-link" href="${esc(l.href)}" rel="noopener">${esc(l.label)}</a>`).join("");

  /* ───────── 작업 ───────── */
  function cover(w) {
    const c = w.cover;
    if (c.plate) return `<div class="cover plate p-${esc(c.plate)}"><b>${esc(w.title)}</b><small>${w.status === "soon" ? "준비 중" : "이미지 준비 중"}</small></div>`;
    if (c.terminal) return `<div class="cover term" aria-hidden="true">${c.terminal.map((t) => `<p><span>$</span>${esc(t)}</p>`).join("")}</div>`;
    return `<div class="cover"><img src="${esc(c.src)}" alt="${esc(c.alt)}" loading="lazy" decoding="async" style="object-position:${esc(c.pos || "50% 50%")}"></div>`;
  }

  // 배치: 앞의 두 개는 크게, 나머지는 셋씩. 남는 한두 개는 넓게.
  function sizes(n) {
    if (n <= 2) return Array(n).fill("w6");
    const out = ["w6", "w6"];
    const rest = n - 2, full = rest - (rest % 3);
    for (let i = 0; i < rest; i++) out.push(i < full ? "" : rest % 3 === 1 ? "w12" : "w6");
    return out;
  }

  function work(w, size) {
    const date = w.updated === "—" ? "" : `<span>${esc(w.updated)} 업데이트</span>`;
    return `<li class="work ${size} reveal" id="${esc(w.id)}">
      ${cover(w)}
      <div class="work-body">
        <div class="work-top"><h3 class="work-title">${esc(w.title)}</h3><span class="work-cat">${esc(window.CATEGORIES[w.category])}</span></div>
        <p class="work-sum">${esc(w.summary)}</p>
        ${w.idea ? `<p class="work-idea"><b>아이디어</b>${esc(w.idea)}</p>` : ""}
        <p class="work-meta"><span class="state" data-s="${esc(w.status)}">${esc(w.statusLabel)}</span>${date}${w.links.length ? `<span class="links">${links(w.links)}</span>` : ""}</p>
      </div>
    </li>`;
  }

  const list = document.querySelector(".works");
  const buttons = [...document.querySelectorAll(".filters button")];
  function render(filter) {
    const shown = window.WORKS.filter((w) => filter === "all" || w.category === filter);
    const sz = sizes(shown.length);
    list.innerHTML = shown.map((w, i) => work(w, sz[i])).join("");
    list.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));
  }
  buttons.forEach((b) => b.addEventListener("click", () => {
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    render(b.dataset.filter);
  }));

  /* ───────── 사이드 작품 · 팀 프로젝트 ───────── */
  document.querySelector(".side-list").innerHTML = window.SIDE.map((s) => `
    <li class="row reveal">
      <span class="row-date">${esc(s.year)}</span>
      <h3 class="row-title">${esc(s.title)}</h3>
      <p class="row-text">${esc(s.idea)}<span class="muted">${esc(s.note)}</span></p>
      <span class="row-link">${links([{ label: s.label, href: s.href }])}</span>
    </li>`).join("");
  document.querySelector(".team-list").innerHTML = window.TEAM.map((t) => `
    <li class="row reveal">
      <span class="row-date">${esc(t.period)}</span>
      <h3 class="row-title">${esc(t.title)}<small>${esc(t.team)}</small></h3>
      <p class="row-text">${esc(t.body)}</p>
      <span class="row-link">${links([{ label: t.label, href: t.href }])}</span>
    </li>`).join("");

  /* ───────── 기술 스택: 단색 아이콘 + 이름 ───────── */
  const SI = (slug) => `url(https://cdn.jsdelivr.net/npm/simple-icons@13/icons/${slug}.svg)`;
  const stack = [["React", "react"], ["Next.js", "nextdotjs"], ["TypeScript", "typescript"], ["Vue", "vuedotjs"], ["Three.js", "threedotjs"],
    ["Java", "openjdk"], ["Spring", "spring"], ["MySQL", "mysql"], ["Firebase", "firebase"], ["Python", "python"], ["Linux", "linux"],
    ["Vercel", "vercel"], ["AWS", "amazonwebservices", "학습 중"]];
  document.querySelector(".stack-list").innerHTML = stack.map(([n, s, note]) =>
    `<li><i style="--i:${SI(s)}" aria-hidden="true"></i>${esc(n)}${note ? ` <small>${esc(note)}</small>` : ""}</li>`).join("");

  /* ───────── 나타나기 ───────── */
  const revealer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));
  render("all");

  /* ───────── 바닥 위의 물결 (포인터) ───────── */
  const scene = document.querySelector(".scene");
  const canvas = scene.querySelector(".ripples");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, horizonY = 0;
  const ripples = [];

  function layout() {
    const r = scene.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    horizonY = scene.querySelector(".floor-view").offsetTop;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      const p = r.age / r.life;
      if (p >= 1) { ripples.splice(i, 1); continue; }
      // 수평선에 가까울수록 작고 납작하게 (원근)
      const depth = Math.max(0.15, (r.y - horizonY) / (H - horizonY));
      const rad = (4 + r.max * (1 - (1 - p) ** 3)) * depth;
      const a = (1 - p) ** 1.6 * r.strength;
      ctx.lineWidth = (1.6 * (1 - p) + 0.6) * Math.max(depth, 0.5);
      ctx.strokeStyle = `rgba(8, 70, 100, ${0.28 * a})`;
      ctx.beginPath(); ctx.ellipse(r.x, r.y + 2 * depth, rad, rad * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * a})`;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      if (rad > 24) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 * a})`;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rad * 0.6, rad * 0.18, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }

  let raf = 0, last = 0;
  function frame(t) {
    raf = 0;
    const dt = Math.min((t - (last || t)) / 1000, 0.05);
    last = t;
    for (const r of ripples) r.age += dt;
    draw();
    if (ripples.length) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function add(x, y, strength, max) {
    if (reduceMotion.matches || y < horizonY + 8) return;
    if (ripples.length > 14) ripples.shift();
    ripples.push({ x, y, age: 0, life: 1.8 + strength * 0.8, max, strength });
    if (!raf) raf = requestAnimationFrame(frame);
  }

  let lastAt = { x: -999, y: -999, t: 0 };
  const local = (e) => { const r = scene.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  scene.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const [x, y] = local(e), now = performance.now();
    if (Math.hypot(x - lastAt.x, y - lastAt.y) > 110 && now - lastAt.t > 160) {
      add(x, y, 0.45, 110 + Math.random() * 40);
      lastAt = { x, y, t: now };
    }
  });
  scene.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    const [x, y] = local(e);
    add(x, y, 1, 220);
    setTimeout(() => add(x, y, 0.55, 140), 160);
  });

  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
  layout();
})();
