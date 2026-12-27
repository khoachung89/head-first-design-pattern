/* The six languages of the book: file names, how to run them, and a small highlighter that works at build time. */
const { esc } = require("./diagram.js");

const words = (s) => new Set(s.split(" "));
const C_LIKE = String.raw`(?<com>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<str>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])')`;
const TAIL = String.raw`|(?<num>\b\d[\d_]*(?:\.\d+)?[LlmMfFdD]?\b)|(?<id>[@#]?[A-Za-z_]\w*!?)`;

const LANGS = [
  { id: "java", name: "Java", dir: "java", file: "Main.java", run: "java Main.java", need: "JDK 21 trở lên",
    re: String.raw`(?<text>"""[\s\S]*?""")|` + C_LIKE + TAIL,
    kw: words("abstract boolean break case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package permits private protected public record return sealed static super switch synchronized this throw throws true false try var void volatile while yield byte short") },
  { id: "csharp", name: "C#", dir: "csharp", file: "main.cs", run: "dotnet run main.cs", need: ".NET 10 trở lên",
    re: String.raw`(?<text>\$?@?"(?:\\.|[^"\\\n])*")|` + C_LIKE + TAIL,
    kw: words("abstract as async await base bool break case catch char class const continue decimal default delegate do double else enum event explicit false finally float for foreach get if in init int interface internal is long lock namespace new not null object operator or out override params private protected public readonly record ref required return sealed set static string struct switch this throw true try using value var virtual void when where while with yield and") },
  { id: "python", name: "Python", dir: "python", file: "main.py", run: "python main.py", need: "Python 3.12 trở lên",
    re: String.raw`(?<com>#[^\n]*)|(?<str>[fr]?"""[\s\S]*?"""|[fr]?"(?:\\.|[^"\\\n])*"|[fr]?'(?:\\.|[^'\\\n])*')` + TAIL,
    kw: words("and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return self True try type while with yield") },
  { id: "typescript", name: "TypeScript", dir: "typescript", file: "main.ts", run: "node main.ts", need: "Node.js 22.18 trở lên",
    re: String.raw`(?<text>${"`"}(?:\\.|[^\\${"`"}])*${"`"}|'(?:\\.|[^'\\\n])*')|` + C_LIKE + TAIL,
    kw: words("abstract any as async await boolean break case catch class const constructor continue default do else export extends false finally for from function get if implements import in instanceof interface keyof let never new null number of private protected public readonly return set static string super switch symbol this throw true try type typeof undefined unknown void while yield") },
  { id: "go", name: "Go", dir: "go", file: "main.go", run: "go run main.go", need: "Go 1.24 trở lên",
    re: String.raw`(?<text>${"`"}[^${"`"}]*${"`"})|` + C_LIKE + TAIL,
    kw: words("any bool break byte case chan const continue default defer else error fallthrough false float64 for func go goto if import int int64 interface iota map nil package range return rune select string struct switch true type var") },
  { id: "rust", name: "Rust", dir: "rust", file: "main.rs", run: "rustc --edition 2024 main.rs && ./main", need: "Rust 1.85 trở lên",
    re: C_LIKE + String.raw`|(?<life>'[a-z_]\w*)` + TAIL,
    kw: words("as async await bool break char const continue crate dyn else enum f64 false fn for i32 i64 if impl in let loop match mod move mut pub ref return self Self static str struct super trait true type u32 u64 u8 unsafe use usize where while") },
];

const byId = Object.fromEntries(LANGS.map((l) => [l.id, l]));

function highlight(code, langId) {
  const L = byId[langId];
  if (!L) return esc(code);
  let out = "", last = 0;
  for (const m of code.matchAll(new RegExp(L.re, "g"))) {
    out += esc(code.slice(last, m.index));
    last = m.index + m[0].length;
    const g = m.groups, w = m[0];
    const cls = g.com ? "c" : g.str || g.text ? "s" : g.num ? "n" : g.id && L.kw.has(w) ? "k" : g.id && /^[@#]/.test(w) ? "k" : g.id && /^[A-Z]/.test(w) ? "t" : "";
    out += cls ? `<i class="${cls}">${esc(w)}</i>` : esc(w);
  }
  return out + esc(code.slice(last));
}

module.exports = { LANGS, byId, highlight };
