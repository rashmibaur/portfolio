// Farming futures: the "history of capital exchange" timeline as live SVG.
// Geometry, bands, event nodes, labels and the actor bar charts are read straight from the Figma file
// (Presentation > Frame 7, left part) into ff-tl-data.json / ff-tl-hist.json, so every event on the poster is here.
// The insight texts are not in the Figma frame; they come from the Notion slide and sit on the dashed lines Figma draws.
import fs from "node:fs";
import path from "node:path";
const here = import.meta.dirname;
const D = JSON.parse(fs.readFileSync(path.join(here, "ff-tl-data.json"), "utf8"));
const Hh = JSON.parse(fs.readFileSync(path.join(here, "ff-tl-hist.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const f1 = (n) => Math.round(n * 10) / 10;
const PXY = 15.507, X0 = 5880, Y0 = 3040;        // Figma canvas -> svg: x + X0, y + Y0
// Figma has one extra column between social movements and human factors; the poster puts human factors right after social,
// so everything right of the social labels (x > -5100) moves one column (155) to the left
const SH = 155, ux = (x) => f1((x > -5100 ? x - SH : x) + X0), uy = (y) => f1(y + Y0);
const yAt = (yr) => -2901.5 + PXY * (yr - 1720);  // canvas y of a year
const COLX = [-5809, -5654, -5499, -5343, -5188, -5032], CW = 155;
const HEAD = ["global events", "produce & policy", "resources", "social movements", "human factors"];
const ACTORS = ["individual", "farming communities", "community elders", "village panchayats", "caste-based communities", "Zamindars", "Pastorals", "Colonial revenue officers", "Colonial state", "Central govt.", "State govt."];
// insights: [year of its line, [anchor column index, anchor year] or null (starts at the chart panel), text]
const INS = [
  [1763, [2, 1757], "the agricultural landscape was dominated by social networks, collective ownership, shared resources"],
  [1782, [2, 1782], "colonial occupation and trade changed the paradigm for it to become an economic generator for the colonies and the people who owned supply of supply and producers, farmers and farm workers .. as slaves"],
  [1805, [2, 1805], "the introduction to zamindari system radically changed the social ownership of production economy"],
  [1850, [5, 1850], "under colonial rule, the introduction of industrialization transformed agricultural practices by utilizing social capital to optimize production and cater to the demands of an expanded consumer market, reshaping the agricultural landscape across colonies"],
  [1872, [0, 1872], "the introduction of cash crops and commercialization of agriculture in colonies transformed capital exchanges by shifting from subsistence based farming to profit oriented production, involving monetary capital, intermediaries, and foreign investments, thus reshaping the colonial economy."],
  [1883, [2, 1881], "the apprenticeship act introduced by the british in the colonies perpetuated exploitative labor practices, sustained dependency on cheap labor, and maintained power dynamics in agriculture, thus impacting capital exchanges by maximizing profits and ensuring the flow of capital within the colonial economy."],
  [1922, [0, 1922], "the cooperative societies act in india empowered farmers to form cooperative societies, which facilitated collective bargaining, procurement of inputs, access to credit, knowledge sharing, market linkages, and risk mitigation, thus supporting and promoting agriculture in the country."],
  [1958, [1, 1958], "the series of 5 year plans in India, culminating in the green revolution were instituted as a result of food deficiency in india. However, they also resulted in the large scale industrialization of local land and water practices, and in the erosion of local knowledge systems."],
  [1978, [3, 1976], "self help groups, constituted as a way of providing credit through collective security, continues to provide several rural women with greater say in domestic financial management and the means to start small businesses."],
  [1998, [5, 1998], "with liberalisation, the reach of the market in indian agriculture stengthened. today, most farmer's crop decisions are based on perceptions of market demand and stakeholders like comission agents and traders are very influential in the agricultural supply chain."],
  [2018, [5, 2021], "with the decline in ground water sources, and the rise in urban demand for nutritious food, the international year of millets reflects both an ecological need as well as a consumer aspiration."],
];
const HIST_AT = [1782, 1805, 1872, 1922, 1958];
const wrap = (t, n) => { const out = []; let l = ""; for (const w of t.split(" ")) { if ((l + " " + w).trim().length > n) { out.push(l); l = w; } else l = (l + " " + w).trim(); } if (l) out.push(l); return out; };

export function ffTimeline() {
  const L = -5900, R = -4180 + 155 + 175, T = -3230, B = 2250;
  const W = R - L, H = B - T;
  const colL = COLX[0], colR = COLX[0] + 5 * CW, top = -2928, // = the top of the first band, so columns, actor panel and side lines all start together
     bot = 1885; // one shared bottom edge, below the last label (2024)
  let s = `<svg class="ff-tl" viewBox="${ux(L)} ${uy(T)} ${W} ${H}" role="img" aria-label="Timeline of Indian agriculture from 1720 to 2025 in columns for global events, produce and policy, resources, social movements and human factors, with the actor charts and a red insight for each era.">`;
  s += `<defs><pattern id="ffh" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 26L13 13L26 26M0 13L13 0L26 13" fill="none" stroke="#fff" stroke-width="2.6" opacity=".62"/></pattern><pattern id="ffg" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 26L13 13L26 26M0 13L13 0L26 13" fill="none" stroke="#e3e3e3" stroke-width="2.4"/></pattern></defs>`;
  // actor panel
  s += `<rect x="${ux(-4877)}" y="${uy(top)}" width="${330}" height="${f1(bot - top)}" fill="#f4f4f4"/>`;
  // columns
  s += `<rect x="${ux(colL)}" y="${uy(top)}" width="${colR - colL}" height="${f1(bot - top)}" fill="#f6f6f6"/><rect x="${ux(colL)}" y="${uy(top)}" width="${colR - colL}" height="${f1(bot - top)}" fill="url(#ffg)"/>`;
  [...COLX.slice(0, 5), COLX[0] + 5 * CW].forEach((x) => { const X = x + X0; s += `<line x1="${X}" x2="${X}" y1="${uy(top)}" y2="${uy(bot)}" stroke="#fff" stroke-width="4"/>`; });
  // labels: year on its own line, then the text; labels in the same stretch of a column are pushed down so none overlap
  const LH = 14.5, items = D.texts.map(([x, y, t]) => {
    const parts = t.split("\n").map((q) => q.trim()).filter(Boolean); let yr = /^\d{4}( - \d{2,4})?$/.test(parts[0]) ? parts.shift() : null;
    // no year in the label: take the starting year from where its dot sits on the axis (nearest dot just left of the label, else the label itself)
    if (!yr) { let best = null; D.ells.forEach(([ex, ey]) => { const dx = x - (ex + 13), dy = y + 8 - (ey + 13); if (dx > 0 && dx < 75 && dy > -25 && dy < 50 && (!best || Math.hypot(dx, dy) < best.d)) best = { d: Math.hypot(dx, dy), cy: ey + 13 }; }); yr = String(Math.round(1720 + ((best ? best.cy : y + 8) + 2901.5) / PXY)); }
    const lines = []; parts.forEach((q) => lines.push(...wrap(q, /PL 480/.test(t) ? 9 : 17)));
    const y1 = parseInt(yr, 10), rng = /^\d{4} - (\d{2,4})$/.exec(yr), y2 = rng ? (rng[1].length === 2 ? Math.floor(y1 / 100) * 100 + +rng[1] : +rng[1]) : y1;
    // dense events in the first column: year and text on one line, so three events 45 units apart each stay beside their circle
    const inline = /Indian Independence|Food Crisis|Cold War/.test(parts.join(" ")); if (inline) { lines.length = 0; lines.push(parts.join(" ").replace("Food Crisis & associated reforms", "Food Crisis")); }
    const w = Math.max(32, ...lines.map((l) => l.length), yr ? yr.length : 0) * 6.4 + 6; return { x, y, w, inline, ox: x, oy: y, yr, y1, y2, text: parts.join(" "), lines, y0: y, h: ((yr ? 1 : 0) + lines.length) * LH + (yr ? 4 : 0) };
  }).sort((p, q) => p.y - q.y).map((it, k) => ({ ...it, id: k }));
  const yrAt = (cy) => Math.round(1720 + (cy + 2901.5) / PXY);
  const colOf = (cx) => Math.round((cx + 5654) / 155.2), bandCol = (r) => Math.floor((r[0] + r[2] / 2 - COLX[0]) / 155.2);
  const FAM = { a4a4a4: "g", cfcfcf: "g", "94a6ce": "b", "8da0cb": "b", "94c445": "n", "8dc039": "n", "8dc13a": "n", e891c7: "p", e78ac3: "p", ffdb3b: "y", ffd92f: "y", e5c494: "t" }, fam = (h) => FAM[h.slice(1).toLowerCase()];
  // a dot only belongs to a coloured part of its own colour; with no such part nearby it is linked to nothing (and so highlights nothing)
  const findBand = (R, cx, cy, f) => { const c = colOf(cx); let best = -1, sc = 1e9; R.forEach((r, i) => { if (bandCol(r) !== c || cy < r[1] - 20 || cy > r[1] + r[3] + 20 || (f && fam(r[4]) !== f)) return; const v = (cy >= r[1] && cy <= r[1] + r[3] ? 0 : 1000) + Math.abs(cy - r[1]); if (v < sc) { sc = v; best = i; } }); return best; };
  // every dot belongs to the coloured part it marks. A long band with several events is cut into one segment per event,
  // so each dot sits on the top-right corner of its own segment and nothing stacks
  const HEXF = { g: "#cfcfcf", b: "#8da0cb", n: "#8dc039", p: "#e78ac3", y: "#ffd92f", t: "#e5c494" };
  const RECT = D.rects.slice(), dotBand = D.ells.map(([x, y, c]) => {
    const cx = x + 13, cy = y + 13, i = findBand(RECT, cx, cy, fam(c));
    if (i >= 0 && !(i >= D.rects.length && cy > RECT[i][1] + 12)) return i; // a part drawn for an earlier dot is not shared with a dot lower down
    // the poster has a dot here but no coloured part of its colour: draw a short one so the dot sits on its top-right corner
    RECT.push([COLX[colOf(cx)], cy, CW, 26, HEXF[fam(c)] || "#cfcfcf"]); return RECT.length - 1;
  });
  const starts = RECT.map((r) => new Set([r[1]]));
  D.ells.forEach(([x, y], ni) => { const bi = dotBand[ni]; if (bi < 0) return; const r = RECT[bi], cy = y + 13; if (r[2] < 100) return; /* a narrow part is not cut: its dot goes to its top edge */ if (cy > r[1] + r[3] + 4) return; /* a dot just below the end of a part sits on that end, it does not cut the part */ starts[bi].add(cy - r[1] <= 12 ? r[1] : cy); });
  const R2 = [], segOf = new Map();
  RECT.forEach((r, bi) => { const st = [...starts[bi]].sort((a, b) => a - b); st.forEach((t, k) => { const end = k + 1 < st.length ? st[k + 1] : r[1] + r[3]; segOf.set(bi + "|" + t, R2.length); R2.push([r[0], t, r[2], Math.max(end - t, 12), r[4], t > r[1]]); }); });
  const NARROW_CORNER = new Set([22, 37]); // narrow parts whose dot sits on their own top-right corner (filled below)
  const E2 = D.ells.map(([x, y, c], ni) => { const bi = dotBand[ni]; if (bi < 0) return { cx: x + 13, cy: y + 13, c, seg: -1 }; const r = RECT[bi], cy0 = y + 13, narrow = r[2] < 100; const atEnd = !narrow && cy0 > r[1] + r[3] + 4, t = narrow ? r[1] : atEnd ? r[1] + r[3] : cy0 - r[1] <= 12 ? r[1] : cy0, seg = atEnd ? segOf.get(bi + "|" + Math.max(...starts[bi])) : segOf.get(bi + "|" + t); const rx = r[0] + r[2], edge = COLX[bandCol(r)] + CW, cx = rx < edge - 20 ? (NARROW_CORNER.has(bi) ? rx : edge) : rx; // a half-width band ends mid-column: its dot sits on the column edge, joined to the corner by a short line
    return { cx, cy: t, c, seg, link: cx !== rx ? rx : null, dx: cx - (x + 13), dy: t - cy0 }; });
  const near = (q, cx, cy) => { const dx = q.ox - cx, dy = q.oy + 8 - cy; return (dx > 0 && dx < 130 && dy > -25 && dy < 60) || (dx > 0 && dx < 190 && Math.abs(dy) < 10) ? Math.hypot(dx, dy) : 1e9; }; // the second case is a label joined to its dot by a connector line
  // every label belongs to exactly one dot and every dot to at most one label: closest pairs first
  const pairs = []; items.forEach((q, qi) => D.ells.forEach(([x, y], ni) => { const d = near(q, x + 13, y + 13); if (d < 1e9) pairs.push([d, qi, ni]); }));
  // a dot may name its label explicitly (dots added where the poster draws a label but no dot)
  items.forEach((q, qi) => D.ells.forEach((e, ni) => { if (e[3] && (q.text.includes(e[3]) || q.yr === e[3])) pairs.push([-1, qi, ni]); }));
  pairs.sort((a, b) => a[0] - b[0]);
  const itemOfDot = D.ells.map(() => null), dotOfItem = items.map(() => -1);
  pairs.forEach(([, qi, ni]) => { if (dotOfItem[qi] < 0 && !itemOfDot[ni]) { itemOfDot[ni] = items[qi]; dotOfItem[qi] = ni; } });
  // every label sits on the right of its own circle, level with it; if another circle is in the way it steps down until clear
  items.forEach((q, qi) => { const e = dotOfItem[qi] >= 0 ? E2[dotOfItem[qi]] : null; if (!e) return; if (e.dx !== undefined) { q.y += e.dy; q.y0 += e.dy; } q.x = e.cx + 16; });
  items.forEach((q, qi) => { if (q.inline) return; const up = /abolition of indentured/.test(q.text); for (let k = 0; k < 40; k++) { const hit = E2.some((e, ni) => ni !== dotOfItem[qi] && e.cx + 12 > q.x - 2 && e.cx - 12 < q.x + q.w && e.cy + 14 > q.y - 2 && e.cy - 14 < q.y + q.h + (/Uniform/.test(q.text) ? -8 : 2)); if (!hit) break; q.y += up ? -6 : 6; } });
  items.sort((p, q) => p.y - q.y);
  items.forEach((it, i) => { for (let j = 0; j < i; j++) { const o = items[j]; if (Math.abs(o.x - it.x) < 128 && it.y < o.y + o.h + 3 && it.y + it.h > o.y) it.y = o.y + o.h + 3; } });
  // hand nudges (canvas units, negative = up) where the automatic spacing leaves a label too far from its circle
  items.forEach((it) => { const N = [[/Indian Independence/, 0], [/abolition of indentured/, -83], [/Common Law Principle/, -50], [/PL 480/, -121], [/Technlog/, -20], [/Public Distribution/, -22], [/four labor codes/, -18], [/National Rural Livelihood/, -22], [/BJP wins/, -160], [/Factories act/, -20], [/World War 2/, -70]]; N.forEach(([re, dy]) => { if (re.test(it.text)) it.y += dy; }); });
  const bandOf = (cx, cy) => findBand(R2, cx, cy);
  // bands
  R2.forEach(([x, y, w, h0, c, sep], i) => { const h = h0 + 1.2; /* overlap neighbours slightly so no seam shows where a part is cut */ s += `<g class="ff-b" data-b="${i}"><rect x="${ux(x)}" y="${uy(y)}" width="${w}" height="${h}" fill="${c}"/><rect x="${ux(x)}" y="${uy(y)}" width="${w}" height="${h}" fill="url(#ffh)"/></g>`; });
  // headers
  HEAD.forEach((n, i) => { const cx = COLX[i] + CW / 2 + 6; s += `<text class="ff-ch" transform="translate(${ux(cx)} ${uy(top - 18)}) rotate(-90)">${n.toUpperCase().split(" ").map((w, k) => `<tspan x="0" dy="${k ? 26 : 0}">${esc(w)}</tspan>`).join("")}</text>`; });
  // years
  for (let yr = 1720; yr <= 2020; yr += 10) s += `<text class="ff-yr" x="${ux(-5810)}" y="${uy(yAt(yr) + 6)}" text-anchor="end">${yr}</text>`;
  // key actors list
  s += `<text class="ff-kt" x="${ux(-4873)}" y="${uy(-2975)}">${["Key Actors In The", "History Of Agriculture"].map((l, i) => `<tspan x="${ux(-4873)}" dy="${i ? 24 : 0}">${l}</tspan>`).join("")}</text>`;
  const AY = [-2924, -2890, -2849, -2808, -2764, -2719, -2678, -2640, -2595, -2554, -2516];
  ACTORS.forEach((a, i) => { const yy = AY[i]; s += `<g class="ff-ak" data-k="${i}"><circle cx="${ux(-4865.5)}" cy="${uy(yy + 7.5)}" r="7" fill="#efefef" stroke="#a4a4a4" stroke-width="2"/><text class="ff-ka" x="${ux(-4849)}" y="${uy(yy + 13)}">${esc(a)}</text></g>`; });
  // insight + chart lines (under nodes and labels)
  let free = -1e9; const ins = [];
  INS.forEach(([yr, an, t]) => {
    const aEdge = COLX[an[0]] + CW - 1, aBand = bandOf(aEdge, yAt(an[1])); let aDot = -1, ad = 1e9; E2.forEach((e, ni) => { const d = Math.hypot(e.cx - aEdge, e.cy - yAt(an[1])); if (d < 45 && d < ad) { ad = d; aDot = ni; } });
    const yy = yAt(yr), lns = wrap(t, 33), py = Math.max(yy, free + 44);
    const ax = COLX[an[0]] + CW, ay = yAt(an[1]);
    s += `<path d="M${ux(ax)} ${uy(ay)}${ay !== yy ? `L${ux(ax + 30)} ${uy(yy)}` : ""}H${ux(-4555)}L${ux(-4530)} ${uy(py)}H${ux(-4521)}" stroke="#b9b9b9" stroke-width="3" stroke-dasharray="14 12" fill="none"/><circle cx="${ux(ax)}" cy="${uy(ay)}" r="6" fill="#8a8a8a"/>`;
    ins.push(`<g class="ff-i" tabindex="0" role="group" aria-label="${esc("Insight: " + t)}"${aBand >= 0 ? ` data-b="${aBand}"` : ""}${aDot >= 0 ? ` data-n="${aDot}"` : ""}><rect x="${ux(-4519)}" y="${uy(py - 20)}" width="96" height="40" rx="20" fill="#fff" stroke="#555" stroke-width="2.4"/><text x="${ux(-4471)}" y="${uy(py + 7)}" text-anchor="middle" class="ff-ip">insight</text><text class="ff-it" x="${ux(-4515)}" y="${uy(py + 62)}">${lns.map((l, i) => `<tspan x="${ux(-4515)}" y="${uy(py + 62 + i * 29)}">${esc(l)}</tspan>`).join("")}</text></g>`);
    free = py + 62 + (lns.length - 1) * 29;
  });
  // actor bar charts: bars standing above their line, actor names along the x axis
  const HL = ["individual", "farming communities", "community elders", "village panchayats", "caste-based communities", "Zamindars", "Pastorals", "Local Empire", "Colonial state", "Central govt.", "State govt."];
  Hh.hists.forEach((bars, i) => {
    const [gx, gy] = [[-4866, -2144], [-4865, -1778], [-4866, -746], [-4866, 29], [-4865, 597]][i], LIFT = 100;
    // Figma's axis labels are ~6px outlines; they are redrawn as real text and the bars lifted so the longest label fits above the line
    const byK = {}; bars.forEach((b) => { const k = Math.round(b[0] / 17.95); (byK[k] = byK[k] || []).push(b); });
    s += `<g transform="translate(${ux(gx)} ${uy(gy - LIFT)})">${HL.map((n, k) => { const nm = i === 4 && k === 7 ? "Private industries" : n; return `<g class="ff-ab" data-k="${k}" data-n="${esc(nm)}"><rect class="ff-hit" x="${f1(k * 17.95 - 3)}" y="0" width="16" height="290" fill="transparent"/>${(byK[k] || []).map(([x, y, w, h]) => `<rect class="ff-bb" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(4, h / 2)}" fill="#c4c4c4"/>`).join("")}<text class="ff-xl" transform="translate(${f1(10 + k * 17.95)} 152) rotate(-90)" text-anchor="end">${esc(nm)}</text></g>`; }).join("")}</g>`;
    const by = yAt(HIST_AT[i]); s += `<line x1="${ux(-4872)}" x2="${ux(-4552)}" y1="${uy(by)}" y2="${uy(by)}" stroke="#b9b9b9" stroke-width="3"/>`;
  });
  // event nodes and labels
  // dots that now share a corner with another dot are redundant (same coloured part, same moment): keep one, labelled ones first
  const keep = [], dropped = new Set();
  E2.map((e, ni) => ni).sort((a, b) => (itemOfDot[b] ? 1 : 0) - (itemOfDot[a] ? 1 : 0)).forEach((ni) => { const e = E2[ni]; if (!D.ells[ni][3] && keep.some((k) => Math.hypot(E2[k].cx - e.cx, E2[k].cy - e.cy) < (itemOfDot[ni] ? 22 : 27))) dropped.add(ni); else keep.push(ni); });
  E2.forEach(({ cx, cy, c, seg, link }, ni) => {
    if (dropped.has(ni)) return;
    if (link) s += `<line x1="${ux(link)}" x2="${ux(cx)}" y1="${uy(cy)}" y2="${uy(cy)}" stroke="${c}" stroke-width="3.6"/>`;
    const it = itemOfDot[ni], bi = seg, br = bi >= 0 ? R2[bi] : null;
    if (!it) return; // a circle with no text of its own is not drawn
    const st = Math.min(it.y1, br ? yrAt(br[1]) : it.y1), en = Math.max(it.y2, br ? yrAt(br[1] + br[3]) : it.y2);
    s += `<g class="ff-n" tabindex="0" role="img" aria-label="${esc(`${st === en ? st : st + " to " + en}: ${it.text}`)}" data-s="${st}" data-e="${en}" data-t="${esc(it.text)}" data-l="${it.id}" data-n="${ni}"${bi >= 0 ? ` data-b="${bi}"` : ""}><circle class="ff-no" cx="${ux(cx)}" cy="${uy(cy)}" r="19"/><circle cx="${ux(cx)}" cy="${uy(cy)}" r="12" fill="#fff" stroke="${c}" stroke-width="3.6"/><circle cx="${ux(cx)}" cy="${uy(cy)}" r="20" fill="transparent"/></g>`;
  });
  items.forEach((it) => {
    let yy = it.y + 12;
    s += `<text class="ff-ev" data-l="${it.id}" x="${ux(it.x)}">`;
    if (it.yr) { s += `<tspan class="y" x="${ux(it.x)}" y="${uy(yy)}">${esc(String(it.yr).match(/^\d{4}/)[0])}</tspan>`; yy += LH + 4; }
    it.lines.forEach((l, k) => { s += `<tspan x="${ux(it.x)}" y="${uy(yy + k * LH)}">${esc(l)}</tspan>`; });
    s += `</text>`;
  });
  s += ins.join("");
  // decade labels at far right, as on the slide
  for (let d = 1720; d <= 2020; d += 10) s += `<text class="ff-dc" transform="translate(${ux(-4115)} ${uy(yAt(d) + 18)}) rotate(-90)">${d}s</text>`;
  s += `<line x1="${ux(-4143)}" x2="${ux(-4143)}" y1="${uy(top)}" y2="${uy(bot)}" stroke="#d6d6d6" stroke-width="2"/><line x1="${ux(-4087)}" x2="${ux(-4087)}" y1="${uy(top)}" y2="${uy(bot)}" stroke="#d6d6d6" stroke-width="2"/>`;
  s += `</svg>`;
  // hover / focus on a dot or an insight: the coloured band and dot it belongs to are highlighted; a dot also gets a tooltip with start and end year
  s += `<script>(()=>{const w=document.currentScript.parentElement,svg=w.querySelector("svg.ff-tl"),tt=document.createElement("div");tt.className="ff-tt";tt.hidden=true;w.appendChild(tt);
let pin=null;const off=()=>{if(pin!==null)return;svg.classList.remove("hov","hova");svg.querySelectorAll(".on").forEach(e=>e.classList.remove("on"));tt.hidden=true};
const on=(n)=>{if(pin!==null)return;off();svg.classList.add("hov");n.classList.add("on");const q=(a,v)=>v!=null?svg.querySelector("."+a+'[data-'+(a==="ff-b"?"b":a==="ff-n"?"n":"l")+'="'+v+'"]'):null;
const b=q("ff-b",n.dataset.b),d=n.classList.contains("ff-n")?n:q("ff-n",n.dataset.n),l=d&&svg.querySelector('.ff-ev[data-l="'+d.dataset.l+'"]');b&&b.classList.add("on");d&&d.classList.add("on");l&&l.classList.add("on");
if(!n.classList.contains("ff-n"))return;const s=n.dataset.s,e=n.dataset.e;tt.innerHTML="<b>"+(s===e?s:s+" \\u2013 "+e)+"</b><span></span>";tt.lastChild.textContent=n.dataset.t;tt.hidden=false;
const r=n.getBoundingClientRect(),c=w.getBoundingClientRect(),x=r.left-c.left+w.scrollLeft+r.width/2;tt.style.left=Math.min(Math.max(x,110),w.scrollWidth-110)+"px";tt.style.top=(r.top-c.top-8)+"px"};
svg.querySelectorAll(".ff-ab").forEach(g=>{const k=g.dataset.k,go=()=>{const p=pin;pin=null;off();svg.classList.add("hova");svg.querySelectorAll('.ff-ab[data-k="'+k+'"],.ff-ak[data-k="'+k+'"]').forEach(e=>e.classList.add("on"));tt.innerHTML="<span></span>";tt.lastChild.textContent=g.dataset.n;tt.hidden=false;const bs=[...g.querySelectorAll(".ff-bb")],r=(bs.length?bs.reduce((a,b)=>b.getBoundingClientRect().top<a.getBoundingClientRect().top?b:a):g).getBoundingClientRect(),c=w.getBoundingClientRect();tt.style.left=Math.min(Math.max(r.left-c.left+w.scrollLeft+r.width/2,60),w.scrollWidth-60)+"px";tt.style.top=(r.top-c.top-6)+"px";pin=p};g.addEventListener("mouseenter",()=>{if(pin===null)go()});g.addEventListener("mouseleave",off);g.addEventListener("click",e=>{e.stopPropagation();if(pin===k){pin=null;off();return}pin=null;go();pin=k})});document.addEventListener("click",e=>{if(pin!==null&&!e.target.closest(".ff-ab")){pin=null;off()}});
svg.querySelectorAll(".ff-n,.ff-i").forEach(n=>{n.addEventListener("mouseenter",()=>on(n));n.addEventListener("focus",()=>on(n));n.addEventListener("mouseleave",off);n.addEventListener("blur",off)});})()</script>`;
  return s;
}
