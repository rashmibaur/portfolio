// plays each homepage card video while it is on screen (Framer's own trigger was not starting the self-hosted files)
const vids = () => [...document.querySelectorAll("#main video")];   // not video[muted]: when Framer rebuilds the page its new videos have no muted attribute, and they were being skipped
const onScreen = new WeakSet();
const play = (v) => { v.muted = true; v.play().catch(() => {}); };
const io = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { onScreen.add(v); play(v); } else { onScreen.delete(v); v.pause(); }
}), { threshold: 0.35 });
const seen = new WeakSet();
const scan = () => vids().forEach((v) => {
  if (seen.has(v)) return;
  seen.add(v);
  if (!v.poster && /pJK59eY7dfhDx1iZgfwIPutC6eU/.test(v.src)) v.poster = "/f/images/bias-ai-poster.webp";   // the only card video exported without a still picture
  v.addEventListener("emptied", () => { if (onScreen.has(v)) play(v); });   // Framer can swap the file address after playback has started, which stops the video
  io.observe(v);
});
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
  "farming-futures": ["Systems & Qualitative Data Story", "AgriTech & Sustainability", ["civic"]],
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
  "electoral-bonds": ["Campaign Finance", "Public Data", "Political Transparency", "Network Graphs"], "climate-vulnerability": ["ESG Analytics", "Climate Risk", "Social Protection", "Geospatial Analysis"],
  "farming-futures": ["Systems Thinking", "Qualitative Data", "Process Visualization", "Information Design"], "bosch": ["B2B Marketing Analytics", "Lead Tracking"],
  "kinetrack": ["Wearable UX", "Motion Sensor Telemetry"], "mbti": ["Generative Design", "Creative Coding"],
  "kapsy-ai": ["Video Feedback", "Mobile Practice Labs"], "philips": ["Root Cause Analytics", "Predictive Maintenance", "Asset Management", "Observability"],
};
const GROUPS = [["all", "All"], ["ai", "Enterprise AI & SaaS"], ["bi", "Business Intelligence (BI)"], ["civic", "Data Storytelling & Civic Tech"], ["iot", "Creative Tech & IoT"]];
const css = document.createElement("style");
css.textContent = `a[data-rb],a[data-rb]::after{border:0!important}a[data-rb]{border-radius:16px!important;padding:12px!important}a[href^="./"] [data-framer-name="Metro Media Holder"]{padding:0!important;border-radius:8px!important;overflow:hidden!important;background:transparent!important}a[href$="./kapsy-ai"] [data-framer-name="Metro Media Holder"],a[href$="./philips"] [data-framer-name="Metro Media Holder"]{background:#f3f3f1!important;position:relative}.rb-soon{visibility:visible!important;z-index:2;position:absolute;inset:0;display:grid;place-items:center;font:500 16px/1 "Instrument Sans",sans-serif;letter-spacing:.04em;color:rgba(17,17,17,.45)}a[href^="./"] [data-framer-name="Metro Media Holder"] .ticker-item *{border-radius:0!important}a[href^="./"] [data-framer-name="Metro Media Holder"]>div{border-radius:0!important}a[href^="./"] video{object-fit:cover!important;object-position:50% 50%!important;background:transparent!important}a[href$="./smart-bulb"]{display:none!important}a[href^="./"] [data-framer-name="Metro Media Holder"] ul{gap:0!important}a[href^="./"] [data-framer-name="Metro Media Holder"]{clip-path:inset(0 round 8px)}.framer-1feqy21{overflow:visible!important}.rb-tags{display:flex;flex-wrap:wrap;gap:6px}.rb-tags span{padding:5px 9px;border-radius:99px;border:1px solid rgba(17,17,17,.25);font:12px/1 Numans,sans-serif;color:rgba(17,17,17,.66);white-space:nowrap}.rb-tags span:first-child{background:rgba(17,17,17,.07);border-color:transparent;color:#333}a[href^="./"] [data-framer-name="Metro Work One Liner"]{display:none!important}.rb-niche{font:13px/1.4 "Instrument Sans",sans-serif;color:rgba(17,17,17,.66);white-space:nowrap}
a[data-box]{gap:14px!important}a[data-box] [data-framer-name="Metro Work Title"] h3{--framer-line-height:1.12em!important;line-height:1.12!important}
/* 2x2 and smaller, and anything one row tall: text only */
a:is([data-box="2x2"],[data-box$="x1"]) [data-framer-name="Metro Media Holder"]{display:none!important}a:is([data-box="2x2"],[data-box$="x1"]) [data-framer-name="Metro Work Copy"]{flex:1 1 0!important}
a:is([data-box="2x1"],[data-box="1x1"]) .rb-niche{display:none}a[data-box="2x2"] .rb-niche{font-size:12px}
a[data-box="2x2"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:19px!important;font-size:19px!important}a[data-box="1x1"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:13px!important;font-size:13px!important}
a[data-box="2x2"] .rb-tags{margin-top:auto}a[data-box="2x2"] .rb-tags{gap:5px}a[data-box="2x2"] .rb-tags span{font-size:11px;padding:4.5px 8px}
a:is([data-box="2x2"],[data-box$="x1"]){background:#f9ffdf!important}a:is([data-box="2x2"],[data-box$="x1"]) .rb-tags span:first-child{background:rgba(21,23,15,.09)}
/* cards bigger than 2x2: heading on one line; the longest one at each width sets the size */
a:is([data-box^="5"],[data-box^="3"]) [data-framer-name="Metro Work Title"] h3{white-space:nowrap!important}a[data-box^="5"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:20px!important;font-size:20px!important}a:is([data-box="3x3"],[data-box="3x1"]) [data-framer-name="Metro Work Title"] h3{--framer-font-size:16px!important;font-size:16px!important}a[data-box="3x2"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:14.5px!important;font-size:14.5px!important}
/* three-column cards: both tags on one line; the longest pair (Farming futures) sets the size */
a[data-box^="3"] .rb-tags{flex-wrap:nowrap;gap:4px}a[data-box^="3"] .rb-tags span{font-size:9.5px;letter-spacing:-.025em;padding:4px 5px}
a[data-box="3x2"][href$="./kenvue"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:13px!important;font-size:13px!important}a[data-box="3x2"]{gap:10px!important}a[data-box="3x2"] [data-framer-name="Metro Work Copy"]{gap:8px!important}
a[data-box="3x1"] [data-framer-name="Metro Work Copy"]{gap:6px!important;justify-content:space-between}a[data-box="2x1"] [data-framer-name="Metro Work Copy"]{gap:4px!important;justify-content:space-between}a[data-box="2x1"] [data-framer-name="Metro Work Title"] h3{--framer-font-size:14px!important;font-size:14px!important}a[data-box="2x1"] .rb-tags{gap:3px}a[data-box="2x1"] .rb-tags span{font-size:10px;padding:3px 7px}a[data-box="1x1"] [data-framer-name="Metro Work Copy"]{gap:3px!important;justify-content:space-between}a[data-box="1x1"] .rb-tags span{font-size:9px;letter-spacing:-.025em;padding:4px 6px}a[data-box="1x1"] .rb-tags span+span{display:none}
/* make the rounded corners visible on every video: crop the pale strip at the edge of the recordings, and tint the white recordings so they do not vanish into the white card */
a[data-rb] [data-framer-name="Metro Media Holder"] video{transform:scale(1.008)}a:is([href$="./kenvue"],[href$="./kinetrack"],[href$="./farming-futures"]) [data-framer-name="Metro Media Holder"],a:is([href$="./kenvue"],[href$="./kinetrack"],[href$="./farming-futures"]) [data-framer-name="Metro Media Holder"]>div{background:#f1f1ef!important}a:is([href$="./kenvue"],[href$="./kinetrack"],[href$="./farming-futures"]) [data-framer-name="Metro Media Holder"] video{mix-blend-mode:multiply}/* the phone sits a little left and low in its recording */a[data-box][href$="./kinetrack"] video{object-position:35% 50%!important;transform-origin:50% 100%}a[href$="./philips"] [data-framer-name="Metro Media Holder"] video{transform-origin:0 50%}
/* the added cards (Philips, Farming futures) have no Framer hover, so repeat it here */
a[data-slug]{transition:transform .2s,box-shadow .2s}a[data-slug]:hover{transform:translate(-4px,-4px)!important;box-shadow:4px 4px 0 0 rgba(0,0,0,.25)!important}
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
  (CFG?.tags[slug] || m.slice(0, 2)).forEach((x) => { const s = document.createElement("span"); s.textContent = BENTO[slug]?.[2] === 1 ? x.split(" & ")[0] : x; t.appendChild(s); });   // a one-column card only has room for the first half
  const n = document.createElement("div"); n.className = "rb-niche"; n.textContent = (CFG?.niche[slug] || NICHE[slug]).slice(0, BENTO[slug]?.[2] > 3 ? 4 : 2).join("\u2002\u00b7\u2002");
  holder.after(n, t);
}

const VIDEO = { "philips": ["/f/assets/philips-proto.mp4", "/f/images/philips-proto.webp"], "farming-futures": ["/f/assets/6C4Hq29JCHsoQWqS95QjjRoMEg.mp4", "/f/images/z4idOS0hHa3eGVD3HVW8mboRI.png"] };   // cards cloned from the template that play a video

const HIDDEN = ["kapsy-ai"];   // kept in the page and in the layout list, just not displayed. Remove a slug here to show it again

// who gets the phone and the iPad layout: the media queries on the two stylesheet links in index.html
const PHONE = matchMedia(document.querySelector('link[href*="phone.css"]').media), TABLET = matchMedia(document.querySelector('link[href*="tablet.css"]').media);

// ---- views: the same page with its own card order and hero text. /datastorytelling redirects to /?view=datastorytelling; the choice is kept for the tab so case-study back links stay in the view ----
const VIEW = (() => {
  let v = new URLSearchParams(location.search).get("view");
  try { if (v) sessionStorage.setItem("rb-view", v); else v = sessionStorage.getItem("rb-view"); } catch (e) {}
  return v === "default" ? null : v;
})();
const VIEWS = {
  datastorytelling: {
    layout: {   // same format as BENTO below
      "farming-futures": [1, 1, 5, 3], "women-in-politics": [6, 1, 3, 2], "mbti": [9, 1, 2, 2],
      "fx-story": [6, 3, 5, 3], "climate-vulnerability": [1, 4, 5, 3],
      "bias-ai": [6, 6, 3, 2], "metro": [9, 6, 2, 2],
      "shell": [1, 7, 2, 2], "electoral-bonds": [3, 7, 3, 2],
      "kenvue": [6, 8, 3, 2], "philips": [9, 8, 2, 2],
      "kinetrack": [1, 9, 3, 1], "bosch": [4, 9, 2, 1],
    },
    phone: ["fx-story", "climate-vulnerability", "farming-futures", "women-in-politics", "electoral-bonds", "bias-ai", "kenvue", "mbti", "philips", "metro", "shell", "bosch", "kinetrack"],   // order of the cards on phones (Notion project list, table 3)
    niche: { "metro": ["Trend Intelligence", "B2B SaaS"], "philips": ["Asset Management", "Observability"], "mbti": ["Creative Coding", "Algorithmic Art"] },   // pairs that fit a 2x2 card
    tags: { "bias-ai": ["Enterprise AI", "AI Infrastructure & Governance"] },   // the full category is too long for one line on a 3x2 card
    headline: ["Informati", "on"],   // "Information" in the 10 letter boxes of "Experience", so the animated headline keeps its element count
    pills: { "Prototyping": "Scrollytelling", "AI-first products": "Information design",
      "A few projects where product thinking, systems, and storytelling meet.": "A few projects where data, research, and visual storytelling meet." },   // the line under "Selected works"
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
    if (k && CFG.pills[k]) { set(n, CFG.pills[k]); p.style.setProperty("text-align", "center", "important"); }   // their boxes keep the width of the original text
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
const BENTO = CFG ? CFG.layout : {
  "bias-ai": [1, 1, 5, 4], "fx-story": [6, 1, 3, 2], "shell": [9, 1, 2, 2],
  "philips": [6, 3, 5, 3], "metro": [1, 5, 5, 3], "kenvue": [6, 6, 5, 4],
  "women-in-politics": [1, 8, 2, 2], "kinetrack": [3, 8, 3, 3], "climate-vulnerability": [1, 10, 2, 2],
  "farming-futures": [6, 10, 3, 2], "electoral-bonds": [9, 10, 2, 2],
  "bosch": [3, 11, 2, 1], "mbti": [5, 11, 1, 1],
};
// order of the cards on phones (Notion project list, table 2), used by css/phone.css. A view has its own order in VIEWS
const PHONE_ORDER = CFG ? CFG.phone : ["bias-ai", "philips", "kenvue", "metro", "shell", "bosch", "fx-story", "climate-vulnerability", "farming-futures", "women-in-politics", "electoral-bonds", "kinetrack", "mbti"];
// image-slider cards (a Framer ticker): find the media box and the strip that scrolls inside it
function slider(a) {
  const u = a.querySelector("ul.ticker, ul"), holder = a.querySelector("[data-framer-name='Metro Media Holder']");
  if (!u || !holder || a.querySelector("video")) return null;
  return { holder, t: u.parentElement };
}

function placeBento(g) {   // what each size shows is set in the CSS by data-box
  const gap = 10, cell = (g.clientWidth + gap) / 10 - gap;
  // iPads: cells narrower than on desktop get taller rows, so the text still fits
  Object.assign(g.style, { gridTemplateColumns: "repeat(10, minmax(0, 1fr))", gridTemplateRows: "none", gridAutoRows: (!TABLET.matches ? cell : cell < 75 ? 138 : cell < 98 ? 122 : Math.max(cell, 106)) + "px", gap: gap + "px" });
  Object.entries(BENTO).forEach(([slug, [x, y, w, h]], i) => {
    const a = cardOf(slug); if (!a) return;
    a.dataset.box = `${w}x${h}`;
    a.style.setProperty("--phone-order", PHONE_ORDER.indexOf(slug));
    Object.assign(a.style, { order: i, gridColumn: `${x} / span ${w}`, gridRow: `${y} / span ${h}`, height: "auto", minHeight: "0", alignSelf: "stretch" });
    const v = a.querySelector("video"), holder = v && v.closest("[data-framer-name='Metro Media Holder']");
    if (holder) {
      Object.assign(holder.style, { width: "100%", height: "auto", flex: "1 1 0", minHeight: "0", display: "flex", alignItems: "stretch" });
      Object.assign(v.parentElement.style, { width: "100%", height: "100%", flex: "none", aspectRatio: "auto" });
    }
  });
}

function fit() {
  const g = grid(); if (!g) return;
  placeBento(g);
  // image sliders: scale the strip so its height fills the media box, cropping the sides
  Object.keys(BENTO).forEach((slug) => {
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

function addCards() {
  const g = grid();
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
}

function init() {
  const ready = () => grid() && cardOf("smart-bulb"); if (!ready()) return false;
  const align = () => { if (!ready()) return; addCards(); Object.keys(META).forEach((slug) => { const a = cardOf(slug); if (a) decorate(a, slug); }); fit(); };   // decorate again on each pass: Framer can re-render a card after the first one and drop its tags
  align(); grow(); setTimeout(() => { align(); grow(); }, 600); [2000, 4500].forEach((ms) => setTimeout(align, ms));   // late re-fit: videos and images finish loading after the first passes and can change the box heights
  addEventListener("resize", () => setTimeout(align, 150));
  // on a slow load Framer can redraw the grid after these passes, which drops the added cards: put them back
  new MutationObserver(() => { if (ready() && !cardOf("philips")) { align(); grow(); } }).observe(document.body, { childList: true, subtree: true });
  return true;
}
let tries = 0; const iv = setInterval(() => { if (init() || ++tries > 80) clearInterval(iv); }, 150);

// "Selected works" opening: a semicircle that spreads into a full rectangle as the page scrolls, with the heading pinned mid-screen meanwhile.
// Framer's own version runs on a timer and changes height, so its styles are overridden here
(function opening() {
  const SHAPE = ".framer-1qutm3h-container", TEXT = ".framer-1vjolxy", HALF = 48;   // HALF: half the height of the heading block
  const st = document.createElement("style");
  st.textContent = `.framer-72rtr7{overflow:clip!important}
