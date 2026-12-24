// Interactive stakeholder map: circles (icon + text stuck to them) are draggable, connections follow.
const view = document.getElementById('view');
const world = document.getElementById('world');
const edgesSvg = document.getElementById('edges');
const nodesEl = document.getElementById('nodes');
const NS = 'http://www.w3.org/2000/svg';

let nodes = [], edges = [], statics = [], mains = [];
const ringsSvg = document.getElementById('rings');
let zoom = 1, panX = 0, panY = 0, sel = -1;
let bounds = { x0: 0, y0: 0, x1: 1, y1: 1 };

const STATIC = /[?&]static/.test(location.search);
if (STATIC) document.documentElement.classList.add('static');
let staticLayout = {}; // the arrangement made in the interactive artifact
const boot = hot => (STATIC ? fetch('layout.json').then(r => r.json()).then(l => { staticLayout = l; }).catch(() => {}) : Promise.resolve()).then(() => fetch('data.json')).then(r => r.json()).then(d => {
  hotData = hot || {};
  init(d);
  // keep the layout when a republish reloads the page
  window.claude?.hot?.snapshot?.(() => ({ layout: layoutObj() }));
});
if (!STATIC && window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot({});

// label -> extra drop (px) below the icon, so follow-on lines stack under each other
const PIN = {
  '*lending money from money lenders\n10-15k per acre': [1932.3, 2020.8, 1], // wavy-hand icon
  '*considered MSP ragi': [1748.7, 1699.7, 0], // corn icon
  '*consumer health consciusness': [1748.7, 1699.7, 0],
  '*owns storage space at home': [1858.7, 1917.9, 0], // barn icon
  '*does not take loans': [997.6, 1838.9, 1], // under the money-plant icon
  '*rents \na tractor': [1367.4, 1945.7, 0], // tractor icon above it
  '*input cost\n2,00,000/acre': [845.1, 1946.2, 0], // cash-in-hand icon
  'KAMAL': [876.8, 2549.3, 0], 'farmer / goat herder': [876.8, 2549.3, 0], // Kamal's own circle, not the goat icon beside it
  'farm labourer': [1217.1, 2755.4, 0], // heading travels with Appan
  // the column of icons with their text below (children, pay, MNREGA, debt, crop failure) and the old-age parents
  "*gender based pay discrimination": [964.4, 3198.7, 0],
  "*long hours, low pay": [964.4, 3364.8, 0],
  "*1 lakh debt": [960.4, 3511, 0],
  "*crop failure": [958.7, 3647.4, 0],
  "child I": [968, 3074.5, 0],
  "child II": [874, 3074.5, 0],
  "old-age parents\n*also labourers": [721.5, 3057.5, 0],
  "kupendra’s wife": [1603.5, 3157.5, 0], // the icon directly above, not the neighbour
  "brother’s": [701, 2490.5, 0], // label of the four brother icons
  'RETAIL SHOPS': [2946.5, 3158.5, 0], // the shop icon's own title
  '*lends equipment': [2179.5, 3172.5, 0], // belongs to the pill icon left of managing director
  '*certification': [2383.5, 3331, 0], // belongs to the FSSAI circle above it
  'NGO': [3072, 1946, 0], 'JANAPARA': [3072, 1946, 0], // NGO icon's own title
  'requires financial resources for education': [1558.7, 1609.4, 1]
};
// moved positions are kept in this browser so they survive a reload (best effort: storage may be unavailable)
const KEY = 'ff-layout-v1';
const loadSaved = () => { if (STATIC) return staticLayout; try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
let hotData = {}; // state handed back by the page host when a new version of the artifact reloads the page
function layoutObj() {
  const n = {}, t = {};
  nodes.forEach(nd => {
    if (nd.ox !== nd.bx || nd.oy !== nd.by) n[nd.i] = [nd.ox, nd.oy];
    const tt = (nd.txt || []).map(e => [e._ox || 0, e._oy || 0]);
    if (tt.some(p => p[0] || p[1])) t[nd.i] = tt;
  });
  return { v: 6, n, t, x: edges.flatMap((e, i) => (e.dead && !e.user ? [i] : [])), u: liveUser().map(e => [serEnd(e.f), serEnd(e.g), e.bend ?? null, e.pts && e.pts.length ? e.pts.map(w => [+w.x.toFixed(1), +w.y.toFixed(1), +(w.r || 0).toFixed(1)]) : null]), b: edges.flatMap((e, i) => (!e.user && e.bend != null ? [[i, +e.bend.toFixed(1)]] : [])), a: textAligns(), s: textEdits(), q: staticState() };
}
function staticState() { // labels that belong to no circle (the quote, headings): offset, wording, alignment
  const q = {};
  statics.forEach(e => {
    const o = [e._ox || 0, e._oy || 0, e.textContent !== e._t0 ? e.textContent : null, e._ta0 !== undefined && e.style.textAlign !== e._ta0 ? e.style.textAlign : null];
    if (o.some(Boolean)) q[e._id] = o;
  });
  return q;
}
function textEdits() { // labels whose wording was changed
  const s = {};
  nodes.forEach(n => { const t = (n.txt || []).map(e => (e._t0 !== undefined && e.textContent !== e._t0 ? e.textContent : null)); if (t.some(v => v !== null)) s[n.i] = t; });
  return s;
}
function textAligns() {
  const a = {};
  nodes.forEach(n => { const t = (n.txt || []).map(e => (e._ta0 !== undefined && e.style.textAlign !== e._ta0 ? e.style.textAlign : '')); if (t.some(Boolean)) a[n.i] = t; });
  return a;
}
function saveLayout() {
  try { localStorage.setItem(KEY, JSON.stringify(layoutObj())); } catch (e) { /* storage may be blocked in the viewer */ }
}

// ---- multi-select: ⌘/shift-click or ⌘/shift-drag a box to select; right-click to align
const MAXGAP = 60; // furthest a label may sit from its circle's edge (px at 100% zoom)
const msel = new Set();
// everything that travels with a circle: the selection and a main node's rings
// circles that sit together as one unit (Kamal and his goat): either one drags/highlights the other
const COMPANIONS = [[100, 105], ...[[96, 97], [96, 98], [96, 99], [97, 98], [97, 99], [98, 99]]]; // Kamal + goat; the four brothers (the old-age pair moves separately so their spacing can be adjusted)
const companionsOf = i => COMPANIONS.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));
function travelSet(list) {
  const set = new Map();
  const add = n => {
    if (set.has(n)) return;
    set.set(n, [n.ox, n.oy]);
    (n.members || []).forEach(add);
    companionsOf(n.i).forEach(j => add(nodes[j]));
    (CHILDREN[n.i] || []).forEach(j => add(nodes[j]));
  };
  list.forEach(add);
  return [...set].map(([n, p]) => [n, p[0], p[1]]);
}
// line the selected circles' left (axis 'x') or top ('y') edges up with the furthest one; their rings/members/group-mates follow
function alignSel(axis) {
  const sel = [...msel].map(i => nodes[i]);
  const edge = n => (axis === 'x' ? n.cx + n.ox - n.r : n.cy + n.oy - n.r);
  const target = Math.min(...sel.map(edge)), delta = new Map();
  sel.forEach(n => delta.set(n, target - edge(n)));
  sel.forEach(n => travelSet([n]).forEach(([m]) => { if (!delta.has(m)) delta.set(m, delta.get(n)); }));
  delta.forEach((d, m) => {
    if (axis === 'x') m.ox += d; else m.oy += d;
    m.el.style.transform = `translate(${m.ox}px,${m.oy}px)`;
    if (m.ring) m.ring.setAttribute('transform', `translate(${m.ox},${m.oy})`);
  });
  edges.forEach(e => !e.dead && drawEdge(e));
  drawPanels(); saveLayout();
}
// grey rounded backdrops that wrap a cluster of circles and their labels; they resize as the circles move
// and dragging the backdrop moves the whole cluster
const PANELS = [
  [14, 15, 16],              // "financial support in forms of loans": farmers, home-makers, self employment
  [148, 146, 145, 147, 144], // politics, ASHA disconnection, missing data, accountability, micro credits
  [149, 150, 152, 151],      // loans: collecting, delay, apex banks, smaller businesses
  [19, 20, 21, 22],          // labour income, sustainable farming, credit system, empowering farmers
  [138, 139, 140, 142],      // funding, advisory, Govt. stakeholders, decision making
  [133, 131, 132],           // information, water solution, toolkits
  [104, 134, 136, 137],     // compost vs manure, bullocks, crop surveillance, DIY
  [81, 82, 83, 85, 86, 87, 88],  // sell on credit, rent equipment, pesticides, transport, information, agritech
  [77, 78, 79, 80, 89],      // owns land, grows ragi, no internet, biometric, telugu
  [162, 163, 29, 164, 165, 166, 114, 115], // shopkeepers, farmers, account keepers, commissions
  [6, 4, 5],                 // market information, domain knowledge, reliability
  [184, 185, 183],           // job role: raitha shakti groups, networking, insurance
  [1, 2],                    // buys poor quality goods, storage transportation
  [106, 108, 107]            // in favour of corporates, large farmers, money lending for farmers
];
// each person/group circle drags its panel and satellite icons along; dragging a panel drags its circle; dragging an icon inside moves only that icon
const HEADS = { 0: 23, 1: 178, 2: 177, 3: 155, 4: 158, 5: 156, 11: 176, 13: 109, 6: 157, 7: 0, 8: 169, 9: 170, 10: 173, 12: 7 };
const CHILDREN = {}; // head circle -> circles that follow it
Object.entries(HEADS).forEach(([p, h]) => (CHILDREN[h] = (CHILDREN[h] || []).concat(PANELS[p])));
CHILDREN[157].push(143); CHILDREN[173].push(160); // 'sharing crop with friends'; 'well networked'
function panelBox(pi) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const grow = (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); };
  PANELS[pi].forEach(i => {
    const n = nodes[i];
    grow(n.cx + n.ox - n.r, n.cy + n.oy - n.r, 2 * n.r, 2 * n.r);
    // labels sitting wholly to the left of the circle belong to something else (e.g. the NGO JANAPARA title)
    (n.txt || []).forEach(el => { const b = labelBox(el); if (b[0] + b[2] > n.cx + n.ox) grow(...b); });
  });
  const p = 20;
  return [x0 - p, y0 - p, x1 - x0 + 2 * p, y1 - y0 + 2 * p];
}
function drawPanels() {
  let svg = document.getElementById('panels');
  if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.id = 'panels'; world.insertBefore(svg, edgesSvg); }
  svg.innerHTML = PANELS.map((ids, pi) => {
    const [x, y, w, h] = panelBox(pi);
    return `<rect class="pn" data-p="${pi}" x="${x}" y="${y}" width="${w}" height="${h}" rx="32"/>`;
  }).join('');
}
function setSel(ids) { msel.clear(); ids.forEach(i => msel.add(i)); nodes.forEach(n => n.el.classList.toggle('ms', msel.has(n.i))); }

