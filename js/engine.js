/* Nex — motor de estudo (sem dependências). Funciona no navegador (window.NexEngine) e no Node (require). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NexEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var LESSON_SIZE = 20;
  var PASS_LESSON = 0.7;
  var PASS_EXAM = 0.7;
  var EXAM_VOCAB = 30;
  var EXAM_GRAMMAR = 10;

  /* ---------- utilidades ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    rng = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function stripAccents(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[¿?¡!.,;:"“”]/g, "").replace(/\s+/g, " ").trim();
  }
  function normLoose(s) { return stripAccents(norm(s)).replace(/ñ/g, "n"); }
  function pick(arr, rng) { return arr[Math.floor((rng || Math.random)() * arr.length)]; }

  /* ---------- plural ---------- */
  var EN_IRR = {
    man: "men", woman: "women", child: "children", person: "people", foot: "feet", tooth: "teeth",
    mouse: "mice", goose: "geese", ox: "oxen", fish: "fish", sheep: "sheep", deer: "deer",
    leaf: "leaves", knife: "knives", life: "lives", wife: "wives", half: "halves", wolf: "wolves",
    shelf: "shelves", thief: "thieves", loaf: "loaves", calf: "calves", self: "selves",
    potato: "potatoes", tomato: "tomatoes", hero: "heroes", echo: "echoes", volcano: "volcanoes", mosquito: "mosquitoes",
    analysis: "analyses", crisis: "crises", bus: "buses", series: "series", species: "species", news: "news"
  };
  var EN_MAN = { policeman: 1, fireman: 1, postman: 1, businessman: 1, chairman: 1, gentleman: 1, snowman: 1,
    salesman: 1, spokesman: 1, barman: 1, milkman: 1, dustman: 1, sportsman: 1, fisherman: 1 };

  function pluralEnWord(w) {
    if (EN_IRR[w]) return EN_IRR[w];
    if (/woman$/.test(w)) return w.slice(0, -5) + "women";
    if (EN_MAN[w]) return w.slice(0, -3) + "men";
    if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
    return w + "s";
  }
  function pluralEn(w) {
    var parts = String(w).split(" ");
    parts[parts.length - 1] = pluralEnWord(parts[parts.length - 1]);
    return parts.join(" ");
  }

  function vowelGroups(w) {
    var s = stripAccents(w.toLowerCase()), n = 0, prevStrong = false, inGroup = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i], isV = "aeiou".indexOf(ch) >= 0;
      if (isV) {
        var weak = ch === "i" || ch === "u";
        if (!inGroup) { n++; inGroup = true; }
        else if (!weak && !prevStrong) { /* hiato forte+forte: conta como outro grupo */ }
        prevStrong = !weak;
      } else { inGroup = false; prevStrong = false; }
    }
    return n;
  }
  function unaccent(w) { // tira o acento só da última vogal acentuada (canción -> cancion)
    return w.replace(/[áéíóú](?=[^áéíóú]*$)/, function (c) { return "aeiou"["áéíóú".indexOf(c)]; });
  }
  function pluralEs(w) {
    w = String(w);
    if (w.indexOf(" ") >= 0) return null; // exige plural explícito nos dados
    var last = w.slice(-1);
    if ("aeo".indexOf(last) >= 0 || "áéó".indexOf(last) >= 0) return w + "s";
    if (last === "í" || last === "ú") return w + "es";
    if (last === "z") return w.slice(0, -1) + "ces";
    if (last === "s") {
      if (/[áéíóú]s$/.test(w)) return unaccent(w) + "es";
      if (vowelGroups(w) <= 1) return w + "es";
      return w; // lunes, crisis, paraguas
    }
    if (last === "n" && /[áéíóú]n$/.test(w)) return unaccent(w) + "es";
    if (last === "x") return w;
    return w + "es";
  }
  function pluralFr(w) { // regra geral; irregulares vêm explícitos no banco
    if (w.indexOf(" ") >= 0) return null;
    if (/[sxz]$/.test(w)) return w;
    if (/(eau|au|eu)$/.test(w)) return w + "x";
    if (/al$/.test(w)) return w.slice(0, -2) + "aux";
    return w + "s";
  }
  function pluralIt(w, pos) { // regra geral por gênero; casos como -co/-go/-cia vêm explícitos no banco
    if (w.indexOf(" ") >= 0 || /[àèìòù]$/.test(w)) return /[àèìòù]$/.test(w) ? w : null;
    if (/o$/.test(w)) return w.slice(0, -1) + "i";
    if (/a$/.test(w)) return w.slice(0, -1) + (pos === "nm" ? "i" : "e");
    if (/e$/.test(w)) return w.slice(0, -1) + "i";
    return null;
  }
  function pluralOf(entry, lang) {
    if (entry.pl === "-") return null;
    if (entry.pl) return entry.pl;
    if (lang === "es") return pluralEs(entry.w);
    if (lang === "fr") return pluralFr(entry.w);
    if (lang === "it") return pluralIt(entry.w, entry.pos);
    return pluralEn(entry.w);
  }
  var LANG_CODES = ["en", "es", "fr", "it"];
  // Artigo definido (singular ou plural) de um substantivo; vazio quando o idioma não usa/ não há dado.
  function articleFor(entry, lang, plural) {
    if (!isNoun(entry.pos)) return "";
    if (lang === "es") return articleEs(entry.pos, plural);
    if (lang === "fr" || lang === "it") { var g = entry.gr || {}; return (plural ? g.artpl : g.art) || ""; }
    return "";
  }
  function joinArt(art, word) { return !art ? word : (/['’]$/.test(art) ? art + word : art + " " + word); }
  // "la casa" / "l'eau" / "les maisons" / "house" — palavra já com artigo quando o idioma usa.
  function displayName(entry, lang, plural) {
    var w = plural ? (pluralOf(entry, lang) || entry.w) : entry.w;
    return joinArt(articleFor(entry, lang, plural), w);
  }
  function isNoun(pos) { return pos === "n" || pos === "nm" || pos === "nf" || pos === "nf*"; }
  function articleEs(pos, plural) {
    if (pos === "nm") return plural ? "los" : "el";
    if (pos === "nf") return plural ? "las" : "la";
    if (pos === "nf*") return plural ? "las" : "el";
    return "";
  }

  /* ---------- exemplos ---------- */
  function ptInf(t, reflexive) {
    var s = String(t).split(/[\/,;]/)[0].trim();
    return reflexive ? s.replace(/-se$/, "-me") : s;
  }
  // Só exemplos reais do banco; sem frases-modelo genéricas.
  function exampleFor(entry) {
    if (entry.ex) return { t: entry.ex, pt: entry.ext || null, auto: false };
    return null;
  }
  function sentenceTokens(s) {
    return String(s).replace(/[¿¡]/g, "").match(/[^\s]+/g) || [];
  }


  /* ---------- compatibilidade com o banco (bank/Addlist.json + arquivos de palavras) ---------- */
  var GENERIC_EX = [
    /^La palabra .+ se usa en español\.?$/i, /^The word .+ is useful in everyday English\.?$/i,
    /^A palavra .+ é usada em espanhol\.?$/i, /^A palavra .+ é (útil|usada) no inglês( do dia a dia)?\.?$/i
  ];
  var GENERIC_USO = [
    /Entrada do banco original/i, /precisam? de revisão/i,
    /^Termo de uso geral; confira o contexto/i, /^Termo em inglês britânico; tradução e contexto/i
  ];
  function isGenericExample(t) { t = String(t || "").trim(); return !!t && GENERIC_EX.some(function (r) { return r.test(t); }); }
  function isGenericUso(t) { t = String(t || "").trim(); return !!t && GENERIC_USO.some(function (r) { return r.test(t); }); }
  // Converte uma palavra do banco (formato antigo plano OU novo com "gramatica") na linha usada pelo app.
  // Frases-modelo genéricas e textos de preenchimento NÃO viram exemplo/uso.
  function wordFromBank(x) {
    x = x || {};
    var g = x.gramatica || {};
    var ex = String(x.exemplo || "").trim(), ext = String(x.traducao_exemplo || "").trim();
    if (!ex || isGenericExample(ex) || isGenericExample(ext)) { ex = ""; ext = ""; }
    var uso = String(x.uso || g.nota_gramatical || "").trim();
    if (isGenericUso(uso)) uso = "";
    var conj = g.conjugacao && typeof g.conjugacao === "string" && !isGenericUso(g.conjugacao) ? g.conjugacao : "";
    return [String(x.palavra || "").trim(), String(x.traducao || "").trim(), String(x.classe || "").trim(),
      String(x.plural != null && x.plural !== "" ? x.plural : (g.plural || "")).trim(), ex, ext, uso,
      { art: String(g.artigo || ""), artpl: String(g.artigo_plural || ""), gen: String(g.genero || ""), conj: conj }];
  }
  function isActive(l) {
    var v = l.Active !== undefined ? l.Active : (l.active !== undefined ? l.active : l.ativo);
    return !(v === false || v === "false" || v === 0 || v === "0");
  }
  function deckIdOf(l) { return String(l.codigo || "").toLowerCase() + "_" + String(l.nivel || "").toLowerCase(); }
  // Lê o catálogo bank/Addlist.json e devolve só as listas ativas: [{id, arquivo, quantidade, idioma, codigo, nivel}]
  function listsFromCatalog(cat) {
    var arr = cat && Array.isArray(cat.listas) ? cat.listas : [];
    return arr.filter(function (l) { return l && l.arquivo && l.codigo && l.nivel && isActive(l); }).map(function (l) {
      return { id: deckIdOf(l), arquivo: String(l.arquivo), quantidade: +l.quantidade || 0, idioma: l.idioma || "", codigo: String(l.codigo).toLowerCase(), nivel: String(l.nivel).toUpperCase() };
    });
  }

  /* ---------- deck ---------- */
  function makeDeck(id, lang, level, rows) {
    var words = rows.map(function (r, i) {
      return { w: r[0], t: r[1], pos: r[2], pl: r[3] || "", ex: r[4] || "", ext: r[5] || "", uso: r[6] || "", gr: r[7] || null, i: i };
    });
    return { id: id, lang: lang, level: level, words: words, size: words.length };
  }
  function lessonCount(deck) { return Math.ceil(deck.size / LESSON_SIZE); }
  function lessonWords(deck, n) { return deck.words.slice(n * LESSON_SIZE, n * LESSON_SIZE + LESSON_SIZE); }

  /* ---------- perguntas ---------- */
  var TYPES = ["choice_pt", "choice_target", "type", "cloze", "plural", "order"];

  function distractors(deck, entry, n, rng, sameField) {
    var out = [], seen = {}, tries = 0, words = deck.words;
    seen[entry.w] = 1; seen[entry.t] = 1;
    function ok(c, strict) {
      if (seen[c.w] || seen[c.t]) return false;
      if (c.t === entry.t || c.w === entry.w) return false;
      if (strict && c.pos !== entry.pos) return false;
      return true;
    }
    while (out.length < n && tries < 400) {
      var c = words[Math.floor(rng() * words.length)];
      tries++;
      if (!ok(c, tries < 120)) continue;
      seen[c.w] = 1; seen[c.t] = 1; out.push(c);
    }
    return out;
  }

  function byTranslation(deck) {
    if (!deck._byT) {
      var m = {};
      deck.words.forEach(function (e) { (m[e.t] = m[e.t] || []).push(e.w); });
      deck._byT = m;
    }
    return deck._byT;
  }

  function langName(lang) { return { es: "espanhol", fr: "francês", it: "italiano" }[lang] || "inglês britânico"; }

  function makeQuestion(deck, entry, type, rng, pluralCache) {
    rng = rng || Math.random;
    var lang = deck.lang, key = deck.id + ":" + entry.w;
    var ex = exampleFor(entry, lang);
    var q = { type: type, key: key, deck: deck.id, w: entry.w, t: entry.t, kind: "vocab" };

    if (type === "plural") {
      var pl = pluralOf(entry, lang);
      if (!isNoun(entry.pos) || !pl || pl === entry.w) return null;
      var sg = displayName(entry, lang, false);
      var wrong = lang === "es" ? [entry.w + "s", entry.w + "es", entry.w]
        : lang === "fr" ? [entry.w + "s", entry.w + "x", entry.w]
        : lang === "it" ? [entry.w.slice(0, -1) + "i", entry.w.slice(0, -1) + "e", entry.w]
        : [entry.w + "s", entry.w + "es", entry.w.replace(/y$/, "ies")];
      var opts = [pl];
      wrong.forEach(function (x) { if (opts.indexOf(x) < 0) opts.push(x); });
      if (opts.length < 3) return null;
      q.type = "choice"; q.sub = "plural";
      q.prompt = "Qual é o plural de “" + sg + "”?";
      q.hint = entry.t;
      q.options = shuffle(opts.slice(0, 4), rng);
      q.answer = pl;
      q.explain = "O plural de " + sg + " é “" + displayName(entry, lang, true) + "”.";
      return q;
    }
    if (type === "cloze") {
      if (!ex) return null;
      var re = new RegExp("(^|[^\\p{L}])(" + entry.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?=$|[^\\p{L}])", "iu");
      var m = re.exec(ex.t);
      if (!m) return null;
      var start = m.index + m[1].length;
      var shown = ex.t.slice(0, start) + "_____" + ex.t.slice(start + m[2].length);
      var ds = distractors(deck, entry, 3, rng).map(function (d) { return d.w; });
      q.type = "choice"; q.sub = "cloze";
      q.prompt = "Complete a frase:";
      q.sentence = shown;
      q.hint = ex.pt || entry.t;
      q.options = shuffle([entry.w].concat(ds), rng);
      q.answer = entry.w;
      q.explain = "Frase completa: " + ex.t + (ex.pt ? " (" + ex.pt + ")" : "");
      return q;
    }
    if (type === "order") {
      if (!ex) return null;
      var toks = sentenceTokens(ex.t);
      if (toks.length < 3 || toks.length > 9) return null;
      q.type = "order"; q.sub = "order";
      q.prompt = "Monte a frase na ordem correta:";
      q.hint = ex.pt || "";
      q.tokens = shuffle(toks.map(function (x, i) { return { id: i, s: x }; }), rng);
      if (q.tokens.map(function (x) { return x.s; }).join(" ") === toks.join(" ")) q.tokens.reverse();
      q.answer = toks.join(" ");
      q.explain = "Ordem correta: " + ex.t;
      return q;
    }
    if (type === "choice_pt") {
      var d1 = distractors(deck, entry, 3, rng).map(function (d) { return d.t; });
      q.type = "choice"; q.sub = "choice_pt";
      q.prompt = "O que significa “" + displayName(entry, lang, false) + "”?";
      q.speak = entry.w;
      q.options = shuffle([entry.t].concat(d1), rng);
      q.answer = entry.t;
      q.explain = "“" + entry.w + "” significa “" + entry.t + "”.";
      return q;
    }
    if (type === "choice_target") {
      var d2 = distractors(deck, entry, 3, rng).map(function (d) { return d.w; });
      q.type = "choice"; q.sub = "choice_target";
      q.prompt = "Como se diz “" + entry.t + "” em " + langName(lang) + "?";
      q.options = shuffle([entry.w].concat(d2), rng);
      q.answer = entry.w;
      q.accept = byTranslation(deck)[entry.t] || [entry.w];
      q.explain = "“" + entry.t + "” em " + langName(lang) + " é “" + entry.w + "”.";
      return q;
    }
    // type
    q.type = "type"; q.sub = "type";
    q.prompt = "Escreva em " + langName(lang) + ":";
    q.hint = entry.t + " (" + posLabel(entry.pos) + ")";
    q.answer = entry.w;
    q.accept = byTranslation(deck)[entry.t] || [entry.w];
    q.explain = "“" + entry.t + "” em " + langName(lang) + " é “" + entry.w + "”.";
    return q;
  }

  function posLabel(p) {
    return ({ n: "substantivo", nm: "substantivo masculino", nf: "substantivo feminino", "nf*": "substantivo feminino",
      v: "verbo", adj: "adjetivo", adv: "advérbio", prep: "preposição", pron: "pronome", conj: "conjunção",
      det: "determinante", num: "numeral", int: "interjeição", phr: "expressão", modal: "verbo modal", aux: "verbo auxiliar" })[p] || p;
  }

  function questionForWord(deck, entry, idx, rng) {
    var order = [];
    var base = idx % TYPES.length;
    for (var k = 0; k < TYPES.length; k++) order.push(TYPES[(base + k) % TYPES.length]);
    // evita tipos pesados (digitar) em excesso: mistura estável
    for (var i = 0; i < order.length; i++) {
      var q = makeQuestion(deck, entry, order[i], rng);
      if (q) return q;
    }
    return makeQuestion(deck, entry, "choice_pt", rng);
  }

  function buildLessonPractice(deck, n, rng) {
    rng = rng || Math.random;
    var ws = lessonWords(deck, n);
    var qs = ws.map(function (e, i) { return questionForWord(deck, e, i + n, rng); });
    return shuffle(qs, rng);
  }

  function buildReview(deck, state, rng, max) {
    rng = rng || Math.random; max = max || 10;
    var pool = deck.words.filter(function (e) {
      var r = state.words[deck.id + ":" + e.w];
      return r && r.w > 0 && r.c < 2;
    });
    if (!pool.length) return [];
    return shuffle(pool, rng).slice(0, max).map(function (e, i) { return questionForWord(deck, e, i + 1, rng); });
  }

  /* ---------- gramática ---------- */
  function grammarQuestion(item, deckId, rng) {
    rng = rng || Math.random;
    var idxs = item.o.map(function (_, i) { return i; });
    var sh = shuffle(idxs, rng);
    return { type: "choice", sub: "grammar", kind: "grammar", key: "g:" + item.id, deck: deckId,
      prompt: item.q, sentence: item.s || "", options: sh.map(function (i) { return item.o[i]; }),
      answer: item.o[item.a], explain: item.why };
  }
  function grammarBank(grammar, lang, level) {
    var out = [];
    ((grammar[lang] || {})[level] || []).forEach(function (topic) {
      (topic.quiz || []).forEach(function (qz, i) { out.push({ id: lang + level + ":" + topic.id + ":" + i, q: qz.q, s: qz.s, o: qz.o, a: qz.a, why: qz.why, topic: topic.id }); });
    });
    return out;
  }

  /* ---------- prova ---------- */
  function buildExam(deck, grammar, rng) {
    rng = rng || Math.random;
    var N = EXAM_VOCAB, ws = deck.words, out = [], used = {};
    var seg = ws.length / N;
    for (var i = 0; i < N; i++) {
      var lo = Math.floor(i * seg), hi = Math.max(lo + 1, Math.floor((i + 1) * seg));
      var e = ws[lo + Math.floor(rng() * (hi - lo))];
      if (used[e.w]) continue;
      used[e.w] = 1;
      var q = questionForWord(deck, e, i, rng);
      q.exam = true;
      out.push(q);
    }
    var gb = shuffle(grammarBank(grammar, deck.lang, deck.level), rng).slice(0, EXAM_GRAMMAR);
    gb.forEach(function (g) { var q = grammarQuestion(g, deck.id, rng); q.exam = true; out.push(q); });
    return shuffle(out, rng);
  }

  /* ---------- correção ---------- */
  function checkAnswer(q, given) {
    if (q.type === "choice") {
      var okc = given === q.answer || (q.accept && q.accept.indexOf(given) >= 0);
      return { ok: !!okc, note: "" };
    }
    if (q.type === "order") {
      var g = Array.isArray(given) ? given.join(" ") : String(given);
      return { ok: g === q.answer, note: "" };
    }
    var acc = q.accept && q.accept.length ? q.accept : [q.answer];
    var g1 = norm(given);
    if (!g1) return { ok: false, note: "" };
    for (var i = 0; i < acc.length; i++) if (norm(acc[i]) === g1) return { ok: true, note: "" };
    for (var j = 0; j < acc.length; j++) if (normLoose(acc[j]) === normLoose(given)) return { ok: true, note: "Quase perfeito: atenção ao acento — “" + acc[j] + "”." };
    return { ok: false, note: "" };
  }

  /* ---------- estado ---------- */
  /* ---------- personalização (Premium é só estética) e pontos ---------- */
  var THEMES = [
    { id: "nex", nome: "Nex Escuro", premium: false }, { id: "claro", nome: "Claro", premium: false },
    { id: "oceano", nome: "Oceano", premium: true }, { id: "aurora", nome: "Aurora", premium: true }, { id: "grafite", nome: "Grafite", premium: true }
  ];
  var FRAMES = [
    { id: "none", nome: "Sem moldura", premium: false }, { id: "simples", nome: "Ciano", premium: false },
    { id: "ouro", nome: "Ouro", premium: true }, { id: "cristal", nome: "Cristal", premium: true }, { id: "cavaleiro", nome: "Cavaleiro", premium: true }
  ];
  var POINTS_WORD = 10, POINTS_LESSON = 50, POINTS_EXAM = 100, DAILY_POINTS_CAP = 500, HISTORY_DAYS = 60;
  function findItem(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  // O Premium NÃO altera pontos nem ranking: só libera itens visuais.
  function canUse(state, kind, id) {
    var it = findItem(kind === "theme" ? THEMES : FRAMES, id);
    return !!it && (!it.premium || !!state.premium);
  }
  function emptyState() {
    return { v: 3, lang: "en", level: { en: "a1", es: "a1", fr: "a1", it: "a1" }, goal: 10, words: {}, lessons: {}, exam: {}, today: { d: "", n: 0 }, grammarDone: {},
      points: 0, history: {}, profile: { name: "", photo: "" }, cosmetics: { theme: "nex", frame: "none" }, premium: false };
  }
  function mergeState(raw) {
    var s = emptyState();
    if (!raw || typeof raw !== "object") return s;
    ["lang", "goal"].forEach(function (k) { if (raw[k] != null) s[k] = raw[k]; });
    if (raw.level && typeof raw.level === "object") LANG_CODES.forEach(function (c) { s.level[c] = raw.level[c] === "a2" ? "a2" : "a1"; });
    ["words", "lessons", "exam", "grammarDone"].forEach(function (k) { if (raw[k] && typeof raw[k] === "object") s[k] = raw[k]; });
    if (raw.today && typeof raw.today === "object") s.today = { d: String(raw.today.d || ""), n: +raw.today.n || 0 };
    if (LANG_CODES.indexOf(s.lang) < 0) s.lang = "en";
    s.points = Math.max(0, Math.floor(+raw.points || 0));
    if (raw.history && typeof raw.history === "object") {
      Object.keys(raw.history).slice(-HISTORY_DAYS).forEach(function (d) {
        var x = raw.history[d] || {};
        if (/^\d{4}-\d{2}-\d{2}$/.test(d)) s.history[d] = { p: Math.max(0, +x.p || 0), c: Math.max(0, +x.c || 0), w: Math.max(0, +x.w || 0) };
      });
    }
    if (raw.profile && typeof raw.profile === "object") {
      s.profile.name = String(raw.profile.name || "").slice(0, 24);
      var ph = String(raw.profile.photo || ""); s.profile.photo = /^data:image\/(jpeg|png|webp);base64,/.test(ph) && ph.length < 60000 ? ph : "";
    }
    s.premium = raw.premium === true;
    var cz = raw.cosmetics || {};
    s.cosmetics.theme = canUse(s, "theme", cz.theme) ? cz.theme : "nex";
    s.cosmetics.frame = canUse(s, "frame", cz.frame) ? cz.frame : "none";
    s.goal = [5, 10, 15, 20, 25].indexOf(+s.goal) >= 0 ? +s.goal : 10;
    return s;
  }
  function migrateLegacy(state, legacyList) {
    if (!Array.isArray(legacyList)) return state;
    legacyList.forEach(function (k) {
      if (typeof k !== "string" || k.indexOf(":") < 0) return;
      var p = k.split(":"), lang = p[0], w = p.slice(1).join(":");
      if (LANG_CODES.indexOf(lang) < 0) return;
      var key = lang + "_a1:" + w;
      if (!state.words[key]) state.words[key] = { c: 2, w: 0, t: 0 };
    });
    return state;
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function recordAnswer(state, q, ok, now) {
    if (q.kind !== "vocab") return;
    var r = state.words[q.key] || (state.words[q.key] = { c: 0, w: 0, t: 0 });
    r.t = now || Date.now();
    var d = today();
    var hist = state.history[d] || (state.history[d] = { p: 0, c: 0, w: 0 });
    if (ok) {
      r.c++; hist.c++;
      if (state.today.d !== d) state.today = { d: d, n: 0, seen: {} };
      state.today.seen = state.today.seen || {};
      if (!state.today.seen[q.key]) {
        state.today.seen[q.key] = 1; state.today.n++;
        addPoints(state, POINTS_WORD); // só a 1ª vez que a palavra é acertada no dia
      }
    } else { r.w++; hist.w++; if (r.c > 0) r.c--; }
    pruneHistory(state);
  }
  function addPoints(state, n) {
    var d = today(), hist = state.history[d] || (state.history[d] = { p: 0, c: 0, w: 0 });
    var room = Math.max(0, DAILY_POINTS_CAP - hist.p), add = Math.min(n, room);
    hist.p += add; state.points += add; return add;
  }
  function pruneHistory(state) {
    var ks = Object.keys(state.history).sort();
    while (ks.length > HISTORY_DAYS) delete state.history[ks.shift()];
  }
  function lastDays(state, n) {
    var out = [], base = new Date();
    for (var i = n - 1; i >= 0; i--) {
      var t = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      var k = t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2);
      var h = state.history[k] || { p: 0, c: 0, w: 0 };
      out.push({ d: k, p: h.p, c: h.c, w: h.w });
    }
    return out;
  }
  function lessonRec(state, deckId) { return (state.lessons[deckId] = state.lessons[deckId] || { done: {} }); }
  function completeLesson(state, deckId, n, score, total, now) {
    var rec = lessonRec(state, deckId), prev = rec.done[n];
    var best = prev ? Math.max(prev.best, score) : score;
    var passed = total > 0 && score / total >= PASS_LESSON;
    if (passed && !(prev && prev.passed)) addPoints(state, POINTS_LESSON);
    if (passed || prev) rec.done[n] = { best: best, total: total, at: now || Date.now(), passed: passed || (prev && prev.passed) || false };
    else rec.done[n] = { best: best, total: total, at: now || Date.now(), passed: false };
    return passed;
  }
  function lessonsPassed(state, deckId) {
    var rec = state.lessons[deckId];
    if (!rec) return 0;
    return Object.keys(rec.done).filter(function (k) { return rec.done[k].passed; }).length;
  }
  function lessonUnlocked(state, deckId, n) {
    if (n === 0) return true;
    var rec = state.lessons[deckId];
    return !!(rec && rec.done[n - 1] && rec.done[n - 1].passed);
  }
  function learnedCount(state, deck) {
    var c = 0;
    for (var i = 0; i < deck.words.length; i++) { var r = state.words[deck.id + ":" + deck.words[i].w]; if (r && r.c >= 2) c++; }
    return c;
  }
  function studiedCount(state, deck) {
    var rec = state.lessons[deck.id], n = 0;
    if (!rec) return 0;
    Object.keys(rec.done).forEach(function (k) { if (rec.done[k].passed) n += lessonWords(deck, +k).length; });
    return n;
  }
  function examRec(state, lang, level) {
    state.exam[lang] = state.exam[lang] || {};
    return (state.exam[lang][level] = state.exam[lang][level] || { passed: false, best: 0, attempts: [] });
  }
  function examPassed(state, lang, level) {
    return !!(state.exam[lang] && state.exam[lang][level] && state.exam[lang][level].passed);
  }
  function levelUnlocked(state, lang, level) { return level === "a1" || examPassed(state, lang, "a1"); }
  function finishExam(state, lang, level, score, total, now) {
    var rec = examRec(state, lang, level), pass = total > 0 && score / total >= PASS_EXAM;
    rec.attempts.push({ at: now || Date.now(), score: score, total: total, pass: pass });
    if (rec.attempts.length > 20) rec.attempts = rec.attempts.slice(-20);
    rec.best = Math.max(rec.best || 0, score);
    if (pass && !rec.passed) addPoints(state, POINTS_EXAM);
    if (pass) rec.passed = true;
    return pass;
  }

  return {
    LESSON_SIZE: LESSON_SIZE, PASS_LESSON: PASS_LESSON, PASS_EXAM: PASS_EXAM, EXAM_VOCAB: EXAM_VOCAB, EXAM_GRAMMAR: EXAM_GRAMMAR,
    mulberry32: mulberry32, shuffle: shuffle, norm: norm, normLoose: normLoose, stripAccents: stripAccents,
    pluralEn: pluralEn, pluralEs: pluralEs, pluralOf: pluralOf, pluralFr: pluralFr, pluralIt: pluralIt, LANG_CODES: LANG_CODES, articleFor: articleFor, displayName: displayName, isNoun: isNoun, articleEs: articleEs, posLabel: posLabel,
    exampleFor: exampleFor, makeDeck: makeDeck, lessonCount: lessonCount, lessonWords: lessonWords,
    makeQuestion: makeQuestion, questionForWord: questionForWord, buildLessonPractice: buildLessonPractice, buildReview: buildReview,
    grammarQuestion: grammarQuestion, grammarBank: grammarBank, buildExam: buildExam, checkAnswer: checkAnswer,
    emptyState: emptyState, mergeState: mergeState, migrateLegacy: migrateLegacy, recordAnswer: recordAnswer,
    completeLesson: completeLesson, lessonsPassed: lessonsPassed, lessonUnlocked: lessonUnlocked, learnedCount: learnedCount,
    studiedCount: studiedCount, examRec: examRec, examPassed: examPassed, levelUnlocked: levelUnlocked, finishExam: finishExam,
    THEMES: THEMES, FRAMES: FRAMES, canUse: canUse, addPoints: addPoints, lastDays: lastDays,
    POINTS_WORD: POINTS_WORD, DAILY_POINTS_CAP: DAILY_POINTS_CAP,
    today: today, isGenericExample: isGenericExample, isGenericUso: isGenericUso, wordFromBank: wordFromBank,
    listsFromCatalog: listsFromCatalog, deckIdOf: deckIdOf
  };
});
