// plays each homepage card video while it is on screen (Framer's own trigger was not starting the self-hosted files)
const vids = () => [...document.querySelectorAll("video[muted]")];
const io = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { v.muted = true; v.play().catch(() => {}); } else v.pause();
}), { threshold: 0.35 });
const seen = new WeakSet();
const scan = () => vids().forEach((v) => { if (!seen.has(v)) { seen.add(v); io.observe(v); } });
scan();
new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });

// ---- homepage cards: category + primary industry as tags, filter chips, two placeholder cards ----
const META = {
  "bias-ai": ["Enterprise AI & Model Governance", "AI Infrastructure & Governance", ["ai"]],
  "metro": ["Prescriptive Decision SaaS", "Retail & Fashion Tech", ["ai"]],
  "shell": ["Predictive Analytics BI", "Energy & Industrial B2B", ["ai", "bi"]],
  "kenvue": ["Data-Dense Enterprise SaaS", "Supply Chain & Logistics", ["ai"]],
  "women-in-politics": ["Editorial Information Design", "Civic Tech & Public Policy", ["civic"]],
  "fx-story": ["Scrollytelling & Internal BI", "Enterprise People Analytics", ["bi"]],
  "electoral-bonds": ["Investigative Data Story", "Civic Tech & FinTech", ["civic"]],
  "climate-vulnerability": ["Geospatial Data Visualization", "ClimateTech & Sustainability", ["civic"]],
  "farming-futures": ["Interactive Data Narrative", "Agriculture & Rural Development", ["civic"]],
  "bosch": ["Marketing Intelligence Dashboard", "Automotive & Mobility", ["bi"]],
  "kinetrack": ["Connected IoT Ecosystem", "Connected Health & IoT", ["iot"]],
  "mbti": ["Generative Art & Creative Tech", "Creative Tech & Digital Arts", ["iot"]],
  "kapsy-ai": ["Multi-Platform Product (Web & Mobile)", "EdTech & Creator Economy", ["ai"], "AI platform for asynchronous coaching & practice"],
  "philips": ["Predictive Health Operations", "HealthTech & MedTech", ["ai", "bi"], "Healthcare service operations and intelligence platform"],
};
// the line under each heading: the project's niche tags (Notion project list, table 1), short enough for one line. Wide cards show all of them, the rest the first two
const NICHE = {
  "bias-ai": ["Explainable AI", "Fairness Metrics Auditing", "Model Evaluation", "MLOps"], "metro": ["Demand Forecasting", "Trend Intelligence", "Merchandising Analytics", "B2B SaaS"],
  "shell": ["Churn Prediction", "Retention"], "kenvue": ["High-Density Data Grids", "Table Builders", "Logistics Planning", "ERP Integration"],
  "women-in-politics": ["Data Journalism", "Infographics"], "fx-story": ["Executive Storytelling", "Workforce Utilization", "Interactive Narrative"],
  "electoral-bonds": ["Campaign Finance", "Public Data", "Political Transparency", "Network Graphs"], "climate-vulnerability": ["ESG Analytics", "Climate Risk"],
  "farming-futures": ["Systems Thinking", "Stakeholder Mapping"], "bosch": ["B2B Marketing Analytics", "Lead Tracking"],
  "kinetrack": ["Wearable UX", "Motion Sensor Telemetry"], "mbti": ["Generative Design", "Creative Coding"],
  "kapsy-ai": ["Video Feedback", "Mobile Practice Labs"], "philips": ["Root Cause Analytics", "Predictive Maintenance", "Asset Management", "Observability"],
};
const GROUPS = [["all", "All"], ["ai", "Enterprise AI & SaaS"], ["bi", "Business Intelligence (BI)"], ["civic", "Data Storytelling & Civic Tech"], ["iot", "Creative Tech & IoT"]];
const css = document.createElement("style");
css.textContent = `a[data-rb],a[data-rb]::after{border:0!important}a[data-rb]{border-radius:16px!important;padding:12px!important}a[href^="./"] [data-framer-name="Metro Media Holder"]{padding:0!important;border-radius:8px!important;overflow:hidden!important;background:transparent!important}a[href$="./kapsy-ai"] [data-framer-name="Metro Media Holder"],a[href$="./philips"] [data-framer-name="Metro Media Holder"]{background:#f3f3f1!important;position:relative}.rb-soon{visibility:visible!important;z-index:2;position:absolute;inset:0;display:grid;place-items:center;font:500 16px/1 "Instrument Sans",sans-serif;letter-spacing:.04em;color:rgba(17,17,17,.45)}a[href^="./"] [data-framer-name="Metro Media Holder"] .ticker-item *{border-radius:0!important}a[href^="./"] [data-framer-name="Metro Media Holder"]>div{border-radius:0!important}a[href^="./"] video{object-fit:cover!important;object-position:50% 50%!important;background:transparent!important}a[href$="./smart-bulb"]{display:none!important}a[data-slim] [data-framer-name="Metro Work Title"] h3{--framer-font-size:20.5px!important;font-size:20.5px!important}a[data-slim][href$="./kinetrack"] video{object-fit:contain!important}a[href^="./"] [data-framer-name="Metro Media Holder"] ul{gap:0!important}a[href^="./"] [data-framer-name="Metro Media Holder"]{clip-path:inset(0 round 8px)}.framer-1feqy21{overflow:visible!important}.rb-tags{display:flex;flex-wrap:wrap;gap:6px}.rb-tags span{padding:5px 9px;border-radius:99px;border:1px solid rgba(17,17,17,.25);font:12px/1 Numans,sans-serif;color:rgba(17,17,17,.66);white-space:nowrap}.rb-tags span:first-child{background:rgba(17,17,17,.07);border-color:transparent;color:#333}a[href^="./"] [data-framer-name="Metro Work One Liner"]{display:none!important}.rb-niche{font:13px/1.4 "Instrument Sans",sans-serif;color:rgba(17,17,17,.66);white-space:nowrap}
a[data-box]{gap:14px!important}a[data-box] [data-framer-name="Metro Work Title"] h3{--framer-line-height:1.12em!important;line-height:1.12!important}
/* 2x2 and smaller: text only */
a:is([data-box="2x2"],[data-box="2x1"],[data-box="1x1"]) [data-framer-name="Metro Media Holder"]{display:none!important}a:is([data-box="2x2"],[data-box="2x1"],[data-box="1x1"]) [data-framer-name="Metro Work Copy"]{flex:1 1 0!important}
a:is([data-box="2x1"],[data-box="1x1"]) .rb-niche{display:none}a[data-box="2x2"] .rb-niche{font-size:12px}
a[data-box="2x2"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:19px!important;font-size:19px!important}a[data-box="1x1"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:13px!important;font-size:13px!important}
a[data-box="2x2"] .rb-tags{margin-top:auto}a[data-box="2x2"] .rb-tags{gap:5px}a[data-box="2x2"] .rb-tags span{font-size:11px;padding:4.5px 8px}
a:is([data-box="2x2"],[data-box="2x1"],[data-box="1x1"]){background:#f9ffdf!important}a:is([data-box="2x2"],[data-box="2x1"],[data-box="1x1"]) .rb-tags span:first-child{background:rgba(21,23,15,.09)}
/* cards bigger than 2x2: heading on one line; the longest one at each width sets the size */
a:is([data-box^="5"],[data-box^="3"]) [data-framer-name="Metro Work Title"] h3{white-space:nowrap!important}a[data-box^="5"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:20px!important;font-size:20px!important}a[data-rb]:not([data-box],[data-slim]) [data-framer-name="Metro Work Title"] h3{--framer-font-size:20px!important;font-size:20px!important;white-space:nowrap!important}a[data-box="3x3"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:16px!important;font-size:16px!important}a[data-box="3x2"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:14.5px!important;font-size:14.5px!important}
/* three-column cards: both tags on one line; the longest pair (Farming futures) sets the size */
a:is([data-box="3x3"],[data-box="3x2"],[data-slim]) .rb-tags{flex-wrap:nowrap;gap:4px}a:is([data-box="3x3"],[data-box="3x2"],[data-slim]) .rb-tags span{font-size:9.5px;letter-spacing:-.025em;padding:4px 5px}a[data-slim] .rb-tags span{font-size:10px;padding:4px 6px}
a[data-box="3x2"]{gap:10px!important}a[data-box="3x2"] [data-framer-name="Metro Work Copy"]{gap:8px!important}
a[data-box="2x1"] [data-framer-name="Metro Work Copy"]{gap:4px!important;justify-content:space-between}a[data-box="2x1"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:14px!important;font-size:14px!important}a[data-box="2x1"] .rb-tags{gap:3px}a[data-box="2x1"] .rb-tags span{font-size:10px;padding:3px 7px}a[data-box="1x1"] [data-framer-name="Metro Work Copy"]{gap:3px!important;justify-content:space-between}a[data-box="1x1"] .rb-tags span{font-size:9px;letter-spacing:-.025em;padding:4px 6px}a[data-box="1x1"] .rb-tags span+span{display:none}
/* make the rounded corners visible on every video: crop the pale strip at the edge of the recordings, and tint the white recordings so they do not vanish into the white card */
a[data-rb] [data-framer-name="Metro Media Holder"] video{transform:scale(1.008)}a:is([href$="./kenvue"],[href$="./kinetrack"],[href$="./farming-futures"]) [data-framer-name="Metro Media Holder"],a:is([href$="./kenvue"],[href$="./kinetrack"],[href$="./farming-futures"]) [data-framer-name="Metro Media Holder"]>div{background:#f1f1ef!important}a:is([href$="./kenvue"],[href$="./kinetrack"],[href$="./farming-futures"]) [data-framer-name="Metro Media Holder"] video{mix-blend-mode:multiply}/* the phone sits a little left and low in its recording */a[data-box][href$="./kinetrack"] video{object-position:35% 50%!important;transform-origin:50% 100%}a[data-slim][href$="./kinetrack"] [data-framer-name="Metro Media Holder"] video{clip-path:inset(3px);object-position:58% 50%!important}a[href$="./philips"] [data-framer-name="Metro Media Holder"] video{transform-origin:0 50%}
.rb-chips{display:flex;flex-wrap:wrap;gap:10px}.rb-chips button{padding:10px 18px;border-radius:99px;border:1px solid rgba(17,17,17,.35);background:transparent;font:500 15px/1 "Instrument Sans",sans-serif;color:#111;cursor:pointer;transition:background .2s,color .2s}.rb-chips button:hover{background:rgba(17,17,17,.08)}.rb-chips button.on{background:#fff;color:#111;border-color:#fff}`;
document.head.appendChild(css);

