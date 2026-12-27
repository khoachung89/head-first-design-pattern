#!/usr/bin/env node
/* Checks animations and takes pictures of them:  node tools/anim/check.js 03 07 ...   (no number: all)
   1. scene.js: story, texts, that every code line and console line exists in the tested files
   2. Chrome, at the five widths of WIDTHS: every step is played to its end; words outside their card, cards on top of
      each other, call labels and numbers over words, script errors
   3. pictures in build/anim-check/: NN-1.png, NN-2.png ... six steps each at 1280 px; NN-phone-1.png ... at 390 px
   --quick skips the pictures. --draft takes them even when 1. finds problems. CHROME=/path/to/chrome when it is installed elsewhere. */
const fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process"), { pathToFileURL } = require("url");
const { ids, compile, HTML } = require("./scene.js");
const ROOT = path.join(__dirname, "..", ".."), OUT = path.join(ROOT, "build", "anim-check"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "anim-"));
const args = process.argv.slice(2), quick = args.includes("--quick"), want = args.filter((a) => !a.startsWith("--"));
const CHROME = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((f) => f && fs.existsSync(f));
if (!CHROME) { console.error("No Chrome or Edge found, set CHROME"); process.exit(1); }
const url = (f) => pathToFileURL(f).href, list = ids().filter((id) => !want.length || want.some((w) => id.startsWith(w)));

