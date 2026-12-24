// Farming futures: the four farmer cards (radar), the crop-cycle rings and the nutrient line graphs.
// Radars, rings and line graphs are the Figma artwork (Presentation > Frame 7, "secondary research" panel), inlined as SVG with hover added;
// Suresh has no ring/radar there, so his radar is Achaiah's template re-plotted and his ring is drawn from the Notion slide in the same style.
import fs from "node:fs";
import path from "node:path";
const dir = path.join(import.meta.dirname, "ff-farm");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const levels = JSON.parse(read("levels.json"));
const rings = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "ff-rings.json"), "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const f1 = (n) => Math.round(n * 10) / 10;

const AX = ["Age", "Class", "Experience", "Caste", "Education"];
const CX = 129.664, CY = 132.076, STEP = 111.8 / 5;
const DIR = [-90, -18, 54, 126, 198].map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]);
function radar(key, who) {
  let s = read(`radar_${key === "sitalakshmi" ? "sita" : key}.svg`).trim();
  const hot = levels[key === "sitalakshmi" ? "sita" : key].map((l, i) => `<circle class="ff-rh" cx="${f1(CX + DIR[i][0] * l * STEP)}" cy="${f1(CY + DIR[i][1] * l * STEP)}" r="15" data-a="${AX[i]}" data-l="${l}" data-w="${esc(who)}"/>`).join("");
  return s.replace(/<svg /, `<svg class="ff-radar" role="img" aria-label="${esc(who)}'s profile on five axes: age ${levels[key === "sitalakshmi" ? "sita" : key][0]}, class ${levels[key === "sitalakshmi" ? "sita" : key][1]}, experience ${levels[key === "sitalakshmi" ? "sita" : key][2]}, caste ${levels[key === "sitalakshmi" ? "sita" : key][3]}, education ${levels[key === "sitalakshmi" ? "sita" : key][4]} out of 5" `).replace("</svg>", hot + "</svg>");
}

// ---- Suresh's ring in the Figma style: two rings (millet inside, livestock outside), arcs measured from the Notion slide ----
const PH = { prep: ["#B1C8EB", "land prep"], sow: ["#CFE8B7", "sowing"], plant: ["#F1DB97", "transplanting"], harv: ["#EEA285", "harvest start"], post: ["#AA8D87", "harvest end"], grey: ["#D9D9D9", ""] };
const SUR = {"inner": [[0, 1, "grey"], [29, 30, "grey"], [152, 153, "grey"], [153, 181, "prep"], [182, 210, "plant"], [210, 211, "grey"], [211, 240, "harv"], [240, 269, "grey"], [271, 299, "post"], [299, 300, "grey"], [300, 329, "post"], [330, 331, "grey"], [360, 360, "grey"]], "outer": [[56, 57, "grey"], [151, 152, "grey"], [152, 180, "sow"], [180, 181, "plant"], [181, 185, "sow"], [185, 219, "grey"], [303, 304, "grey"], [330, 331, "grey"]]};
const pt = (r, a) => [246.5 + r * Math.sin((a * Math.PI) / 180), 246.5 - r * Math.cos((a * Math.PI) / 180)];
const sector = (r0, r1, a0, a1) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0), b = a1 - a0 > 180 ? 1 : 0; return `M${f1(x0)} ${f1(y0)}A${r1} ${r1} 0 ${b} 1 ${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}A${r0} ${r0} 0 ${b} 0 ${f1(x3)} ${f1(y3)}Z`; };
function sureshRing() {
  const radii = { inner: [145, 159], outer: [168, 181] };
  let b = [138, 164, 187].map((r) => `<circle cx="246.5" cy="246.5" r="${r}" fill="none" stroke="#868686" stroke-width=".6" stroke-dasharray="1 2"/>`).join("") + [0, 90, 180, 270].map((a) => { const [x0, y0] = pt(130, a), [x1, y1] = pt(194, a); return `<path d="M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}" stroke="#868686" stroke-width=".6" stroke-dasharray="1 2"/>`; }).join("");
  Object.entries(SUR).forEach(([k, segs], ri) => {
    const [r0, r1] = radii[k];
    segs.filter(([a, z, p]) => z - a > 2 && p).forEach(([a, z, p], n) => { b += `<g id="Ellipse s${ri}_${n}" data-ring="${ri}"${p === "grey" ? "" : ` class="ph" data-p="${PH[p][1]}"`}><path d="${sector(r0, r1, a, Math.min(z, 359.9))}" fill="${PH[p][0]}"/></g>`; });
  });
  const j = read("ring_achaiah.svg"), jn = /<path id="january"[^>]*\/>/.exec(j), ar = /<path id="Vector 233"[^>]*\/>/.exec(j);
  return `<svg viewBox="36.5 36.5 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">${b}${jn ? jn[0] : ""}${ar ? ar[0] : ""}</svg>`;
}
const RVB = { achaiah: "36.5 36.5 420 420", anurag: "39.5 39.5 420 420", sitalakshmi: "127 127 420 420", suresh: "36.5 36.5 420 420" }; // one common scale: ring centre +/- 210
const ring = (key) => (key === "suresh" ? sureshRing() : read(`ring_${key === "sitalakshmi" ? "sita" : key}.svg`).trim()).replace(/viewBox="[^"]*"/, `viewBox="${RVB[key]}"`);