const cardOf = (slug) => document.querySelector(`a[href$="./${slug}"], a[href$="/${slug}"], a[data-slug="${slug}"]`);
const grid = () => document.querySelector("a[href$='./bias-ai']")?.parentElement;

function decorate(a, slug) {   // two tags per card: category, then primary industry (Notion project list, table 1)
  if (a.querySelector(".rb-tags")) return;
  const m = META[slug]; if (!m) return;
  const holder = a.querySelector("[data-framer-name='Metro Work Tags']"); if (!holder) return;
  a.dataset.rb = "1"; a.dataset.groups = m[2].join(" ");
  a.dataset.oldh = holder.getBoundingClientRect().height;
  holder.style.display = "none";
  const t = document.createElement("div"); t.className = "rb-tags";
  m.slice(0, 2).forEach((x) => { const s = document.createElement("span"); s.textContent = BENTO?.[slug]?.[2] === 1 ? x.split(" & ")[0] : x; t.appendChild(s); });   // a one-column card only has room for the first half
  const n = document.createElement("div"); n.className = "rb-niche"; n.textContent = NICHE[slug].slice(0, LAYOUT.flat().find(([x]) => x === slug)?.[1] > 1 ? 4 : 2).join("\u2002\u00b7\u2002");
  holder.after(n, t);
}

