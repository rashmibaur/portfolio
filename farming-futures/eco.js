// Ecosystem poster. The poster is stretched vertically and every icon and label is redrawn larger (eco-lay.js), so it reads on the web
// with vertical scroll only. Hover enlarges an icon and shows its label; click lightens everything except the selected circle and what it connects to.
import { SPOTS, VECS } from "./eco-data.js";
import { LAY } from "./eco-lay.js";
const NS = "http://www.w3.org/2000/svg", FONT = "Archivo, 'Space Grotesk', sans-serif";
const host = document.getElementById("ffpz"), svg = host && host.querySelector("svg.ff-eco");
if (svg) {
  const { sy: SY, k: K, H } = LAY, W = 3953;
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); host.style.aspectRatio = `${W} / ${H}`;
  const SRC = "/img/farming-futures/";
  const tf = (x, y, k, ax, ay) => `translate(${x} ${y}) scale(${k}) translate(${-ax} ${-ay})`;
  // existing overlay parts (intro text, map marker, coloured rings) move with the new layout
  const old = svg.querySelector("image"); if (old) old.remove();
  const spotsAt = SPOTS.map((q, i) => ({ i, ox: q[0], oy: q[1], or: q[2], k: q[3], n: q[4], l: q[5], t: q[6], cat: q[7] }));
  const lay = LAY.sp;
  svg.querySelectorAll("foreignObject").forEach((f, n) => {
    const x = +f.getAttribute("x"), y = +f.getAttribute("y"), g = el("g", { transform: tf(x, y * SY, n ? 1.55 : 1.45, x, y) }); svg.insertBefore(g, f); g.appendChild(f);
    f.setAttribute("width", n ? 430 : 300);
  });
  const kw = svg.querySelector(".ff-kw"); if (kw) kw.setAttribute("transform", tf(520, 690 * SY + 170, K, 520, 690));
  svg.querySelectorAll(".ff-er").forEach((c) => {
    const cx = +c.getAttribute("cx"), cy = +c.getAttribute("cy"), s = spotsAt.find((q) => lay[q.i] && Math.hypot(q.ox - cx, q.oy - cy) < 5);
    if (!s) return; const [nx, ny] = lay[s.i]; c.setAttribute("cx", nx); c.setAttribute("cy", ny); c.setAttribute("r", +c.getAttribute("r") * K); c.setAttribute("stroke-width", 13 * K);
  });
  // background (lines, grid, big shapes) stretched; every icon and label redrawn on top
  const tiles = el("g", {});
  el("image", { href: SRC + "eco-bg.webp", x: 0, y: 0, width: W, height: 4800 * SY, preserveAspectRatio: "none" }, tiles);
  const defs = el("defs", {}, svg);
  spotsAt.forEach((s) => {
    const p = lay[s.i]; if (!p) return; const hb = s.or >= 100 ? 1.3 : 1, nx = p[0], ny = p[1], nr = p[2] * hb, r = s.or * hb, id = "ffs" + s.i;
    el("circle", { cx: nx, cy: ny, r: nr }, el("clipPath", { id }, defs));
    const v = el("svg", { x: nx - nr, y: ny - nr, width: 2 * nr, height: 2 * nr, viewBox: `${s.ox - r} ${s.oy - r} ${2 * r} ${2 * r}` }, el("g", { "clip-path": `url(#${id})` }, tiles));
    el("image", { href: SRC + "eco-full.webp", width: W, height: 4800 }, v);
  });
  (LAY.dec || []).forEach(([cx, cy, r, dx, dy, dr], n) => {
    const id = "ffd" + n; el("circle", { cx: dx, cy: dy, r: dr }, el("clipPath", { id }, defs));
    const v = el("svg", { x: dx - dr, y: dy - dr, width: 2 * dr, height: 2 * dr, viewBox: `${cx - r} ${cy - r} ${2 * r} ${2 * r}` }, el("g", { "clip-path": `url(#${id})` }, tiles));
    el("image", { href: SRC + "eco-ic.webp", width: W, height: 4800 }, v);
  });
  const txt = (sx, sy, sw, sh, dx, dy, dw, dh) => { const p = 2, v = el("svg", { x: dx - p * K, y: dy - p * K, width: dw + 2 * p * K, height: dh + 2 * p * K, viewBox: `${sx - p} ${sy - p} ${sw + 2 * p} ${sh + 2 * p}`, overflow: "hidden" }, tiles); el("image", { href: SRC + "eco-fg.webp", width: W, height: 4800 }, v); };
  LAY.mem.forEach((m) => txt(...m.slice(1))); LAY.orph.forEach((m) => txt(...m));
  // legend: icons are scaled copies of the picture, text is real text
  const rows = spotsAt.filter((s) => s.cat && s.ox > 2900).sort((a, b) => a.oy - b.oy);
  el("text", { x: 2921, y: 278 * SY - 70, "font-size": 40, "font-family": FONT, fill: "#111", "text-decoration": "underline" }, tiles).textContent = "LEGEND";
  rows.forEach((s, i) => {
    const cy = 278 * SY + i * 118, cx = 2955, nr = 46, id = "fflc" + i;
    el("circle", { cx, cy, r: nr }, el("clipPath", { id }, defs)); lay[s.i] = [cx, cy, nr];
    const v = el("svg", { x: cx - nr, y: cy - nr, width: 2 * nr, height: 2 * nr, viewBox: `${s.ox - s.or - 2} ${s.oy - s.or - 2} ${2 * s.or + 4} ${2 * s.or + 4}` }, el("g", { "clip-path": `url(#${id})` }, tiles));
    el("image", { href: SRC + "eco-full.webp", width: W, height: 4800 }, v);
    const L = (s.t || "").match(/.{1,14}(\s|$)/g) || [], t = el("text", { "font-size": 34, "font-family": FONT, fill: "#111" }, tiles);
    L.forEach((w, j) => { const sp = el("tspan", { x: 3012, y: cy + 12 - (L.length - 1) * 20 + j * 40 }, t); sp.textContent = w.trim(); });
    s.lbl = [3010, cy - 36, 240, 72];
  });
  const base = el("g", { id: "ffbase" }); svg.insertBefore(base, svg.firstChild); base.appendChild(tiles);
  [...svg.childNodes].forEach((n) => { if (n !== base && n !== defs) base.appendChild(n); });
  const dim = el("g", { id: "ffo", "pointer-events": "none" }, svg), hov = el("g", { id: "ffh", "pointer-events": "none" }, svg);
  const probe = el("g", { visibility: "hidden" }, svg);
  // hotspots in display coordinates; ox/oy/or stay in the original poster space for the connector paths
  const spots = spotsAt.filter((s) => lay[s.i]).map((s) => {
    const [x, y, r0] = lay[s.i], r = r0 * (s.or >= 100 ? 1.3 : 1); const ms = LAY.mem.filter((m) => m[0] === s.i);
    let l = s.lbl || null; if (ms.length) { const x0 = Math.min(...ms.map((m) => m[5])), y0 = Math.min(...ms.map((m) => m[6])), x1 = Math.max(...ms.map((m) => m[5] + m[7])), y1 = Math.max(...ms.map((m) => m[6] + m[8])); l = [x0, y0, x1 - x0, y1 - y0]; }
    return { ...s, x, y, r, l };
  });
  const near = (x, y, tol) => { let b = null, bd = 1e9; for (const s of spots) { const d = Math.hypot(s.ox - x, s.oy - y); if (d < s.or + tol && d - s.or < bd) { bd = d - s.or; b = s; } } return b; };
  const edges = [];
  for (const [, kind, m, d] of VECS) {
    const tfm = `matrix(1 0 0 ${SY} 0 0) matrix(${m.join(" ")})`, M = new DOMMatrix(m);
    d.split("M").filter(Boolean).forEach((sub) => {
      const dd = "M" + sub, p = el("path", { d: dd }, probe), L = p.getTotalLength();
      if (L < 20) return;
      const at = (t) => { const q = p.getPointAtLength(t), w = M.transformPoint(new DOMPoint(q.x, q.y)); return [w.x, w.y]; };
      const [a, b] = [0, L].map(at), pts = []; for (let t = 0; t <= L; t += 14) pts.push(at(t));
      const sa = near(a[0], a[1], 70), sb = near(b[0], b[1], 70);
      // a spoke runs through every circle on its way out from the hub
      const via = kind === "spoke" ? spots.filter((q) => pts.some((w) => Math.hypot(q.ox - w[0], q.oy - w[1]) < q.or + 8)) : [];
      edges.push({ kind, d: dd, tf: tfm, pts, a: sa, b: sb, via });
    });
  }
  probe.remove();
  const toSvg = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  const hit = (e) => { const [x, y] = toSvg(e); let b = null, bs = 1e9; for (const s of spots) { const d = Math.hypot(s.x - x, s.y - y); if (d <= s.r && s.r < bs) { bs = s.r; b = s; } } return b; };
  let sel = null, cur = null, mid = 0;
  const wrap = (t, n = 26) => { const o = []; let l = ""; for (const w of t.split(/\s+/)) { if ((l + " " + w).trim().length > n && l) { o.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) o.push(l); return o.slice(0, 4); };
  const [vx, vy, vw, vh] = [0, 0, W, H];
  const draw = () => {
    dim.replaceChildren(); if (!sel) return;
    const E = sel.cat ? [] : edges.filter((e) => e.a === sel || e.b === sel || e.via.includes(sel) || (e.kind !== "spoke" && e.pts.some((q) => Math.hypot(q[0] - sel.ox, q[1] - sel.oy) < sel.or + 14))), N = new Set(sel.cat ? spots.filter((q) => q.cat === sel.cat) : [sel]);
    E.forEach((e) => { if (e.a) N.add(e.a); if (e.b) N.add(e.b); e.via.forEach((q) => N.add(q)); });
    // dim everything, then redraw the original picture only through a mask of the selected circles, their labels and connecting lines
    el("rect", { x: vx, y: vy, width: vw, height: vh, fill: "#fff", opacity: ".72" }, dim);
    const id = "ffm" + ++mid, mk = el("mask", { id, maskUnits: "userSpaceOnUse", x: vx, y: vy, width: vw, height: vh }, dim), Wh = { fill: "#fff", stroke: "#fff" };
    E.forEach((e) => el("path", { d: e.d, transform: e.tf, fill: "none", stroke: "#fff", "stroke-width": 20, "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" }, mk));
    N.forEach((s) => { el("circle", { cx: s.x, cy: s.y, r: s.r + 8, ...Wh }, mk); if (s.l) el("rect", { x: s.l[0] - 8, y: s.l[1] - 8, width: s.l[2] + 16, height: s.l[3] + 16, rx: 6, ...Wh }, mk); });
    const g = el("g", { mask: `url(#${id})` }, dim); el("use", { href: "#ffbase" }, g);
  };
  // hover: the circle and icon grow as they are; the label is redrawn as legible text on a white card (like a scatter-plot tooltip)
  const over = (s) => {
    hov.replaceChildren(); if (!s) return;
    const k = 1.25, g = el("g", {}, hov), c = el("mask", { id: "ffhc", maskUnits: "userSpaceOnUse", x: s.x - s.r * 2, y: s.y - s.r * 2, width: s.r * 4, height: s.r * 4 }, g), gr = el("radialGradient", { id: "ffhg", gradientUnits: "userSpaceOnUse", cx: s.x, cy: s.y, r: s.r * 1.12 }, g);
    el("stop", { offset: ".89", "stop-color": "#fff" }, gr); el("stop", { offset: "1", "stop-color": "#000" }, gr); el("circle", { cx: s.x, cy: s.y, r: s.r * 1.12, fill: "url(#ffhg)" }, c);
    const z = el("g", { transform: tf(s.x, s.y, k, s.x, s.y) }, g), cg = el("g", { mask: "url(#ffhc)" }, z); el("use", { href: "#ffbase" }, cg);
    if (!s.t) return;
    const L = wrap(s.t), fs = 52, w = Math.max(...L.map((x) => x.length)) * fs * 0.66 + 40, h = L.length * fs * 1.25 + 24, x = Math.min(Math.max(s.x - w / 2, vx + 10), vx + vw - w - 10), y = s.y + s.r * k + 16;
    el("rect", { x, y, width: w, height: h, rx: 14, fill: "#fff", stroke: "#d4d4d4", "stroke-width": 3 }, g);
    L.forEach((t, i) => { const e = el("text", { x: x + 20, y: y + 12 + fs * (1.0 + i * 1.25), "font-size": fs, "font-family": FONT, fill: "#111" }, g); e.textContent = t; });
  };
  host.addEventListener("pointermove", (e) => { if (e.buttons) return; const s = hit(e); if (s !== cur) { cur = s; over(s); host.style.cursor = s ? "pointer" : ""; } });
  host.addEventListener("pointerleave", () => { cur = null; over(null); });
  let dn = null;
  host.addEventListener("pointerdown", (e) => { dn = [e.clientX, e.clientY]; });
  host.addEventListener("pointerup", (e) => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 5) return; const s = hit(e); sel = s && s !== sel ? s : null; draw(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { sel = null; draw(); } });
}
