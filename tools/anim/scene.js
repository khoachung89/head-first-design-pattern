/* Reads, checks and compiles tools/anim/scenes/NN-name.js. Used by tools/book/build.js and tools/anim/check.js.
   Source lines and console lines are taken from the tested files of the chapter, never typed by hand. */
const fs = require("fs"), path = require("path");
const { LANGS, highlight } = require("../book/langs.js");
const CH = path.join(__dirname, "..", "..", "chapters"), DIR = path.join(__dirname, "scenes");
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const TONES = ["go", "ok", "bad", "warn", "alt", "ink", "off"], STATES = ["on", "new", "good", "warn", "bad", "off"], KINDS = ["app", "i"];
const NEED = { obj: ["n"], nest: ["layers"], stack: ["rows"], table: ["rows"], bars: ["rows"], cells: ["rows"], note: ["t"], time: ["from", "to", "lanes"], tree: ["nodes"] };
const KEYS = { obj: "n t f v s k i", nest: "title layers on", stack: "title rows empty", table: "title cols rows hl", bars: "title rows", cells: "title rows", note: "t c", time: "title from to lanes spans", tree: "title nodes" };
const STEP = "p b h t set flows links reset keep wide code on c out outc".split(" "), FLOW = "f to m c r x w set on out outc".split(" ");
const ICONS = [...read(path.join(__dirname, "player.js")).match(/const ICON = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w+): "M/g)].map((m) => m[1]);
const MARK = /^\s*(?:\/\/|#)\s*\[(\/?)([\w-]+)\]\s*$/;

const ids = () => fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3)).sort() : [];

