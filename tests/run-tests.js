// Testes do motor + dados. Rode: npm test
const fs = require("fs"), path = require("path"), vm = require("vm");
const E = require("../js/engine.js");
const root = path.join(__dirname, "..");
let fails = 0, passes = 0;
function ok(c, msg) { if (c) passes++; else { fails++; console.error("FALHOU:", msg); } }
function eq(a, b, msg) { ok(a === b, msg + " (obtido " + a + ", esperado " + b + ")"); }

// plurais
const en = { child: "children", city: "cities", day: "days", watch: "watches", box: "boxes", man: "men", woman: "women", bus: "buses", baby: "babies", foot: "feet", policeman: "policemen", "post office": "post offices", fish: "fish" };
for (const k in en) eq(E.pluralEn(k), en[k], "plural en " + k);
const es = { libro: "libros", casa: "casas", ciudad: "ciudades", lápiz: "lápices", canción: "canciones", lunes: "lunes", mes: "meses", autobús: "autobuses", café: "cafés", rey: "reyes", papel: "papeles", luz: "luces", tren: "trenes" };
for (const k in es) eq(E.pluralEs(k), es[k], "plural es " + k);

// dados
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "dados", "gramatica.js"), "utf8"), ctx);
const ND = ctx.window.NexData; ND.vocab = {};