const BELOW = new Map([['*cow dung manuer', 0], ['takes compost from NGO', 0], ['*labour cost\n300 / labour', 0], ['10 - 15 labours', 46]]);

function init(d) {
  const lastA = {}; // node each label was attached to, by label text
  // ---- nodes (circle + icon + attached text)
  nodes = d.c.map((c, i) => ({ i, cx: c[0], cy: c[1], r: c[2], ic: c[3], ox: 0, oy: 0, bx: 0, by: 0, el: null, nb: new Set() }));
  d.t.forEach(t => {
    let [str, x, y, w, h, fs, f, col, al, lh, up] = t;
    // full bank name goes on the next line under the bank's own label ("local co-op bank")
    if (str.startsWith('kaiwara')) { x = 2903; y = 1329; w = 125; }
    // stick the label to the circle it belongs to: smallest gap, ties broken by closeness of centres
    let a = -1, bs = 130;
    nodes.forEach(n => {
      const gx = Math.max(n.cx - n.r - (x + w), x - (n.cx + n.r), 0), gy = Math.max(n.cy - n.r - (y + h), y - (n.cy + n.r), 0);
      const sc = Math.hypot(gx, gy) + 0.05 * Math.hypot(x + w / 2 - n.cx, y + h / 2 - n.cy);
      if (sc < bs) { bs = sc; a = n.i; }
    });
    // "suresh's daughter" goes on the line under "RASHI" and sticks to the same icon
    if (str.includes('daughter') && lastA.RASHI !== undefined) { a = lastA.RASHI; x = 1994 + 49 / 2 - w / 2; y = 1713 + 20 + 2; al = 'C'; }
    lastA[str] = a;
    // labels pinned to a specific icon (by the icon circle's position); 'below' also centres them under it
    const pin = PIN[str];
    if (pin && Math.hypot(x + w / 2 - pin[0], y - pin[1]) < 300) { // (same wording can appear elsewhere, so the label must really sit near that icon)
      const k = nodes.findIndex(n => Math.abs(n.cx - pin[0]) < 2 && Math.abs(n.cy - pin[1]) < 2);
      if (k >= 0) { a = k; if (pin[2]) { const n = nodes[k]; x = n.cx - w / 2; y = n.cy + n.r + 8; al = 'C'; } }
    }
    // the second "agriculture labour" is Venkatlaxman Amma's own subtitle
    if (str === 'agriculture labour' && Math.abs(x + w / 2 - 1213.5) < 200 && y > 3250 && y < 3420) a = nodes.findIndex(n => Math.abs(n.cx - 1213.5) < 2 && Math.abs(n.cy - 3193.5) < 2);
    // these labels sit centred below their icon instead of beside it
    if (a >= 0 && BELOW.has(str)) { const n = nodes[a]; x = n.cx - w / 2; y = n.cy + n.r + 8 + BELOW.get(str); al = 'C'; }
    if (/sell the ragi/i.test(str)) a = -1; // the quote belongs to no circle
    const el = document.createElement('div');
    el.className = 'tx f-' + f + (a < 0 ? ' st' : '');
    el.textContent = el._t0 = str.replace(/\*/g, ''); // asterisks in the source are dropped
    const ww = w * 1.12;
    const left = al === 'C' ? x - (ww - w) / 2 : al === 'R' ? x - (ww - w) : x;
    el.style.cssText = `width:${ww}px;font-size:${fs}px;color:${col};text-align:${{ L: 'left', C: 'center', R: 'right' }[al]};` +
      (lh ? `line-height:${lh}px;` : '') + (up ? 'text-transform:uppercase;' : '');
    // the full name of the co-op bank belongs with the bank's own label
    if (str.startsWith('kaiwara')) a = nodes.findIndex(n => Math.abs(n.cx - 2969.5) < 2 && Math.abs(n.cy - 1232.5) < 2);
    if (str === 'dependency on informal lending') el.style.display = 'none'; // deleted by the user (kept in the list so saved layouts keep their indexes)
    el._id = labelEls.length; labelEls.push(el); el._n = a; // labels can be connector ends too
    if (a >= 0) {
      const n = nodes[a];
      el.style.left = (left - (n.cx - n.r)) + 'px';
      el.style.top = (y - (n.cy - n.r)) + 'px';
      (n.txt = n.txt || []).push(el);
    } else {
      el.style.left = left + 'px';
      el.style.top = y + 'px';
      statics.push(el);
    }
    bounds.x0 = Math.min(bounds.x0 || 1e9, x); bounds.y0 = Math.min(bounds.y0 || 1e9, y);
    bounds.x1 = Math.max(bounds.x1, x + w); bounds.y1 = Math.max(bounds.y1, y + h);
  });
  // bigger circles go underneath smaller ones
  [...nodes].sort((p, q) => q.r - p.r).forEach(n => {
    const el = document.createElement('div');
    el.className = 'n';
    el.style.cssText = `left:${n.cx - n.r}px;top:${n.cy - n.r}px;width:${2 * n.r}px;height:${2 * n.r}px`;
    if (n.ic) {
      const P = 6; // some icons draw a few px outside their layer box, so crop a little wider
      n.ic = [n.ic[0] - P, n.ic[1] - P, n.ic[2] + 2 * P, n.ic[3] + 2 * P];
      const ic = document.createElement('div');
      ic.className = 'ic';
      ic.style.cssText = `left:${n.ic[0] - (n.cx - n.r)}px;top:${n.ic[1] - (n.cy - n.r)}px;width:${n.ic[2]}px;height:${n.ic[3]}px;background-position:${-n.ic[0]}px ${-n.ic[1]}px`;
      el.appendChild(ic);
    }
    (n.txt || []).forEach(t => el.appendChild(t));
    n.el = el;
    el.dataset.i = n.i;
    nodesEl.appendChild(el);
    bounds.x0 = Math.min(bounds.x0, n.cx - n.r); bounds.y0 = Math.min(bounds.y0, n.cy - n.r);
    bounds.x1 = Math.max(bounds.x1, n.cx + n.r); bounds.y1 = Math.max(bounds.y1, n.cy + n.r);
  });
  statics.forEach(t => nodesEl.appendChild(t));

  // ---- main nodes get two concentric circles (inner disc + dashed ring); nearby nodes are placed on them and stick to them
  const CAP = { 141: 400, 167: 390, 174: 520, 175: 0, 180: 0, 179: 0, 176: 0, 169: 0 }; // reach of each main node's surroundings
  const FIXED = { 175: [13, 153, 3], 180: [25, 18], 179: [11, 17, 10, 9, 12], 176: [159, 8], 169: [110, 27, 26, 30, 28, 113, 112, 111] }; // 169 = Venkatlaxman Amma: old-age parents, crop failure, debt, MNREGA, pay gap, children // hand-made rings: Laxmi (home maker, "no capital to invest", truck) and Gram Sabha (computer training, english vocational training)
  mains = nodes.filter(n => CAP[n.i] !== undefined);
  mains.forEach(m => { m.members = []; m.cap = CAP[m.i]; m.fixed = !!FIXED[m.i]; });
  nodes.forEach(n => {
    if (n.r >= 100 || CAP[n.i] !== undefined) return;
    const fm = mains.find(m => (FIXED[m.i] || []).includes(n.i));
    let best = fm || null, bd = fm ? Math.hypot(n.cx - fm.cx, n.cy - fm.cy) : 1e9;
    if (!fm) mains.forEach(m => { if (FIXED[m.i]) return; const dd = Math.hypot(n.cx - m.cx, n.cy - m.cy); if (dd < bd) { bd = dd; best = m; } });
    if (best && (fm || bd <= best.cap)) { n.d = bd; n.ang = Math.atan2(n.cy - best.cy, n.cx - best.cx); best.members.push(n); n.main = best; }
  });
  Object.entries(FIXED).forEach(([mi, ids]) => ids.forEach((id, k) => { nodes[id].ang = (+mi === 169 ? [170, 198.6, 227, 253, 269, 296, 325, 354][k] : // the old-age pair (4th, 5th) sits close together as in the original
      +mi === 179 ? -130 + 30 * k : +mi === 176 ? -160 + 45 * k : -140 + 50 * k) * Math.PI / 180; })); // spread over the top of Laxmi's ring
  // labels of ring icons go on the outer side so they stay off the centre circle (Gram Sabha, Shweta)
  [[25, 'left'], [18, 'above'], [8, 'above'], [110, 'left'], [27, 'left'], [26, 'left'], [113, 'right'], [112, 'right'], [111, 'right']].forEach(([id, side]) => (nodes[id].txt || []).forEach(el => {
    if (el.textContent === 'MNREGA') return; // that text is the circle's own icon
    const n = nodes[id], w = el.offsetWidth, h = el.offsetHeight;
    if (side === 'above') { el.style.left = (n.r - w / 2) + 'px'; el.style.top = (-h - 6) + 'px'; el.style.textAlign = 'center'; }
    else if (side === 'right') { el.style.left = (2 * n.r + 8) + 'px'; el.style.top = (n.r - h / 2) + 'px'; el.style.textAlign = 'left'; }
    else { el.style.left = (-w - 8) + 'px'; el.style.top = (n.r - h / 2) + 'px'; el.style.textAlign = 'right'; }
  }));
  const NS0 = 'http://www.w3.org/2000/svg';
  mains.forEach(m => {
    // smaller rings; the nearest ~45% of surrounding nodes (by distance in the Figma layout) go on the inner circle
    m.Ri = m.i === 180 ? m.r + 95 : m.i === 169 ? m.r + 150 : m.r + 100; // Gram Sabha's disc is smaller so it stays clear of the bore well and tractor
    m.Ro = FIXED[m.i] ? m.Ri : Math.max(m.Ri + 130, 0.8 * m.cap);
    const byD = [...m.members].sort((a, b) => a.d - b.d), nIn = FIXED[m.i] ? byD.length : Math.ceil(byD.length * 0.45);
    [[byD.slice(0, nIn), m.Ri], [byD.slice(nIn), m.Ro]].forEach(([list, R]) => {
      list.sort((a, b) => a.ang - b.ang);
      const k = list.length; if (!k) return;
      if (m.i === 169) return list.forEach(n => { n.bx = m.cx + R * Math.cos(n.ang) - n.cx; n.by = m.cy + R * Math.sin(n.ang) - n.cy; n.ox = n.bx; n.oy = n.by; }); // keep the hand-set spacing
      const gap = Math.min(2 * Math.asin(Math.min(1, 130 / (2 * R))), 6.2 / k);
      for (let it = 0; it < 80; it++) for (let j = 0; j < k; j++) {
        const a = list[j], b = list[(j + 1) % k];
        let df = b.ang - a.ang; if (j === k - 1) df += 2 * Math.PI;
        if (k > 1 && df < gap) { const p = (gap - df) / 2; a.ang -= p; b.ang += p; }
      }
      list.forEach(n => { n.bx = m.cx + R * Math.cos(n.ang) - n.cx; n.by = m.cy + R * Math.sin(n.ang) - n.cy; n.ox = n.bx; n.oy = n.by; });
    });
    const g = document.createElementNS(NS0, 'g');
    g.innerHTML = `<circle cx="${m.cx}" cy="${m.cy}" r="${m.Ri}" fill="#e6e2d8"/><circle cx="${m.cx}" cy="${m.cy}" r="${m.Ro}" fill="none" class="ro" data-m="${m.i}"${FIXED[m.i] ? ' style="stroke:none"' : ''}/>`;
    ringsSvg.appendChild(g); m.ring = g;
    bounds.x0 = Math.min(bounds.x0, m.cx - m.Ro - 60); bounds.y0 = Math.min(bounds.y0, m.cy - m.Ro - 60);
    bounds.x1 = Math.max(bounds.x1, m.cx + m.Ro + 60); bounds.y1 = Math.max(bounds.y1, m.cy + m.Ro + 60);
  });
  // ring items of other main nodes (Suresh's bore well, tractor) that land on Gram Sabha's grey disc slide along their own ring until clear
  { const g = nodes[180];
    nodes.forEach(n => {
      const m = n.main;
      if (!m || m === g || n.r >= 100) return;
      const clear = (x, y) => Math.hypot(x - g.cx, y - g.cy) >= g.Ri + n.r + 14;
      const R = Math.hypot(n.cx + n.ox - m.cx, n.cy + n.oy - m.cy), a0 = Math.atan2(n.cy + n.oy - m.cy, n.cx + n.ox - m.cx);
      if (clear(n.cx + n.ox, n.cy + n.oy)) return;
      for (let st = 1; st <= 60; st++) for (const sg of [1, -1]) {
        const a = a0 + sg * st * 0.03, x = m.cx + R * Math.cos(a), y = m.cy + R * Math.sin(a);
        if (clear(x, y)) { n.ox = n.bx = x - n.cx; n.oy = n.by = y - n.cy; return; }
      }
    }); }
  const saved = hotData.layout || loadSaved(); // put back anything the user moved earlier
  // the three icons on Laxmi's new ring ignore positions saved before the ring existed
  // icons on a ring that was added after the saved layout was written start on that ring (layout version in which each ring appeared)
  const RINGV = { 175: 2, 180: 3, 179: 4, 176: 5, 169: 6 };
  const fresh = new Set(Object.entries(RINGV).filter(([, v]) => v > (saved.v || 0)).flatMap(([m]) => FIXED[m]));
  Object.entries(saved.n || {}).forEach(([i, p]) => { if (nodes[i] && !fresh.has(+i)) { nodes[i].ox = p[0]; nodes[i].oy = p[1]; } });
  Object.entries(saved.t || {}).forEach(([i, tt]) => nodes[i] && !fresh.has(+i) && (nodes[i].txt || []).forEach((e, k) => {
    if (tt[k]) { e._ox = tt[k][0]; e._oy = tt[k][1]; e.style.transform = `translate(${e._ox}px,${e._oy}px)`; }
  }));
  Object.entries(saved.s || {}).forEach(([i, ss]) => nodes[i] && (nodes[i].txt || []).forEach((e, k) => { if (typeof ss[k] === 'string') e.textContent = ss[k]; }));
  Object.entries(saved.q || {}).forEach(([id, o]) => {
    const e = labelEls[id]; if (!e || e._n >= 0) return;
    if (o[0] || o[1]) { e._ox = o[0]; e._oy = o[1]; e.style.transform = `translate(${o[0]}px,${o[1]}px)`; }
    if (typeof o[2] === 'string') e.textContent = o[2];
    if (o[3]) { e._ta0 = e.style.textAlign; e.style.textAlign = o[3]; }
  });
  Object.entries(saved.a || {}).forEach(([i, aa]) => nodes[i] && !fresh.has(+i) && (nodes[i].txt || []).forEach((e, k) => { if (aa[k]) { e._ta0 = e.style.textAlign; e.style.textAlign = aa[k]; } }));
  mains.filter(m => FIXED[m.i]).forEach(m => m.members.forEach(n => { // follow the ring if Laxmi was moved
    if (fresh.has(n.i) || !(saved.n && saved.n[n.i])) { n.ox = n.bx + m.ox; n.oy = n.by + m.oy; }
  }));
  mains.forEach(m => { if (m.ox || m.oy) m.ring.setAttribute('transform', `translate(${m.ox},${m.oy})`); });
  nodes.forEach(n => { if (n.ox || n.oy) n.el.style.transform = `translate(${n.ox}px,${n.oy}px)`; });

  // ---- edges: every sub-path is one connection, ends snap to the nearest circle
  const near = (x, y) => {
    let best = -1, bs = 1e9;
    nodes.forEach(n => { const s = Math.max(0, Math.hypot(x - n.cx, y - n.cy) - n.r); if (s < bs || (s === bs && n.r < nodes[best].r)) { bs = s; best = n.i; } });
    return bs <= 70 ? best : -1;
  };
  // extra connections added by hand: [from circle centre, to circle centre]
  const LAXMI = [2052.5, 1485.5];
  [[[1778.5, 1214.5], LAXMI], // "no capital to invest" -> Laxmi
   [[1780.5, 1341], LAXMI]    // "home maker" -> Laxmi
  ].forEach(([p, q]) => {
    const A = nodes.find(n => Math.abs(n.cx - p[0]) < 2 && Math.abs(n.cy - p[1]) < 2);
    const B = nodes.find(n => Math.abs(n.cx - q[0]) < 2 && Math.abs(n.cy - q[1]) < 2);
    if (!A || !B) return;
    const L = Math.hypot(B.cx - A.cx, B.cy - A.cy), ux = (B.cx - A.cx) / L, uy = (B.cy - A.cy) / L;
    d.e.push({ subs: [`M ${A.cx + ux * A.r} ${A.cy + uy * A.r} L ${B.cx - ux * B.r} ${B.cy - uy * B.r}`] });
  });
  d.e.forEach(v => v.subs.forEach(sd => {
    const toks = sd.match(/[MLCQZ]|-?\d*\.?\d+/g);
    const segs = []; let cur = null;
    toks.forEach(t => { if (/[MLCQZ]/.test(t)) { cur = { c: t, p: [] }; segs.push(cur); } else cur.p.push(+t); });
    const first = segs[0].p, last = segs.filter(s => s.p.length).pop().p;
    const S = [first[0], first[1]], E = [last[last.length - 2], last[last.length - 1]];
    if (Math.hypot(E[0] - S[0], E[1] - S[1]) < 5) return; // degenerate loop
    const a = near(S[0], S[1]), b = near(E[0], E[1]);
    const [path, hit] = mkPaths();
    // same style as the Figma lines: colour, weight and 18/18 dashes (scaled up a little when zoomed out so they stay visible)
    // every connector uses the same style as the dashed outer rings (see #rings .ro in style.css)
    path.style.stroke = '#8d897f';
    const e = { segs, S, E, a, b, path, hit };
    edges.push(e);
    if (a >= 0) nodes[a].nb.add(b >= 0 ? b : -1);
    if (b >= 0) nodes[b].nb.add(a >= 0 ? a : -1);
    drawEdge(e);
  }));

    nOrig = edges.length;
  (saved.x || []).forEach(id => edges[id] && setDead(edges[id], true));
  const made = [];
  const refEdge = id => (id < nOrig ? edges[id] : made[id - nOrig]);
  const desEnd = x => (typeof x === 'number' ? { n: x, k: -1 } : x[0] === 'z' ? (zone(x[1]) ? { z: x[1], k: x[2] } : null) : x[0] === 'e' ? (refEdge(x[1]) ? { e: refEdge(x[1]), t: x[2] } : null) : { n: x[0], k: x[1] });
  (saved.b || []).forEach(([i, v]) => edges[i] && setBend(edges[i], v));
  (saved.u || []).forEach(([f, g, bd, pp]) => {
    const F = desEnd(f), G = desEnd(g);
    if (F && G && (F.e || F.z !== undefined || nodes[F.n]) && (G.e || G.z !== undefined || nodes[G.n])) { const ne = addUserEdge(F, G, pp ? pp.map(([x, y, r]) => ({ x, y, r })) : []); if (bd != null) setBend(ne, bd); made.push(ne); }
  });
  rebuildNb();
  if (document.fonts) document.fonts.ready.then(() => { edges.forEach(e => e.user && !e.dead && drawEdge(e)); drawPanels(); }); // label boxes change when fonts load

  if (STATIC) { // the saved arrangement moves things, so measure what is really on the canvas
    drawPanels();
    const rs = [...world.querySelectorAll('.n,.tx,#panels rect')].filter(e => e.offsetParent !== null || e.tagName === 'rect').map(e => e.getBoundingClientRect());
    const eb = edgesSvg.getBBox(); rs.push({ left: eb.x, top: eb.y, right: eb.x + eb.width, bottom: eb.y + eb.height });
    rs.forEach(r => { bounds.x0 = Math.min(bounds.x0, r.left); bounds.y0 = Math.min(bounds.y0, r.top); bounds.x1 = Math.max(bounds.x1, r.right); bounds.y1 = Math.max(bounds.y1, r.bottom); });
  }
  { // the frame: 1440 wide (a web page width) and 8000 long, starting just above the diagram, so there is room to scroll down; items may stick out of it
    const pad = 160, W = 1440, H = STATIC ? bounds.y1 - bounds.y0 + 2 * pad : 8000, fr = document.createElement('div'); fr.id = 'frame';
    fr.style.cssText = `left:${(bounds.x0 + bounds.x1) / 2 - W / 2}px;top:${bounds.y0 - pad}px;width:${W}px;height:${H}px`;
    world.insertBefore(fr, world.firstChild);
  }
  if (STATIC) { const m = 120; bounds.x0 -= m; bounds.y0 -= m; bounds.x1 += m; bounds.y1 += m; } // room for the panels that stick out past the circles
  fitView();
  drawPanels();
  if (!STATIC) bind();
  else { // read-only embed: a click on a circle lights it, its ring items and its connections; click anywhere else to clear
    const hl = i => {
      select(i); edges.forEach(e => e.path.classList.remove('sel', 'dim'));
      if (i < 0) return;
      const es = edges.filter(e => !e.dead && (e.a === i || e.b === i)), on = litSet(i);
      es.forEach(e => { on.add(e.a); on.add(e.b); });
      nodes.forEach(n => n.el.classList.toggle('dim', !on.has(n.i)));
      edges.forEach(e => { const m = es.includes(e); e.path.classList.toggle('sel', m); e.path.classList.toggle('dim', !m); });
    };
    nodes.forEach(n => n.el.addEventListener('click', ev => { ev.stopPropagation(); hl(n.i === sel ? -1 : n.i); }));
    document.addEventListener('click', () => hl(-1));
  }
}