const CROPS = { achaiah: ["rice", "coffee", "pepper", "areca nut"], anurag: ["rice", "wheat", "millet", "mustard", "flaxseed", "sesame", "gram", "moong", "mash", "sugarcane"], sitalakshmi: ["rice", "red rice", "black rice", "sugarcane"] };
const LCFG = { anurag: [57.7, 396.5, 343.6, 143 / 59.0], sitalakshmi: [252.6, 593.1, 346.3, 98 / 77.3], achaiah: [57.6, 403.4, 346.0, 1] };
const lines = (key, who) => { const [x0, x1, base, k] = LCFG[key]; return read(`lines_${{ achaiah: "achaiah", anurag: "anurag", sitalakshmi: "sita" }[key]}.svg`).trim().replace(/<svg /, `<svg class="ff-nl" data-crops="${esc(CROPS[key].join("|"))}" data-w="${esc(who)}" data-x0="${x0}" data-x1="${x1}" data-base="${base}" data-per="${f1(((base - 46) / 80) * 100) / 100}" data-k="${k}" role="img" aria-label="Nutrient content (minerals, fibres, vitamins, fat, proteins, carbohydrates) across ${esc(who)}'s crops: ${CROPS[key].join(", ")}" `); };

const IC = {
  achaiah: [["areca nut", 572, 2315], ["pepper", 642, 2315], ["coffee", 712, 2315], ["rice", 780, 2315]],
  anurag: [["sugarcane", 1060, 2308], ["mash", 1130, 2309], ["moong", 1201, 2309], ["gram", 1269, 2308], ["wheat", 1341, 2308], ["rice", 1412, 2309], ["sesame", 1060, 2395], ["flaxseed", 1131, 2396], ["mustard", 1201, 2395], ["millet", 1269, 2394]],
  sitalakshmi: [["sugarcane", 1702, 2310], ["rice", 1772, 2311], ["red rice", 1842, 2311], ["black rice", 1910, 2310]],
  suresh: [["millet", 2209, 2312], ["livestock", 2280, 2312]],
};
const icons = (k) => `<ul class="ff-ics" aria-label="Crops and livestock">${IC[k].map(([n, x, y]) => `<li><img data-src="06" data-crop="${x - 35},${y - 35},70,70" data-w="140" alt=""><span>${n}</span></li>`).join("")}</ul>`;
const F = [
  { k: "achaiah", n: "Achaiah", no: 3, place: ["Coorg", "Karnataka"], acres: "50 acres", sq: 5, land: "irrigated land", icons: "440,2262,490,100", q: "Even with 50 acres of land and a monoculture estate in Coorg, it is difficult to get sustainable profit from my land." },
  { k: "anurag", n: "Anurag", no: 1, place: ["Amritsar", "Punjab"], acres: "10 acres", sq: 1, land: "irrigated land", icons: "988,2262,510,190", q: "Doing conscious agriculture is important to me, because I have grown up seeing the negative impacts of the green revolution." },
  { k: "sitalakshmi", n: "Sitalakshmi", no: 2, place: ["Vijaywada", "Andhra Pradesh"], acres: "5 acres", sq: 1, land: "irrigated land", icons: "1560,2262,500,100", q: "I tried organic agriculture and found it very difficult to sustain. That is why i have switched back to cash crops." },
  { k: "suresh", n: "Suresh", no: 4, place: ["Chintamani", "Karnataka"], acres: "10 acres", acresNote: "(shared in a joint family)", sq: 0.4, land: "dry-land", icons: "2112,2262,300,120", q: "Livestock is my primary source of income. I grow ragi since it is nutritious and will help with my mother's diabetes." },
];
const drops = '<svg class="ff-dr" viewBox="0 0 48 30" aria-hidden="true"><path d="M13 2C13 2 4 13 4 19a9 9 0 0 0 18 0C22 13 13 2 13 2Z" fill="#8da0cb"/><path d="M35 2C35 2 26 13 26 19a9 9 0 0 0 18 0C44 13 35 2 35 2Z" fill="#8da0cb"/></svg>';
const dry = '<svg class="ff-dr" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="11" fill="none" stroke="#b5b5b5" stroke-width="3"/><path d="M7 23L23 7" stroke="#b5b5b5" stroke-width="3"/></svg>';
const squares = (n) => `<div class="ff-sq" role="img" aria-label="${n >= 1 ? n + " of 5 land blocks" : "a fraction of one land block"}">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < Math.floor(n) ? "on" : i === Math.floor(n) && n % 1 ? "part" : ""}"></i>`).join("")}</div>`;

export function ffFarmers() {
  const card = (f, inner, cls = "") => `<article class="ff-fk ${cls}" data-f="${f.k}">${inner}</article>`;
  const head = `<div class="ff-scale3"><span>LARGE FARMER</span><i></i><span>SMALL FARMER</span></div>`;
  const cards = F.map((f) => card(f, `<b class="ff-fv" aria-hidden="true">FARMER - ${f.no}</b><header><h3>${f.n}</h3><p>${f.place[0]}<br>${f.place[1]}</p></header><div class="ff-rad">${radar(f.k, f.n)}</div>${icons(f.k)}<p class="ff-ac"><b>${f.acres}</b>${f.acresNote ? `<small>${f.acresNote}</small>` : ""}</p>${squares(f.sq)}<p class="ff-ld">${f.land === "dry-land" ? dry : drops}<span>${f.land}</span></p>`, "ff-fp")).join("");
  const rg = F.map((f) => card(f, `<div class="ff-rng" data-w="${f.n}" data-crops="${esc(IC[f.k].map((c) => c[0]).join("|"))}">${ring(f.k)}</div>`)).join("");
  const leg = `<ul class="ff-rl2"><li><i style="background:#B1C8EB"></i>land prep</li><li><i style="background:#CFE8B7"></i>sowing</li><li><i style="background:#F1DB97"></i>transplant</li><li><i style="background:#EEA285"></i>harvest start</li><li><i style="background:#AA8D87"></i>harvest end</li><li><i class="d"></i>irrigation/manuring</li></ul>`;
  const nl = `<ul class="ff-rl2"><li><i style="background:#9EB9F3"></i>minerals</li><li><i style="background:#F6CF71"></i>fibres</li><li><i style="background:#87C55F"></i>vitamins</li><li><i style="background:#F89C74"></i>fat</li><li><i style="background:#DCB0F2"></i>proteins</li><li><i style="background:#66C5CC"></i>carbohydrates</li></ul>`;
  const ng = F.map((f) => card(f, f.k === "suresh" ? "" : `<div class="ff-lnw">${lines(f.k, f.n)}</div>`, f.k === "suresh" ? "empty" : "")).join("");
  const qs = F.map((f) => `<figure class="ff-qc"><blockquote>&ldquo; ${esc(f.q)} &rdquo;</blockquote><figcaption>${f.n.toLowerCase()}</figcaption></figure>`).join("");
  return `<div class="ff-farm">${head}<div class="ff-fk4">${cards}</div>