/* runs inside the page */
function inspect(mode, from, to, zoom) {
  const errs = window.errs, report = [], P = window.player, $ = (id) => document.getElementById(id), stage = $("stage");
  let tall = 0;
  const done = () => { const e = document.createElement("pre"); e.id = "report"; e.textContent = "REPORT" + JSON.stringify([tall, ...errs, ...report]) + "END"; document.body.append(e); };
  if (!P) { errs.push("the player did not start"); return done(); }
  const pen = document.createElement("canvas").getContext("2d");
  const sheet = document.createElement("div");
  sheet.style.cssText = `position:absolute;left:0;top:0;z-index:99;background:var(--bg);display:flex;flex-wrap:wrap;gap:14px;padding:8px;width:100vw;min-height:100vh;align-items:flex-start;align-content:flex-start`;
  P.steps.forEach((s, i) => {
    if (mode !== "audit" && (i < from || i >= to)) return;
    P.show(i); const h0 = stage.offsetHeight; P.finish(); if (mode === "audit" && Math.abs(stage.offsetHeight - h0) > 1) report.push(`step ${i + 1}: the stage grows from ${h0} to ${stage.offsetHeight} px while the calls run`); document.getAnimations().forEach((a) => a.finish());
    if (mode === "audit") tall = Math.max(tall, $("player").querySelector(".wrap").offsetHeight);
    if (mode !== "audit") {
      const w = $("player").querySelector(".wrap"), c = w.cloneNode(true), f = document.createElement("div");
      f.style.cssText = `width:${$("show").offsetWidth + 32}px;zoom:${zoom};border:2px solid var(--line);border-radius:12px;background:var(--bg);padding:0 14px 10px`;
      c.querySelector("nav").remove(); c.querySelector("h2").prepend(`${i + 1}. `); c.style.padding = 0; f.append(c); sheet.append(f);
      c.querySelectorAll("[id]").forEach((e) => { e.className += ""; });
      return;
    }
    const S = stage.getBoundingClientRect(), no = (m) => report.push(`step ${i + 1}: ${m}`), short = (e) => e.textContent.trim().slice(0, 40);
    const cards = Object.entries(P.els).filter(([, e]) => !e.classList.contains("gone")).map(([id, e]) => [id, e.firstElementChild, e.firstElementChild.getBoundingClientRect()]);
    cards.forEach(([id, e, r], k) => {
      if (r.left < S.left - 1 || r.right > S.right + 1 || r.bottom > S.bottom + 1 || r.top < S.top - 1) no(`${id} leaves the stage`);
      for (const t of [e, ...e.querySelectorAll("*")]) if (!t.closest("svg") && t.scrollWidth > t.clientWidth + 1 && getComputedStyle(t).display !== "inline" && t.clientWidth) { no(`words wider than their box in ${id}: ${short(t)}`); break; }
      for (const t of e.querySelectorAll(".sp")) if ((pen.font = `600 13px ${getComputedStyle(t).fontFamily}`, pen.measureText(t.textContent).width) > t.clientWidth) no(`time span cut in ${id}: ${short(t)}`);
      for (const t of e.querySelectorAll(".obj b, .obj small, .obj dt, .obj dd, .obj .v, .cells b, .stk > div, .lay b, .lay em")) { const c = getComputedStyle(t), room = (t.matches("dd, dt") ? t.parentElement : t.matches(".v, b, small") && t.closest(".obj") ? t.parentElement : t); const cs = getComputedStyle(room), w = room.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); pen.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const long = t.textContent.split(t.matches(".obj b, .obj small") ? /[\s-]+|(?<=\.)|(?<=[a-z])(?=[A-Z])/ : /[\s-]+/).find((x) => pen.measureText(x).width > w + .4); if (long) no(`the word "${long}" breaks in ${id}: ${short(t)}`); }
      const svg = e.querySelector("svg.tree"); if (svg) { const k2 = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width; if (13 * k2 < 9.5) no(`${id}: tree letters only ${(13 * k2).toFixed(1)} px, make it narrower`); }
      for (const [id2, , q] of cards.slice(k + 1)) if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) no(`${id} and ${id2} overlap`);
    });
    const nums = [...document.querySelectorAll("#over .num")].map((e) => [e, e.getBoundingClientRect()]).filter(([e]) => e.style.visibility !== "hidden");
    nums.forEach(([e, r], k) => {
      for (const [id, , q] of cards) if (r.left < q.right - 3 && q.left < r.right - 3 && r.top < q.bottom - 3 && q.top < r.bottom - 3) no(`number ${e.textContent} lies on ${id}`);
      for (const [f, q] of nums.slice(k + 1)) if (Math.abs(r.left - q.left) < 16 && Math.abs(r.top - q.top) < 16) no(`numbers ${e.textContent} and ${f.textContent} overlap`);
    });
    for (const g of document.querySelectorAll(".wires g")) { const p = g.firstElementChild, L = p.getTotalLength(), m = stage.getBoundingClientRect(); let hit = ""; for (let t = .12; t < .89; t += .04) { const a = p.getPointAtLength(L * t); for (const [id, , q] of cards) if (a.x + m.left > q.left + 4 && a.x + m.left < q.right - 4 && a.y + m.top > q.top + 4 && a.y + m.top < q.bottom - 4) hit = id; } if (hit) no(`a ${g.classList.contains("link") ? "link" : "call"} line runs under ${hit}`); }
    const side = $("side"); const beside = !$("show").classList.contains("stack"); if (!s.wide && beside && side.scrollHeight > 640) no(`code and console are ${side.scrollHeight} px high, at most 640`);
    if (beside && S.height > 640) no(`stage is ${Math.round(S.height)} px high, at most 640`);
    if (document.documentElement.scrollWidth > innerWidth + 1) no("the page scrolls sideways");
  });
  if (mode !== "audit") { $("player").parentElement.style.visibility = "hidden"; document.body.append(sheet); document.body.style.height = sheet.offsetHeight + "px"; document.body.style.overflow = "hidden"; scrollTo(0, 0); }
  done();
}
/* The book's font, put inside every test page: with a font that is still on its way, the measurements would be of another one. */
let FONT = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap">`;
async function font() {
  try {
    const get = (u) => fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" }, signal: AbortSignal.timeout(15000) }).then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r; });
    let css = await (await get(FONT.match(/href="([^"]+)"/)[1])).text();
    const files = [...new Set(css.match(/https:[^)]+/g))];
    const data = await Promise.all(files.map(async (u) => Buffer.from(await (await get(u)).arrayBuffer()).toString("base64")));
    files.forEach((u, i) => { css = css.replaceAll(u, `data:font/woff2;base64,${data[i]}`); });
    FONT = `<style>${css}</style>`;
  } catch (e) { console.log(`Could not load the font (${e.message}), so sizes are measured with another one.`); }
}
function pageOf(id, scene, part, mode, a, b, zoom) {
  const f = path.join(TMP, `${id}-${mode}-${a}.html`), tool = (n) => url(path.join(__dirname, n)), width = mode.endsWith("phone") ? "390px" : "1280px";
  fs.writeFileSync(f, `<!DOCTYPE html><html lang="vi"><meta charset="utf-8">${FONT}<link rel="stylesheet" href="${url(path.join(__dirname, "..", "book", "book.css"))}"><link rel="stylesheet" href="${tool("player.css")}"><style>:root{color-scheme:light}</style><body class="p${part} anim"><script>window.errs=[];addEventListener("error",e=>errs.push("script error: "+e.message));</script><div style="width:${mode === "shot" ? width : "auto"}">${HTML()}</div><script>const SCENE=${JSON.stringify(scene).replace(/</g, "\\u003c")};</script><script src="${tool("player.js")}"></script><script>const go=()=>setTimeout(()=>{(${inspect})("${mode}",${a},${b},${zoom})},150);Promise.all([400,600,700,800].map(w=>document.fonts.load(w+' 16px "Be Vietnam Pro"',"Aađệ"))).then(go,go);</script></body></html>`);
  return f;
}
// A new Chrome profile takes longer to make than a page to draw, so finished ones are used again.
const idle = [], line = []; let made = 0, busy = 0;
const SLOTS = Math.max(2, Math.min(8, require("os").cpus().length >> 1));
const run = async (...a) => {
  if (busy >= SLOTS) await new Promise((ok) => line.push(ok)); else busy++;
  try { return await chrome(...a); } finally { const next = line.shift(); if (next) next(); else busy--; }
};
const chrome = (extra, w, h) => new Promise((ok) => {
  const home = idle.pop() || path.join(TMP, `u${made++}`);
  const p = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--disable-extensions", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--allow-file-access-from-files", `--user-data-dir=${home}`, "--virtual-time-budget=6000", `--window-size=${w},${h}`, ...extra], { stdio: ["ignore", "pipe", "ignore"] }), timer = setTimeout(() => p.kill(), 45000);
  let o = ""; p.stdout.on("data", (d) => (o += d)); p.on("close", () => { clearTimeout(timer); idle.push(home); ok(o); });
});
/* Two everyday sizes, and the tightest case of each layout in player.js: phone layout at its widest, code under the
   stage at its narrowest, code beside the stage at its narrowest. Every width is a frame in one page, because headless
   Chrome opens no window under 500 px and one launch is quicker than five. */
