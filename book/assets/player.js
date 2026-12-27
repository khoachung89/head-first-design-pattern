/* The player. SCENE is compiled from tools/anim/scenes/*.js: boards say where the objects stand, steps say what
   changes and which calls travel. State is cumulative while consecutive steps stay on one board; the code and
   the console ($code, $out) carry over between boards as well. Shared by every animation page. */
{
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* A long class name may break between its words (Waiting|Driver), never inside one. */
const name = (s) => esc(s).replace(/([a-z])([A-Z])/g, "$1<wbr>$2").replace(/([a-z])\.([A-Z])/g, "$1.<wbr>$2");
const md = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
const PARTS = [["Bài toán", "ink"], ["Cách viết đầu tiên", "bad"], ["Dùng mẫu", "go"], ["Khi có yêu cầu mới", "alt"], ["Cần nhớ", "ok"]];
const ICON = {
  user: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21c0-5 4-6.500 8-6.500s8 1.500 8 6.500", phone: "M7 2h10v20H7zM11 18.500h2", screen: "M3 4h18v12H3zM8 20h8M12 16v4",
  cook: "M5 10h14v10H5zM3 10h18M8 6V3M12 6V3M16 6V3", bike: "M6 13a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM18 13a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM6 17l4-8h6l2 8M10 9l4 8M14 5h3", shop: "M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6",
  cart: "M3 4h3l3 11h9l3-8H7M10 18a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM17 18a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3z", bill: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", money: "M3 6h18v12H3zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  gift: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-6 0-5-5-2-4 1 0 2 2 2 4zM12 7c6 0 5-5 2-4-1 0-2 2-2 4z", bell: "M6 17V11a6 6 0 0 1 12 0v6zM4 17h16M10 20h4", mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", clock: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7v5l3 3", db: "M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0", file: "M6 3h8l4 4v14H6zM14 3v4h4",
  photo: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 8h.01", pin: "M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12zM12 7a2 2 0 1 1 0 4 2 2 0 0 1 0-4z", box: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10", gear: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3",
};
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- widgets: state object -> HTML ---- */
const tone = (c) => c ? `t-${c}` : "";
const head = (s) => s.title ? `<h4>${md(s.title)}</h4>` : "";
const pair = (x) => Array.isArray(x) ? x : [x, x === "" ? "off" : "go"];
const W = {
  obj: (s) => `<div class="obj ${s.k ? "k-" + s.k : ""} ${s.s ? "s-" + s.s : ""}">${s.i ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[s.i]}"/></svg>` : ""}${s.t ? `<small>${name(s.t)}</small>` : ""}<b>${name(s.n)}</b>${s.f && s.f.length ? `<dl>${s.f.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}${s.v ? `<span class="v">${esc(s.v)}</span>` : ""}</div>`,
  nest: (s) => { const lay = (i) => { const l = s.layers[i]; return `<div class="lay ${tone(l.c)} ${s.on === i ? "on" : ""}"><p><b>${esc(l.n)}</b>${l.v ? `<em>${esc(l.v)}</em>` : ""}</p>${i + 1 < s.layers.length ? lay(i + 1) : ""}</div>`; }; return `<div class="box nest">${head(s)}${s.layers.length ? lay(0) : ""}</div>`; },
  stack: (s) => `<div class="box stk">${head(s)}${s.rows.length ? s.rows.map(pair).map(([t, c]) => `<div class="${tone(c)}">${esc(t)}</div>`).join("") : `<div class="t-off">${esc(s.empty || "trống")}</div>`}</div>`,
  table: (s) => `<div class="box">${head(s)}<table>${s.cols ? `<tr>${s.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>` : ""}${s.rows.map((r, i) => `<tr class="${tone((s.hl || {})[i])}">${r.map((c) => { const [t, k] = Array.isArray(c) ? c : [c]; return `<td class="${k ? "cell " + tone(k) : ""}">${md(t)}</td>`; }).join("")}</tr>`).join("").replace(/ class=""/g, "")}</table></div>`,
  bars: (s) => `<div class="box">${head(s)}${s.rows.map(([l, v, t, c]) => `<div class="meter ${tone(c || "go")}"><span>${esc(l)}</span><em>${esc(t)}</em><i style="--w:${Math.max(1, Math.min(100, v))}%"></i></div>`).join("")}</div>`,
  cells: (s) => `<div class="box">${head(s)}${s.rows.map((r) => `<div class="cells">${r.l ? `<span>${esc(r.l)}</span>` : ""}${r.c.map(pair).map(([t, c]) => `<b class="${tone(c)}">${esc(t)}</b>`).join("")}</div>`).join("")}</div>`,
  note: (s) => `<div class="note ${tone(s.c || "go")}"><div>${md(s.t)}</div></div>`,
  time: (s) => {
    const at = (x) => (x - s.from) / (s.to - s.from) * 100;
    return `<div class="box">${head(s)}<div class="time">${s.lanes.map((l, i) => `<div class="lane"><small>${esc(l)}</small>${(s.spans || []).filter((x) => (x.lane || 0) === i).map((x) => `<div class="sp ${tone(x.c || "go")}" style="left:${at(x.a)}%;width:${at(x.b) - at(x.a)}%">${esc(x.t)}</div>`).join("")}</div>`).join("")}</div></div>`;
  },
  tree: (s) => {
    const kids = (id) => s.nodes.filter((n) => (n.p ?? null) === id), pos = {}, wide = (n) => Math.max(30, Math.max(String(n.t).length * 8, String(n.v || "").length * 8) + 20);
    const deepV = s.nodes.some((n) => n.v), H = deepV ? 40 : 28, gap = H + 28;
    let x = 0, deep = 0;
    const walk = (n, d) => { deep = Math.max(deep, d); const k = kids(n.id); if (!k.length) { pos[n.id] = [x + wide(n) / 2, d]; x += wide(n) + 12; } else { const from = x; k.forEach((c) => walk(c, d + 1)); const mid = (pos[k[0].id][0] + pos[k[k.length - 1].id][0]) / 2; pos[n.id] = [Math.max(mid, from + wide(n) / 2), d]; x = Math.max(x, pos[n.id][0] + wide(n) / 2 + 12); } };
    kids(null).forEach((n) => walk(n, 0));
    const y = (d) => H / 2 + 3 + d * gap, w = Math.max(180, x - 12);
    return `<div class="box">${head(s)}<svg class="tree" viewBox="-3 0 ${w + 6} ${y(deep) + H / 2 + 3}" style="max-width:${w * 1.12}px">${s.nodes.filter((n) => (n.p ?? null) !== null).map((n) => `<path class="${tone(n.c || "off")}" d="M${pos[n.p][0]} ${y(pos[n.p][1]) + H / 2}L${pos[n.id][0]} ${y(pos[n.id][1]) - H / 2}" stroke="var(--c)" stroke-width="${n.c && n.c !== "off" ? 2.5 : 1.3}"/>`).join("")}${s.nodes.map((n) => { const [a, d] = pos[n.id], v = wide(n); return `<g class="${tone(n.c || "off")}"><rect x="${a - v / 2}" y="${y(d) - H / 2}" width="${v}" height="${H}" rx="7" fill="${n.c && n.c !== "off" ? "color-mix(in srgb, var(--c) 18%, var(--bg))" : "var(--bg)"}" stroke="var(--c)" stroke-width="1.6"/><text x="${a}" y="${y(d) - (n.v ? 8 : 0)}">${esc(n.t)}</text>${n.v ? `<text class="val" x="${a}" y="${y(d) + 9}">${esc(n.v)}</text>` : ""}</g>`; }).join("")}</svg></div>`;
  },
};
const draw = (s) => W[s.w || "obj"](s);
const pulse = (e) => { if (!calm && e.animate) e.animate([{ background: "color-mix(in srgb, var(--warn) 55%, transparent)" }, { background: "transparent" }], { duration: 900, easing: "ease-out" }); };

/* Replace only what differs, so that widths and colours can glide and a changed value can flash. */
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b.cloneNode(true));
  if (a.nodeType === 3) { if (a.data !== b.data) { a.data = b.data; const v = a.parentElement.closest("dd, .v, em"); if (v) pulse(v); } return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  const x = [...a.childNodes], y = [...b.childNodes];
  y.forEach((n, i) => x[i] ? morph(x[i], n) : a.append(n.cloneNode(true)));
  x.slice(y.length).forEach((n) => n.remove());
}

/* ---- state of every step: before (when it opens) and after (all its calls delivered) ---- */
const steps = SCENE.steps, frames = [];
const patch = (state, set) => { const out = { ...state }; for (const [id, p] of Object.entries(set || {})) out[id] = { ...out[id], ...p }; return out; };
steps.forEach((s, i) => {
  const old = i ? frames[i - 1].after : { $code: {}, $out: {} };
  const base = i && steps[i - 1].b === s.b && !s.reset ? old : { ...SCENE.boards[s.b].items, $code: old.$code, $out: old.$out };
  const before = patch({ ...base, $code: { ...base.$code, on: [] }, $out: { ...base.$out, fresh: 0 } }, s.set);
  let after = before;
  for (const f of s.flows || []) after = patch(patch(after, f.at), f.set);
  const links = s.links || (i && steps[i - 1].b === s.b && !s.reset ? frames[i - 1].links : SCENE.boards[s.b].links) || [];
  frames.push({ before, after, links });
});

let at = 0, playing = false, frozen = false, board = null, els = {}, clock = 0, last = 0, live = null, handle = 0;
const speed = () => Number($("speed").value), items = (state) => Object.entries(state).filter(([id]) => id[0] !== "$");

/* ---- layout: a grid as written on wide stages; on narrow ones each column becomes a row ----
   The scenes are written for a stage of about 770 px. The code stands beside it only while that much is left (else: stack),
   and a page with less than that in all gets the phone layout (narrow). player.css follows these two classes. */
const stacked = () => $("show").clientWidth < 1180, small = () => $("show").clientWidth < 760;
function build(name) {
  $("grid").innerHTML = "";
  els = {};
  for (const [id, s] of Object.entries(SCENE.boards[name].items)) {
    const e = document.createElement("div");
    e.className = "it";
    e.innerHTML = draw(s);
    els[id] = e;
    $("grid").append(e);
  }
  board = name;
}
function layout(state, name) {
  const b = SCENE.boards[name], grid = $("grid"), narrow = small();
  grid.style.gridTemplateColumns = `repeat(${narrow ? 12 : b.cols}, minmax(0, 1fr))`;
  const all = items(state);
  if (!narrow) { for (const [id, s] of all) { const [c, r, cs = 1, rs = 1] = s.at; els[id].style.gridArea = `${r} / ${c} / span ${rs} / span ${cs}`; } return; }
  let row = 1;
  // B.phone names the cells of each row; without it every column becomes a row, two cards at a time.
  if (b.phone) {
    for (const cells of b.phone) {
      const here = cells.map((k) => all.filter(([, s]) => `${s.at[0]},${s.at[1]}` === k).sort((x, y) => !!x[1].hide - !!y[1].hide));
      const n = here.length, w = n === 1 ? (here[0].some(([, s]) => s.w) ? 12 : 8) : n === 2 ? 5 : 4;
      here.forEach((few, i) => few.forEach(([id]) => { els[id].style.gridArea = `${row} / ${n === 1 ? (w === 12 ? 1 : 3) : n === 2 ? 1 + i * 7 : 1 + i * 4} / span 1 / span ${w}`; }));
      row++;
    }
    return;
  }
  if (all.every(([, s]) => s.w)) { all.sort(([, x], [, y]) => x.at[1] - y.at[1] || x.at[0] - y.at[0]).forEach(([id]) => { els[id].style.gridArea = `${row++} / 1 / span 1 / span 12`; }); return; }
  for (let c = 1; c <= b.cols; c++) {
    const here = all.filter(([, s]) => s.at[0] === c).sort((x, y) => x[1].at[1] - y[1].at[1]), nodes = here.filter(([, s]) => !s.w);
    for (let i = 0; i < nodes.length; i += 2) { const few = nodes.slice(i, i + 2); few.forEach(([id], k) => { els[id].style.gridArea = few.length === 1 ? `${row} / 3 / span 1 / span 8` : `${row} / ${1 + k * 7} / span 1 / span ${k ? 5 : 5}`; }); row++; }
    for (const [id] of here.filter(([, s]) => s.w)) els[id].style.gridArea = `${row++} / 1 / span 1 / span 12`;
  }
}
function fill(state) {
  for (const [id, e] of Object.entries(els)) {
    const s = state[id], html = draw(s);
    if (e.dataset.html !== html) { const first = !e.dataset.html; e.dataset.html = html; if (!first || e.innerHTML !== html) { const t = document.createElement("template"); t.innerHTML = html; morph(e.firstElementChild, t.content.firstElementChild); } }
    e.classList.toggle("gone", !!s.hide);
  }
}
/* The panel beside the stage: the real source with the running lines lit, and what the program has printed. */
function side(state) {
  const { $code: c, $out: o } = state, src = SCENE.code[c.key], fc = $("code"), fo = $("out");
  fc.hidden = !src;
  if (src) {
    if (fc.dataset.key !== c.key) { fc.dataset.key = c.key; fc.children[0].textContent = src.cap; fc.children[1].innerHTML = src.lines.map(([pad, html]) => `<div style="--i:${pad}">${html || "&nbsp;"}</div>`).join(""); }
    [...fc.children[1].children].forEach((e, i) => { const on = (c.on || []).includes(i); e.className = on ? `on ${tone(c.c || "go")}` : ""; });
  }
  fo.hidden = !o.file;
  if (o.file) {
    const from = Math.max(0, o.n - Math.max(8, o.fresh || 0)), all = SCENE.out[o.file].slice(from, o.n);
    fo.children[0].textContent = o.file === "before.txt" ? "Bản đầu tiên in ra" : "Chương trình in ra";
    fo.children[1].innerHTML = all.length ? all.map((l, i) => `<div class="${from + i >= o.n - (o.fresh || 0) ? `on ${tone(o.c || "go")}` : ""}">${esc(l) || "&nbsp;"}</div>`).join("") : "<div>…</div>";
  }
}
/* Give everything the height of its tallest state, so that nothing jumps between steps. */
function measure() {
  const say = $("say"), flow = $("flow"), stage = $("stage");
  // On a phone the calls are listed right under the stage, above the code.
  $("show").classList.toggle("stack", stacked());
  $("show").classList.toggle("narrow", small());
  (stacked() ? stage : $("show")).after(flow);
  say.style.minHeight = flow.style.minHeight = stage.style.minHeight = "";
  let hs = 0, hf = 0, hg = 0;
  measure.need = {};
  measure.side = steps.map(() => 0);
  steps.forEach((s, i) => {
    $("show").classList.toggle("wide", !!s.wide);
    if (i === 0 || steps[i - 1].b !== s.b || board !== s.b) build(s.b);
    const high = (measure.need[s.b + !!s.wide] ||= {});
    for (const st of [frames[i].before, frames[i].after]) { layout(st, s.b); fill(st); side(st); for (const id in els) high[id] = Math.max(high[id] || 0, els[id].firstElementChild.offsetHeight); if (!s.wide) measure.side[i] = Math.max(measure.side[i], [...$("side").children].reduce((h, e) => h + (e.hidden ? 0 : e.offsetHeight + 12), -12)); }
    words(i);
    hs = Math.max(hs, say.offsetHeight); hf = Math.max(hf, flow.offsetHeight);
  });
  steps.forEach((s, i) => { if (i && steps[i - 1].b === s.b) return; $("show").classList.toggle("wide", !!s.wide); build(s.b); layout(frames[i].before, s.b); for (const id in els) els[id].style.minHeight = measure.need[s.b + !!s.wide][id] + "px"; hg = Math.max(hg, $("grid").scrollHeight); });
  say.style.minHeight = hs + "px";
  if (!stacked()) flow.style.minHeight = hf + "px";
  measure.stage = Math.max(hg + 56, 300);
  board = null;
}

/* ---- wires ---- */
const box = (id) => { const g = $("stage").getBoundingClientRect(), r = els[id].firstElementChild.getBoundingClientRect(); return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height }; };
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
function clip(r, [tx, ty], gap, [ox, oy]) {
  const [mx, my] = mid(r), cx = mx + ox, cy = my + oy, dx = tx - cx, dy = ty - cy;
  const kx = dx ? ((dx > 0 ? r.x + r.w : r.x) - cx) / dx : Infinity, ky = dy ? ((dy > 0 ? r.y + r.h : r.y) - cy) / dy : Infinity;
  const k = Math.min(kx, ky), len = Math.hypot(dx, dy) || 1;
  return [cx + dx * k + dx / len * gap, cy + dy * k + dy / len * gap];
}
function route(from, to, off, state) {
  const a = box(from), b = box(to), [ax, ay] = mid(a), [bx, by] = mid(b), len = Math.hypot(bx - ax, by - ay) || 1;
  if (from === to) return { d: `M${ax - 26} ${a.y - 2}C${ax - 34} ${a.y - 26} ${ax + 34} ${a.y - 26} ${ax + 26} ${a.y - 3}`, head: `M${ax + 21} ${a.y - 13}L${ax + 26} ${a.y - 3}L${ax + 34} ${a.y - 11}`, self: true };
  const nx = -(by - ay) / len, ny = (bx - ax) / len, S = $("stage");
  const others = Object.keys(els).filter((id) => id !== from && id !== to && !state[id].hide).map(box);
  // Bend around the middle of the gap, not of the centres: a wide panel would otherwise swallow the bend.
  const u = clip(a, [bx, by], 0, [0, 0]), v = clip(b, [ax, ay], 0, [0, 0]), hx = (u[0] + v[0]) / 2, hy = (u[1] + v[1]) / 2;
  let best = null;
  for (const bend of [0, 45, -45, 90, -90, 140, -140, 200, -200]) {
    const c = [hx + nx * (off + bend * 2), hy + ny * (off + bend * 2)], sh = [nx * off, ny * off], p = clip(a, c, 3, sh), q = clip(b, c, 7, sh);
    let cost = Math.abs(bend) / 60;
    for (let i = 1; i < 20; i++) {
      const t = i / 20, x = (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * c[0] + t * t * q[0], y = (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * c[1] + t * t * q[1];
      if (others.some((r) => x > r.x - 5 && x < r.x + r.w + 5 && y > r.y - 5 && y < r.y + r.h + 5)) cost += 3;
      if (x < 4 || y < 4 || x > S.clientWidth - 4 || y > S.clientHeight - 4) cost += 4;
    }
    if (!best || cost < best.cost) best = { cost, d: `M${p}Q${c} ${q}`, c, p, q };
  }
  const g = Math.atan2(best.q[1] - best.c[1], best.q[0] - best.c[0]), w = (s, k = 11) => `${best.q[0] - Math.cos(g + s) * k} ${best.q[1] - Math.sin(g + s) * k}`;
  best.head = `M${w(.5)}L${best.q}L${w(-.5)}`;
  best.tri = `M${w(.5, 15)}L${best.q}L${w(-.5, 15)}Z`;
  return best;
}
const label = (i, id) => { const s = frames[i].after[id]; return (!s.w && s.n) || s.title || s.label || id; };
function words(i) {
  const s = steps[i];
  $("say").children[0].textContent = s.h;
  $("say").children[1].innerHTML = md(s.t);
  $("flow").innerHTML = (s.flows || []).map((f, k) => `<li data-n="${k + 1}" class="t-${f.c || "go"}">${esc(label(i, f.f))}${f.f === f.to ? "" : `${f.r ? " trả về " : " → "}${esc(label(i, f.to))}`}: <b>${esc(f.m)}</b></li>`).join("");
}

/* ---- one step ---- */
const DUR = 1150, GAP = 260;
function open(i) {
  const s = steps[i], f = frames[i], fresh = board !== s.b || $("show").classList.contains("wide") !== !!s.wide;
  $("show").classList.toggle("wide", !!s.wide);
  if (fresh) { build(s.b); for (const id in els) els[id].style.minHeight = measure.need[s.b + !!s.wide][id] + "px"; }
  const was = {};
  if (!fresh && !calm) for (const id in els) was[id] = els[id].classList.contains("gone") ? null : els[id].getBoundingClientRect();
  els && Object.values(els).forEach((e) => e.getAnimations && e.getAnimations().forEach((a) => a.cancel()));
  layout(f.before, s.b);
  fill(f.before);
  side(f.before);
  words(i);
  // Tall enough from the start for the code and all that will be printed: the cards must not move under the calls.
  $("stage").style.minHeight = stacked() ? "" : Math.max(measure.stage, measure.side[i]) + "px";
  const flows = s.flows || [], used = new Set(flows.flatMap((x) => [x.f, x.to, ...Object.keys(x.set || {})]).concat(Object.keys(s.set || {}), s.keep || []));
  for (const id in els) els[id].classList.toggle("dim", !!flows.length && !used.has(id));
  live = { i, flows: [], end: 0 };
  let t = 200, start = 0;
  flows.forEach((x, k) => { if (!(x.w && k)) start = t; live.flows.push({ ...x, start, stop: start + DUR, state: 0 }); t = Math.max(t, live.flows[k].stop + GAP); });
  live.end = t;
  wire();
  // A card given a new cell slides there from the old one.
  for (const id in was) if (was[id]) { const n = els[id].getBoundingClientRect(), dx = was[id].left - n.left, dy = was[id].top - n.top; if (Math.hypot(dx, dy) > 3) els[id].animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 750 / speed(), easing: "cubic-bezier(.3, .8, .3, 1)" }); }
  clock = calm ? live.end + 1 : 0;
  $("stage").setAttribute("aria-label", `${s.h}. ${s.t} `.replace(/[`*]/g, "") + flows.map((x, k) => `${k + 1}. ${$("flow").children[k].textContent}`).join(" "));
  tick(performance.now(), true);
}
const NS = "http://www.w3.org/2000/svg";
function wire() {
  const svg = document.querySelector(".wires"), over = $("over"), state = frames[live.i].after;
  svg.innerHTML = over.innerHTML = "";
  live.links = [];
  for (const [from, to, kind] of frames[live.i].links) {
    if (state[from].hide || state[to].hide) continue;
    const r = route(from, to, 0, state), e = document.createElementNS(NS, "g");
    e.setAttribute("class", `link ${kind || "has"}`);
    e.innerHTML = `<path d="${r.d}"/>${kind === "is" ? `<path class="tri" d="${r.tri}"/>` : `<path class="head" d="${r.head}"/>`}`;
    svg.append(e);
    live.links.push([from, to, e]);
  }
  tie(frames[live.i].before);
  const groups = {}, key = (x) => [x.f, x.to].sort().join("|");
  live.flows.forEach((x) => { (groups[key(x)] ||= []).push(x); });
  live.flows.forEach((x, k) => {
    const g = groups[key(x)], j = g.indexOf(x), off = (j - (g.length - 1) / 2) * 24 * (x.f < x.to ? 1 : -1);
    const r = route(x.f, x.to, off, state), e = document.createElementNS(NS, "g");
    e.innerHTML = `<path d="${r.d}"/><path class="head" d="${r.head}"/>`;
    e.setAttribute("class", `call t-${x.c || "go"}${x.x ? " cut" : ""}${x.r ? " ret" : ""}`);
    svg.append(e);
    x.g = e; x.path = e.firstChild; x.len = x.path.getTotalLength();
    const m = x.path.getPointAtLength(x.len * (g.length > 1 && !x.x && !r.self ? .36 + .28 * (j / (g.length - 1)) : .5));
    x.num = Object.assign(document.createElement("div"), { className: `num t-${x.c || "go"}`, textContent: k + 1 });
    x.num.style.transform = `translate(${m.x - 11}px, ${m.y - 11}px)`;
    x.pk = Object.assign(document.createElement("span"), { className: `pk t-${x.c || "go"}`, textContent: x.m });
    x.num.style.visibility = x.pk.style.visibility = "hidden";
    over.append(x.num, x.pk);
  });
}
/* A link is there only while both its cards are. */
const tie = (state) => live.links.forEach(([a, b, e]) => { e.style.visibility = state[a].hide || state[b].hide ? "hidden" : ""; });
const ease = (t) => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
function move() {
  const W = $("stage").clientWidth;
  let changed = false;
  live.flows.forEach((x, k) => {
    const t = (clock - x.start) / DUR, running = t >= 0 && clock < x.stop;
    if (t >= 0 && !x.state) { x.state = 1; x.g.classList.add("run"); live.links.forEach(([a, b, e]) => { if ((a === x.f && b === x.to) || (a === x.to && b === x.f)) e.style.opacity = 0; }); changed ||= !!(x.at); }
    $("flow").children[k].className = `t-${x.c || "go"} ${running ? "on" : clock >= x.stop ? "done" : ""}`;
    x.pk.style.visibility = (x.x ? t > 0 : t > 0 && t < 1) ? "visible" : "hidden";
    if (x.pk.style.visibility === "visible") {
      const e = Math.min(ease(Math.min(1, t)), x.x ? .55 : 1), pt = x.path.getPointAtLength(x.len * e);
      if (x.x && e >= .55 && !x.lost) { x.lost = true; x.pk.classList.add("x"); x.pk.textContent = `✕ ${x.m}`; }
      const w = x.pk.offsetWidth, h = x.pk.offsetHeight;
      x.pk.style.transform = `translate(${Math.max(4, Math.min(W - w - 4, pt.x - w / 2))}px, ${pt.y - h / 2}px)`;
    }
    if (clock >= x.stop && x.state < 2) {
      x.state = 2; changed = true;
      if (!x.x) { x.num.style.visibility = "visible"; if (!calm && clock < x.stop + 200) els[x.to].firstElementChild.animate([{ transform: "none" }, { transform: "scale(1.05)" }, { transform: "none" }], 420); }
    }
  });
  if (changed) { let st = frames[live.i].before; live.flows.forEach((x) => { if (x.state && x.at) st = patch(st, x.at); if (x.state === 2) st = patch(st, x.set); }); fill(st); side(st); tie(st); }
}
function wait() { const s = steps[at]; return Math.max(live.end + 1000, 1500 + (s.h + s.t).length * 45); }
function tick(now, once) {
  cancelAnimationFrame(handle);
  const dt = Math.min(60, now - last);
  last = now;
  if (!frozen && !once) clock += dt * speed();
  move();
  if (playing && clock >= wait()) { if (at < steps.length - 1) return show(at + 1); playing = false; button(); }
  if (!frozen && (playing || clock < live.end + 100)) handle = requestAnimationFrame((t) => tick(t));
}
const GO = { play: ["Phát", "M7 4v16l13-8z"], pause: ["Tạm dừng", "M6 4h4v16H6zM14 4h4v16h-4z"] };
function button() { const [l, d] = GO[playing ? "pause" : "play"]; $("go").innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; $("go").setAttribute("aria-label", l); $("say").setAttribute("aria-live", playing ? "off" : "polite"); }
function show(i) {
  at = Math.max(0, Math.min(steps.length - 1, i));
  frozen = false;
  open(at);
  const s = steps[at], n = $("parts");
  [...n.children].forEach((b, k) => { if (k === s.p) { b.setAttribute("aria-current", "step"); if (b.offsetLeft < n.scrollLeft || b.offsetLeft + b.offsetWidth > n.scrollLeft + n.clientWidth) n.scrollLeft = b.offsetLeft - 20; } else b.removeAttribute("aria-current"); });
  $("seek").value = at;
  $("seek").setAttribute("aria-valuetext", `Bước ${at + 1}: ${s.h}`);
  $("count").textContent = `${at + 1}/${steps.length}`;
  button();
  last = performance.now();
  handle = requestAnimationFrame((t) => tick(t));
}
const step = (d) => { playing = false; show(at + d); };
function toggle() {
  if (playing) { playing = false; frozen = true; return button(); }
  playing = true;
  if (at === steps.length - 1 && clock >= live.end) return show(0);
  frozen = false; button(); last = performance.now(); tick(last);
}

$("parts").innerHTML = PARTS.map(([p, c]) => `<button style="--pc:var(--${c})">${p}</button>`).join("");
[...$("parts").children].forEach((b, k) => { b.onclick = () => { playing = false; show(steps.findIndex((s) => s.p === k)); }; });
$("seek").max = steps.length - 1;
$("go").onclick = toggle;
$("first").onclick = () => { playing = false; show(0); };
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);
$("redo").onclick = () => step(0);
$("seek").oninput = () => { playing = false; show(Number($("seek").value)); };
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("select, input")) return;
  if (e.key === "ArrowRight") step(1);
  else if (e.key === "ArrowLeft") step(-1);
  else if (e.key === " " && !e.target.matches("button, a, summary")) { e.preventDefault(); toggle(); }
});
/* #7 opens step 7 and waits; without it the animation starts by itself. */
const asked = () => { const n = parseInt(location.hash.slice(1), 10); return n >= 1 && n <= steps.length ? n - 1 : -1; };
playing = !calm && asked() < 0;
measure();
show(Math.max(0, asked()));
addEventListener("hashchange", () => { if (asked() >= 0) { playing = false; show(asked()); } });
let wide = $("show").clientWidth;
const again = () => { measure(); const c = clock; show(at); if (c > live.end) clock = live.end + 1; };
new ResizeObserver(() => { if ($("show").clientWidth !== wide) { wide = $("show").clientWidth; again(); } }).observe($("show"));
document.fonts?.ready.then(again);
window.player = { show(i) { playing = false; show(i); }, finish() { clock = live.end + 1; tick(performance.now(), true); }, steps, frames, get els() { return els; } };
}