const VIDEO = { "philips": ["/f/assets/philips-proto.mp4", "/f/images/philips-proto.webp"], "farming-futures": ["/f/assets/6C4Hq29JCHsoQWqS95QjjRoMEg.mp4", "/f/images/z4idOS0hHa3eGVD3HVW8mboRI.png"] };   // cards cloned from the template that play a video

const HIDDEN = ["kapsy-ai"];   // kept in the page and in the layout list, just not displayed. Remove a slug here to show it again

// ---- views: the same page with its own card order and hero text. /datastorytelling redirects to /?view=datastorytelling; the choice is kept for the tab so case-study back links stay in the view ----
const VIEW = (() => {
  let v = new URLSearchParams(location.search).get("view");
  try { if (v) sessionStorage.setItem("rb-view", v); else v = sessionStorage.getItem("rb-view"); } catch (e) {}
  return v === "default" ? null : v;
})();
const VIEWS = {
  datastorytelling: {
    layout: [
      [["bias-ai", 1.5], ["fx-story", 1.5]],
      [["women-in-politics", 1], ["climate-vulnerability", 1], ["farming-futures", 1]],
      [["electoral-bonds", 1.5], ["philips", 1.5]],
      [["mbti", 1], ["kenvue", 1], ["metro", 1]],
      [["shell", 1], ["bosch", 1], ["kinetrack", 1]],
      [["kapsy-ai", 2]],   // hidden for now (see HIDDEN)
    ],
    headline: ["Informati", "on"],   // "Information" in the 10 letter boxes of "Experience", so the animated headline keeps its element count
    pills: { "Prototyping": "Scrollytelling", "AI-first products": "Information design" },
    blurb: ["years as an information designer translating ", "complex datasets, civic research", ", and ", "algorithms into visual stories."],
  },
};
const CFG = VIEWS[VIEW] || null;

