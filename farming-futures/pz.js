// Pan / zoom for an inline SVG by rewriting its viewBox. Wheel or pinch to zoom, drag to pan, arrow keys, + / - / 0.
export function panzoom(svg, host, { max = 12, wheel = "any" } = {}) {
  const [x0, y0, w0, h0] = svg.getAttribute("viewBox").split(/[ ,]+/).map(Number);
  let v = [x0, y0, w0, h0];
  const set = () => svg.setAttribute("viewBox", v.join(" "));
  const zoom = (f, cx = 0.5, cy = 0.5) => {
    const w = Math.min(w0, Math.max(w0 / max, v[2] / f)), h = w * (h0 / w0);
    v = [v[0] + (v[2] - w) * cx, v[1] + (v[3] - h) * cy, w, h]; clamp(); set();
  };
  const clamp = () => { v[0] = Math.min(x0 + w0 - v[2], Math.max(x0, v[0])); v[1] = Math.min(y0 + h0 - v[3], Math.max(y0, v[1])); };
  const rel = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  host.addEventListener("wheel", (e) => { if (wheel === "ctrl" && !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, ...rel(e)); }, { passive: false });
  const pts = new Map(); let last = 0;
  host.addEventListener("pointerdown", (e) => { host.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); host.classList.add("grab"); });
  host.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    const r = svg.getBoundingClientRect(), p = pts.get(e.pointerId);
    if (pts.size === 2) { // pinch
      const o = [...pts].find(([id]) => id !== e.pointerId)[1], d = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
      if (last) zoom(d / last, 0.5, 0.5); last = d;
    } else { v[0] -= ((e.clientX - p[0]) / r.width) * v[2]; v[1] -= ((e.clientY - p[1]) / r.height) * v[3]; clamp(); set(); }
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = (e) => { pts.delete(e.pointerId); last = 0; if (!pts.size) host.classList.remove("grab"); };
  host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  host.tabIndex = 0;
  host.addEventListener("keydown", (e) => {
    const k = e.key, s = v[2] * 0.08;
    if (k === "+" || k === "=") zoom(1.3); else if (k === "-") zoom(1 / 1.3); else if (k === "0") { v = [x0, y0, w0, h0]; set(); }
    else if (k === "ArrowLeft") v[0] -= s; else if (k === "ArrowRight") v[0] += s; else if (k === "ArrowUp") v[1] -= s; else if (k === "ArrowDown") v[1] += s; else return;
    e.preventDefault(); clamp(); set();
  });
  return { zoomIn: () => zoom(1.4), zoomOut: () => zoom(1 / 1.4), reset: () => { v = [x0, y0, w0, h0]; set(); } };
}
export async function loadSvg(url, host) {
  const t = await (await fetch(url)).text(), d = new DOMParser().parseFromString(t, "image/svg+xml").documentElement;
  const svg = document.importNode(d, true); svg.removeAttribute("width"); svg.removeAttribute("height"); svg.setAttribute("role", "img");
  host.querySelectorAll("svg, .msg").forEach((n) => n.remove()); host.appendChild(svg); return svg;
}