// ---- editable connectors: each edge has a visible dashed path and a wider invisible one to click on
function mkPaths() {
  const path = document.createElementNS(NS, 'path'), hit = document.createElementNS(NS, 'path');
  hit.setAttribute('class', 'hit');
  edgesSvg.append(path, hit);
  return [path, hit];
}
function setDead(e, v) {
  e.dead = v; e.path.style.display = e.hit.style.display = v ? 'none' : '';
  if (v) edges.forEach(u => u.user && !u.dead && (u.f.e === e || u.g.e === e) && setDead(u, true));
}
function rebuildNb() {
  nodes.forEach(n => n.nb.clear());
  edges.forEach(e => {
    if (e.dead) return;
    if (e.a >= 0) nodes[e.a].nb.add(e.b >= 0 ? e.b : -1);
    if (e.b >= 0) nodes[e.b].nb.add(e.a >= 0 ? e.a : -1);
  });
}
// A connector end is {n, k}: circle n, anchor k (0..7 clockwise from the top; -1 = face the other end)
// or {e, t}: a point t (0..1) along another line.
let nOrig = 0, hov = null, hovZ = null;
const labelEls = [];
// a label's box in world coordinates, and its 8 connection points (0 = top middle, clockwise; odd = corners)
// "grey background" shapes a connector can attach to: key 'p<i>' = a backdrop panel, 'r<node>' = a big node's grey ring disc
function zone(key) {
  if (key[0] === 'p') { const b = PANELS[+key.slice(1)] && panelBox(+key.slice(1)); return b ? { box: b, cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2 } : null; }
  const m = mains.find(n => n.i === +key.slice(1));
  return m && m.ring ? { r: m.Ri, cx: m.cx + m.ox, cy: m.cy + m.oy } : null;
}
function zonePt(key, k) { // the 8 points: top middle, then clockwise (odd = corners of a panel)
  const z = zone(key), a = (k * 45 - 90) * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a);
  if (z.box) {
    const [x, y, w, h] = z.box, fx = [0.5, 1, 1, 1, 0.5, 0, 0, 0][k], fy = [0, 0, 0.5, 1, 1, 1, 0.5, 0][k];
    return { x: x + w * fx, y: y + h * fy, nx, ny };
  }
  return { x: z.cx + nx * z.r, y: z.cy + ny * z.r, nx, ny };
}
function labelBox(el) { // world position of a label attached to a circle, independent of the current pan/zoom
  const n = nodes[el._n];
  return [n.cx - n.r + n.ox + el.offsetLeft + (el._ox || 0), n.cy - n.r + n.oy + el.offsetTop + (el._oy || 0), el.offsetWidth, el.offsetHeight];
}
const liveUser = () => edges.filter(e => e.user && !e.dead);
function serEnd(x) {
  if (x.n !== undefined) return [x.n, x.k];
  if (x.z !== undefined) return ['z', x.z, x.k];
  const live = liveUser();
  return ['e', x.e.user ? nOrig + live.indexOf(x.e) : edges.indexOf(x.e), +x.t.toFixed(4)];
}
function refPoint(x) {
  if (x.n !== undefined) { const n = nodes[x.n]; return [n.cx + n.ox, n.cy + n.oy]; }
  if (x.z !== undefined) { const z = zone(x.z); return [z.cx, z.cy]; }
  const p = endPos(x, x); return [p.x, p.y];
}
function endPos(x, o) {
  if (x.z !== undefined) return zonePt(x.z, x.k);
  if (x.n !== undefined) {
    const n = nodes[x.n], cx = n.cx + n.ox, cy = n.cy + n.oy;
    let a;
    if (x.k >= 0) a = (x.k * 45 - 90) * Math.PI / 180;
    else { const [qx, qy] = refPoint(o); a = Math.atan2(qy - cy, qx - cx); }
    const nx = Math.cos(a), ny = Math.sin(a);
    return { x: cx + nx * n.r, y: cy + ny * n.r, nx, ny };
  }
  const p = x.e.path.getPointAtLength(x.t * x.e.path.getTotalLength());
  return { x: p.x, y: p.y, nx: 0, ny: 0 };
}
function curve(p, q) {
  const k = Math.min(90, Math.hypot(q.x - p.x, q.y - p.y) / 2.5);
  return `M ${p.x} ${p.y} C ${p.x + p.nx * k} ${p.y + p.ny * k} ${q.x + q.nx * k} ${q.y + q.ny * k} ${q.x} ${q.y}`;
}
// Bend: the middle of a line is pulled sideways by `bend` px, making it an arc (0 = straight).
// Original lines are rewritten as one quadratic curve from their first to last point the first time they are bent.
// A new line can have waypoints (pen tool): {x, y, r}. r is the corner radius (0 = sharp corner).
function roundPath(P, R) {
  let d = `M ${P[0][0]} ${P[0][1]}`;
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1], b = P[i], c = P[i + 1];
    const l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const k = Math.min(R[i] || 0, l1 / 2, l2 / 2);
    if (k < 0.5) { d += ` L ${b[0]} ${b[1]}`; continue; }
    d += ` L ${b[0] + (a[0] - b[0]) / l1 * k} ${b[1] + (a[1] - b[1]) / l1 * k} Q ${b[0]} ${b[1]} ${b[0] + (c[0] - b[0]) / l2 * k} ${b[1] + (c[1] - b[1]) / l2 * k}`;
  }
  const z = P[P.length - 1];
  return d + ` L ${z[0]} ${z[1]}`;
}
let pen = null, selWp = -1, cornerMode = false, lastWp = -1, lastWpT = 0;
function endPen() { pen = null; const pv = document.getElementById('pv'); if (pv) pv.removeAttribute('d'); }
// holding Shift snaps a segment to the nearest multiple of 45° from the point before it (as in Figma)
function snap45(ref, x, y, on) {
  if (!on) return [x, y];
  const dx = x - ref[0], dy = y - ref[1], d = Math.hypot(dx, dy), a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
  return [ref[0] + d * Math.cos(a), ref[1] + d * Math.sin(a)];
}
function penPrev() { const a = endPos(pen.f, pen.f), l = pen.pts[pen.pts.length - 1]; return l ? [l.x, l.y] : [a.x, a.y]; }
function penPreview(ev) {
  if (!pen) return;
  const a = endPos(pen.f, pen.f);
  const P = [[a.x, a.y], ...pen.pts.map(w => [w.x, w.y]), snap45(penPrev(), (ev.clientX - panX) / zoom, (ev.clientY - panY) / zoom, ev.shiftKey)];
  document.getElementById('pv').setAttribute('d', roundPath(P, [0, ...pen.pts.map(w => w.r || 0), 0]));
}
function insertWaypoint(e, wx, wy) { // add a corner point on a line you made, at the spot you clicked
  const p = endPos(e.f, e.g), q = endPos(e.g, e.f), P = [[p.x, p.y], ...(e.pts || []).map(w => [w.x, w.y]), [q.x, q.y]];
  let bi = 0, bd = 1e12, bp = null;
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, L2 = dx * dx + dy * dy || 1;
    const t = Math.min(1, Math.max(0, ((wx - ax) * dx + (wy - ay) * dy) / L2)), px = ax + dx * t, py = ay + dy * t, d2 = (px - wx) ** 2 + (py - wy) ** 2;
    if (d2 < bd) { bd = d2; bi = i; bp = [px, py]; }
  }
  e.pts = e.pts || []; e.pts.splice(bi, 0, { x: bp[0], y: bp[1], r: 0 });
  e.bend = null; selWp = bi; drawEdge(e); showBend(); saveLayout();
}
function subdiv(segs) { // split straight pieces so they can curve too; corners and rounded elbows are kept
  const out = []; let cur = null;
  segs.forEach(sg => {
    if (sg.c === 'L' && cur) {
      const [x, y] = sg.p, n = Math.max(1, Math.ceil(Math.hypot(x - cur[0], y - cur[1]) / 15));
      for (let k = 1; k <= n; k++) out.push({ c: 'L', p: [cur[0] + (x - cur[0]) * k / n, cur[1] + (y - cur[1]) * k / n] });
    } else out.push({ c: sg.c, p: sg.p.slice() });
    if (sg.p.length) cur = [sg.p[sg.p.length - 2], sg.p[sg.p.length - 1]];
  });
  return out;
}
function setBend(e, b) {
  e.bend = b;
  if (!e.user) { // push every point sideways by b * 4u(1-u), u = how far along the chord it is: same corners, now bowed
    if (!e.segs0) e.segs0 = subdiv(e.segs);
    const dx = e.E[0] - e.S[0], dy = e.E[1] - e.S[1], L2 = dx * dx + dy * dy, L = Math.sqrt(L2) || 1;
    e.segs = e.segs0.map(sg => {
      const p = sg.p.slice();
      for (let k = 0; k < p.length; k += 2) {
        const u = Math.min(1, Math.max(0, ((p[k] - e.S[0]) * dx + (p[k + 1] - e.S[1]) * dy) / L2)), d = 4 * b * u * (1 - u);
        p[k] += -dy / L * d; p[k + 1] += dx / L * d;
      }
      return { c: sg.c, p };
    });
  }
  drawEdge(e);
}
// ---- text position presets for a circle's labels (double-click the icon)
// double-click a label to retype it: Enter makes a new line, ⌘/Ctrl+Enter or clicking away saves, Esc cancels; L/C/R buttons align it
function editText(el) {
  const before = el.textContent, ta = el.style.textAlign;
  const bar = document.createElement('div'); bar.id = 'tbar';
  bar.innerHTML = '<button data-a="left" title="Align left">⇤</button><button data-a="center" title="Align centre">↔</button><button data-a="right" title="Align right">⇥</button>';
  const r = el.getBoundingClientRect(); bar.style.left = r.left + 'px'; bar.style.top = Math.max(4, r.top - 34) + 'px';
  bar.onpointerdown = ev => { ev.stopPropagation(); ev.preventDefault(); }; // keep the caret in the label
  bar.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (el._ta0 === undefined) el._ta0 = ta; el.style.textAlign = b.dataset.a; };
  document.body.appendChild(bar);
  el.contentEditable = 'plaintext-only'; el.classList.add('editing'); el.focus();
  getSelection().selectAllChildren(el);
  const done = ok => {
    el.removeEventListener('blur', onBlur); el.removeEventListener('keydown', onKey);
    el.contentEditable = 'false'; el.classList.remove('editing'); bar.remove();
    if (!ok || !el.textContent.trim()) el.textContent = before;
    if (!ok) el.style.textAlign = ta;
    getSelection().removeAllRanges();
    edges.forEach(e => !e.dead && drawEdge(e)); drawPanels(); saveLayout();
  };
  const onBlur = () => done(true);
  const onKey = ev => { if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); done(true); } else if (ev.key === 'Escape') { ev.stopPropagation(); done(false); } };
  el.addEventListener('blur', onBlur); el.addEventListener('keydown', onKey);
}
let lastSt = null, lastStT = 0, endSide = 'g';
let posNode = null, lastNode = null, lastNT = 0;
function applyPos(n, p) {
  const els = (n.txt || []).slice().sort((a, b) => a.offsetTop - b.offsetTop);
  if (!els.length) return;
  const r = n.r, hh = els.reduce((t, e) => t + e.offsetHeight, 0) + 4 * (els.length - 1);
  let y = p === 'b' ? 2 * r + 8 : p === 't' ? -8 - hh : r - hh / 2;
  els.forEach(e => {
    const w = e.offsetWidth, h = e.offsetHeight;
    const x = p === 'r' ? 2 * r + 12 : p === 'l' ? -12 - w : r - w / 2;
    if (e._ta0 === undefined) e._ta0 = e.style.textAlign;
    e.style.textAlign = p === 'r' ? 'left' : p === 'l' ? 'right' : 'center';
    e._ox = x - e.offsetLeft; e._oy = y - e.offsetTop;
    e.style.transform = `translate(${e._ox}px,${e._oy}px)`;
    y += h + 4;
  });
  edges.forEach(e => e.user && !e.dead && drawEdge(e)); drawPanels();
}
function resetPos(n) {
  (n.txt || []).forEach(e => { e._ox = e._oy = 0; e.style.transform = ''; if (e._ta0 !== undefined) e.style.textAlign = e._ta0; });
  edges.forEach(e => e.user && !e.dead && drawEdge(e)); drawPanels();
}
function openPos(n, x, y) {
  if (!(n.txt || []).length) return;
  posNode = n;
  const bar = document.getElementById('posbar');
  bar.hidden = false;
  bar.style.left = Math.max(8, Math.min(innerWidth - bar.offsetWidth - 8, x + 12)) + 'px';
  bar.style.top = Math.max(8, Math.min(innerHeight - bar.offsetHeight - 80, y + 12)) + 'px';
}
let bendOn = false, lastHit = null, lastT = 0;
function chordLen(e) {
  if (e.user) { const p = endPos(e.f, e.g), q = endPos(e.g, e.f); return Math.hypot(q.x - p.x, q.y - p.y) || 1; }
  return Math.hypot(e.E[0] - e.S[0], e.E[1] - e.S[1]) || 1;
}
function syncArc() {
  const r = document.getElementById('arcsize');
  if (r && selEdge && cornerMode) { r.value = Math.min(1, ((selEdge.pts[selWp] || {}).r || 0) / 150); return; }
  if (r && selEdge) r.value = Math.max(-1, Math.min(1, (selEdge.bend || 0) / (chordLen(selEdge) / 2)));
}
function barMode(corner) { // the same bar: "Arc" for a whole line, "Corner" (0..1 radius) for one pen point
  const bar = document.getElementById('arcbar'), r = document.getElementById('arcsize');
  bar.querySelector('b').textContent = corner ? 'Corner' : 'Arc';
  r.min = corner ? 0 : -1; document.getElementById('arcflip').hidden = corner;
}
function openCorner(e, i, x, y) { // double-click a pen point: round it
  selectEdge(e); selWp = i; cornerMode = true; barMode(true); showBend();
  const bar = document.getElementById('arcbar');
  bar.hidden = false;
  bar.style.left = Math.max(8, Math.min(innerWidth - bar.offsetWidth - 8, x + 12)) + 'px';
  bar.style.top = Math.max(8, Math.min(innerHeight - bar.offsetHeight - 80, y + 12)) + 'px';
  syncArc();
}
function openArc(e, x, y) { // double-click on a line: arc handle + options bar
  selectEdge(e); bendOn = true; cornerMode = false; barMode(false); showBend();
  const bar = document.getElementById('arcbar');
  bar.hidden = false;
  bar.style.left = Math.max(8, Math.min(innerWidth - bar.offsetWidth - 8, x + 12)) + 'px';
  bar.style.top = Math.max(8, Math.min(innerHeight - bar.offsetHeight - 80, y + 12)) + 'px';
  syncArc();
}
function closeArc() { bendOn = false; cornerMode = false; document.getElementById('arcbar').hidden = true; showBend(); }
// the two ends of the selected line, as draggable handles: drop one on a circle / grey shape / another line's point to reconnect it
function endHandles(e) {
  if (!e || e.dead || (!e.user && (e.a < 0 || e.b < 0))) return '';
  let s, t;
  if (e.user) { const p = endPos(e.f, e.g), q = endPos(e.g, e.f); s = [p.x, p.y]; t = [q.x, q.y]; }
  else { const A = nodes[e.a], B = nodes[e.b]; s = [e.S[0] + A.ox, e.S[1] + A.oy]; t = [e.E[0] + B.ox, e.E[1] + B.oy]; }
  return `<circle class="eh" data-end="f" cx="${s[0]}" cy="${s[1]}" r="${7 / zoom}"/><circle class="eh" data-end="g" cx="${t[0]}" cy="${t[1]}" r="${7 / zoom}"/>`;
}
// an original (Figma) line becomes an editable line of our own: same route (simplified to corner points), ends snapped to the nearest connection points
function convertEdge(e) {
  if (e.user) return e;
  const P = e.path, L = P.getTotalLength(), N = Math.max(2, Math.ceil(L / 8)), pts = [];
  for (let i = 0; i <= N; i++) { const q = P.getPointAtLength(L * i / N); pts.push([q.x, q.y]); }
  const dp = (a, lo, hi, out) => { // Douglas-Peucker: keep the points that bend the route
    let bi = -1, bd = 2.5; const [x1, y1] = a[lo], [x2, y2] = a[hi], dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1;
    for (let i = lo + 1; i < hi; i++) { const dd = Math.abs((a[i][0] - x1) * dy - (a[i][1] - y1) * dx) / d; if (dd > bd) { bd = dd; bi = i; } }
    if (bi < 0) return; dp(a, lo, bi, out); out.push(a[bi]); dp(a, bi, hi, out);
  };
  const mid = []; dp(pts, 0, pts.length - 1, mid);
  const near = (n, p) => { let bk = 0, bd = 1e12; for (let k = 0; k < 8; k++) { const a = (k * 45 - 90) * Math.PI / 180, dd = (n.cx + n.ox + Math.cos(a) * n.r - p[0]) ** 2 + (n.cy + n.oy + Math.sin(a) * n.r - p[1]) ** 2; if (dd < bd) { bd = dd; bk = k; } } return bk; };
  const u = addUserEdge({ n: e.a, k: near(nodes[e.a], pts[0]) }, { n: e.b, k: near(nodes[e.b], pts[pts.length - 1]) }, mid.map(p => ({ x: p[0], y: p[1], r: 0 })));
  edges.forEach(x => { if (x.user && !x.dead) { if (x.f.e === e) x.f.e = u; if (x.g.e === e) x.g.e = u; } }); // lines that were attached to this one stay attached
  setDead(e, true);
  return u;
}
function showBend() { // round handle at the top of the bow, on the line's chord: drag it to bend the line
  handlesSvg();
  const g = document.getElementById('bg');
  if (selEdge && !selEdge.dead && selEdge.user && selEdge.pts && selEdge.pts.length) { // pen-drawn line: its corner points
    g.innerHTML = selEdge.pts.map((w, i) => `<circle class="wp${i === selWp ? ' on' : ''}" data-i="${i}" cx="${w.x}" cy="${w.y}" r="${7 / zoom}"/>`).join('') + endHandles(selEdge);
    return;
  }
  if (!selEdge || selEdge.dead) { g.innerHTML = ''; return; }
  if (!bendOn) { g.innerHTML = endHandles(selEdge); return; }
  const e = selEdge;
  let s, t;
  if (e.user) { const p = endPos(e.f, e.g), q = endPos(e.g, e.f); s = [p.x, p.y]; t = [q.x, q.y]; }
  else {
    const A = e.a >= 0 ? nodes[e.a] : null, B = e.b >= 0 ? nodes[e.b] : null;
    s = [e.S[0] + (A ? A.ox : 0), e.S[1] + (A ? A.oy : 0)]; t = [e.E[0] + (B ? B.ox : 0), e.E[1] + (B ? B.oy : 0)];
  }
  const dx = t[0] - s[0], dy = t[1] - s[1], L = Math.hypot(dx, dy) || 1;
  const b = (e.bend || 0) * (e.user ? 1 : L / (Math.hypot(e.E[0] - e.S[0], e.E[1] - e.S[1]) || 1));
  g.innerHTML = endHandles(e) + `<circle class="bh" cx="${(s[0] + t[0]) / 2 - dy / L * b}" cy="${(s[1] + t[1]) / 2 + dx / L * b}" r="${8 / zoom}"/>`;
}
function addUserEdge(f, g, pts) {
  const [path, hit] = mkPaths();
  path.style.stroke = '#8d897f';
  const nd = x => (x.n !== undefined ? x.n : x.z !== undefined ? (x.z[0] === 'r' ? +x.z.slice(1) : -1) : x.e.a);
  const e = { user: true, f, g, pts: (pts || []).map(w => ({ ...w })), a: nd(f), b: nd(g), path, hit, segs: [], S: [0, 0], E: [0, 0] };
  edges.push(e); drawEdge(e); return e;
}
// the 8 connection points of a circle, shown while hovering it in edit mode
function handlesSvg() {
  let svg = document.getElementById('handles');
  if (!svg) {
    svg = document.createElementNS(NS, 'svg'); svg.id = 'handles';
    svg.innerHTML = '<g id="hg"></g><g id="bg"></g><path id="pv"/>';
    world.appendChild(svg);
  }
  return svg;
}
function showZoneHandles(key) { // the 8 points around a grey backdrop or ring disc
  hov = null; hovZ = key; handlesSvg();
  document.getElementById('hg').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const p = zonePt(key, k); return `<circle class="h" data-z="${key}" data-k="${k}" cx="${p.x}" cy="${p.y}" r="${6 / zoom}"/>`; }).join('');
}
function showHandles(n) {
  hov = n; hovZ = null; handlesSvg();
  const r = 6 / zoom;
  document.getElementById('hg').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(k => {
    const a = (k * 45 - 90) * Math.PI / 180;
    return `<circle class="h" data-n="${n.i}" data-k="${k}" cx="${n.cx + n.ox + Math.cos(a) * n.r}" cy="${n.cy + n.oy + Math.sin(a) * n.r}" r="${r}"/>`;
  }).join('');
}
function hideHandles() { hov = null; hovZ = null; const g = document.getElementById('hg'); if (g) g.innerHTML = ''; }

