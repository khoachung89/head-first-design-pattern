/* Draws class and sequence diagrams as plain SVG at build time, so readers download no diagram library.
   The text format is described in tools/book/README.md. Both functions throw when a diagram would be wrong or unreadable. */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONO = 7.45, SANS = 8.1, SMALL = 6.9;
const lines = (src) => src.split("\n").map((l) => l.trim()).filter(Boolean);
const svg = (w, h, title, body) => `<figure class="dia"><div class="pan" tabindex="0" role="group" aria-label="${esc(title)}"><svg viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}" role="img" aria-label="${esc(title)}">${body}</svg></div><figcaption>${esc(title)}</figcaption></figure>`;
const text = (x, y, s, cls, anchor = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls}" text-anchor="${anchor}">${esc(s)}</text>`;

const ARROWS = { "--|>": "extends", "..|>": "implements", "-->": "uses", "..>": "creates", "o->": "holds" };

function classDiagram(src) {
  let title = "";
  const nodes = {}, edges = [];
  for (const l of lines(src)) {
    let m;
    if ((m = l.match(/^title (.+)$/))) title = m[1];
    else if ((m = l.match(/^(\S+) (--\|>|\.\.\|>|-->|\.\.>|o->) (\S+)(?: : (.+))?$/))) edges.push({ a: m[1], kind: ARROWS[m[2]], b: m[3], label: m[4] || "" });
    else if ((m = l.match(/^(\S+) @(\d+),(\d+)(?: <<(.+?)>>)?(?: \{(.*)\})?$/))) nodes[m[1]] = { name: m[1].replace(/_/g, " "), c: +m[2], r: +m[3], stereo: m[4] || "", members: (m[5] || "").split(";").map((x) => x.trim()).filter(Boolean) };
    else throw new Error(`class diagram: cannot read "${l}"`);
  }
  if (!title) throw new Error("class diagram: needs a title line");
  const all = Object.values(nodes), at = {};
  for (const n of all) {
    if (at[[n.c, n.r]]) throw new Error(`class diagram: two boxes at ${n.c},${n.r}`);
    at[[n.c, n.r]] = n;
    n.w = Math.max(96, n.name.length * SANS + 28, n.stereo.length * SMALL + 40, ...n.members.map((x) => x.length * MONO + 24));
    n.h = (n.stereo ? 50 : 36) + (n.members.length ? n.members.length * 19 + 10 : 0);
  }
  for (const e of edges) for (const k of ["a", "b"]) if (!nodes[e[k]]) throw new Error(`class diagram: no box ${e[k]}`);
  const C = Math.max(...all.map((n) => n.c)), R = Math.max(...all.map((n) => n.r));
  const colW = [], rowH = [], gapX = [], X = [0], Y = [0];
  for (let c = 1; c <= C; c++) colW[c] = Math.max(0, ...all.filter((n) => n.c === c).map((n) => n.w));
  for (let r = 1; r <= R; r++) rowH[r] = Math.max(0, ...all.filter((n) => n.r === r).map((n) => n.h));
  for (let c = 1; c < C; c++) gapX[c] = Math.max(34, ...edges.map((e) => { const a = nodes[e.a], b = nodes[e.b]; return a.r === b.r && Math.min(a.c, b.c) === c && Math.abs(a.c - b.c) === 1 ? Math.max(58, e.label.length * SMALL + 34) : 0; }));
  const over = edges.some((e) => nodes[e.a].r === nodes[e.b].r && Math.abs(nodes[e.a].c - nodes[e.b].c) > 1 && nodes[e.a].r === 1), top = over ? 44 : 10, GAP = 74;
  for (let c = 1, x = 10; c <= C; c++) { X[c] = x; x += colW[c] + (gapX[c] || 0); }
  for (let r = 1, y = top; r <= R; r++) { Y[r] = y; y += rowH[r] + GAP; }
  for (const n of all) { n.x = X[n.c] + (colW[n.c] - n.w) / 2; n.y = Y[n.r] + (rowH[n.r] - n.h) / 2; n.cx = n.x + n.w / 2; n.cy = n.y + n.h / 2; }

  const inherits = (e) => e.kind === "extends" || e.kind === "implements";
  const elbows = {}, pairs = {};
  // Inheritance lines meet in the middle of a side. The others are placed from left to right in the order
  // of the boxes they lead to, so that they do not cross.
  const side = (n, e) => { const o = nodes[e.a] === n ? nodes[e.b] : nodes[e.a]; return o.r < n.r ? "top" : "bottom"; };
  const other = (n, e) => (nodes[e.a] === n ? nodes[e.b] : nodes[e.a]);
  const port = (n, e) => {
    if (inherits(e)) return n.cx;
    const here = edges.filter((q) => (nodes[q.a] === n || nodes[q.b] === n) && nodes[q.a].r !== nodes[q.b].r && side(n, q) === side(n, e));
    const free = here.filter((q) => !inherits(q)).sort((p, q) => other(n, p).cx - other(n, q).cx), i = free.indexOf(e), k = free.length;
    let slot = i - (k - 1) / 2;
    if (free.length < here.length) { const left = free.filter((q) => other(n, q).cx < n.cx).length; slot = i < left ? i - left : i - left + 1; }
    return n.cx + Math.max(-n.w / 2 + 10, Math.min(n.w / 2 - 10, slot * 30));
  };
  let body = "", labels = "", maxX = 0;
  for (const e of edges) {
    const a = nodes[e.a], b = nodes[e.b];
    let p, lab;
    if (a === b) { const x = a.x + a.w, y = a.cy; p = [[x, y - 12], [x + 30, y - 12], [x + 30, y + 12], [x, y + 12]]; lab = [x + 36, y + 4, "start"]; }
    else if (a.r === b.r) {
      const right = b.c > a.c, k = [e.a, e.b].sort().join("|"), i = pairs[k] = (pairs[k] || 0) + 1, dy = i === 1 && edges.filter((q) => [q.a, q.b].sort().join("|") === k).length === 1 ? 0 : i % 2 ? -13 : 13;
      if (Math.abs(a.c - b.c) === 1) { const x1 = right ? a.x + a.w : a.x, x2 = right ? b.x : b.x + b.w, y = Math.max(a.y, b.y) + Math.min(a.h, b.h) / 2 + dy; p = [[x1, y], [x2, y]]; lab = [(x1 + x2) / 2, y - 7, "middle"]; }
      else { const y = Y[a.r] - 22, x1 = a.cx + 20, x2 = b.cx - 20; p = [[x1, a.y], [x1, y], [x2, y], [x2, b.y]]; lab = [(x1 + x2) / 2, y - 6, "middle"]; }
    } else {
      const up = b.r < a.r, mid = inherits(e), x1 = port(a, e), x2 = port(b, e);
      const y1 = up ? a.y : a.y + a.h, y2 = up ? b.y + b.h : b.y, g = Math.max(a.r, b.r) - 1, i = mid ? 0 : elbows[g] = (elbows[g] || 0) + 1;
      const base = Y[g] + rowH[g], ey = base + GAP * (mid ? 0.55 : [0.3, 0.78, 0.42, 0.66][(i - 1) % 4]);
      p = Math.abs(x1 - x2) < 1 ? [[x1, y1], [x1, y2]] : [[x1, y1], [x1, ey], [x2, ey], [x2, y2]];
      lab = p.length === 2 ? [x1 + 8, ey + 4, "start"] : [(x1 + x2) / 2, ey - 6, "middle"];
    }
    for (let i = 1; i < p.length; i++) for (const n of all) {
      if (n === a || n === b) continue;
      const [x1, y1] = p[i - 1], [x2, y2] = p[i];
      if (Math.max(x1, x2) > n.x + 1 && Math.min(x1, x2) < n.x + n.w - 1 && Math.max(y1, y2) > n.y + 1 && Math.min(y1, y2) < n.y + n.h - 1) throw new Error(`class diagram "${title}": line ${e.a} to ${e.b} crosses box ${n.name}, move a box`);
    }
    const end = p[p.length - 1], q = p[p.length - 2], d = [Math.sign(end[0] - q[0]), Math.sign(end[1] - q[1])], n = [-d[1], d[0]];
    const pt = (back, side) => `${(end[0] - d[0] * back + n[0] * side).toFixed(1)},${(end[1] - d[1] * back + n[1] * side).toFixed(1)}`;
    const line = p.slice(0, -1).concat([inherits(e) ? [end[0] - d[0] * 12, end[1] - d[1] * 12] : end]);
    let start = "";
    if (e.kind === "holds") { const s = p[0], t = p[1], u = [Math.sign(t[0] - s[0]), Math.sign(t[1] - s[1])], v = [-u[1], u[0]]; start = `<polygon class="hollow" points="${s} ${s[0] + u[0] * 8 + v[0] * 5},${s[1] + u[1] * 8 + v[1] * 5} ${s[0] + u[0] * 16},${s[1] + u[1] * 16} ${s[0] + u[0] * 8 - v[0] * 5},${s[1] + u[1] * 8 - v[1] * 5}"/>`; }
    body += `<g class="e-${e.kind}"><polyline points="${line.map((z) => z.map((v) => v.toFixed(1)).join(",")).join(" ")}"/>${start}${inherits(e) ? `<polygon class="hollow" points="${pt(0, 0)} ${pt(12, 7)} ${pt(12, -7)}"/>` : `<polyline class="tip" points="${pt(9, 5)} ${pt(0, 0)} ${pt(9, -5)}"/>`}</g>`;
    if (e.label) { labels += text(lab[0], lab[1], e.label, "lab", lab[2]); maxX = Math.max(maxX, lab[2] === "start" ? lab[0] + e.label.length * SMALL : lab[0] + e.label.length * SMALL / 2); }
  }
  for (const n of all) {
    const abs = /interface|trait|abstract|trừu tượng/i.test(n.stereo);
    let y = n.y + (n.stereo ? 19 : 0);
    body += `<g class="box${abs ? " abs" : ""}"><rect x="${n.x.toFixed(1)}" y="${n.y.toFixed(1)}" width="${n.w.toFixed(1)}" height="${n.h.toFixed(1)}" rx="7"/>${n.stereo ? text(n.cx, y, `«${n.stereo}»`, "st") : ""}${text(n.cx, y + (n.stereo ? 18 : 23), n.name, "nm")}`;
    y = n.y + (n.stereo ? 46 : 36);
    if (n.members.length) body += `<line x1="${n.x.toFixed(1)}" x2="${(n.x + n.w).toFixed(1)}" y1="${y}" y2="${y}"/>` + n.members.map((m, i) => text(n.x + 12, y + 19 + i * 19, m, "mb", "start")).join("");
    body += "</g>";
  }
  return svg(Math.max(X[C] + colW[C] + 10, maxX + 10), Y[R] + rowH[R] + 10, title, body + labels);
}

