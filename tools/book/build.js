#!/usr/bin/env node
/* Builds the book:  node tools/book/build.js
   chapters/NN-name/chapter.md + code in six languages
   -> book/NN-name.html              one light page per chapter
   -> book/code/NN-name-<lang>.html  one light page per language
   tools/anim/scenes/NN-name.js -> book/anim/NN-name.html   the step-by-step animation (player shared in assets/)
   -> book/index.html
   Diagrams and code colours are finished here; the pages carry almost no script. */
const fs = require("fs"), path = require("path");
const { classDiagram, sequenceDiagram, esc } = require("./diagram.js");
const { LANGS, byId: LANG, highlight } = require("./langs.js");
const anim = require("../anim/scene.js");

const ROOT = path.join(__dirname, "..", ".."), SRC = path.join(ROOT, "chapters"), OUT = process.env.BOOK_OUT || path.join(ROOT, "book");
const REPO = "https://github.com/khoachung89/head-first-design-pattern/tree/main/";
const BOOK = "Sổ tay mẫu thiết kế";
const PARTS = [
  ["Nền móng", "Vì sao cần mẫu thiết kế, và những nguyên lý đứng sau mọi mẫu."],
  ["Đổi hành vi mà không sửa code cũ", "Phần hay thay đổi được tách ra thành đối tượng riêng."],
  ["Báo tin và phối hợp", "Nhiều đối tượng cùng làm một việc mà không dính chặt vào nhau."],
  ["Tạo đối tượng", "Ai được quyền gọi `new`, và gọi lúc nào."],
  ["Bọc và nối", "Đặt một lớp ở giữa để thêm việc, đổi hình dạng, che bớt hoặc canh cửa."],
  ["Cấu trúc và dữ liệu", "Cây, tập hợp, luật và trạng thái cũ."],
  ["Ghép lại", "Các mẫu đi cùng nhau, dễ nhầm với nhau, và khi nào nên bỏ qua."],
];
const SECTIONS = ["Chuyện ở Món Tới", "Cách viết đầu tiên và chỗ nó gãy", "Ý tưởng", "Hình dáng của mẫu", "Viết thành code", "Sang ngôn ngữ khác", "Khi nào dùng, khi nào đừng", "Gặp ngoài đời", "Họ hàng và chỗ hay nhầm", "Gấp sách lại vẫn phải nhớ", "Tự hỏi, tự trả lời"];