${SHAPE}{height:calc(var(--rb-r)/2 + var(--rb-run) + ${HALF}px + var(--rb-tail,90px))!important}
${SHAPE}>div{display:flow-root!important;align-content:normal!important;height:100%!important;padding:0!important;transform:none!important;opacity:1!important;border-radius:var(--rb-now) var(--rb-now) 0 0!important}
${TEXT}{position:sticky!important;top:calc(50vh - ${HALF}px)!important;margin-top:calc(var(--rb-r)/2 - ${HALF}px)!important;transform:translateY(150px)!important;opacity:0!important}
/* same rise as the hero paragraph: 150px, with its measured spring curve */
.rb-in ${TEXT}{transform:none!important;opacity:1!important;transition:transform 1.7s linear(0,.1 5.9%,.28 11.8%,.467 17.6%,.634 23.5%,.767 29.4%,.865 35.3%,.932 41.2%,.974 47.1%,1 53%,1.013 59%,1.013 76%,1.007 88%,1),opacity .9s linear(0,.103 11%,.277 22%,.467 33%,.634 44%,.767 56%,.865 67%,.932 78%,.974 89%,1)}
@media(prefers-reduced-motion:reduce){${TEXT}{transform:none!important;opacity:1!important;transition:none!important}}
.framer-tq3s6p{margin-top:-2px!important}
/* hero: greeting sits just above the headline, rotating text nearer the middle */
@media(min-width:1200px){.framer-h4lxoa{top:158px!important}.framer-6ov0ce-container{translate:-12vw 0}}`;   // the overlap hides the hairline between the two lime blocks
  document.head.appendChild(st);
  const phone = PHONE, root = document.documentElement, unit = (v) => Math.min(1, Math.max(0, v));
  let queued = false;
  function update() {
    queued = false;
    const el = document.querySelector(SHAPE); if (!el) return;
    const r = el.clientWidth / 2, run = Math.max(phone.matches ? 180 : 460, r * 0.64), lead = phone.matches ? 120 : 0;   // phones: a shorter section, so the spread starts a little earlier to stay smooth
    root.style.setProperty("--rb-r", r + "px"); root.style.setProperty("--rb-run", run + "px");
    const past = innerHeight / 2 - (el.getBoundingClientRect().top + r / 2);   // how far the semicircle's midpoint has moved above the middle of the screen
    root.style.setProperty("--rb-now", r * (1 - unit((past + lead) / (run * 0.9 + lead))) + "px");
    if (past > -60) root.classList.add("rb-in"); else if (past < -innerHeight / 2) root.classList.remove("rb-in");   // reset only once the text is off screen, so it can play again
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue);
  update();
})();

// phones and iPads: the hero's dotted background, redrawn for a finger. Framer's version (still used on desktop) is made for a mouse
// and stops as soon as a touch turns into a scroll. This one is a soft glow that trails the finger and fades out
(function phoneDots() {
  const on = () => PHONE.matches || (TABLET.matches && matchMedia("(pointer:coarse)").matches);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const GAP = 15, REACH = 100, PUSH = 6, TINT = 0.55;   // px, px, px, share of full purple at the centre
  let cv, x = 0, y = 0, tx = 0, ty = 0, touching = false, glow = 0, last = 0, raf = 0;
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  function draw(now) {
    raf = 0; if (!cv || !cv.isConnected) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight, c = cv.getContext("2d");
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    glow += ((touching ? 1 : 0) - glow) * (1 - Math.exp(-dt * (touching ? 7 : 3)));   // eases in, fades out slower
    const follow = 1 - Math.exp(-dt * 11); x += (tx - x) * follow; y += (ty - y) * follow;
    for (let j = GAP / 2; j < h + GAP; j += GAP) for (let i = GAP / 2; i < w + GAP; i += GAP) {
      const dx = i - x, dy = j - y, d = Math.hypot(dx, dy) || 1, t = Math.min(1, d / REACH), k = 1 - t;
      const e = k * k * (3 - 2 * k) * glow, push = 6.75 * t * k * k * PUSH * glow;   // the push is zero under the finger and at the edge, so no hole opens
      c.beginPath(); c.arc(i + dx / d * push, j + dy / d * push, 2 + e * 1.3, 0, 7);
      c.fillStyle = `rgba(${244 - 38 * e * TINT}, ${244 * (1 - e * TINT)}, ${250 + 5 * e * TINT}, ${0.68 + 0.2 * e})`; c.fill();
      if (e < 0.2) { c.strokeStyle = `rgba(190,190,210,${0.22 * (1 - e * 5)})`; c.lineWidth = 0.6; c.stroke(); }
    }
    if (touching || glow > 0.005) raf = requestAnimationFrame(draw); else glow = 0;
  }
  function mount() {   // also puts the canvas back if Framer redraws the section
    const hero = document.querySelector(".framer-1qr52cw");
    if (!on()) { if (cv) cv.remove(); cv = null; return; }
    if (!hero || (cv && cv.parentElement === hero)) return;
    if (!cv) { cv = document.createElement("canvas"); cv.className = "rb-dots"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0"; ro.observe(cv); }
    hero.prepend(cv); kick();
  }
  const ro = new ResizeObserver(kick);
  const touch = (e) => {
    if (!cv || !e.target.closest || !e.target.closest(".framer-1qr52cw")) return;
    const t = e.touches[0], r = cv.getBoundingClientRect(); tx = t.clientX - r.left; ty = t.clientY - r.top; touching = true;
    if (glow < 0.05) { x = tx; y = ty; }   // a fresh touch starts under the finger instead of sliding over from the last one
    kick();
  };
  const end = () => { touching = false; };
  // touch events, not pointer events: they keep coming while the page scrolls under the finger
  addEventListener("touchstart", touch, { passive: true }); addEventListener("touchmove", touch, { passive: true });
  addEventListener("touchend", end); addEventListener("touchcancel", end);
  [PHONE, TABLET].forEach((q) => q.addEventListener("change", mount));
  mount(); [600, 2000, 4500].forEach((ms) => setTimeout(mount, ms));
})();

// iPads: a tap on the "What I do" tags spreads them out, as hovering does on desktop; a tap anywhere else gathers them again.
// Framer listens for the mouse, so pass the touch on as one
document.addEventListener("touchend", (e) => {
  const deck = TABLET.matches && document.querySelector("#main .framer-7w3iqi-container .framer-2neFJ > div"); if (!deck) return;
  const inside = deck.parentElement.contains(e.target);
  deck.dispatchEvent(new MouseEvent(inside ? "mouseover" : "mouseout", { bubbles: true, relatedTarget: document.body }));
}, { passive: true });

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