function drawEdge(e) {
  if (e.user) {
    const p = endPos(e.f, e.g), q = endPos(e.g, e.f);
    let d = curve(p, q);
    if (e.pts && e.pts.length) d = roundPath([[p.x, p.y], ...e.pts.map(w => [w.x, w.y]), [q.x, q.y]], [0, ...e.pts.map(w => w.r || 0), 0]);
    else    if (e.bend != null) {
      const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
      d = `M ${p.x} ${p.y} Q ${(p.x + q.x) / 2 - dy / L * 2 * e.bend} ${(p.y + q.y) / 2 + dx / L * 2 * e.bend} ${q.x} ${q.y}`;
    }
    e.path.setAttribute('d', d); e.hit.setAttribute('d', d); return;
  }
  const A = e.a >= 0 ? nodes[e.a] : null, B = e.b >= 0 ? nodes[e.b] : null;
  const s = [e.S[0] + (A ? A.ox : 0), e.S[1] + (A ? A.oy : 0)];
  const t = [e.E[0] + (B ? B.ox : 0), e.E[1] + (B ? B.oy : 0)];
  const dx = e.E[0] - e.S[0], dy = e.E[1] - e.S[1], d2 = dx * dx + dy * dy;
  const ux = t[0] - s[0], uy = t[1] - s[1];
  const ca = (ux * dx + uy * dy) / d2, cb = (uy * dx - ux * dy) / d2;
  let out = '';
  e.segs.forEach(sg => {
    out += sg.c;
    for (let k = 0; k < sg.p.length; k += 2) {
      const px = sg.p[k] - e.S[0], py = sg.p[k + 1] - e.S[1];
      out += ' ' + (s[0] + ca * px - cb * py).toFixed(1) + ' ' + (s[1] + cb * px + ca * py).toFixed(1);
    }
    out += ' ';
  });
  e.path.setAttribute('d', out); e.hit.setAttribute('d', out);
}