function sequenceDiagram(src) {
  let title = "", actors = [];
  const rows = [];
  for (const l of lines(src)) {
    let m;
    if ((m = l.match(/^title (.+)$/))) title = m[1];
    else if ((m = l.match(/^actors (.+)$/))) actors = m[1].split(",").map((x) => x.trim());
    else if ((m = l.match(/^== (.+) ==$/))) rows.push({ t: "div", m: m[1] });
    else if ((m = l.match(/^note (.+?): (.+)$/))) rows.push({ t: "note", a: m[1], m: m[2] });
    else if ((m = l.match(/^(.+?) (-->|->) (.+?): (.+)$/))) rows.push({ t: "msg", a: m[1], b: m[3], back: m[2] === "-->", m: m[4] });
    else throw new Error(`sequence diagram: cannot read "${l}"`);
  }
  if (!title || !actors.length) throw new Error("sequence diagram: needs title and actors lines");
  const ix = (n) => { const i = actors.indexOf(n); if (i < 0) throw new Error(`sequence diagram "${title}": no actor ${n}`); return i; };
  const w = actors.map((a) => Math.max(84, a.length * SANS + 24)), gap = actors.slice(1).map((_, i) => (w[i] + w[i + 1]) / 2 + 22);
  let right = 0;
  for (let pass = 0; pass < 2; pass++) for (const r of rows.filter((r) => r.t === "msg")) {
    const a = ix(r.a), b = ix(r.b), need = r.m.length * SMALL + 30;
    if (a === b) { if (a < actors.length - 1) gap[a] = Math.max(gap[a], need + 26); else right = Math.max(right, need + 26); continue; }
    const lo = Math.min(a, b), hi = Math.max(a, b), have = gap.slice(lo, hi).reduce((s, x) => s + x, 0);
    if (have < need) for (let i = lo; i < hi; i++) gap[i] += (need - have) / (hi - lo);
  }
  const x = [w[0] / 2 + 10];
  gap.forEach((g, i) => x.push(x[i] + g));
  let y = 62, body = "";
  for (const r of rows) {
    if (r.t === "div") { y += 10; body += `<line class="cut" x1="10" x2="${x[x.length - 1] + w[w.length - 1] / 2}" y1="${y}" y2="${y}"/>` + text(14, y - 6, r.m, "st", "start"); y += 26; continue; }
    if (r.t === "note") { const c = x[ix(r.a)], half = r.m.length * SMALL / 2 + 12, cx = Math.max(half + 4, c); body += `<rect class="nt" x="${cx - half}" y="${y - 12}" width="${half * 2}" height="26" rx="5"/>` + text(cx, y + 5, r.m, "lab in"); right = Math.max(right, cx + half - x[x.length - 1]); y += 40; continue; }
    const a = x[ix(r.a)], b = x[ix(r.b)];
    y += 14;
    if (a === b) { body += `<g class="msg"><polyline points="${a},${y - 6} ${a + 24},${y - 6} ${a + 24},${y + 10} ${a},${y + 10}"/><polyline class="tip" points="${a + 8},${y + 5} ${a},${y + 10} ${a + 8},${y + 15}"/></g>` + text(a + 32, y + 6, r.m, "lab", "start"); y += 32; continue; }
    const d = Math.sign(b - a);
    body += `<g class="msg${r.back ? " back" : ""}"><line x1="${a}" x2="${b}" y1="${y}" y2="${y}"/><polyline class="tip" points="${b - d * 9},${y - 5} ${b},${y} ${b - d * 9},${y + 5}"/></g>` + text((a + b) / 2, y - 7, r.m, "lab");
    y += 24;
  }
  const H = y + 8, W = x[x.length - 1] + Math.max(w[w.length - 1] / 2, right) + 10;
  const life = actors.map((a, i) => `<line class="life" x1="${x[i]}" x2="${x[i]}" y1="42" y2="${H - 4}"/><g class="box"><rect x="${x[i] - w[i] / 2}" y="8" width="${w[i]}" height="34" rx="7"/>${text(x[i], 30, a, "nm")}</g>`).join("");
  return svg(W, H, title, life + body);
}

module.exports = { classDiagram, sequenceDiagram, esc };
