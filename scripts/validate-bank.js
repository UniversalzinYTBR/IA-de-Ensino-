#!/usr/bin/env node
// Valida o banco (bank/Addlist.json + arquivos de palavras) e grava RELATORIO_TESTES.md.
// Aceita o formato novo (campos aninhados em "gramatica") e o antigo (plano).
// Uma palavra só é COMPLETA com: tradução, classe válida, exemplo REAL que contém a palavra (frase-modelo genérica não vale),
// tradução do exemplo, explicação de uso REAL (texto de preenchimento não vale) e plural definido nos substantivos.
// Sai com código 1 enquanto alguma meta não for atingida. NEX_PARTIAL=1 só imprime e não falha.
const fs = require("fs"), path = require("path");
const E = require("../js/engine.js");
const root = path.join(__dirname, "..");
const POS = new Set(["n", "nm", "nf", "nf*", "v", "adj", "adv", "prep", "pron", "conj", "det", "num", "int", "phr", "modal", "aux"]);
// Metas esperadas por idioma/nível (se faltar a lista no Addlist.json, o idioma fica NÃO CONCLUÍDO)
const ESPERADO = { en: { A1: 1000, A2: 3000 }, es: { A1: 1000, A2: 3000 }, fr: { A1: 1000 }, it: { A1: 1000 } };
const NOMES = { en: "Inglês Britânico", es: "Espanhol", fr: "Francês", it: "Italiano" };
const strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function hasWord(ex, w) {
  const e = strip(ex), ww = strip(w);
  if (new RegExp("(^|[^a-z])" + ww.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)").test(e)) return true;
  const stem = ww.split(" ")[0], n = Math.max(3, stem.length - 2);
  return e.split(/[^a-z]+/).some(t => t.length >= 2 && (t.startsWith(stem.slice(0, n)) || (stem.startsWith(t) && t.length >= 3)));
}
const problems = [], results = [], seen = { en: new Map(), es: new Map(), fr: new Map(), it: new Map() }, present = { en: {}, es: {}, fr: {}, it: {} };
let cat;
try { cat = JSON.parse(fs.readFileSync(path.join(root, "bank", "Addlist.json"), "utf8")); } catch (e) { console.error("Addlist.json ausente/inválido:", e.message); process.exit(1); }
const todas = Array.isArray(cat.listas) ? cat.listas : [];
const ativas = E.listsFromCatalog(cat);
todas.filter(l => !ativas.find(a => a.arquivo === l.arquivo)).forEach(l => problems.push("Lista desativada ou incompleta no catálogo (ignorada): " + (l.id || l.arquivo)));
for (const l of ativas) {
  const file = path.join(root, l.arquivo);
  if (!fs.existsSync(file)) { problems.push("Arquivo do catálogo não existe: " + l.arquivo); continue; }
  let doc; try { doc = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { problems.push("JSON inválido: " + l.arquivo + " — " + e.message); continue; }
  const list = doc.palavras || [], lang = l.codigo;
  if (!seen[lang]) { problems.push("Idioma desconhecido no catálogo: " + lang); continue; }
  present[lang][l.nivel] = true;
  const r = { id: l.id, arquivo: l.arquivo, meta: (ESPERADO[lang] || {})[l.nivel] || l.quantidade || 0, total: list.length, completas: 0, semExemplo: 0, genericos: 0, semTradEx: 0, semUso: 0, exSemPalavra: 0, dup: 0, invalidas: 0 };
  if (l.quantidade && l.quantidade !== list.length) problems.push(`Quantidade do catálogo (${l.quantidade}) difere do arquivo (${list.length}): ${l.arquivo}`);
  list.forEach((x, i) => {
    const row = E.wordFromBank(x), [w, t, pos, pl, ex, ext, uso] = row;
    const where = l.id + " #" + (i + 1) + " (" + w + ")";
    let ok = true;
    if (!w || !t || !POS.has(pos) || /[()]/.test(w) || /—/.test(t)) { r.invalidas++; problems.push("Campo inválido: " + where); ok = false; }
    const k = w.toLowerCase();
    if (seen[lang].has(k)) { r.dup++; problems.push("DUPLICADA: " + where + " (já em " + seen[lang].get(k) + ")"); ok = false; } else seen[lang].set(k, where);
    if (E.isGenericExample(x.exemplo)) { r.genericos++; ok = false; }
    if (!ex) { r.semExemplo++; ok = false; } else if (!hasWord(ex, w)) { r.exSemPalavra++; problems.push("Exemplo sem a palavra: " + where); ok = false; }
    if (!ext) { r.semTradEx++; ok = false; } else if (ext === ex) { problems.push("Tradução do exemplo igual ao exemplo: " + where); ok = false; }
    if (!uso) { r.semUso++; ok = false; }
    if (E.isNoun(pos) && !E.pluralOf({ w, pl, pos }, lang) && pl !== "-") { problems.push("Plural não definido: " + where); ok = false; }
    if (ok) r.completas++;
  });
  results.push(r);
}
const langs = {};
for (const lang of Object.keys(ESPERADO)) {
  const faltam = Object.keys(ESPERADO[lang]).filter(n => !present[lang][n]);
  const rs = results.filter(r => r.id.startsWith(lang + "_"));
  langs[lang] = { faltam, done: !faltam.length && rs.length > 0 && rs.every(r => r.total === r.meta && r.completas === r.meta && !r.dup) };
}
let md = "# Relatório de testes — banco de palavras Nex\n\nGerado por `node scripts/validate-bank.js` (lê `bank/Addlist.json`).\n\n";
md += "| Lista | Meta | Palavras | Completas | Sem exemplo real | (frase-modelo) | Sem trad. do exemplo | Sem uso real | Exemplo sem a palavra | Duplicadas | Inválidas | Falta |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n";
results.forEach(r => { md += `| ${r.id} | ${r.meta} | ${r.total} | ${r.completas} | ${r.semExemplo} | ${r.genericos} | ${r.semTradEx} | ${r.semUso} | ${r.exSemPalavra} | ${r.dup} | ${r.invalidas} | ${Math.max(0, r.meta - r.completas)} |\n`; });
md += "\n## Situação por idioma\n" + Object.keys(langs).map(k => `- ${NOMES[k]}: **${langs[k].done ? "CONCLUÍDO" : "NÃO CONCLUÍDO"}**` + (langs[k].faltam.length ? ` — sem lista ativa no Addlist.json para: ${langs[k].faltam.join(", ")}` : "")).join("\n") + "\n";
md += "\nO script não confirma se as traduções estão corretas: isso exige revisão humana.\n";
if (problems.length) md += "\n## Problemas e avisos (" + problems.length + ")\n" + problems.slice(0, 40).map(p => "- " + p).join("\n") + (problems.length > 40 ? "\n- … +" + (problems.length - 40) : "") + "\n";
fs.writeFileSync(path.join(root, "RELATORIO_TESTES.md"), md);
console.log(md.split("\n## Problemas")[0]);
process.exit(Object.values(langs).every(x => x.done) && !problems.length || process.env.NEX_PARTIAL === "1" ? 0 : 1);