// --- compatibilidade do banco: catálogo, formato novo (gramatica aninhada) e placeholders ---
const cat = JSON.parse(fs.readFileSync(path.join(root, "bank", "Addlist.json"), "utf8"));
const lists = E.listsFromCatalog(cat);
ok(lists.length >= 2, "catálogo tem listas ativas");
eq(E.listsFromCatalog({ listas: [{ id: "x", codigo: "en", nivel: "A1", arquivo: "a.json", Active: false }] }).length, 0, "Active:false é ignorado");
eq(E.listsFromCatalog({ listas: [{ codigo: "es", nivel: "a2", arquivo: "b.json" }] })[0].id, "es_a2", "id vem de codigo+nivel (sem Active = ativo)");
eq(E.listsFromCatalog({ listas: [{ codigo: "es", nivel: "A1", arquivo: "b.json", active: "false" }] }).length, 0, "active:'false' ignorado");
const nova = E.wordFromBank({ palavra: "casa", traducao: "casa", classe: "nf", plural: "", exemplo: "Mi casa es grande.", traducao_exemplo: "Minha casa é grande.", uso: "Lugar onde se mora.", gramatica: { plural: "casas", artigo: "la / una", genero: "feminino", conjugacao: null } });
eq(nova[3], "casas", "plural vem de gramatica.plural quando o campo plano está vazio"); eq(nova[7].art, "la / una", "artigo preservado");
const gen = E.wordFromBank({ palavra: "cuatro", traducao: "quatro", classe: "num", exemplo: "La palabra cuatro se usa en español.", traducao_exemplo: "A palavra cuatro é usada em espanhol.", uso: "Entrada do banco original; explicação específica precisa de revisão." });
ok(gen[4] === "" && gen[5] === "" && gen[6] === "", "frase-modelo e uso de preenchimento são descartados");
eq(E.wordFromBank({ palavra: "ser", traducao: "ser", classe: "v", gramatica: { conjugacao: "formas verbais ainda precisam de revisão" } })[7].conj, "", "conjugação de preenchimento descartada");
eq(E.wordFromBank({ palavra: "go", traducao: "ir", classe: "v", uso: "x", gramatica: { conjugacao: "passado irregular: went" } })[7].conj, "passado irregular: went", "conjugação real mantida");
ok(E.isGenericExample("The word table is useful in everyday English."), "detecta frase-modelo do inglês");
ok(!E.isGenericExample("The word has five letters."), "não confunde frase real com modelo");
for (const l of lists) {
  const f = path.join(root, l.arquivo);
  ok(fs.existsSync(f), "arquivo da lista existe: " + l.arquivo);
  const doc = JSON.parse(fs.readFileSync(f, "utf8"));
  ok(Array.isArray(doc.palavras), "lista tem 'palavras': " + l.arquivo);
  ND.vocab[l.id] = doc.palavras.map(E.wordFromBank);
}
const TARGET = {}; lists.forEach(l => TARGET[l.id] = l.quantidade);
const seen = { en: new Set(), es: new Set(), fr: new Set(), it: new Set() };
for (const id in TARGET) {
  const rows = ND.vocab[id] || [], lang = id.slice(0, 2);
  eq(rows.length, TARGET[id], "quantidade da lista " + id + " confere com o catálogo");
  rows.forEach(r => { const k = r[0].toLowerCase(); ok(!seen[lang].has(k), "duplicada " + id + ":" + r[0]); seen[lang].add(k); ok(r[1] && r[2], "campo vazio " + r[0]); });
}
// francês e italiano: artigos, plurais e dados completos
const dFr = E.makeDeck("fr_a1", "fr", "a1", ND.vocab.fr_a1), dIt = E.makeDeck("it_a1", "it", "a1", ND.vocab.it_a1);
eq(dFr.size, 100, "francês: 100 palavras"); eq(dIt.size, 100, "italiano: 100 palavras");
const w = (d, x) => d.words.find(e => e.w === x);
eq(E.displayName(w(dFr, "eau"), "fr", false), "l'eau", "fr: l'eau"); eq(E.displayName(w(dFr, "eau"), "fr", true), "les eaux", "fr: les eaux");
eq(E.displayName(w(dFr, "livre"), "fr", true), "les livres", "fr: plural regular");
eq(E.displayName(w(dFr, "journal"), "fr", true), "les journaux", "fr: journal → journaux");
eq(E.displayName(w(dIt, "uomo"), "it", false), "l'uomo", "it: l'uomo"); eq(E.displayName(w(dIt, "uomo"), "it", true), "gli uomini", "it: gli uomini");
eq(E.displayName(w(dIt, "casa"), "it", true), "le case", "it: le case"); eq(E.displayName(w(dIt, "pane"), "it", true), "pane", "it: pane sem plural");
eq(E.pluralFr("château"), "châteaux", "pluralFr -eau"); eq(E.pluralFr("cheval"), "chevaux", "pluralFr -al"); eq(E.pluralFr("pays"), "pays", "pluralFr -s");
eq(E.pluralIt("libro", "nm"), "libri", "pluralIt -o"); eq(E.pluralIt("casa", "nf"), "case", "pluralIt -a fem"); eq(E.pluralIt("cane", "nm"), "cani", "pluralIt -e"); eq(E.pluralIt("città", "nf"), "città", "pluralIt acentuada");
[dFr, dIt].forEach(d => d.words.forEach(e => { if (E.isNoun(e.pos)) { ok(!!e.gr && !!e.gr.art, "artigo definido presente: " + e.w); if (e.pl !== "-") ok(!!e.gr.artpl, "artigo plural presente: " + e.w); const auto = d.lang === "fr" ? E.pluralFr(e.w) : E.pluralIt(e.w, e.pos); if (e.pl && e.pl !== "-" && auto && auto !== e.pl) console.log("  aviso: regra automática difere do banco em " + e.w + ": " + auto + " ≠ " + e.pl); } }));
// geração de perguntas e fluxo completo
for (const id of Object.keys(TARGET)) {
  const rows = ND.vocab[id] || []; if (rows.length < 40) continue;
  const lang = id.slice(0, 2), lv = id.slice(3);
  const d = E.makeDeck(id, lang, lv, rows), rng = E.mulberry32(7);
  for (let n = 0; n < E.lessonCount(d); n++) {
    const qs = E.buildLessonPractice(d, n, rng);
    ok(qs.length === E.lessonWords(d, n).length, "aula " + id + n + " sem perguntas");
    qs.forEach(q => {
      ok(q && q.prompt, "pergunta vazia " + id + n);
      if (q.type === "choice") { ok(new Set(q.options).size === q.options.length, "opções repetidas: " + q.prompt + " " + q.options); ok(q.options.indexOf(q.answer) >= 0, "sem resposta certa: " + q.prompt); ok(E.checkAnswer(q, q.answer).ok, "correção choice"); }
      if (q.type === "type") { ok(E.checkAnswer(q, q.answer).ok, "correção type " + q.answer); ok(!E.checkAnswer(q, "zzzz").ok, "type errado aceito"); }
      if (q.type === "order") ok(E.checkAnswer(q, q.answer.split(" ")).ok, "correção order");
    });
  }
}
// estado, aula, prova e desbloqueio
const st = E.emptyState();
ok(E.levelUnlocked(st, "es", "a1") && !E.levelUnlocked(st, "es", "a2"), "A2 deve começar bloqueado");
const dEs = E.makeDeck("es_a1", "es", "a1", ND.vocab.es_a1);
ok(dEs.size >= 40, "es_a1 carregado");
ok(E.exampleFor({ w: "casa", pos: "nf", ex: "" }) === null, "sem exemplo real não inventa frase genérica");
const exam = E.buildExam(dEs, ND.grammar, E.mulberry32(3));
eq(exam.length, E.EXAM_VOCAB + E.EXAM_GRAMMAR, "tamanho da prova");
ok(!E.finishExam(st, "es", "a1", 20, 40) && !E.levelUnlocked(st, "es", "a2"), "reprovado não libera A2");
ok(E.finishExam(st, "es", "a1", 28, 40) && E.levelUnlocked(st, "es", "a2"), "aprovado libera A2");
ok(!E.levelUnlocked(st, "en", "a2"), "inglês continua bloqueado");
E.recordAnswer(st, { kind: "vocab", key: "es_a1:hola" }, true); E.recordAnswer(st, { kind: "vocab", key: "es_a1:hola" }, true);
eq(E.learnedCount(st, dEs), 1, "palavra aprendida após 2 acertos");
ok(E.completeLesson(st, "es_a1", 0, 15, 20), "aula aprovada"); eq(E.lessonsPassed(st, "es_a1"), 1, "aulas concluídas");
const m = E.migrateLegacy(E.emptyState(), ["en:hello"]); eq(m.words["en_a1:hello"].c, 2, "migração do progresso antigo");
eq(E.mergeState({ lang: "xx", goal: 99 }).lang, "en", "estado inválido corrigido");
// gramática
["en", "es"].forEach(l => ["a1", "a2"].forEach(v => ok(E.grammarBank(ND.grammar, l, v).length >= 10, "gramática " + l + v + " tem 10+ perguntas")));
// links.json
const links = JSON.parse(fs.readFileSync(path.join(root, "links.json"), "utf8"));
ok(Array.isArray(links.links) && links.links.every(l => l.nome && /^https?:/.test(l.url) && l.cor), "links.json válido");
console.log(passes + " verificações ok, " + fails + " falhas");
process.exit(fails ? 1 : 0);