// hero text is rewritten in place (text values only, no nodes added or removed) because Framer re-renders and would undo or choke on anything else; this re-applies after each re-render
function patchHero() {
  if (!CFG) return;
  const set = (n, t) => { if (n && n.nodeValue !== t) n.nodeValue = t; };
  const h1 = document.querySelector("[data-framer-name='Hero Headline'] h1");
  if (h1) {
    const words = [...h1.children];   // word 1 is "Experience": 10 letter spans
    const letters = words[0] ? [...words[0].children] : [];
    if (letters.length === 10) {
      const t = CFG.headline[0].split("").concat(CFG.headline[1]);
      letters.forEach((l, i) => set(l.firstChild, t[i]));
    }
  }
  document.querySelectorAll('a[href*="rashmi%20resume"]').forEach((a) => a.setAttribute("href", "/media/rashmi-resume-data-storytelling.pdf"));
  document.querySelectorAll("p").forEach((p) => {   // the pills are named differently per pill, so match on their text
    const n = p.firstChild, k = n && n.nodeType === 3 && n.nodeValue;
    if (k && CFG.pills[k]) set(n, CFG.pills[k]);
  });
  const b = [...document.querySelectorAll("[data-framer-name='Experience Copy'] p")].find((p) => /years as a/.test(p.textContent));
  if (b) { const parts = [b.childNodes[0].firstChild, b.childNodes[1], b.childNodes[2].firstChild, b.childNodes[3]]; if (parts.every(Boolean)) parts.forEach((n, i) => set(n, CFG.blurb[i])); }
}
if (CFG) document.addEventListener("click", (e) => {   // Framer resets the href on hydration, so redirect the click itself
  const a = e.target.closest && e.target.closest('a[href*="rashmi%20resume"], a[href*="rashmi resume"]');
  if (a) { e.preventDefault(); e.stopPropagation(); window.open("/media/rashmi-resume-data-storytelling.pdf", "_blank"); }
}, true);
if (CFG) { patchHero(); new MutationObserver(patchHero).observe(document.documentElement, { childList: true, subtree: true, characterData: true }); }