// ---- highlight (no extra colour: everything unrelated is lightened)
let selEdge = null;
function selectEdge(e) { // a clicked line: show it solid, with its two circles, and lighten the rest
  select(-1); selEdge = e; e.path.classList.add('sel');
  nodes.forEach(n => n.el.classList.toggle('dim', n.i !== e.a && n.i !== e.b));
  statics.forEach(t => t.classList.add('dim'));
  edges.forEach(x => x.path.classList.toggle('dim', x !== e));
  showBend();
}
// the circles that light up (and travel together) for a clicked circle
function litSet(i) {
  const on = new Set();
  {
    // lit: the circle, everything sitting on or inside a big node's rings (where it is now), and the big node a ring item belongs to.
    // Circles joined only by a line are not lit.
    on.add(i); companionsOf(i).forEach(j => on.add(j)); (CHILDREN[i] || []).forEach(j => on.add(j));
    const at = n => [n.cx + n.ox, n.cy + n.oy];
    const inRing = (m, n) => n !== m && n.r < 100 && (m.fixed ? n.main === m : true) && Math.hypot(at(n)[0] - at(m)[0], at(n)[1] - at(m)[1]) <= m.Ro + n.r;
    if (mains.includes(nodes[i])) {
      nodes.forEach(n => inRing(nodes[i], n) && on.add(n.i));
      for (let more = true; more;) { // a sub-node on the ring that has rings of its own (Laxmi) brings its ring items too
        more = false;
        mains.forEach(m => on.has(m.i) && nodes.forEach(n => { if (!on.has(n.i) && (inRing(m, n) || (m.members || []).includes(n))) { on.add(n.i); more = true; } }));
      }
    }
    else mains.forEach(m => inRing(m, nodes[i]) && on.add(m.i));
    (nodes[i].members || []).forEach(m => on.add(m.i));
    if (nodes[i].main) on.add(nodes[i].main.i);
  
  }
  return on;
}
function select(i) {
  sel = i; selEdge = null; bendOn = false; selWp = -1; cornerMode = false; posNode = null; { const pb = document.getElementById('posbar'); if (pb) pb.hidden = true; } { const ab = document.getElementById('arcbar'); if (ab) ab.hidden = true; } { const bg = document.getElementById('bg'); if (bg) bg.innerHTML = ''; } edges.forEach(x => x.path.classList.remove('sel'));
  const on = i >= 0 ? litSet(i) : new Set();
  nodes.forEach(n => n.el.classList.toggle('dim', i >= 0 && !on.has(n.i)));
  statics.forEach(t => t.classList.toggle('dim', i >= 0));
  edges.forEach(e => e.path.classList.remove('dim')); // lines are not faded: only circles are highlighted
}