const WIDTHS = [1280, 390, 750, 815, 1246];
async function audit(id, scene, part) {
  const f = pageOf(id, scene, part, "audit", 0, 0, 1), g = f.replace(/\.html$/, "-frames.html");
  fs.writeFileSync(g, `<!DOCTYPE html><body style="margin:0">${WIDTHS.map((w) => `<iframe src="${url(f)}" style="border:0;width:${w}px;height:844px"></iframe>`).join("")}<script>const all=[...document.querySelectorAll("iframe")];const t=setInterval(()=>{const r=all.map((f)=>f.contentDocument&&f.contentDocument.getElementById("report"));if(r.every(Boolean)){clearInterval(t);r.forEach((e)=>document.body.append(e.cloneNode(true)))}},50)</script>`);
  for (let k = 0; k < 2; k++) {
    const m = [...(await run(["--dump-dom", url(g)], 1280, 900)).matchAll(/REPORT(\[[\s\S]*?\])END/g)];
    if (m.length === WIDTHS.length) return m.map(([, r]) => JSON.parse(r.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")));
  }
  return WIDTHS.map(() => [1000, "no report from Chrome"]);
}
async function one(id) {
  const A = compile(id), bad = [...A.bad.map((m) => m.replace(/^[^:]*: animation, /, ""))];
  if (!A.scene || (bad.length && !args.includes("--draft"))) return [`${id}: FAIL`, ...bad.map((m) => "  " + m)];
  const part = +fs.readFileSync(path.join(ROOT, "chapters", id, "chapter.md"), "utf8").match(/^part: (\d)/m)[1], n = A.count;
  const found = await audit(id, A.scene, part);
  const [high, highPhone] = found.map((r) => r.shift());
  found.forEach((r, k) => bad.push(...r.map((m) => `${WIDTHS[k]} px, ${m}`)));
  const pics = [];
  if (!quick) {
    const shots = [];
    for (let k = 0; k * 6 < n; k++) shots.push(["shot", k * 6, Math.min(n, k * 6 + 6), .66, 1720, Math.min(2400, Math.ceil(3 * ((high - 40) * .66 + 34))), `${id.slice(0, 2)}-${k + 1}.png`]);
    const per = highPhone > 1750 ? 4 : 8;
    for (let k = 0; k * per < n; k++) shots.push(["phone", k * per, Math.min(n, k * per + per), .85, 1500, Math.min(3600, Math.ceil(per / 4 * (highPhone * .85 + 90))), `${id.slice(0, 2)}-phone-${k + 1}.png`]);
    await Promise.all(shots.map(async ([mode, a, b, z, w, h, name]) => {
      let f = pageOf(id, A.scene, part, mode, a, b, z);
      if (mode === "phone") { const t = fs.readFileSync(f, "utf8").replace('<div style="width:auto">', '<div style="width:390px">').replace("</style>", "@media all{.obj{padding:8px 5px}.obj b{font-size:14px}.obj dl,.obj .v{font-size:13px}}</style>"); fs.writeFileSync(f, t); }
      fs.rmSync(path.join(OUT, name), { force: true });
      await run([`--screenshot=${path.join(OUT, name)}`, url(f)], w, h);
      if (fs.existsSync(path.join(OUT, name))) pics.push(name); else bad.push(`no picture ${name}`);
    }));
    pics.sort();
  }
  return [`${id}: ${bad.length ? "FAIL" : "OK"}, ${n} steps${pics.length ? `, pictures ${pics.join(" ")}` : ""}`, ...bad.map((m) => "  " + m)];
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await font();
  const todo = [...list], lines = [];
  await Promise.all(Array.from({ length: Math.min(6, todo.length) }, async () => { while (todo.length) { const id = todo.shift(); lines.push([id, await one(id)]); } }));
  lines.sort(([a], [b]) => a < b ? -1 : 1).forEach(([, l]) => console.log(l.join("\n")));
  const wrong = lines.filter(([, l]) => l[0].includes("FAIL")).length;
  console.log(`${lines.length - wrong} animations OK, ${wrong} with problems. Pictures: build/anim-check/`);
  try { fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  process.exitCode = wrong ? 1 : 0;
})();