// homepage layout: a grid of 10 columns with square cells, slug: [column, row, columns wide, rows tall]. Listed in reading order
const BENTO = CFG ? null : {
  "bias-ai": [1, 1, 5, 4], "fx-story": [6, 1, 3, 2], "shell": [9, 1, 2, 2],
  "philips": [6, 3, 5, 3], "metro": [1, 5, 5, 3], "kenvue": [6, 6, 5, 4],
  "women-in-politics": [1, 8, 2, 2], "kinetrack": [3, 8, 3, 3], "climate-vulnerability": [1, 10, 2, 2],
  "farming-futures": [6, 10, 3, 2], "electoral-bonds": [9, 10, 2, 2],
  "bosch": [3, 11, 2, 1], "mbti": [5, 11, 1, 1],
};
// other views: rows of [slug, columns]; a row is three columns wide, two-card rows split evenly (1.5 each, on a 6-track grid)
const LAYOUT = CFG ? CFG.layout : [[...Object.entries(BENTO).map(([slug, [, , w]]) => [slug, w > 3 ? 1.5 : 1]), ["kapsy-ai", 2]]];   // kapsy-ai is hidden for now (see HIDDEN)

// cards with a video (width / height of each)
const ASPECT = { "bias-ai": 1440 / 892, "metro": 1440 / 698, "kenvue": 1440 / 966, "fx-story": 1440 / 1068, "electoral-bonds": 1440 / 1092, "climate-vulnerability": 1440 / 660, "farming-futures": 1440 / 926, "kinetrack": 1440 / 870, "mbti": 960 / 434, "philips": 1600 / 742 };

// image-slider cards (a Framer ticker): find the media box and the strip that scrolls inside it
function slider(a) {
  const u = a.querySelector("ul.ticker, ul"), holder = a.querySelector("[data-framer-name='Metro Media Holder']");
  if (!u || !holder || a.querySelector("video")) return null;
  return { holder, t: u.parentElement };
}

const MEDIA_H = { slim: 168, wide: 280 };   // media height (px) of cards in three-card and two-card rows, so rows of the same kind are equally tall
function need(a, step, gap, slim) {   // rows a card needs for its content: its text plus the fixed media height
  const slug = (a.getAttribute("href") || "").replace("./", ""), v = a.querySelector("video");
  const mh = slim ? MEDIA_H.slim : MEDIA_H.wide;
  a.toggleAttribute("data-slim", slim);
  if (v && ASPECT[slug]) {
    const holder = v.closest("[data-framer-name='Metro Media Holder']"), cont = v.parentElement;
    holder.style.cssText += ";width:100%;height:auto;flex:none;display:flex;align-items:stretch;min-height:0";
    cont.style.cssText += `;width:100%;height:auto;flex:none;aspect-ratio:auto;height:${mh}px`;
  }
  const sl = slider(a);
  if (sl) { sl.holder.style.cssText += `;flex:none;height:${mh}px;min-height:0`; sl.t.style.transform = ""; }
  a.style.height = "auto"; a.style.alignSelf = "start"; a.style.gridRow = "auto";
  const h = a.getBoundingClientRect().height;
  a.style.height = ""; a.style.alignSelf = "";
  return Math.ceil((h + gap) / step);
}

function placeBento(g) {   // what each size shows is set in the CSS by data-box
  const gap = 10, cell = (g.clientWidth + gap) / 10 - gap;
  Object.assign(g.style, { gridTemplateColumns: "repeat(10, minmax(0, 1fr))", gridTemplateRows: "none", gridAutoRows: cell + "px", gap: gap + "px" });
  Object.entries(BENTO).forEach(([slug, [x, y, w, h]], i) => {
    const a = cardOf(slug); if (!a) return;
    a.dataset.box = `${w}x${h}`;
    Object.assign(a.style, { order: i, gridColumn: `${x} / span ${w}`, gridRow: `${y} / span ${h}`, height: "auto", minHeight: "0", alignSelf: "stretch" });
    const v = a.querySelector("video"), holder = v && v.closest("[data-framer-name='Metro Media Holder']");
    if (holder) {
      Object.assign(holder.style, { width: "100%", height: "auto", flex: "1 1 0", minHeight: "0", display: "flex", alignItems: "stretch" });
      Object.assign(v.parentElement.style, { width: "100%", height: "100%", flex: "none", aspectRatio: "auto" });
    }
  });
}

