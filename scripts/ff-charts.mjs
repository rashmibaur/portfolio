// Farming futures: maps, line charts, crop-cycle rings and nutrient curves as inline SVG.
// Data was digitised from the original slides (maps: state colours sampled from the slide; lines: read off the axes),
// so values are approximate. State outlines: GADM 2.x via geohacker/india, simplified (pre-2014 states, no Telangana or Ladakh).
import fs from "node:fs";
import path from "node:path";
const here = import.meta.dirname;
const india = JSON.parse(fs.readFileSync(path.join(here, "ff-india.json"), "utf8"));
const rings = JSON.parse(fs.readFileSync(path.join(here, "ff-rings.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const f1 = (n) => Math.round(n * 10) / 10;

// ---------- choropleth maps ----------
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return 765 - ((n >> 16) + ((n >> 8) & 255) + (n & 255)); };
function map(name, { markers = false } = {}) {
  const cols = india.colors[name], what = name === "national" ? "Farmer's welfare index" : `${name[0].toUpperCase() + name.slice(1)} capital index`;
  const vals = Object.fromEntries(Object.entries(cols).map(([k, c]) => [k, lum(c)])), top = Math.max(...Object.values(vals)) || 1;
  const order = Object.entries(vals).sort((x, y) => y[1] - x[1]).map(([k]) => k);
  const body = Object.entries(india.paths).map(([st, d]) => {
    const c = cols[st], v = c ? Math.round((100 * vals[st]) / top) : null;
    return `<path d="${d}" fill="${c || "#ececec"}" data-s="${esc(st)}" data-w="${esc(what)}"${v !== null ? ` data-v="${v}" data-r="${order.indexOf(st) + 1}" data-n="${order.length}"` : ""}/>`;
  }).join("");
  const pins = markers ? Object.entries(india.markers).map(([n, [x, y]]) => `<g class="ff-pin"><circle cx="${x}" cy="${y}" r="9"/><path d="M${x - 4} ${y}h8M${x} ${y - 4}v8"/><title>Farmer interview: ${esc(n)}</title></g>`).join("") : "";
  return `<svg class="ff-map" viewBox="0 0 ${india.vb[0]} ${india.vb[1]}" role="img" aria-label="Map of India shaded by ${what.toLowerCase()}, by state. Hover a state for its value.">${body}${pins}</svg>`;
}

// ---------- line charts ----------
function line({ title, aria, ylab, yticks, ydom, log = false, series, x = [1960, 2020], label = true, W = 360 }) {
  const H = 190, l = 46, r = label ? 70 : 14, t = 10, b = 26;
  const sx = (v) => l + ((v - x[0]) / (x[1] - x[0])) * (W - l - r);
  const sy = (v) => { const [a, z] = ydom, k = log ? (Math.log2(v / a)) / Math.log2(z / a) : (v - a) / (z - a); return H - b - k * (H - b - t); };
  const grid = yticks.map((v) => `<line x1="${l}" x2="${W - r}" y1="${f1(sy(v))}" y2="${f1(sy(v))}"/><text x="${l - 6}" y="${f1(sy(v)) + 3.5}" text-anchor="end">${ylab ? ylab(v) : v}</text>`).join("");
  const xt = []; for (let v = Math.ceil(x[0] / 10) * 10; v <= x[1]; v += 10) xt.push(`<text x="${f1(sx(v))}" y="${H - 8}" text-anchor="middle">${v}</text>`);
  // stack end labels at least 11 units apart so lines that finish together stay readable
  const ly = series.map((s, i) => [i, sy(s.pts.at(-1)[1])]).sort((a, b) => a[1] - b[1]);
  ly.forEach((e, i) => { if (i && e[1] - ly[i - 1][1] < 11) e[1] = ly[i - 1][1] + 11; });
  const labY = Object.fromEntries(ly);
  const lines = series.map((s, i) => {
    const d = s.pts.map(([a, v], k) => `${k ? "L" : "M"}${f1(sx(a))} ${f1(sy(v))}`).join("");
    const [a] = s.pts.at(-1);
    return `<path d="${d}" stroke="${s.color}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}><title>${esc(s.name)}</title></path>${label ? `<text class="ff-sl" x="${f1(sx(a)) + 6}" y="${f1(labY[i]) + 3.5}">${esc(s.name)}</text>` : ""}`;
  }).join("");
  return `<figure class="ff-lc"><figcaption>${title}</figcaption><svg class="ff-hv" data-g="${esc(JSON.stringify({ W, H, l, r, t, b, x, ydom, log, unit: ylab ? "" : "", series: series.map((q) => ({ n: q.name, c: q.color, p: q.pts })) }))}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}. Hover to read values."><g class="ff-g">${grid}</g><g class="ff-x">${xt.join("")}</g><g class="ff-ln">${lines}</g></svg></figure>`;
}

const lines = {
  production: () => line({ W: 560, title: "Per capita production of millets v/s wheat, cereal and rice (index)", aria: "Line chart 1960 to 2020: rice falls from about 77 to 57, wheat rises from about 28 to 68, other cereals dip to about 18 then recover to 33, pulses stay low around 8 to 29", ydom: [0, 100], yticks: [25, 50, 75, 100], series: [
    { name: "rice", color: "#e7c79a", pts: [[1960, 77], [1970, 73], [1980, 82], [1990, 87], [2000, 67], [2010, 57], [2020, 57]] },
    { name: "wheat", color: "#c07d5e", pts: [[1960, 28], [1970, 39], [1980, 49], [1990, 58], [2000, 52], [2010, 62], [2020, 68]] },
    { name: "other cereals", color: "#7a4a2c", pts: [[1960, 40], [1970, 44], [1980, 28], [1990, 28], [2000, 18], [2010, 28], [2020, 33]] },
    { name: "pulses", color: "#d4a820", pts: [[1960, 28], [1970, 16], [1980, 9], [1990, 19], [2000, 9], [2010, 19], [2020, 23]] }] }),
  nutrition: () => line({ W: 560, title: "Nutrient consumption in rural India, 1975-2010 (% of dietary allowance, log scale)", aria: "Line chart: calcium falls from about 276 to 109 percent of the allowance, iron from 105 to 50, protein from 98 to 87, energy from 93 to 74, while vitamin A rises from 45 to 54", ydom: [25, 400], log: true, yticks: [50, 100, 200], series: [
    { name: "calcium", color: "#8aa4d4", pts: [[1975, 276], [1987, 183], [1998, 159], [2010, 109]] },
    { name: "protein", color: "#d6b6ec", pts: [[1975, 97], [1987, 95], [1998, 90], [2010, 87]] },
    { name: "energy", color: "#e08a9a", pts: [[1975, 93], [1987, 92], [1998, 89], [2010, 74]] },
    { name: "iron", color: "#8bb23c", pts: [[1975, 105], [1987, 99], [1998, 86], [2010, 50]] },
    { name: "vitamin A", color: "#f09a62", pts: [[1975, 45], [1987, 49.5], [1998, 55], [2010, 54]] }] }),
  irrigation: () => line({ title: "Net irrigated area in India (mha)", aria: "Line chart: net irrigated area rises from about 18 million hectares in 1960 to about 68 in 2020", ydom: [0, 80], yticks: [20, 40, 60, 80], label: false, series: [{ name: "Net irrigated area", color: "#8cc63f", pts: [[1960, 18], [1966, 18], [1970, 22], [1980, 31], [1990, 40], [1994, 43], [2002, 55], [2010, 63], [2020, 68]] }] }),
  water: () => line({ title: "Ground water available per capita (cubic metres)", aria: "Line chart: ground water per capita falls from about 5,400 cubic metres in 1968 to about 2,500 in 2015", ydom: [1000, 6500], yticks: [2000, 4000, 6000], ylab: (v) => v.toLocaleString("en-IN"), label: false, series: [{ name: "Ground water per capita", color: "#7fd3d0", pts: [[1968, 5400], [1980, 4000], [2000, 2900], [2015, 2500]] }] }),
  shg: () => line({ title: "Number of Self Help Groups", aria: "Line chart: self help groups grow from almost none in 1990 to about 0.45 million in 2000, 4.2 million in 2010 and 10 million in 2020", ydom: [0, 10e6], yticks: [0, 2.5e6, 5e6, 7.5e6, 10e6], ylab: (v) => (v ? v / 1e6 + "M" : "0"), label: false, series: [{ name: "Self help groups", color: "#e98ec5", pts: [[1990, 0.1e6], [2000, 0.45e6], [2010, 4.2e6], [2020, 10e6]] }] }),
  bt: () => line({ title: "Adoption of BT cotton as a percentage of total cotton grown", aria: "Line chart: BT cotton adoption is zero until 2002, then climbs to about 88 percent by 2010", ydom: [0, 100], yticks: [0, 25, 50, 75, 100], label: false, series: [{ name: "BT cotton adoption (%)", color: "#f48a5a", pts: [[1960, 0], [2002, 0], [2010, 88]] }] }),
  labor: () => line({ title: "Number of farm laborers v/s cultivators (million)", aria: "Line chart: farm laborers rise from about 26 million in 1960 to about 135 in 2011, overtaking cultivators, who move from about 103 to 119", ydom: [0, 150], yticks: [0, 50, 100], x: [1960, 2020], series: [
    { name: "farm laborers", color: "#5e3a1d", pts: [[1960, 26], [1982, 52], [1992, 70], [2001, 105], [2011, 135]] },
    { name: "cultivators", color: "#c9c9c9", pts: [[1960, 103], [1971, 75], [1982, 88], [1992, 97], [2001, 125], [2011, 119]] }] }),
  gender: () => line({ title: "Share of women v/s men agricultural workers (million)", aria: "Line chart: women agricultural workers rise from about 5 million in 1974 to about 125 in 2020; men from about 115 to a peak near 195 in 2011, then 125", ydom: [0, 220], yticks: [0, 100, 200], series: [
    { name: "women", color: "#b8771a", pts: [[1974, 5], [1982, 25], [1992, 45], [2001, 105], [2011, 75], [2020, 125]] },
    { name: "men", color: "#f0b94a", pts: [[1974, 115], [1982, 125], [1992, 157], [2001, 158], [2011, 195], [2020, 125]] }] }),
  farmsize: () => line({ title: "Average farm size (hectares)", aria: "Line chart: average farm size falls from about 1.9 hectares in 1978 to about 1.05 in 2015", ydom: [0, 2], yticks: [0, 0.5, 1, 1.5, 2], label: false, series: [{ name: "Average farm size", color: "#f2d52a", pts: [[1978, 1.88], [1990, 1.55], [1997, 1.3], [2015, 1.05]] }] }),
  income: () => line({ title: "Farm income v/s non-farm income (rupees) in India", aria: "Line chart: non-farm income rises from about 38,000 rupees in 1985 to about 255,000 in 2012, while farm income rises from about 35,000 to about 96,000", ydom: [0, 270000], yticks: [0, 50000, 150000, 250000], ylab: (v) => (v ? v / 1000 + "k" : "0"), series: [
    { name: "non-farm", color: "#c4c4c4", pts: [[1985, 38000], [1995, 55000], [2005, 118000], [2012, 255000]] },
    { name: "farm", color: "#25b5d6", pts: [[1985, 35000], [1995, 40000], [2005, 46000], [2012, 96000]] }] }),
};

// ---------- crop cycle rings ----------
const PH = { prep: "#f2cdc5", sow: "#dda596", plant: "#be8772", harv: "#98644f", post: "#5e3933" };
const PHN = { prep: "land prep", sow: "sowing", plant: "planting", harv: "harvesting", post: "post harvest" };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pt = (r, a) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)];
const sector = (r0, r1, a0, a1) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0), big = a1 - a0 > 180 ? 1 : 0; return `M${f1(x0)} ${f1(y0)}A${r1} ${r1} 0 ${big} 1 ${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}A${r0} ${r0} 0 ${big} 0 ${f1(x3)} ${f1(y3)}Z`; };
const arc = (r, a0, a1) => { const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1); return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(x1)} ${f1(y1)}`; };
function ring(name, who) {
  const R = rings[name], n = R.rings.length, rin = R.rin * 100, pitch = (100 - rin) / n, gap = 1.4;
  const spokes = Array.from({ length: 12 }, (_, i) => `<path d="M${pt(rin - 2, i * 30).map(f1).join(" ")}L${pt(103, i * 30).map(f1).join(" ")}"/>`).join("");
  const body = R.rings.map((g, k) => {
    const r0 = rin + k * pitch, r1 = r0 + pitch - gap;
    const track = `<circle r="${f1((r0 + r1) / 2)}" class="ff-trk" stroke-width="${f1(r1 - r0)}"/>`;
    const arcs = g.arcs.map(([a, b, p]) => `<path d="${sector(r0, r1, a, Math.min(b, 359.99))}" fill="${PH[p]}"><title>Ring ${k + 1}: ${PHN[p]}, ${MON[Math.floor(a / 30) % 12]} to ${MON[Math.floor((b - 1) / 30) % 12]}</title></path>`).join("");
    const irr = g.irr.map(([a, b]) => `<path d="${arc(f1(r0 + 1), a, Math.min(b, 359.99))}" class="ff-irr"><title>Ring ${k + 1}: irrigation / manuring</title></path>`).join("");
    return track + arcs + irr;
  }).join("");
  return `<figure class="ff-rg"><svg viewBox="-112 -112 224 224" role="img" aria-label="Crop cycle of ${esc(who)} over the year, ${n} ring${n > 1 ? "s" : ""}, starting at January at the top and running clockwise"><g class="ff-sp">${spokes}</g>${body}<text class="ff-jan" x="0" y="-105" text-anchor="middle">Jan</text></svg><figcaption>${esc(who)}</figcaption></figure>`;
}
const ringLegend = () => `<ul class="ff-rl">${Object.keys(PH).map((k) => `<li><i style="background:${PH[k]}"></i>${PHN[k]}</li>`).join("")}<li><i class="d"></i>irrigation / manuring</li></ul>`;

// ---------- nutrient curves ----------
const NUTC = { minerals: "#8aa4d4", fibres: "#eecf80", vitamins: "#8bb23c", fat: "#e8895a", proteins: "#cfaee8", carbohydrates: "#4fb7cc" };
const NUT = {
  achaiah: { cats: ["rice", "coffee", "pepper", "areca nut"], max: 90, ticks: [0, 20, 40, 60, 80], s: { minerals: [33, 52, 60, 77], fibres: [29, 34, 43, 56], vitamins: [32, 50, 58, 75], fat: [29, 47, 47, 66], proteins: [31, 51, 56, 70], carbohydrates: [29, 32, 41, 56] } },
  anurag: { cats: ["rice", "wheat", "millet", "mustard", "flaxseed", "sesame", "gram", "moong", "mash", "sugarcane"], max: 165, ticks: [0, 50, 100, 150], s: { minerals: [28, 140, 105, 140, 140, 130, 52, 135, 120, 18], fibres: [28, 80, 73, 37, 53, 32, 31, 75, 73, 11], vitamins: [30, 133, 98, 117, 119, 106, 46, 115, 103, 15], fat: [25, 81, 78, 72, 95, 79, 34, 76, 75, 11], proteins: [28, 94, 90, 99, 113, 97, 42, 105, 100, 13], carbohydrates: [28, 67, 71, 25, 26, 20, 24, 59, 55, 10] } },
  sitalakshmi: { cats: ["rice", "red rice", "black rice", "sugarcane"], max: 110, ticks: [0, 20, 40, 60, 80, 100], s: { minerals: [37, 98, 54, 35], fibres: [33, 79, 28, 19], vitamins: [36, 96, 34, 26], fat: [33, 82, 29, 20], proteins: [34, 89, 31, 20], carbohydrates: [33, 76, 27, 19] } },
};
function curve(p) { // Catmull-Rom to cubic bezier
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d;
}
function nutrients(name, who) {
  const D = NUT[name], W = 340, H = 220, l = 34, r = 14, t = 10, b = 60, n = D.cats.length;
  const sx = (i) => l + (n === 1 ? 0 : (i / (n - 1)) * (W - l - r)) , sy = (v) => H - b - (v / D.max) * (H - b - t);
  const grid = D.ticks.map((v) => `<line x1="${l}" x2="${W - r}" y1="${f1(sy(v))}" y2="${f1(sy(v))}"/><text x="${l - 6}" y="${f1(sy(v)) + 3.5}" text-anchor="end">${v}</text>`).join("");
  const xs = D.cats.map((c, i) => `<text transform="translate(${f1(sx(i))} ${H - b + 8}) rotate(-90)" text-anchor="end" dy="3.5">${c}</text>`).join("");
  const ls = Object.entries(D.s).map(([k, v]) => `<path d="${curve(v.map((y, i) => [sx(i), sy(y)]))}" stroke="${NUTC[k]}"><title>${k}</title></path>`).join("");
  return `<figure class="ff-nc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Nutrient content of the crops ${esc(who)} grows: ${D.cats.join(", ")}"><g class="ff-g">${grid}</g><g class="ff-x">${xs}</g><g class="ff-ln">${ls}</g></svg><figcaption>${esc(who)}</figcaption></figure>`;
}
const nutLegend = () => `<ul class="ff-rl">${Object.entries(NUTC).map(([k, c]) => `<li><i style="background:${c}"></i>${k}</li>`).join("")}</ul>`;


export const ffCharts = {
  ffMap_national: () => map("national", { markers: true }),
  ...Object.fromEntries(["natural", "social", "cultural", "human", "material", "economic"].map((n) => [`ffMap_${n}`, () => map(n)])),
  ...Object.fromEntries(Object.entries(lines).map(([k, f]) => [`ffLine_${k}`, f])),
  ffRings: () => `<div class="ff-rings">${[["achaiah", "Achaiah, 50 acres"], ["anurag", "Anurag, 10 acres"], ["sitalakshmi", "Sitalakshmi, 5 acres"], ["suresh", "Suresh, 10 acres (dry land)"]].map(([k, w]) => ring(k, w)).join("")}</div>${ringLegend()}`,
  ffNutrients: () => `<div class="ff-nuts">${[["achaiah", "Achaiah"], ["anurag", "Anurag"], ["sitalakshmi", "Sitalakshmi"]].map(([k, w]) => nutrients(k, w)).join("")}</div>${nutLegend()}`,
};