// ---- view transform
function apply() {
  if (hov) showHandles(hov);
  if (hovZ) showZoneHandles(hovZ);
  if (selEdge) showBend();
  world.style.transform = `translate(${panX}px,${panY}px) scale(${zoom})`;
  world.style.setProperty('--k', Math.max(1, 1.5 / zoom).toFixed(2));
  edgesSvg.style.setProperty('--k', Math.max(1, 1.5 / zoom).toFixed(2));
}
function fitView() {
  if (STATIC) { // fill the page width; tell the host page how tall that is
    const bw = bounds.x1 - bounds.x0, bh = bounds.y1 - bounds.y0;
    if (/[?&]one/.test(location.search)) { // 1:1 size on a page as big as the canvas (used to copy the map into Figma)
      zoom = 1; panX = -bounds.x0; panY = -bounds.y0; apply();
      document.documentElement.classList.add('one');
      view.style.cssText = `position:relative;inset:auto;width:${bw}px;height:${bh}px;overflow:hidden`;
      document.documentElement.style.cssText = document.body.style.cssText = `height:auto;overflow:visible;width:${bw}px`; return;
    }
    const fr = document.getElementById('frame'), fx = fr.offsetLeft, fy = fr.offsetTop, fw = fr.offsetWidth, fh = fr.offsetHeight; // map the 1440 frame to the page width, like the section above
    const K = 0.81; // whole section 10% smaller, centred
    zoom = K * innerWidth / fw; panX = -fx * zoom + (innerWidth - fw * zoom) / 2; panY = -fy * zoom; apply();
    parent.postMessage({ ffMapRatio: K * fh / fw }, '*'); return;
  }
  const pad = 40, w = innerWidth, h = innerHeight;
  const bw = bounds.x1 - bounds.x0, bh = bounds.y1 - bounds.y0;
  zoom = Math.min((w - 2 * pad) / bw, (h - 2 * pad) / bh);
  panX = (w - bw * zoom) / 2 - bounds.x0 * zoom;
  panY = (h - bh * zoom) / 2 - bounds.y0 * zoom;
  apply();
}
function zoomAt(f, px, py) {
  const nz = Math.min(3, Math.max(0.08, zoom * f)); f = nz / zoom;
  panX = px - (px - panX) * f; panY = py - (py - panY) * f; zoom = nz; apply();
}