function placeRows(g) {
  const gap = 10, step = 2;   // 2px rows with no row gap, so a card's height follows its content closely; the 10px gap is added to each card's span
  if (!g.dataset.rowh) { g.dataset.rowh = 1; g.style.gridTemplateRows = "none"; g.style.gridTemplateColumns = "repeat(6, minmax(0, 1fr))"; g.style.gridAutoRows = step + "px"; g.style.rowGap = "0px"; }
  g.style.gridAutoFlow = "row";
  let start = 1, idx = 0;
  // visible cards, in layout order, packed into rows of three columns so hiding a card leaves no gap
  const vis = LAYOUT.flat().map(([slug, w]) => [cardOf(slug), w, slug]).filter(([a]) => a && a.style.display !== "none");
  const rows = []; let cur = [], used = 0;
  vis.forEach((c) => { if (used + c[1] > 3) { rows.push(cur); cur = []; used = 0; } cur.push(c); used += c[1]; });
  if (cur.length) rows.push(cur);
  rows.forEach((row) => {
    const n = Math.max(0, ...row.map(([a, w]) => need(a, step, gap, w === 1)));   // the row is as tall as its tallest card, so the whole grid stays a rectangle
    let col = 1;
    row.forEach(([a, w]) => {
      a.style.order = idx++; a.style.gridColumn = `${col} / span ${w * 2}`; col += w * 2;
      a.style.gridRow = `${start} / span ${n}`; a.style.height = `${n * step - gap}px`;   // minus the gap, so cards do not touch the row below
      const v = a.querySelector("video"), holder = v && v.closest("[data-framer-name='Metro Media Holder']");
      if (v && ASPECT[(a.getAttribute("href") || "").replace("./", "")]) {   // media takes whatever height the row gives it, the video fills it
        holder.style.flex = "1 1 0"; holder.style.minHeight = "0";
        v.parentElement.style.aspectRatio = "auto"; v.parentElement.style.height = "100%";
      }
    });
    start += n;
  });
}

function fit() {
  const g = grid(); if (!g) return;
  BENTO ? placeBento(g) : placeRows(g);
  // image sliders: scale the strip so its height fills the media box, cropping the sides
  LAYOUT.flat().forEach(([slug]) => {
    const a = cardOf(slug), sl = a && a.style.display !== "none" && slider(a); if (!sl) return;
    sl.holder.style.flex = "1 1 0"; sl.holder.style.height = ""; sl.holder.style.minHeight = "0";
    const apply = () => requestAnimationFrame(() => {
      const hh = sl.holder.clientHeight, ww = sl.holder.clientWidth, h0 = Math.round(sl.t.getBoundingClientRect().height / (parseFloat(sl.t.style.scale) || 1)) || 101, liW = (sl.t.querySelector("li") || {}).offsetWidth || 0, k = Math.max(hh / h0, liW ? ww / liW : 0);   // never smaller than one picture across the box, so no white shows to its right
      Object.assign(sl.t.style, { width: ww / Math.min(k, 1) + 600 + "px", height: h0 + "px", transformOrigin: "0 0", scale: String(k), transform: "", overflow: "visible", borderRadius: "", alignSelf: "flex-start", flex: "none" });   // the strip stays as wide as the box, so its looping copies still cover the visible part
    });
    apply();
  });
}

function grow() {   // Framer fixes the heights around the grid; let them follow the (now taller) cards
  let e = grid(); e.style.height = "auto";
  while ((e = e.parentElement) && e !== document.body && getComputedStyle(e).position !== "static") e.style.height = "auto";
}