const problems = [];
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ---------- load ---------- */
function load(dir) {
  const raw = read(path.join(SRC, dir, "chapter.md")), m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${dir}: chapter.md needs a front matter block`);
  const S = { id: dir, n: parseInt(dir, 10), body: m[2] };
  for (const l of m[1].split("\n")) { const i = l.indexOf(":"); S[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
  S.part = +S.part;
  S.langs = LANGS.filter((L) => fs.existsSync(path.join(SRC, dir, L.dir, L.file)));
  S.pattern = Boolean(S.gof);
  S.label = S.pattern ? `${S.title}: ${S.vi}` : S.vi;
  return S;
}
const chapters = fs.readdirSync(SRC).filter((d) => fs.existsSync(path.join(SRC, d, "chapter.md"))).sort().flatMap((d) => { try { return [load(d)]; } catch (e) { problems.push(e.message); return []; } });
const byNum = Object.fromEntries(chapters.map((c) => [c.n, c]));

/* ---------- text ---------- */
let here = null, up = "";
const no = (m) => problems.push(`${here ? here.id : "book"}: ${m}`);
function inline(s) {
  const keep = [], hold = (h) => `\u0001${keep.push(h) - 1}\u0002`;
  s = s.replace(/`([^`]+)`/g, (_, c) => hold(`<code>${esc(c)}</code>`))
    .replace(/\[\[(\d+)(?:\|([^\]]+))?\]\]/g, (_, n, w) => { const c = byNum[+n]; if (!c) { no(`link to chapter ${n}, which does not exist yet`); return w || `chương ${n}`; } return hold(`<a href="${up}${c.id}.html">${esc(w || (c.pattern ? c.title : c.vi))}</a>`); })
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (_, t, u) => hold(`<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`));
  s = esc(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  for (let i = 0; i < 3; i++) s = s.replace(/\u0001(\d+)\u0002/g, (_, k) => keep[+k]);
  return s;
}
const MARK = /^\s*(?:\/\/|#)\s*\[(\/?)([\w-]+)\]\s*$/;
const clean = (src) => src.split("\n").filter((l) => !MARK.test(l)).join("\n").trim();
function region(file, name) {
  const all = read(path.join(SRC, here.id, file)).split("\n");
  if (!name) return clean(all.join("\n"));
  const a = all.findIndex((l) => { const m = l.match(MARK); return m && !m[1] && m[2] === name; }), b = all.findIndex((l) => { const m = l.match(MARK); return m && m[1] && m[2] === name; });
  if (a < 0 || b < a) { no(`${file} has no region [${name}]`); return ""; }
  const part = all.slice(a + 1, b).filter((l) => !MARK.test(l)), pad = Math.min(...part.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  return part.map((l) => l.slice(pad)).join("\n").trim();
}
const codeBlock = (code, lang, cap = "") => `<figure class="code">${cap ? `<figcaption>${cap}</figcaption>` : ""}<pre tabindex="0"><code>${highlight(code, lang)}</code></pre></figure>`;
const output = (code, cap = "Kết quả khi chạy") => `<figure class="code out"><figcaption>${cap}</figcaption><pre tabindex="0"><code>${esc(code.trim())}</code></pre></figure>`;

function blocks(src) {
  const L = src.split("\n");
  let html = "", i = 0;
  const cells = (l) => l.trim().replace(/`[^`]*`|\[\[[^\]]*\]\]/g, (x) => x.replace(/\\?\|/g, "\u0003")).replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|").replace(/\u0003/g, "|"));
  while (i < L.length) {
    const l = L[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^```(\w*)\s*(.*)$/))) {
      const buf = [];
      for (i++; i < L.length && !L[i].startsWith("```"); i++) buf.push(L[i]);
      i++;
      const t = buf.join("\n");
      try { html += m[1] === "class" ? classDiagram(t) : m[1] === "seq" ? sequenceDiagram(t) : codeBlock(t, m[1], inline(m[2])); } catch (e) { no(e.message); }
    } else if ((m = l.match(/^@code (\S+?)(?:#([\w-]+))?(?: (.+))?$/))) {
      const lang = LANGS.find((x) => m[1].startsWith(x.dir + "/"));
      if (!fs.existsSync(path.join(SRC, here.id, m[1]))) no(`no file ${m[1]}`); else html += codeBlock(region(m[1], m[2]), lang && lang.id, m[3] ? inline(m[3]) : esc(path.basename(m[1])));
      i++;
    } else if ((m = l.match(/^@out (\S+)(?: (.+))?$/))) {
      if (!fs.existsSync(path.join(SRC, here.id, m[1]))) no(`no file ${m[1]}, run tools/check.js --write`); else html += output(read(path.join(SRC, here.id, m[1])), m[2] ? inline(m[2]) : undefined);
      i++;
    } else if ((m = l.match(/^### (.+)$/))) { html += `<h3>${inline(m[1])}</h3>`; i++; }
    else if (l.startsWith("|")) {
      const head = cells(l), rows = [];
      for (i += 2; i < L.length && L[i].startsWith("|"); i++) rows.push(cells(L[i]));
      rows.forEach((r) => { if (r.length !== head.length) no(`table row "${r[0]}" has ${r.length} cells, wanted ${head.length}`); });
      html += `<table class="stack"><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, k) => `<td${k ? ` data-l="${esc(head[k])}"` : ""}>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    } else if (/^[-*] /.test(l) || /^\d+\. /.test(l)) {
      const ol = /^\d/.test(l), items = [];
      for (; i < L.length && (ol ? /^\d+\. /.test(L[i]) : /^[-*] /.test(L[i])); i++) items.push(L[i].replace(/^([-*]|\d+\.) /, ""));
      html += `<${ol ? "ol" : "ul"} class="list">${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${ol ? "ol" : "ul"}>`;
    } else if (l.startsWith("> ")) { const buf = []; for (; i < L.length && L[i].startsWith("> "); i++) buf.push(L[i].slice(2)); html += `<p class="tip">${inline(buf.join(" "))}</p>`; }
    else if (l.startsWith("? ")) { const q = l.slice(2), buf = []; for (i++; i < L.length && L[i].trim() && !L[i].startsWith("? "); i++) buf.push(L[i]); if (!buf.length) no(`question without an answer: ${q}`); html += `<details class="qa"><summary>${inline(q)}</summary><p>${inline(buf.join(" "))}</p></details>`; }
    else { const buf = []; for (; i < L.length && L[i].trim() && !/^(```|@code |@out |#|\||[-*] |\d+\. |> |\? )/.test(L[i]); i++) buf.push(L[i]); if (!buf.length) { no(`cannot read line: ${l}`); i++; } else html += `<p>${inline(buf.join(" "))}</p>`; }
  }
  return html;
}

/* ---------- checks on the writing ---------- */
function check(S) {
  for (const k of ["part", "title", "vi", "one", "search"]) if (S[k] === undefined || S[k] === "") no(`front matter needs ${k}`);
  if ((S.one || "").length > 200) no(`one: ${S.one.length} characters, at most 200`);
  const prose = S.body.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "").replace(/https:\S+/g, "");
  for (const [re, why] of [[/[—–]/, "long dash"], [/\p{Extended_Pictographic}/u, "emoji"], [/(?<!\p{L})(khoá|hoá|toạ|hoạ|xoá|huỷ|uỷ|thuỷ|tuỳ|loá)(?!\p{L})/iu, "old tone placement"], [/undefined|TODO|lorem/i, "leftover text"]]) { const m = prose.match(re); if (m) no(`${why}: "...${prose.slice(Math.max(0, m.index - 25), m.index + 25).replace(/\n/g, " ")}..."`); }
  const heads = [...S.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  if (S.pattern) {
    if (heads.join("|") !== SECTIONS.join("|")) no(`sections must be, in order: ${SECTIONS.join(" | ")}\n    found: ${heads.join(" | ")}`);
    if (!/```class/.test(S.body)) no("needs a class diagram");
    if (!/```seq/.test(S.body)) no("needs a sequence diagram");
  }
  if ((S.pattern || S.langs.length > 1) && S.langs.length !== LANGS.length) no(`missing code for ${LANGS.filter((L) => !S.langs.includes(L)).map((L) => L.name).join(", ")}`);
}

/* ---------- pages ---------- */
const FONT = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap">`;
const page = (title, search, body, part, tail = "", more = "") => `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(search)}">
${FONT}
<link rel="stylesheet" href="${up}assets/book.css">
${more}</head>
<body class="p${part}">
${body}
${tail}</body>
</html>
`;
const bar = (a, b) => `<header class="bar"><div class="wrap"><a class="home" href="${up}index.html">${BOOK}</a>${a ? `<a class="go" href="${up}${a.id}.html">‹ Trước</a>` : `<span class="go"></span>`}${b ? `<a href="${up}${b.id}.html">Sau ›</a>` : ""}</div></header>`;
const place = (S) => `Phần ${S.part} · Chương ${S.n}`;
const langNav = (S, now) => `<nav class="langs" aria-label="Ngôn ngữ">${S.langs.map((L) => `<a href="${up}code/${S.id}-${L.id}.html"${L.id === now ? ' aria-current="page"' : ""}>${L.name}</a>`).join("")}</nav>`;
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s); };

fs.rmSync(OUT, { recursive: true, force: true });
write("assets/book.css", read(path.join(__dirname, "book.css")));
for (const f of ["player.css", "player.js"]) write(`assets/${f}`, read(path.join(__dirname, "..", "anim", f)));

/* ---------- animations ---------- */
const scenes = {};
for (const id of anim.ids()) { const A = anim.compile(id); problems.push(...A.bad); if (!chapters.some((c) => c.id === id)) problems.push(`${id}: animation without a chapter`); else if (A.scene) scenes[id] = A; }
const animated = chapters.filter((c) => scenes[c.id]);
chapters.filter((c) => c.pattern && !scenes[c.id]).forEach((c) => problems.push(`${c.id}: no animation, write tools/anim/scenes/${c.id}.js`));
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>`;
const watch = (S, words, n) => scenes[S.id] ? `<p class="watch"><a href="${up}anim/${S.id}.html${n > 1 ? `#${n}` : ""}">${PLAY}${words}</a></p>` : "";
animated.forEach((S, i) => {
  up = "../";
  const A = scenes[S.id], a = animated[i - 1], b = animated[i + 1];
  const side = (c, w) => c ? `<a href="${c.id}.html"><small>${w}</small>${esc(c.pattern ? c.title : c.vi)}</a>` : "<span></span>";
  write(`anim/${S.id}.html`, page(`${S.pattern ? S.title : S.vi}, hoạt hình từng bước · ${BOOK}`, A.search, `<header class="bar"><div class="wrap"><a class="home" href="${up}index.html">${BOOK}</a><a class="go" href="${up}${S.id}.html">‹ Về chương ${S.n}</a></div></header>
<div class="wrap top"><h1>${esc(S.pattern ? S.title : S.vi)}</h1><p>${esc(S.pattern ? S.vi : "")}</p></div>
${anim.HTML()}<div class="wrap after"><nav class="pager" aria-label="Hoạt hình khác">${side(a, "Hoạt hình trước")}${side(b, "Hoạt hình sau")}</nav></div>`, `${S.part} anim`, `<script>const SCENE = ${JSON.stringify(A.scene).replace(/</g, "\\u003c")};</script>
<script src="../assets/player.js"></script>
`, `<link rel="stylesheet" href="../assets/player.css">\n`));
});
up = "";

chapters.forEach((S, i) => {
  here = S; up = "";
  check(S);
  const prev = chapters[i - 1], next = chapters[i + 1];
  const cut = S.body.split(/^## (.+)$/m), intro = blocks(cut[0]);
  // The language links follow "Viết thành code", or close the last section before the summary.
  const heads = cut.filter((_, k) => k % 2);
  const codeAt = heads.includes("Viết thành code") ? "Viết thành code" : heads[heads.findIndex((h) => h.startsWith("Gấp sách lại")) - 1];
  if (S.langs.length && !codeAt) no("code pages have no place to be linked from");
  let toc = "", main = "";
  for (let k = 1; k < cut.length; k += 2) {
    const h = cut[k], id = slug(h);
    let inner = blocks(cut[k + 1]);
    if (h === codeAt && S.langs.length) inner += `<p class="more">Toàn bộ chương trình, chạy được ngay${S.langs.length > 1 ? `, ở ${S.langs.length} ngôn ngữ` : ""}:</p>${langNav(S)}`;
    if (h === "Cách viết đầu tiên và chỗ nó gãy") inner += watch(S, "Xem chỗ gãy chạy từng bước", scenes[S.id]?.first[1]);
    if (h === "Viết thành code") inner = watch(S, "Xem code này chạy từng bước", scenes[S.id]?.first[2]) + inner;
    toc += `<li><a href="#${id}">${esc(h)}</a></li>`;
    main += h.startsWith("Gấp sách lại") ? `<section class="keep" id="${id}"><h2>${esc(h)}</h2>${inner}</section>` : `<section class="sec" id="${id}"><h2>${esc(h)}</h2>${inner}</section>`;
  }
  const facts = S.pattern ? `<dl class="facts"><div><dt>Tên gốc</dt><dd>${esc(S.title)}</dd></div><div><dt>Nhóm GoF</dt><dd>${esc(S.gof)}</dd></div><div><dt>Đọc kèm</dt><dd>Head First Design Patterns, chương ${esc(S.hf)}</dd></div></dl>` : S.hf ? `<dl class="facts"><div><dt>Đọc kèm</dt><dd>Head First Design Patterns, chương ${esc(S.hf)}</dd></div></dl>` : "";
  write(`${S.id}.html`, page(`${S.label} · ${BOOK}`, S.search, `${bar(prev, next)}
<div class="wrap lead"><small>${place(S)}</small><h1>${S.pattern ? `${esc(S.title)}<span>${esc(S.vi)}</span>` : esc(S.vi)}</h1><p>${inline(S.one)}</p>${watch(S, `Xem hoạt hình, ${scenes[S.id]?.count} bước`)}${facts}</div>
<div class="wrap cols"><aside><nav aria-label="Trong chương này"><ol>${toc}</ol></nav></aside><main>${intro ? `<section class="sec">${intro}</section>` : ""}${main}
<button class="mark" id="mark" aria-pressed="false">Đánh dấu đã nắm</button>
<nav class="pager" aria-label="Chương khác">${prev ? `<a href="${prev.id}.html"><small>${place(prev)}</small>${esc(prev.label)}</a>` : "<span></span>"}${next ? `<a href="${next.id}.html"><small>${place(next)}</small>${esc(next.label)}</a>` : ""}</nav></main></div>`, S.part, `<script>
{
const b = document.getElementById("mark"), key = "dpbook-done", id = "${S.id}";
let done = [];
try { done = JSON.parse(localStorage.getItem(key)) || []; } catch {}
const draw = () => { const on = done.includes(id); b.setAttribute("aria-pressed", on); b.textContent = on ? "Đã nắm chương này" : "Đánh dấu đã nắm"; };
b.onclick = () => { done = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]; try { localStorage.setItem(key, JSON.stringify(done)); } catch {} draw(); };
draw();
}
</script>
`));

  up = "../";
  for (const L of S.langs) {
    const before = L.id === "java" && fs.existsSync(path.join(SRC, S.id, "java", "Before.java"));
    const exp = path.join(SRC, S.id, "expected.txt");
    write(`code/${S.id}-${L.id}.html`, page(`${S.label}, ${L.name} · ${BOOK}`, `${S.title} design pattern in ${L.name}, a small runnable program with Vietnamese comments.`, `<header class="bar"><div class="wrap"><a class="home" href="${up}index.html">${BOOK}</a><a class="go" href="${up}${S.id}.html">‹ Về chương</a></div></header>
<div class="wrap lead"><small>${place(S)}</small><h1>${esc(S.pattern ? S.title : S.vi)}<span>${L.name}</span></h1>${langNav(S, L.id)}${watch(S, "Xem hoạt hình của chương")}</div>
<div class="wrap"><section class="sec"><p>Cần ${esc(L.need)}. Trong thư mục <code>chapters/${S.id}/${L.dir}</code>, chạy <code>${esc(L.run)}</code>.</p>
${codeBlock(region(`${L.dir}/${L.file}`), L.id, L.file)}
${fs.existsSync(exp) ? output(read(exp)) : ""}
${before ? `<h2>Bản đầu tiên, trước khi dùng mẫu</h2>${codeBlock(region("java/Before.java"), "java", "Before.java")}${fs.existsSync(path.join(SRC, S.id, "before.txt")) ? output(read(path.join(SRC, S.id, "before.txt"))) : ""}` : ""}
<p><a href="${REPO}chapters/${S.id}/${L.dir}">Xem thư mục này trên GitHub</a></p></section></div>`, S.part));
  }
});

here = null; up = "";
const list = (p) => `<ol class="toc">${chapters.filter((c) => c.part === p).map((c) => `<li data-id="${c.id}"><span class="n">${c.n}</span><div><a class="t" href="${c.id}.html">${c.pattern ? `${esc(c.title)} <span>${esc(c.vi)}</span>` : esc(c.vi)}</a><p>${inline(c.one)}</p>${watch(c, `Hoạt hình, ${scenes[c.id]?.count} bước`)}</div></li>`).join("")}</ol>`;
const pats = chapters.filter((c) => c.pattern).length;
const MIT = read(path.join(__dirname, "..", "..", "LICENSE"));
write("giay-phep.html", page(`Giấy phép và bản quyền · ${BOOK}`, "License of this Vietnamese design pattern handbook: MIT for the code, all rights reserved for the text, diagrams and animations.", `${bar()}
<div class="wrap lead"><h1>Giấy phép và bản quyền</h1></div>
<main class="wrap"><section class="sec"><h2>Mã nguồn: giấy phép MIT</h2>
<p>Mọi chương trình trong sách bằng Java, C#, Python, TypeScript, Go và Rust, các đoạn trích từ chúng, và công cụ sinh ra sách đều theo giấy phép MIT. Bạn được dùng, sửa và phân phối lại, kể cả trong sản phẩm bán ra, miễn là giữ ghi chú bản quyền dưới đây.</p>
<pre>${esc(MIT.trim())}</pre></section>
<section class="sec"><h2>Nội dung sổ tay: giữ mọi quyền</h2>
<p>© 2026 Chung Nguyen. Lời văn, sơ đồ và hoạt hình không thuộc phạm vi giấy phép MIT. Bạn được đọc, dẫn đường liên kết và trích ngắn có ghi nguồn. Muốn chép lại, dịch hoặc phát hành cả chương thì cần hỏi trước.</p></section>
<section class="sec"><h2>Sách gốc và nhãn hiệu</h2>
<p>Sách này đi theo các chủ đề của <i>Head First Design Patterns</i>, ấn bản 2, và 23 mẫu trong <i>Design Patterns</i> của Gamma, Helm, Johnson và Vlissides. Nó không chép lời văn, hình hay ví dụ của hai cuốn đó.</p>
<p>Sách do Chung Nguyen tự tổng hợp và biên soạn để học. Nó không phải bản dịch hay ấn phẩm chính thức, không liên quan tới O'Reilly Media, các nhà xuất bản hay các tác giả, và không được họ bảo trợ hay xác nhận. "Head First" là nhãn hiệu của O'Reilly Media, Inc.; tên repo chỉ nhắc tới cuốn sách đã gợi ý các chủ đề. Tên các sản phẩm, thư viện và công ty khác thuộc về chủ của chúng, chỉ được nhắc tới để dẫn nguồn và làm ví dụ.</p></section>
<section class="sec"><h2>Tên trong câu chuyện</h2>
<p>Món Tới, cổng thanh toán ViDuPay, các quán ăn và nhân vật đều là hư cấu. Trùng với tên có thật thì chỉ là ngẫu nhiên.</p></section>
<section class="sec"><h2>Phông chữ</h2>
<p>Be Vietnam Pro, © The Be Vietnam Pro Project Authors, theo <a href="https://openfontlicense.org">SIL Open Font License 1.1</a>. Phông được tải từ Google Fonts khi bạn mở trang, nên Google nhận được địa chỉ IP của bạn. Không có mạng thì sách vẫn đọc được bằng phông của máy.</p></section>
<section class="sec"><h2>Không bảo đảm</h2>
<p>Sách dùng để học. Hãy tự kiểm tra trước khi đưa code vào hệ thống thật, nhất là phần liên quan tới tiền.</p>
</section></main>`, 0));
write("index.html", page(BOOK, "A Vietnamese study book on the 23 classic design patterns, with one story, static diagrams and runnable code in Java, C#, Python, TypeScript, Go and Rust.", `<div class="wrap lead"><h1>${BOOK}</h1><p>${pats} mẫu thiết kế kể bằng một câu chuyện duy nhất: ứng dụng đặt món Món Tới lớn dần, và code cũ gãy ở đâu. Mỗi mẫu có code chạy được bằng Java, C#, Python, TypeScript, Go và Rust.</p>
<dl class="facts"><div><dt>Mới bắt đầu</dt><dd><a href="${chapters[0].id}.html">Đọc từ chương 1</a></dd></div>${byNum[27] ? `<div><dt>Hai mẫu trông giống nhau</dt><dd><a href="${byNum[27].id}.html">Bản đồ quan hệ</a></dd></div>` : ""}${byNum[28] ? `<div><dt>Đang gặp một vấn đề</dt><dd><a href="${byNum[28].id}.html">Tra theo triệu chứng</a></dd></div>` : ""}</dl></div>
${PARTS.map(([h, t], p) => chapters.some((c) => c.part === p) ? `<section class="wrap part p${p}"><div><small>Phần ${p}</small><h2>${esc(h)}</h2><p>${inline(t)}</p></div>${list(p)}</section>` : "").join("\n")}
<footer class="wrap"><p>Sách đi theo các chủ đề của <a href="https://www.oreilly.com/library/view/head-first-design/9781492077992/">Head First Design Patterns, ấn bản 2</a> (Eric Freeman, Elisabeth Robson, Kathy Sierra, Bert Bates; O'Reilly 2020). Lời giải thích, ví dụ, hình và mã nguồn ở đây đều tự viết; hãy đọc sách gốc để học bài bản.</p><p>Sách do Chung Nguyen tự tổng hợp, không liên quan tới O'Reilly Media hay các tác giả trên.</p><p>© 2026 Chung Nguyen. <a href="giay-phep.html">Giấy phép và bản quyền</a></p></footer>`, 0, `<script>
{
let done = [];
try { done = JSON.parse(localStorage.getItem("dpbook-done")) || []; } catch {}
document.querySelectorAll(".toc li").forEach((e) => e.classList.toggle("done", done.includes(e.dataset.id)));
}
</script>
`));

const only = process.argv.slice(2), shown = only.length ? problems.filter((p) => only.some((o) => p.startsWith(o))) : problems;
if (shown.length) console.error(shown.join("\n"));
console.log(`${chapters.length} chapters, ${chapters.reduce((s, c) => s + c.langs.length, 0)} code pages, ${animated.length} animations, ${problems.length} problems${only.length ? ` (${shown.length} in ${only.join(", ")})` : ""}`);
process.exitCode = shown.length ? 1 : 0;