function bind() {
  let wpStart = [0, 0], link = null, eHit = null, mv = [], toggle = false, editing = false, mode = null, sx = 0, sy = 0, moved = false, node = null, p0 = null, grp = [], txt = null;
  view.addEventListener('pointerdown', ev => {
    if (ev.button === 2) return; // right-click only opens the menu
    if (ev.target.isContentEditable) return; // typing in a label: let the caret work
    let tgt = ev.target; // a line running under a label still gets the click
    if (tgt.classList && tgt.classList.contains('tx') && !tgt.classList.contains('st')) {
      const h = document.elementsFromPoint(ev.clientX, ev.clientY).find(e => e.classList && e.classList.contains('hit'));
      if (h) tgt = h;
    }
    if (pen) { mode = 'pen'; sx = ev.clientX; sy = ev.clientY; moved = false; p0 = [panX, panY]; view.setPointerCapture(ev.pointerId); return; }
    if (tgt.classList.contains('wp') && selEdge) { // drag a corner point; double-click it to round it
      selWp = +tgt.dataset.i; wpStart = [selEdge.pts[selWp].x, selEdge.pts[selWp].y];
      mode = 'wp'; sx = ev.clientX; sy = ev.clientY; moved = false; showBend(); view.setPointerCapture(ev.pointerId); return;
    }
    if (tgt.classList.contains('h')) { // drag a connection point to start a connector
      link = tgt.dataset.z !== undefined ? { z: tgt.dataset.z, k: +tgt.dataset.k } : { n: +tgt.dataset.n, k: +tgt.dataset.k };
      mode = 'link'; sx = ev.clientX; sy = ev.clientY; moved = false; view.setPointerCapture(ev.pointerId); return;
    }
    if (tgt.classList.contains('eh') && selEdge) { // drag a line's end to reconnect it
      mode = 'endh'; endSide = tgt.dataset.end; sx = ev.clientX; sy = ev.clientY; moved = false; view.setPointerCapture(ev.pointerId); return;
    }
    if (tgt.classList.contains('bh')) { mode = 'bend'; sx = ev.clientX; sy = ev.clientY; moved = false; view.setPointerCapture(ev.pointerId); return; }
    if (tgt.dataset && tgt.dataset.p !== undefined) { // a backdrop: drag moves the whole cluster
      mode = 'pdrag'; sx = ev.clientX; sy = ev.clientY; moved = false;
      mv = travelSet(PANELS[+tgt.dataset.p].concat(HEADS[+tgt.dataset.p] ?? []).map(i => nodes[i])); view.setPointerCapture(ev.pointerId); return;
    }
    hideHandles();
    eHit = tgt.classList.contains('hit') ? edges.find(x => x.hit === tgt) : null; // a line was pressed
    const rm = tgt.dataset && tgt.dataset.m; // the ring area drags its main node, and with it the whole group
    const nEl = rm !== undefined ? nodes[+rm].el : tgt.closest('.n');
    sx = ev.clientX; sy = ev.clientY; moved = false;
    const tEl = tgt.closest('.tx');
    const mod = ev.shiftKey || ev.metaKey; // (ctrl-click is a right-click on a Mac)
    if (tEl && tEl.classList.contains('st') && !nEl && !mod) { // a free label (quote, heading): moves and edits on its own
      mode = 'stext'; txt = tEl; p0 = [tEl._ox || 0, tEl._oy || 0]; tEl.classList.add('drag');
    } else if (nEl && tEl && !mod) { // a label: moves on its own around the icon, but stays attached to it
      node = nodes[+nEl.dataset.i]; mode = 'text'; txt = tEl; p0 = [tEl._ox || 0, tEl._oy || 0]; tEl.classList.add('drag');
    } else if (nEl) {
      node = nodes[+nEl.dataset.i]; mode = 'node'; nEl.classList.add('drag');
      toggle = !editing && mod;
      if (!toggle && !editing && !msel.has(node.i)) setSel([]);
      let list = msel.has(node.i) && !toggle ? [...msel].map(i => nodes[i]) : [node];
      if (!toggle && !msel.has(node.i)) { // whatever is highlighted moves with the circle you drag
        if (sel >= 0 && !node.el.classList.contains('dim')) list = [...litSet(sel)].map(j => nodes[j]);
        else if (mains.includes(node)) list = [...litSet(node.i)].map(j => nodes[j]);
      }
      mv = travelSet(list);
    } else if (!editing && mod) { mode = 'box'; }
    else { mode = 'pan'; p0 = [panX, panY]; view.classList.add('panning'); }
    view.setPointerCapture(ev.pointerId);
  });
  view.addEventListener('pointermove', ev => {
    if (!mode) return;
    const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    if (mode === 'pen') { if (moved) { panX = p0[0] + dx; panY = p0[1] + dy; apply(); } return; }
    if (mode === 'wp' && selEdge) {
      const w = selEdge.pts[selWp], pv = selWp > 0 ? selEdge.pts[selWp - 1] : endPos(selEdge.f, selEdge.g);
      [w.x, w.y] = snap45([pv.x, pv.y], wpStart[0] + dx / zoom, wpStart[1] + dy / zoom, ev.shiftKey);
      drawEdge(selEdge); showBend(); return;
    }
    if (mode === 'endh' && selEdge) {
      const e = selEdge, o = e.user ? endPos(endSide === 'f' ? e.g : e.f, endSide === 'f' ? e.f : e.g)
        : (endSide === 'f' ? { x: e.E[0] + nodes[e.b].ox, y: e.E[1] + nodes[e.b].oy } : { x: e.S[0] + nodes[e.a].ox, y: e.S[1] + nodes[e.a].oy });
      document.getElementById('pv').setAttribute('d', `M ${o.x} ${o.y} L ${(ev.clientX - panX) / zoom} ${(ev.clientY - panY) / zoom}`);
      return;
    }
    if (mode === 'bend' && selEdge) {
      const e = selEdge, w = [(ev.clientX - panX) / zoom, (ev.clientY - panY) / zoom];
      let s, t;
      if (e.user) { const p = endPos(e.f, e.g), q = endPos(e.g, e.f); s = [p.x, p.y]; t = [q.x, q.y]; }
      else {
        const A = e.a >= 0 ? nodes[e.a] : null, B = e.b >= 0 ? nodes[e.b] : null;
        s = [e.S[0] + (A ? A.ox : 0), e.S[1] + (A ? A.oy : 0)]; t = [e.E[0] + (B ? B.ox : 0), e.E[1] + (B ? B.oy : 0)];
      }
      const dx = t[0] - s[0], dy = t[1] - s[1], L = Math.hypot(dx, dy) || 1;
      let b = (w[0] - (s[0] + t[0]) / 2) * (-dy / L) + (w[1] - (s[1] + t[1]) / 2) * (dx / L);
      if (!e.user) b *= Math.hypot(e.E[0] - e.S[0], e.E[1] - e.S[1]) / L; // back to the line's original frame
      setBend(e, b); showBend(); syncArc(); return;
    }
    if (mode === 'link') {
      const p = endPos(link, link), w = { x: (ev.clientX - panX) / zoom, y: (ev.clientY - panY) / zoom, nx: 0, ny: 0 };
      document.getElementById('pv').setAttribute('d', curve(p, w));
      const nEl = document.elementsFromPoint(ev.clientX, ev.clientY).find(e => e.classList && e.classList.contains('n'));
      if (nEl) showHandles(nodes[+nEl.dataset.i]); else hideHandles();
      return;
    }
    if (mode === 'pan') { panX = p0[0] + dx; panY = p0[1] + dy; apply(); }
    else if (mode === 'stext') {
      if (moved) { txt._ox = p0[0] + dx / zoom; txt._oy = p0[1] + dy / zoom; txt.style.transform = `translate(${txt._ox}px,${txt._oy}px)`; }
    }
    else if (mode === 'text') {
      if (moved) {
        let ox = p0[0] + dx / zoom, oy = p0[1] + dy / zoom;
        // tether: the label can go anywhere around its circle but never more than MAXGAP from its edge
        const r = node.r, x0 = txt.offsetLeft + ox, y0 = txt.offsetTop + oy, w = txt.offsetWidth, h = txt.offsetHeight;
        const px = Math.min(Math.max(r, x0), x0 + w), py = Math.min(Math.max(r, y0), y0 + h);
        const dist = Math.hypot(px - r, py - r), over = dist - r - MAXGAP;
        if (over > 0) { ox -= (px - r) / dist * over; oy -= (py - r) / dist * over; }
        txt._ox = ox; txt._oy = oy; txt.style.transform = `translate(${ox}px,${oy}px)`;
        edges.forEach(e => e.user && !e.dead && drawEdge(e)); drawPanels();
      }
    }
    else if (mode === 'box') {
      let b = document.getElementById('box');
      if (!b) { b = document.createElement('div'); b.id = 'box'; document.body.appendChild(b); }
      Object.assign(b.style, { left: Math.min(sx, ev.clientX) + 'px', top: Math.min(sy, ev.clientY) + 'px', width: Math.abs(dx) + 'px', height: Math.abs(dy) + 'px' });
    }
    else if (moved) {
      mv.forEach(([n, x, y]) => {
        n.ox = x + dx / zoom; n.oy = y + dy / zoom; n.el.style.transform = `translate(${n.ox}px,${n.oy}px)`;
        if (n.ring) n.ring.setAttribute('transform', `translate(${n.ox},${n.oy})`);
      });
      const moving = new Set(mv.map(m => m[0].i));
      edges.forEach(e => (moving.has(e.a) || moving.has(e.b)) && drawEdge(e));
      edges.forEach(e => e.user && !e.dead && drawEdge(e)); // ends that sit on other lines
      drawPanels();
    }
  });
  // right-click menu: Align for a multi-selection, Arc / Delete for a line
  const menu = document.createElement('div');
  menu.id = 'ctxmenu'; menu.hidden = true; document.body.appendChild(menu);
  addEventListener('pointerdown', e => { if (!menu.contains(e.target)) menu.hidden = true; }, true);
  view.addEventListener('contextmenu', ev => {
    ev.preventDefault();
    const nEl = ev.target.closest && ev.target.closest('.n');
    const node = nEl ? nodes[+nEl.dataset.i] : null;
    const items = [];
    if (msel.size >= 2 && (!node || msel.has(node.i))) items.push(['Align left', () => alignSel('x')], ['Align top', () => alignSel('y')]);
    const le = ev.target.classList && ev.target.classList.contains('hit') ? edges.find(x => x.hit === ev.target) : null;
    if (le) { // right-click on a line
      const wx = (ev.clientX - panX) / zoom, wy = (ev.clientY - panY) / zoom;
      if (le.user) items.push(['Add corner point here', () => { selectEdge(le); insertWaypoint(le, wx, wy); }]);
      if (le.user && le.pts && le.pts.length) items.push(['Round corners…', () => { le.pts.forEach(w => { if (!w.r) w.r = 50; }); drawEdge(le); openCorner(le, 0, ev.clientX, ev.clientY); saveLayout(); }]);
      else items.push(['Arc / bend…', () => openArc(le, ev.clientX, ev.clientY)]);
      items.push(
                 ['Delete line', () => { setDead(le, true); rebuildNb(); saveLayout(); select(-1); }]);
    }
    if (!items.length) { menu.hidden = true; return; }
    menu.innerHTML = '';
    items.forEach(([label, fn]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { menu.hidden = true; fn(); }; menu.appendChild(b); });
    menu.hidden = false;
    menu.style.left = Math.min(ev.clientX, innerWidth - menu.offsetWidth - 8) + 'px';
    menu.style.top = Math.min(ev.clientY, innerHeight - menu.offsetHeight - 8) + 'px';
  });
  const targetAt = ev => { // what a click/drop at the pointer connects to: a point, a circle, or a spot on a line
    const els = document.elementsFromPoint(ev.clientX, ev.clientY), has = c => els.find(e => e.classList && e.classList.contains(c));
    const wx = (ev.clientX - panX) / zoom, wy = (ev.clientY - panY) / zoom;
    const h = has('h'), nEl = has('n'), hitEl = has('hit');
    if (h) return h.dataset.z !== undefined ? { z: h.dataset.z, k: +h.dataset.k } : { n: +h.dataset.n, k: +h.dataset.k };
    if (nEl) { // nearest of the 8 points to where you let go
      const n = nodes[+nEl.dataset.i];
      const deg = Math.atan2(wy - (n.cy + n.oy), wx - (n.cx + n.ox)) * 180 / Math.PI;
      return { n: n.i, k: ((Math.round((deg + 90) / 45) % 8) + 8) % 8 };
    }
    if (hitEl) { // any point along a line
      const te = edges.find(x => x.hit === hitEl), P = te.path, L = P.getTotalLength();
      let bt = 0, bd = 1e12;
      for (let i = 0; i <= 300; i++) { const q = P.getPointAtLength(L * i / 300), dd = (q.x - wx) ** 2 + (q.y - wy) ** 2; if (dd < bd) { bd = dd; bt = i / 300; } }
      return { e: te, t: bt };
    }
    const pEl = has('pn'), rEl = els.find(e => e.dataset && e.dataset.m !== undefined);
    const key = pEl ? 'p' + pEl.dataset.p : rEl ? 'r' + rEl.dataset.m : null; // dropped on a grey backdrop / ring disc
    if (key && zone(key)) {
      const z = zone(key), deg = Math.atan2(wy - z.cy, wx - z.cx) * 180 / Math.PI;
      return { z: key, k: ((Math.round((deg + 90) / 45) % 8) + 8) % 8 };
    }
    return null;
  };
  const sameEnd = (g, f) => g && g.k === f.k && ((g.n !== undefined && g.n === f.n) || (g.z !== undefined && g.z === f.z));
  // pen tool: press a point and drag onto a target to connect straight away, or just click the point to start
  // placing corners (each click in empty space adds one); click a point / circle / line to finish; Esc cancels
  const finishLink = ev => {
    const g = targetAt(ev), wx = (ev.clientX - panX) / zoom, wy = (ev.clientY - panY) / zoom;
    document.getElementById('pv').removeAttribute('d');
    if (g && !sameEnd(g, link)) { addUserEdge(link, g); rebuildNb(); saveLayout(); }
    else if (sameEnd(g, link) && !moved) pen = { f: link, pts: [] };
    else if (!g) { pen = { f: link, pts: [{ x: wx, y: wy, r: 0 }] }; penPreview(ev); }
    link = null; hideHandles();
  };
  const penClick = ev => {
    const g = targetAt(ev);
    if (g && sameEnd(g, pen.f)) return;
    if (g) { addUserEdge(pen.f, g, pen.pts); endPen(); rebuildNb(); saveLayout(); hideHandles(); return; }
    const [px, py] = snap45(penPrev(), (ev.clientX - panX) / zoom, (ev.clientY - panY) / zoom, ev.shiftKey);
    pen.pts.push({ x: px, y: py, r: 0 }); penPreview(ev);
  };
  const end = ev => {
    if (mode === 'link') { finishLink(ev); mode = null; return; }
    if (mode === 'pen') { if (!moved) penClick(ev); mode = null; view.classList.remove('panning'); return; }
    if (mode === 'wp') {
      if (moved) saveLayout();
      else { const now = Date.now(); if (lastWp === selWp && now - lastWpT < 550) openCorner(selEdge, selWp, ev.clientX, ev.clientY); lastWp = selWp; lastWpT = now; showBend(); }
      mode = null; return;
    }
    if (mode === 'endh') {
      document.getElementById('pv').removeAttribute('d');
      const g = moved ? targetAt(ev) : null, e0 = selEdge;
      mode = null;
      if (g && e0 && !(g.n !== undefined && g.n === (endSide === 'f' ? (e0.user ? e0.g.n : e0.b) : (e0.user ? e0.f.n : e0.a)) && !e0.user && false)) {
        const e = convertEdge(e0);
        e[endSide] = g; const nd = x => (x.n !== undefined ? x.n : x.z !== undefined ? (x.z[0] === 'r' ? +x.z.slice(1) : -1) : x.e.a);
        e.a = nd(e.f); e.b = nd(e.g);
        drawEdge(e); edges.forEach(x => x.user && !x.dead && drawEdge(x)); rebuildNb(); saveLayout(); selectEdge(e);
      } else showBend();
      return;
    }
    if (mode === 'bend') { saveLayout(); mode = null; return; }
    if (mode === 'node') node.el.classList.remove('drag');
    if (mode === 'text' || mode === 'stext') txt.classList.remove('drag');
    if (mode === 'stext') {
      if (moved) saveLayout();
      else { const now = Date.now(); if (lastSt === txt && now - lastStT < 400) editText(txt); lastSt = txt; lastStT = now; }
      mode = null; return;
    }
    if (mode === 'box') {
      const b = document.getElementById('box');
      if (b) {
        const r = b.getBoundingClientRect(); b.remove();
        setSel(nodes.filter(n => { const q = n.el.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2; return x > r.left && x < r.right && y > r.top && y < r.bottom; }).map(n => n.i));
      } else setSel([]);
    }
    else if (!moved && toggle && mode === 'node') setSel(msel.has(node.i) ? [...msel].filter(i => i !== node.i) : [...msel, node.i]);
    else if (!moved && (mode === 'node' || mode === 'text')) { // one click highlights, a second quick click opens text-position options
      const now = Date.now(), dbl = lastNode === node && now - lastNT < 400;
      if (dbl && mode === 'text') { select(node.i); editText(txt); }
      else if (dbl) { select(node.i); openPos(node, ev.clientX, ev.clientY); } else select(node.i !== sel ? node.i : -1);
      lastNode = node; lastNT = now;
    }
    else if (!moved && mode === 'pan' && eHit) { // one click selects, a second quick click opens the arc options
      const now = Date.now();
      if (lastHit === eHit && now - lastT < 550) {
        if (eHit.user && eHit.pts && eHit.pts.length) insertWaypoint(eHit, (ev.clientX - panX) / zoom, (ev.clientY - panY) / zoom);
        else openArc(eHit, ev.clientX, ev.clientY);
      } else selectEdge(eHit);
      lastHit = eHit; lastT = now;
    }
    else if (!moved) { if (mode === 'pan') setSel([]); select((mode === 'node' || mode === 'text') && node.i !== sel ? node.i : -1); }
    if (moved && mode !== 'pan') saveLayout();
    mode = null; view.classList.remove('panning');
  };
  view.addEventListener('pointermove', ev => {
    if (pen && !mode) penPreview(ev);
    if (mode) return; // connection points show while hovering a circle
    const t = ev.target;
    if (t.classList && t.classList.contains('h')) return;
    const nEl = t.closest && t.closest('.n');
    const key = t.dataset && (t.dataset.p !== undefined ? 'p' + t.dataset.p : t.dataset.m !== undefined ? 'r' + t.dataset.m : null);
    if (nEl) { const n = nodes[+nEl.dataset.i]; if (hov !== n) showHandles(n); }
    else if (key && zone(key)) { if (hovZ !== key) showZoneHandles(key); }
    else hideHandles();
  });
  const arc = document.getElementById('arcsize');
  arc.oninput = () => { if (selEdge && cornerMode) { selEdge.pts[selWp].r = +arc.value * 150; drawEdge(selEdge); } else if (selEdge) { setBend(selEdge, +arc.value * chordLen(selEdge) / 2); showBend(); } };
  arc.onchange = saveLayout;
  document.getElementById('arcflat').onclick = () => { if (selEdge && cornerMode) { selEdge.pts[selWp].r = 0; drawEdge(selEdge); syncArc(); saveLayout(); } else if (selEdge) { setBend(selEdge, 0); showBend(); syncArc(); saveLayout(); } };
  document.getElementById('arcflip').onclick = () => { if (selEdge) { setBend(selEdge, -(selEdge.bend || 0)); showBend(); syncArc(); saveLayout(); } };
  document.getElementById('arcdone').onclick = closeArc;
  document.querySelectorAll('#posbar [data-p]').forEach(b => b.onclick = () => { if (posNode) { applyPos(posNode, b.dataset.p); saveLayout(); } });
  document.getElementById('posreset').onclick = () => { if (posNode) { resetPos(posNode); saveLayout(); } };
  view.addEventListener('pointerup', end);
  view.addEventListener('pointercancel', () => { mode = null; view.classList.remove('panning'); });
  view.addEventListener('wheel', ev => {
    ev.preventDefault();
    if (ev.ctrlKey || ev.metaKey) zoomAt(Math.exp(-ev.deltaY * 0.01), ev.clientX, ev.clientY);
    else { panX -= ev.deltaX; panY -= ev.deltaY; apply(); }
  }, { passive: false });
  document.getElementById('zin').onclick = () => zoomAt(1.25, innerWidth / 2, innerHeight / 2);
  document.getElementById('zout').onclick = () => zoomAt(0.8, innerWidth / 2, innerHeight / 2);
  addEventListener('keydown', ev => {
    if (ev.target.isContentEditable) return; // typing in a label
    if (ev.key === 'Escape') { endPen(); document.getElementById('ctxmenu').hidden = true; select(-1); setSel([]); }
    if (ev.key === 'Delete' || ev.key === 'Backspace') {
      if (pen) pen.pts.pop();
      else if (selEdge && selWp >= 0 && selEdge.pts && selEdge.pts[selWp]) { selEdge.pts.splice(selWp, 1); selWp = -1; drawEdge(selEdge); showBend(); saveLayout(); }
      else if (selEdge) { setDead(selEdge, true); rebuildNb(); saveLayout(); select(-1); }
    }
  });
  addEventListener('resize', fitView);
}