function compile(id) {
  const bad = [], no = (m) => bad.push(`${id}: animation, ${m}`);
  let S;
  try { S = new Function(read(path.join(DIR, `${id}.js`)) + "\nreturn SCENE;")(); } catch (e) { return { bad: [`${id}: animation, ${e.message}`] }; }
  const code = {}, out = {}, len = (s, n, w) => { if (String(s ?? "").length > n) no(`${w} is ${String(s).length} characters, at most ${n}: ${s}`); };

  /* "java/Main.java#region" or { src, from, to }: the lines without comments, from the line holding `from` to the one holding `to` */
  function snippet(c) {
    const o = typeof c === "string" ? { src: c } : c, key = [o.src, o.from, o.to].filter(Boolean).join("|");
    if (code[key]) return key;
    const [file, name] = o.src.split("#"), full = path.join(CH, id, file), lang = LANGS.find((L) => file.startsWith(L.dir + "/"));
    if (!lang || !fs.existsSync(full)) { no(`no file ${file}`); return key; }
    let all = read(full).split("\n");
    if (name) {
      const a = all.findIndex((l) => { const m = l.match(MARK); return m && !m[1] && m[2] === name; }), b = all.findIndex((l) => { const m = l.match(MARK); return m && m[1] && m[2] === name; });
      if (a < 0 || b < a) { no(`${file} has no region [${name}]`); return key; }
      all = all.slice(a + 1, b);
    }
    all = all.filter((l) => !MARK.test(l) && !/^\s*(\/\/|\/\*|\*|#(?!\[)|""")/.test(l)).map((l) => l.replace(/\s+(\/\/|#) .*$/, "").replace(/\t/g, "    ").trimEnd());
    const find = (t, from) => { const k = all.findIndex((l, i) => i >= from && l.includes(t)); if (k < 0) no(`${o.src}: no line with "${t}"`); return k; };
    if (o.from) all = all.slice(Math.max(0, find(o.from, 0)));
    if (o.to) all = all.slice(0, find(o.to, 0) + 1);
    all = all.filter((l, i) => l.trim() || (i && all[i - 1].trim()));
    while (all.length && !all[all.length - 1].trim()) all.pop();
    while (all.length && !all[0].trim()) all.shift();
    if (all.length > 24) no(`${key}: ${all.length} lines of code, at most 24 (use from and to)`);
    const pad = Math.min(...all.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    const cap = path.basename(file) === "Before.java" ? "Before.java, bản đầu tiên" : path.basename(file);
    code[key] = { cap, text: all, lines: all.map((l) => [Math.max(0, l.match(/^ */)[0].length - pad), highlight(l.trim(), lang.id)]) };
    return key;
  }
  const lit = (key, on, w) => [].concat(on).flatMap((t) => { const k = code[key] ? code[key].text.map((l, i) => l.includes(t) ? i : -1).filter((i) => i >= 0) : []; if (!k.length) no(`${w}: no shown code line holds "${t}"`); return k; });
  let nowCode = null, nowOut = null;
  /* turns code, on, c, out and outc of a step or a call into changes of $code and $out */
  function panel(x, w) {
    const set = {}, at = {};
    if (x.code) { nowCode = snippet(x.code); set.$code = { key: nowCode, on: [], c: "go" }; }
    if (x.on) { if (!nowCode) no(`${w}: "on" without code`); else (x.f ? at : set).$code = { ...(set.$code || {}), key: nowCode, on: lit(nowCode, x.on, w), c: x.outc || x.c || "go" }; }
    if (x.out === null) { nowOut = null; set.$out = { file: "", n: 0 }; }
    else if (x.out !== undefined) {
      const [file, n] = Array.isArray(x.out) ? x.out : [nowOut && nowOut.file, x.out], full = file && path.join(CH, id, file);
      if (!full || !fs.existsSync(full)) no(`${w}: out needs ["before.txt" or "expected.txt", lines]`);
      else {
        out[file] ||= read(full).trimEnd().split("\n");
        const had = nowOut && nowOut.file === file ? nowOut.n : 0;
        if (n > out[file].length || n < had) no(`${w}: out ${n}, but ${file} has ${out[file].length} lines and ${had} are already shown`);
        nowOut = { file, n };
        set.$out = { file, n, fresh: n - had, c: x.outc || x.c || "go" };
      }
    }
    return { set, at };
  }

  const strings = (x, at) => { if (typeof x === "string") { for (const [re, why] of [[/undefined|NaN|TODO/, "leftover"], [/[—–]/, "long dash"], [/\p{Extended_Pictographic}/u, "emoji"], [/(?<!\p{L})(khoá|hoá|toạ|hoạ|xoá|huỷ|uỷ|thuỷ|tuỳ|loá)(?!\p{L})/iu, "old tone placement"]]) if (re.test(x)) no(`${at}: ${why} in "${x.slice(0, 60)}"`); } else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) strings(v, `${at}.${k}`); };
  strings(S, "SCENE");
  const widget = (name, s, w) => {
    const kind = s.w || "obj";
    if (!NEED[kind]) return no(`${w}: unknown widget ${kind}`);
    for (const k of NEED[kind]) if (s[k] === undefined) no(`${w}: ${name} (${kind}) needs ${k}`);
    for (const k of Object.keys(s)) if (!["w", "at", "hide", "label", ...KEYS[kind].split(" ")].includes(k)) no(`${w}: ${name} (${kind}) has unknown key ${k}`);
    if (kind === "obj") {
      len(s.n, 24, `${w}: ${name}.n`); len(s.t, 26, `${w}: ${name}.t`); len(s.v, 40, `${w}: ${name}.v`);
      if (s.i && !ICONS.includes(s.i)) no(`${w}: ${name} unknown icon ${s.i}`);
      if (s.s && !STATES.includes(s.s)) no(`${w}: ${name} unknown state ${s.s}`);
      if (s.k && !KINDS.includes(s.k)) no(`${w}: ${name} unknown kind ${s.k}`);
      (s.f || []).forEach((r) => { if (r.length !== 2) no(`${w}: ${name}.f wants [name, value]`); len(r.join(" "), 32, `${w}: ${name}.f`); });
      if ((s.f || []).length > 5) no(`${w}: ${name} has more than 5 fields`);
    }
    if (s.c && !TONES.includes(s.c)) no(`${w}: ${name} unknown tone ${s.c}`);
    if (kind === "table") s.rows.forEach((r) => { if (s.cols && r.length !== s.cols.length) no(`${w}: ${name} row width differs from cols`); });
    if (kind === "note") len(s.t, 150, `${w}: ${name}`);
    if (kind === "tree") s.nodes.forEach((n) => { if ((n.p ?? null) !== null && !s.nodes.some((m) => m.id === n.p)) no(`${w}: ${name} node ${n.id} has no parent ${n.p}`); });
  };
  const cells = (state, cols, w) => {
    const seen = {};
    for (const [k, s] of Object.entries(state)) {
      if (!s.at) { no(`${w}: ${k} has no at`); continue; }
      const [c, r, cs = 1, rs = 1] = s.at;
      if (c + cs - 1 > cols) no(`${w}: ${k} leaves the grid`);
      for (let x = c; x < c + cs; x++) for (let y = r; y < r + rs; y++) { if (seen[[x, y]] && !s.hide && !state[seen[[x, y]]].hide) no(`${w}: ${k} and ${seen[[x, y]]} share cell ${x},${y}`); if (!s.hide || !seen[[x, y]]) seen[[x, y]] = k; }
    }
  };
  const link = (l, B, w) => l.forEach(([a, b, k]) => { for (const x of [a, b]) if (!B.items[x]) no(`${w}: link names ${x}, which is not on the board`); if (k && !["has", "is"].includes(k)) no(`${w}: unknown link ${k}`); });

  if (!S.search || S.search.length < 60) no("search: one or two English sentences");
  for (const [b, B] of Object.entries(S.boards)) { if (!S.steps.some((s) => s.b === b)) no(`board ${b} is never used`); if (!(B.cols >= 1 && B.cols <= 4)) no(`board ${b}: cols from 1 to 4`); link(B.links || [], B, `board ${b}`); if (B.phone) { const all = B.phone.flat(); if (B.phone.some((r) => r.length > 3)) no(`board ${b}: a phone row holds at most 3 cards`); for (const [k, s] of Object.entries(B.items)) if (s.at && !all.includes(`${s.at[0]},${s.at[1]}`)) no(`board ${b}: phone does not place ${k} (cell ${s.at[0]},${s.at[1]})`); } for (const [k, s] of Object.entries(B.items)) widget(k, s, `board ${b}`); }
  let lastPart = 0, part = 0, state = {}, prev = null, moving = 0;
  const parts = new Set(), files = new Set();
  const steps = S.steps.map((s, i) => {
    const w = `step ${i + 1}`, B = S.boards[s.b];
    if (!B) { no(`${w}: no board ${s.b}`); return s; }
    for (const k of Object.keys(s)) if (!STEP.includes(k)) no(`${w}: unknown key ${k}`);
    parts.add(s.p);
    if (s.p < part) no(`${w}: parts out of order`);
    part = s.p;
    if (!s.h) no(`${w}: needs a heading`); if (!s.t) no(`${w}: needs words`);
    len(s.h, 74, `${w} heading`); len(s.t, 270, `${w} text`);
    if (prev !== s.b || s.reset) state = { ...B.items };
    prev = s.b;
    const put = (set, where) => { for (const [k, p] of Object.entries(set || {})) { if (!B.items[k]) { no(`${where}: no item ${k} on board ${s.b}`); continue; } state[k] = { ...state[k], ...p }; widget(k, state[k], where); } };
    put(s.set, w);
    if (B.phone) for (const [k, x] of Object.entries(state)) if (x.at && !B.phone.flat().includes(`${x.at[0]},${x.at[1]}`)) no(`${w}: phone does not place ${k}`);
    cells(state, B.cols, w);
    link(s.links || [], B, w);
    const own = panel(s, w);
    // The console of the first version does not follow into the part that uses the pattern.
    if (s.p >= 2 && lastPart < 2 && !own.set.$out) { nowOut = null; own.set.$out = { file: "", n: 0 }; }
    lastPart = s.p;
    const flows = (s.flows || []).map((f, k) => {
      const at = `${w} call ${k + 1}`;
      for (const x of Object.keys(f)) if (!FLOW.includes(x)) no(`${at}: unknown key ${x}`);
      for (const x of [f.f, f.to]) if (!B.items[x]) no(`${at}: no item ${x} on board ${s.b}`); else if (state[x].hide && ((f.set || {})[x] || {}).hide !== false) no(`${at}: ${x} is hidden (a card this call creates needs set: { ${x}: { hide: false } })`);
      if (!f.m) no(`${at}: needs a label m`); len(f.m, 28, `${at} label`);
      if (f.c && !TONES.includes(f.c)) no(`${at}: unknown tone ${f.c}`);
      for (const p of Object.values(f.set || {})) if (p.at) no(`${at}: only a step can move a card (at)`);
      put(f.set, at);
      const mine = panel(f, at);
      return { f: f.f, to: f.to, m: f.m, c: f.c, r: f.r, x: f.x, w: f.w, set: { ...f.set, ...mine.set }, at: mine.at };
    });
    if (flows.length > 6) no(`${w}: more than 6 calls, split the step`);
    if (flows.length) moving++;
    if (nowOut) files.add(nowOut.file);
    return { p: s.p, b: s.b, h: s.h, t: s.t, wide: s.wide, reset: s.reset, keep: s.keep, links: s.links, flows, set: { ...s.set, ...own.set } };
  });
  if ([...parts].join() !== "0,1,2,3,4") no("needs parts 0, 1, 2, 3, 4");
  if (steps.length < 10 || steps.length > 18) no(`${steps.length} steps, wanted 10 to 18`);
  if (moving < 4) no(`only ${moving} steps with calls, wanted at least 4`);
  for (const f of ["before.txt", "expected.txt"]) if (fs.existsSync(path.join(CH, id, f)) && !files.has(f)) no(`never shows ${f}`);
  const boards = Object.fromEntries(Object.entries(S.boards).map(([k, B]) => [k, B]));
  const slim = Object.fromEntries(Object.entries(code).map(([k, c]) => [k, { cap: c.cap, lines: c.lines }]));
  return { bad, search: S.search, first: [0, 1, 2, 3, 4].map((p) => steps.findIndex((s) => s.p === p) + 1), count: steps.length, scene: { boards, steps, code: slim, out } };
}
module.exports = { ids, compile, HTML: () => read(path.join(__dirname, "player.html")) };