<div class="ff-fh2"><h3>crop cycle</h3>${leg}</div><div class="ff-fk4">${rg}</div>
<div class="ff-fh2"><h3>nutrient graph</h3>${nl}</div><div class="ff-fk4">${ng}</div>
<div class="ff-fk4 q">${qs}</div></div>
<script>(()=>{const root=document.currentScript.previousElementSibling,tt=document.createElement("div");tt.className="ff-tt";tt.hidden=true;root.style.position="relative";root.appendChild(tt);
const show=(e,html)=>{tt.innerHTML=html;tt.hidden=false;const c=root.getBoundingClientRect();tt.style.left=(e.clientX-c.left)+"px";tt.style.top=(e.clientY-c.top-14)+"px"},hide=()=>{tt.hidden=true};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const LV=["","very low","low","medium","high","very high"];
// radar: each vertex of the profile shape
root.querySelectorAll(".ff-rh").forEach(h=>{h.addEventListener("mousemove",e=>show(e,"<b>"+h.dataset.a+"</b>"+h.dataset.w+": level "+h.dataset.l+" of 5 ("+LV[Math.round(+h.dataset.l)]+")"));h.addEventListener("mouseleave",hide)});
// rings: every ring is one crop, inner to outer = the icons left to right; hovering an arc highlights its whole ring and that icon
root.querySelectorAll(".ff-rng").forEach(w=>{const svg=w.querySelector("svg"),vb=svg.viewBox.baseVal,cx=vb.x+vb.width/2,cy=vb.y+vb.height/2,crops=w.dataset.crops.split("|"),card=w.closest(".ff-fk"),icons=[...root.querySelectorAll('.ff-fk.ff-fp[data-f="'+card.dataset.f+'"] .ff-ics li')];
const segs=[...svg.querySelectorAll('g[id^="Ellipse"]')].map(g=>{let shape=null;const u=g.querySelector("use");if(u){shape=svg.querySelector(u.getAttribute("href"))}else shape=g.querySelector("path");let rad=0,ang=[];try{const L=shape.getTotalLength(),n=24;for(let i=0;i<=n;i++){const p=shape.getPointAtLength(L*i/n);rad+=Math.hypot(p.x-cx,p.y-cy)/(n+1);ang.push((Math.atan2(p.x-cx,-(p.y-cy))*180/Math.PI+360)%360)}}catch(e){}
return{g,rad,ang,ring:g.dataset.ring!=null?+g.dataset.ring:null}});
if(segs.some(s=>s.ring===null)){const rs=[...new Set(segs.map(s=>Math.round(s.rad/4)))].sort((a,b)=>a-b);const bands=[];rs.forEach(r=>{if(bands.length&&r-bands[bands.length-1].at(-1)<=1)bands[bands.length-1].push(r);else bands.push([r])});segs.forEach(s=>{if(s.ring===null){const k=Math.round(s.rad/4);s.ring=Math.max(0,bands.findIndex(b=>b.includes(k)))}})}
const rings=[...new Set(segs.map(s=>s.ring))].sort((a,b)=>a-b);segs.forEach(s=>{s.ri=rings.indexOf(s.ring)});
const months=a=>{const A=[...a].sort((x,y)=>x-y);let gap=0,gi=0;for(let i=0;i<A.length;i++){const d=((A[(i+1)%A.length]-A[i])+360)%360;if(d>gap){gap=d;gi=i}}const s=A[(gi+1)%A.length],e=A[gi],m0=Math.floor(s/30)%12,m1=Math.floor(((e-0.01+360)%360)/30)%12;return m0===m1?MON[m0]:MON[m0]+" to "+MON[m1]};
const setOn=(ri)=>{w.classList.toggle("rhov",ri!==null);segs.forEach(s=>s.g.classList.toggle("ron",s.ri===ri));icons.forEach((li,i)=>li.classList.toggle("on",i===ri))};
segs.forEach(s=>{s.g.style.cursor="pointer";s.g.addEventListener("mousemove",e=>{setOn(s.ri);const crop=crops[Math.min(s.ri,crops.length-1)]||"",ph=s.g.dataset.p;show(e,"<b>"+crop+"</b>"+w.dataset.w+(ph?" · "+ph:"")+(ph&&s.ang.length?" · "+months(s.ang):""))});s.g.addEventListener("mouseleave",()=>{setOn(null);hide()})});
icons.forEach((li,i)=>{li.addEventListener("mouseenter",()=>setOn(i<rings.length?rings[i]:null));li.addEventListener("mouseleave",()=>setOn(null))})});
// nutrient lines: hover a line to isolate that nutrient; the tooltip names the crop under the pointer and reads the value off the axis
const NUT={"#66C5CC":"carbohydrates","#F6CF71":"fibres","#F89C74":"fat","#DCB0F2":"proteins","#87C55F":"vitamins","#9EB9F3":"minerals"};
root.querySelectorAll("svg.ff-nl").forEach(svg=>{const D=svg.dataset,crops=D.crops.split("|"),x0=+D.x0,x1=+D.x1,base=+D.base,per=+D.per,k=+D.k;
const els=[...svg.querySelectorAll("[fill],[stroke]")].filter(n=>n.tagName==="path"&&NUT[(n.getAttribute("stroke")||"").toUpperCase()]);
els.forEach(n=>{const col=n.getAttribute("stroke").toUpperCase();n.dataset.w0=n.getAttribute("stroke-width");n.classList.add("ff-ln1");n.dataset.c=col;const h=document.createElementNS("http://www.w3.org/2000/svg","path");h.setAttribute("d",n.getAttribute("d"));h.setAttribute("fill","none");h.setAttribute("stroke","transparent");h.setAttribute("stroke-width","16");h.setAttribute("pointer-events","stroke");h.classList.add("ff-lh");svg.appendChild(h);
h.addEventListener("mousemove",e=>{const r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,sx=vb.x+(e.clientX-r.left)/r.width*vb.width;let y=null;try{const L=h.getTotalLength(),pts=[];for(let i=0;i<=500;i++){const p=h.getPointAtLength(L*i/500);if(Math.abs(p.x-sx)<3)pts.push(p.y)}if(pts.length)y=pts.reduce((a,b)=>a+b,0)/pts.length}catch(err){}
svg.classList.add("hov");svg.querySelectorAll(".ff-ln1").forEach(m=>{const on=m.dataset.c===col;m.classList.toggle("on",on);m.setAttribute("stroke-width",on?String(+m.dataset.w0*1.9):m.dataset.w0)});
const i=Math.max(0,Math.min(crops.length-1,Math.round((sx-x0)/(x1-x0)*(crops.length-1)))),v=y==null?null:Math.max(0,(base-y)/per*k);
show(e,"<b>"+NUT[col]+"</b>"+svg.dataset.w+" · "+crops[i]+(v==null?"":"<br>"+Math.round(v*10)/10))});
h.addEventListener("mouseleave",()=>{svg.classList.remove("hov");svg.querySelectorAll(".ff-ln1").forEach(m=>{m.classList.remove("on");m.setAttribute("stroke-width",m.dataset.w0)});hide()})})});
})()</script>`;
}
