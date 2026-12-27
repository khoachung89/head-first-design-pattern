#!/usr/bin/env node
/* Runs the book's code and compares what it prints.
     node tools/check.js                      every chapter, every language
     node tools/check.js 03-strategy          one chapter
     node tools/check.js 03-strategy --write  also save the Java output as expected.txt and before.txt
     node tools/check.js --only=go,rust       some languages
   All six programs of a chapter must print exactly the text in expected.txt.
   GO, RUSTC, PYTHON, JAVA, DOTNET and NODE may hold the path of a compiler that is not on PATH. */
const fs = require("fs"), path = require("path"), os = require("os");
const { spawn } = require("child_process");
const { LANGS } = require("./book/langs.js");
const SRC = path.join(__dirname, "..", "chapters"), args = process.argv.slice(2);
const save = args.includes("--write"), only = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean), names = args.filter((a) => !a.startsWith("--"));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "dpbook-")), E = process.env;
const env = { ...E, PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1", DOTNET_NOLOGO: "1", DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_GENERATE_ASPNET_CERTIFICATE: "false" };
const sh = (cmd, a, cwd) => new Promise((done) => {
  const p = spawn(cmd, a, { cwd, env, timeout: 120000, windowsHide: true }), o = [], e = [];
  p.stdout.on("data", (d) => o.push(d)); p.stderr.on("data", (d) => e.push(d));
  p.on("error", (x) => done({ ok: false, out: "", err: x.message }));
  p.on("close", (code) => { const out = Buffer.concat(o).toString("utf8").replace(/\r\n/g, "\n"); done({ ok: code === 0, out, err: Buffer.concat(e).toString("utf8") + (code ? out : "") }); });
});
const java = (f, cwd) => sh(E.JAVA || "java", ["-Dstdout.encoding=UTF-8", f], cwd);
const RUN = {
  java: (d) => java("Main.java", d),
  csharp: (d) => sh(E.DOTNET || "dotnet", ["run", "main.cs"], d),
  python: (d) => sh(E.PYTHON || "python", ["main.py"], d),
  typescript: (d) => sh(E.NODE || process.execPath, ["main.ts"], d),
  go: async (d) => { const v = await sh(E.GO || "go", ["vet", "main.go"], d); return v.ok ? sh(E.GO || "go", ["run", "main.go"], d) : v; },
  rust: async (d) => { const exe = path.join(TMP, `${path.basename(path.dirname(d))}.exe`), c = await sh(E.RUSTC || "rustc", ["--edition", "2024", "-D", "warnings", "main.rs", "-o", exe], d); return c.ok ? sh(exe, [], d) : c; },
};
const firstDiff = (a, b) => { const x = a.split("\n"), y = b.split("\n"), i = x.findIndex((l, k) => l !== y[k]), k = i < 0 ? x.length : i; return `line ${k + 1}\n      wanted: ${x[k]}\n      got:    ${y[k]}`; };

let bad = 0, good = 0;
const jobs = [];
const chapters = fs.readdirSync(SRC).filter((d) => (!names.length || names.includes(d)) && fs.existsSync(path.join(SRC, d, "java"))).map((id) => ({ id, results: [] }));
for (const c of chapters) {
  const dir = path.join(SRC, c.id), add = (label, run, file) => jobs.push(async () => { c.results.push({ label, file, r: await run() }); });
  if ((!only.length || only.includes("java")) && fs.existsSync(path.join(dir, "java", "Before.java"))) add("Before", () => java("Before.java", path.join(dir, "java")), "before.txt");
  for (const L of LANGS) if ((!only.length || only.includes(L.id)) && fs.existsSync(path.join(dir, L.dir, L.file))) add(L.name, () => RUN[L.id](path.join(dir, L.dir)), "expected.txt");
}
const order = ["Before", ...LANGS.map((L) => L.name)];
(async () => {
  // A few programs at a time: fast enough, and the computer stays usable.
  const width = Math.max(2, Math.min(5, Math.floor(os.cpus().length / 2)));
  await Promise.all(Array.from({ length: width }, async () => { while (jobs.length) await jobs.shift()(); }));
  for (const { id, results } of chapters) {
    const line = [];
    for (const { label, file, r } of results.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))) {
      const f = path.join(SRC, id, file);
      if (!r.ok) { bad++; line.push(`${label} FAILED`); console.error(`${id} ${label}:\n${r.err.slice(0, 1800)}`); continue; }
      if (save && (label === "Java" || label === "Before")) fs.writeFileSync(f, r.out);
      if (!fs.existsSync(f)) { bad++; line.push(`${label} no ${file}`); continue; }
      const want = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
      if (want !== r.out) { bad++; line.push(`${label} DIFFERS`); console.error(`${id} ${label}: ${firstDiff(want, r.out)}`); } else { good++; line.push(label); }
    }
    console.log(`${id}: ${line.join(", ")}`);
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`${good} programs correct, ${bad} wrong`);
  process.exitCode = bad ? 1 : 0;
})();
