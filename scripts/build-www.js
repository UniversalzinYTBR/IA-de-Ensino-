// Copia apenas os arquivos do app para ./www (pasta usada pelo Capacitor / GitHub Pages)
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const out = path.join(root, "www");
const items = ["index.html", "style.css", "manifest.json", "sw.js", "links.json", "js", "dados", "bank", "assets/icons"];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const it of items) {
  const src = path.join(root, it), dst = path.join(out, it);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}
console.log("www pronto:", fs.readdirSync(out).join(", "));