function init() {
  const g = grid(); if (!g || !cardOf("smart-bulb")) return false;
  // placeholder cards: clone the plain template card, then give it its own title/link
  [["kapsy-ai", "AI platform for asynchronous coaching & practice"], ["philips", "Healthcare service operations and intelligence platform"], ["farming-futures", "Data narrative - Farming futures"]].forEach(([slug, title]) => {
    if (cardOf(slug)) return;
    const c = cardOf("smart-bulb").cloneNode(true);
    c.dataset.slug = slug; delete c.dataset.rb;
    c.setAttribute("href", `./${slug}`);
    c.querySelector("h3").textContent = title;
    c.querySelector("[data-framer-name='Metro Work One Liner'] p").textContent = "";
    c.querySelectorAll(".rb-tags, .rb-niche").forEach((n) => n.remove());
    const h = c.querySelector("[data-framer-name='Metro Work Tags']");
    if (h) h.style.display = slug === "github-writing" ? "none" : "";
    if (slug === "github-writing") { c.removeAttribute("href"); c.style.pointerEvents = "none"; c.style.cursor = "default"; }   // no page behind it yet
    const mh = c.querySelector("[data-framer-name='Metro Media Holder']");
    if (mh && VIDEO[slug]) {   // the prototype walkthrough plays on the card, like the other case studies
      mh.innerHTML = `<div style="width:100%;height:100%;flex:0 0 auto;visibility:visible"><video src="${VIDEO[slug][0]}" loop preload="none" poster="${VIDEO[slug][1]}" muted playsinline style="cursor:auto;width:100%;height:100%;border-radius:0;display:block;object-fit:cover;background-color:rgba(0,0,0,0);object-position:50% 50%;visibility:visible"></video></div>`;
    } else if (mh) { const t = document.createElement("div"); t.className = "rb-soon"; t.textContent = "Coming soon"; mh.appendChild(t); }
    g.appendChild(c);
  });
  HIDDEN.forEach((slug) => { const a = cardOf(slug); if (a) a.style.display = "none"; });
  const align = () => { Object.keys(META).forEach((slug) => { const a = cardOf(slug); if (a) decorate(a, slug); }); fit(); };   // decorate again on each pass: Framer can re-render a card after the first one and drop its tags
  align(); grow(); setTimeout(() => { align(); grow(); }, 600); [2000, 4500].forEach((ms) => setTimeout(align, ms));   // late re-fit: videos and images finish loading after the first passes and can change the box heights addEventListener("resize", () => setTimeout(align, 150));
  return true;
}
let tries = 0; const iv = setInterval(() => { if (init() || ++tries > 80) clearInterval(iv); }, 150);

// footer social icons, bottom right
(function socials() {
  const SOCIAL = [
    ["LinkedIn", "https://www.linkedin.com/in/rashmibaur", "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"],
    ["GitHub", "https://github.com/rashmibaur", "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3"],
  ];
  const st = document.createElement("style");
  st.textContent = ".rb-social{position:absolute;right:56px;top:50%;transform:translateY(-50%);display:flex;gap:14px}.rb-social a{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(17,17,17,.2);color:#756d6d;transition:background .2s,color .2s,border-color .2s}.rb-social a:hover{background:#111;color:#fff;border-color:#111}.rb-social svg{width:18px;height:18px;fill:currentColor}@media(max-width:700px){.rb-social{right:20px}}";
  document.head.appendChild(st);
  let n = 0;
  const iv = setInterval(() => {
    const foot = document.querySelector(".framer-15z5uop");
    if (foot && !foot.querySelector(".rb-social")) {
      if (getComputedStyle(foot).position === "static") foot.style.position = "relative";
      const d = document.createElement("div"); d.className = "rb-social";
      d.innerHTML = SOCIAL.map(([l, u, path]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${l}" title="${l}"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></a>`).join("");
      foot.appendChild(d);
    }
    if ((foot && foot.querySelector(".rb-social")) || ++n > 60) clearInterval(iv);
  }, 200);
})();
