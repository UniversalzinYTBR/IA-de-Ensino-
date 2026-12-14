/* Nex — interface. Depende de js/engine.js, js/knight.js e do banco em bank/. */
(function () {
  "use strict";
  var E = window.NexEngine;
  var HXD = window.NexData || { grammar: {} };
  var GR = HXD.grammar || { en: {}, es: {} };
  // Caminhos conhecidos (usados só se bank/Addlist.json não existir ou falhar)
  var FALLBACK = {
    en_a1: ["bank/linguagem/Ingles_Britanico/A1_EN_1000.json", "bank/linguagem/Inglês Britânico/A1-N°1=1000.json"],
    en_a2: ["bank/linguagem/Ingles_Britanico/A2_EN_3000.json", "bank/linguagem/Inglês Britânico/A2-N°2=3000.json"],
    es_a1: ["bank/linguagem/Espanhol/A1_ES_1000.json", "bank/linguagem/Espanhol/A1-N°1=1000.json"],
    es_a2: ["bank/linguagem/Espanhol/A2_ES_3000.json", "bank/linguagem/Espanhol/A2-N°2=3000.json"],
    fr_a1: ["bank/linguagem/Frances/A1_FR_100.json"],
    it_a1: ["bank/linguagem/Italiano/A1_IT_100.json"]
  };
  var CATALOG = "bank/Addlist.json";
  var bankRows = {}, bankInfo = {}, bankError = false;
  function fetchJson(url) { return fetch(encodeURI(url)).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }); }
  function addRows(id, doc, info) {
    var rows = (doc && Array.isArray(doc.palavras) ? doc.palavras : []).map(E.wordFromBank).filter(function (r) { return r[0] && r[1] && r[2]; });
    var seen = {}; (bankRows[id] || []).forEach(function (r) { seen[r[0].toLowerCase()] = 1; });
    bankRows[id] = (bankRows[id] || []).concat(rows.filter(function (r) { if (seen[r[0].toLowerCase()]) return false; seen[r[0].toLowerCase()] = 1; return true; }));
    bankInfo[id] = { quantidade: (info && info.quantidade) || (doc.meta && doc.meta.quantidade) || 0, ativo: true };
  }
  function loadFallback(ids) {
    return Promise.all(ids.map(function (id) {
      var tryNext = function (i) {
        if (i >= FALLBACK[id].length) return Promise.resolve(false);
        return fetchJson(FALLBACK[id][i]).then(function (doc) { addRows(id, doc, null); return true; }).catch(function () { return tryNext(i + 1); });
      };
      return tryNext(0);
    }));
  }
  function loadBank() {
    return fetchJson(CATALOG).then(function (cat) {
      var lists = E.listsFromCatalog(cat);
      if (!lists.length) throw new Error("catálogo sem listas ativas");
      return Promise.all(lists.map(function (l) {
        return fetchJson(l.arquivo).then(function (doc) { addRows(l.id, doc, l); }).catch(function () { bankError = true; });
      }));
    }).catch(function () {
      // sem catálogo: tenta os caminhos conhecidos
      return loadFallback(Object.keys(FALLBACK)).then(function (res) { if (!res.some(Boolean)) bankError = true; });
    });
  }
  var FLAG = {
    en: '<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#012169"/><path d="M0 0L60 60M60 0L0 60" stroke="#fff" stroke-width="10"/><path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" stroke-width="4"/><path d="M30 0V60M0 30H60" stroke="#fff" stroke-width="16"/><path d="M30 0V60M0 30H60" stroke="#C8102E" stroke-width="9"/></svg>',
    es: '<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#AA151B"/><rect y="15" width="60" height="30" fill="#F1BF00"/></svg>',
    fr: '<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#fff"/><rect width="20" height="60" fill="#0055A4"/><rect x="40" width="20" height="60" fill="#EF4135"/></svg>',
    it: '<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#fff"/><rect width="20" height="60" fill="#009246"/><rect x="40" width="20" height="60" fill="#CE2B37"/></svg>'
  };
  function flagEl(lang, size) {
    var e = document.createElement("span"); e.className = "flagc"; e.innerHTML = FLAG[lang] || "";
    if (size) { e.style.width = size + "px"; e.style.height = size + "px"; }
    return e;
  }
  var KEY = "nex_v1";
  var LEGACY_KEYS = ["hynex_v2"]; // chaves da versão anterior do app: só lidas para migrar o progresso (nunca apagadas)
  var LANGS = {
    en: { name: "Inglês britânico", short: "Inglês", speech: "en-GB" },
    es: { name: "Espanhol", short: "Espanhol", speech: "es-ES" },
    fr: { name: "Francês", short: "Francês", speech: "fr-FR" },
    it: { name: "Italiano", short: "Italiano", speech: "it-IT" }
  };
  var DEFAULT_LINKS = {
    titulo: "Siga a Nex Studio",
    links: [{ nome: "Instagram  @SEU_USUARIO", url: "https://www.instagram.com/SEU_USUARIO/", icone: "assets/icons/instagram.svg", cor: "#E1306C", destaque: true }]
  };

  /* ---------- armazenamento ---------- */
  var mem = {};
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } }
  function sdel(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  function load() {
    var raw = null;
    try { raw = JSON.parse(sget(KEY) || "null"); } catch (e) { raw = null; }
    if (!raw) for (var i = 0; i < LEGACY_KEYS.length && !raw; i++) { try { raw = JSON.parse(sget(LEGACY_KEYS[i]) || "null"); } catch (e0) { raw = null; } if (raw) migrated = true; }
    var s = E.mergeState(raw);
    if (!raw) {
      var legacy = null;
      try { legacy = JSON.parse(sget("hynex_learned") || "null"); } catch (e2) { legacy = null; }
      E.migrateLegacy(s, legacy);
      var g = sget("hynex_goal");
      if (g && [5, 10, 15, 20, 25].indexOf(+g) >= 0) s.goal = +g;
    }
    return s;
  }
  var migrated = false;
  var state = load();
  function save() { sset(KEY, JSON.stringify(state)); }

  /* ---------- helpers ---------- */
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function h(tag, props, kids) {
    var e = document.createElement(tag);
    if (props) for (var k in props) {
      var v = props[k];
      if (v === false || v == null) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e[k] = v;
      else if (v === true) e.setAttribute(k, "");
      else e.setAttribute(k, v);
    }
    (kids || []).forEach(function (c) { if (c == null) return; e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function fmt(n) { return Number(n).toLocaleString("pt-BR"); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  var decks = {};
  function deckOf(lang, level) {
    var id = lang + "_" + level;
    if (!decks[id]) decks[id] = E.makeDeck(id, lang, level, bankRows[id] || []);
    return decks[id];
  }
  function speak(text, lang) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = LANGS[lang].speech; u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) { /* sem voz instalada */ }
  }
  function displayWord(entry, lang) {
    return E.displayName(entry, lang, false);
  }

  /* ---------- navegação ---------- */
  var S = { view: "home" };
  var current = "home";
  function show(page) {
    current = page;
    $$(".page").forEach(function (p) { p.classList.toggle("active", p.id === page); });
    $$(".nav").forEach(function (b) { b.classList.toggle("active", b.dataset.page === page); });
    if (page === "home") renderHome();
    if (page === "lesson") { if (!S.view || S.view === "home") renderLessonHome(); }
    if (page === "words") renderWords();
    if (page === "grammar") renderGrammar();
    if (page === "progress") renderProgress();
    if (page === "settings") renderSettings();
    window.scrollTo(0, 0);
  }

  /* ---------- início ---------- */
  function renderHome() {
    var lang = state.lang, lv = state.level[lang], d = deckOf(lang, lv);
    var learned = E.learnedCount(state, d), p = pct(learned, d.size);
    $("#levelTag").textContent = lv.toUpperCase();
    var tag = $("#homeDeckTag"); clear(tag); tag.appendChild(flagEl(lang, 16)); tag.appendChild(document.createTextNode(" " + lv.toUpperCase()));
    E.LANG_CODES.forEach(function (l) {
      var el = $('[data-langsub="' + l + '"]'); if (!el) return;
      var a1 = deckOf(l, "a1").size, a2 = deckOf(l, "a2").size;
      el.textContent = "A1: " + (a1 ? fmt(a1) + " palavras" : "em breve") + " · A2: " + (a2 ? fmt(a2) + " palavras" : "em breve");
    });
    var bm = $("#bankMsg"); bm.hidden = !bankError; if (bankError) bm.textContent = "Não foi possível carregar o banco de palavras (bank/). Use o app instalado (APK/PWA) ou abra por um servidor http, não direto do arquivo.";
    $("#progressLabel").textContent = "Progresso · " + LANGS[lang].short + " " + lv.toUpperCase();
    $("#progressCount").textContent = fmt(learned) + " de " + fmt(d.size) + " palavras aprendidas";
    $("#progressPct").textContent = p + "%";
    $("#progressBar").style.width = p + "%";
    var passed = E.lessonsPassed(state, d.id), total = E.lessonCount(d);
    $("#progressNote").textContent = passed ? passed + " de " + total + " aulas concluídas." : "Comece uma aula para registrar seu progresso.";
    var n = state.today.d === E.today() ? state.today.n : 0;
    $("#goalLine").textContent = "Meta de hoje: " + n + "/" + state.goal + " palavras praticadas" + (n >= state.goal ? " ✓" : "");
  }

  /* ---------- links personalizados (links.json) ---------- */
  function safeUrl(u) { return /^(https?:\/\/|mailto:)/i.test(String(u || "")) ? u : ""; }
  function validColor(c) {
    try { return window.CSS && CSS.supports("color", c) ? c : ""; } catch (e) { return ""; }
  }
  function renderLinks(cfg) {
    var box = $("#linksBox"); clear(box);
    $("#linksTitle").textContent = (cfg && cfg.titulo) || "Siga a Nex Studio";
    var list = (cfg && cfg.links) || [];
    list.forEach(function (l) {
      var url = safeUrl(l.url);
      if (!url || !l.nome) return;
      var a = h("a", { class: "link-btn" + (l.destaque ? " glow" : ""), href: url, target: "_blank", rel: "noopener noreferrer" });
      var c = validColor(l.cor) || "#8b45ff";
      a.style.setProperty("--c", c);
      var ic = String(l.icone || "");
      var iconEl;
      if (/^(https?:|data:image|assets\/|\.\/|\/)/i.test(ic) || /\.(png|svg|jpe?g|webp|gif)(\?.*)?$/i.test(ic)) {
        iconEl = h("img", { src: ic, alt: "", class: "link-ic" });
        iconEl.onerror = function () { iconEl.replaceWith(h("span", { class: "link-ic emoji", text: "🔗" })); };
      } else iconEl = h("span", { class: "link-ic emoji", text: ic || "🔗" });
      a.appendChild(iconEl);
      a.appendChild(h("span", { class: "link-name", text: l.nome }));
      a.appendChild(h("span", { class: "link-go", text: "›" }));
      box.appendChild(a);
    });
    $(".links-head").style.display = box.children.length ? "" : "none";
  }
  function loadLinks() {
    renderLinks(DEFAULT_LINKS);
    try {
      fetch("links.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (cfg) { if (cfg && Array.isArray(cfg.links)) renderLinks(cfg); })
        .catch(function () { /* mantém o padrão embutido */ });
    } catch (e) { /* fetch indisponível */ }
  }

  /* ---------- seletor idioma/nível ---------- */
  function langLevelBar(lang, lv, onPick) {
    var bar = h("div", { class: "filters" });
    E.LANG_CODES.forEach(function (l) {
      bar.appendChild(h("button", { class: "filter" + (l === lang ? " active" : ""), onclick: function () { onPick(l, state.level[l]); } }, [flagEl(l, 20), " " + LANGS[l].short]));
    });
    var bar2 = h("div", { class: "filters" });
    ["a1", "a2"].forEach(function (v) {
      var locked = !E.levelUnlocked(state, lang, v);
      bar2.appendChild(h("button", { class: "filter" + (v === lv ? " active" : "") + (locked ? " locked" : ""), text: v.toUpperCase() + (locked ? " 🔒" : ""), onclick: function () { onPick(lang, v); } }));
    });
    return [bar, bar2];
  }

  /* ---------- aulas ---------- */
  function lessonBody() { return $("#lessonBody"); }

  function renderLessonHome() {
    S = { view: "home" };
    var b = lessonBody(); clear(b);
    var lang = state.lang, lv = state.level[lang], d = deckOf(lang, lv);
    b.appendChild(h("div", { class: "page-title" }, [h("span", { class: "eyebrow", text: "PRÁTICA DIÁRIA" }), h("h1", { text: "Hora da aula" }), h("p", { text: "Estude 20 palavras por aula e pratique com exercícios variados." })]));
    langLevelBar(lang, lv, function (l, v) { state.lang = l; state.level[l] = v; save(); renderLessonHome(); }).forEach(function (x) { b.appendChild(x); });

    if (!E.levelUnlocked(state, lang, lv)) {
      b.appendChild(h("div", { class: "grammar-card" }, [
        h("span", { class: "tag", text: LANGS[lang].name + " · " + lv.toUpperCase() }),
        h("h3", { text: "Nível A2 bloqueado 🔒" }),
        h("p", { text: "Para liberar o A2 você precisa passar na prova final do A1 (nota mínima de 70%)." }),
        h("button", { class: "primary", text: "Ver prova final A1", onclick: function () { renderExamIntro(lang); } })
      ]));
      return;
    }
    if (!d.size) { b.appendChild(h("p", { class: "notice", text: "Este nível ainda não tem palavras carregadas." })); return; }

    var total = E.lessonCount(d), passed = E.lessonsPassed(state, d.id);
    b.appendChild(h("div", { class: "progress-card" }, [
      h("div", { class: "progress-top" }, [h("div", {}, [h("small", { text: LANGS[lang].name + " · " + lv.toUpperCase() }), h("h3", { text: passed + " de " + total + " aulas concluídas" })]), h("strong", { text: pct(passed, total) + "%" })]),
      h("div", { class: "bar" }, [h("i", { style: "width:" + pct(passed, total) + "%" })]),
      h("button", { class: "primary", text: "▶ Continuar aula", onclick: continueLesson })
    ]));

    var rev = E.buildReview(d, state, Math.random, 10);
    if (rev.length) b.appendChild(h("button", { class: "primary alt block", text: "Revisar palavras difíceis (" + rev.length + ")", onclick: function () {
      runSession({ mode: "review", title: "Revisão", questions: rev, deck: d });
    } }));

    if (lv === "a1") {
      var rec = E.examRec(state, lang, "a1");
      b.appendChild(h("div", { class: "grammar-card exam-card" }, [
        h("span", { class: "tag", text: rec.passed ? "Aprovado ✓" : "Obrigatória para o A2" }),
        h("h3", { text: "Prova final A1" }),
        h("p", { text: rec.passed ? "Você passou! O nível A2 está liberado." : "Passe com 70% ou mais para desbloquear o A2." }),
        h("button", { class: "primary", text: rec.passed ? "Refazer prova" : "Fazer prova final", onclick: function () { renderExamIntro(lang); } })
      ]));
    }

    var nextIdx = nextLessonIndex(d);
    var MOD = 10, mods = Math.ceil(total / MOD);
    for (var m = 0; m < mods; m++) {
      (function (m) {
        var from = m * MOD, to = Math.min(total, from + MOD);
        var done = 0;
        for (var i = from; i < to; i++) if (lessonDone(d, i)) done++;
        var det = h("details", { class: "module" });
        if (nextIdx >= from && nextIdx < to) det.open = true;
        det.appendChild(h("summary", { text: "Módulo " + (m + 1) + " · aulas " + (from + 1) + "–" + to + " · " + done + "/" + (to - from) }));
        var grid = h("div", { class: "lesson-grid" });
        for (var j = from; j < to; j++) {
          (function (j) {
            var ok = lessonDone(d, j);
            var rec2 = state.lessons[d.id] && state.lessons[d.id].done[j];
            grid.appendChild(h("button", { class: "lesson-btn" + (ok ? " done" : "") + (j === nextIdx ? " next" : ""), title: rec2 ? "Melhor: " + rec2.best + "/" + rec2.total : "", onclick: function () { startStudy(d, j); } }, [h("b", { text: String(j + 1) }), h("small", { text: ok ? "✓" : (j === nextIdx ? "▶" : "·") })]));
          })(j);
        }
        det.appendChild(grid); b.appendChild(det);
      })(m);
    }
  }
  function lessonDone(d, n) { var r = state.lessons[d.id]; return !!(r && r.done[n] && r.done[n].passed); }
  function nextLessonIndex(d) { var t = E.lessonCount(d); for (var i = 0; i < t; i++) if (!lessonDone(d, i)) return i; return t - 1; }
  function continueLesson() {
    var lang = state.lang, lv = state.level[lang], d = deckOf(lang, lv);
    if (!d.size) { show("lesson"); return; }
    startStudy(d, nextLessonIndex(d));
  }

  function startStudy(d, n) {
    current = "lesson";
    $$(".page").forEach(function (p) { p.classList.toggle("active", p.id === "lesson"); });
    $$(".nav").forEach(function (b) { b.classList.toggle("active", b.dataset.page === "lesson"); });
    S = { view: "study", deck: d, n: n, i: 0 };
    renderStudy();
  }
  function renderStudy() {
    var d = S.deck, ws = E.lessonWords(d, S.n), e = ws[S.i], lang = d.lang;
    var b = lessonBody(); clear(b);
    b.appendChild(h("div", { class: "page-title" }, [h("span", { class: "eyebrow", text: "AULA " + (S.n + 1) + " · ESTUDO" }), h("h1", { text: "Aprenda as palavras" }), h("p", { text: "Palavra " + (S.i + 1) + " de " + ws.length + ". Depois você pratica." })]));
    b.appendChild(h("div", { class: "bar" }, [h("i", { style: "width:" + pct(S.i + 1, ws.length) + "%" })]));
    var card = h("div", { class: "lesson-card" });
    card.appendChild(Knight.el("explain", "assistant"));
    card.appendChild(h("div", { class: "lesson-meta" }, [h("span", {}, [flagEl(lang, 18), " " + LANGS[lang].name]), h("span", { class: "tag", text: d.level.toUpperCase() + " · " + E.posLabel(e.pos) })]));
    card.appendChild(h("div", { class: "word", text: displayWord(e, lang) }));
    card.appendChild(h("button", { class: "speak", "aria-label": "Ouvir", text: "🔊", onclick: function () { speak(e.w, lang); } }));
    card.appendChild(h("div", { class: "translation", text: e.t }));
    if (E.isNoun(e.pos)) {
      var pl = E.pluralOf(e, lang), line;
      if (!pl) line = "Sem plural usual (substantivo incontável).";
      else if (lang !== "en") line = "Singular: " + E.displayName(e, lang, false) + "  →  Plural: " + E.displayName(e, lang, true);
      else line = "Singular: " + e.w + "  →  Plural: " + pl;
      card.appendChild(h("div", { class: "plural-line", text: line }));
    }
    var ex = E.exampleFor(e, lang);
    if (ex) {
      card.appendChild(h("div", { class: "example", text: ex.t }));
      if (ex.pt) card.appendChild(h("div", { class: "example-pt", text: ex.pt }));
    } else card.appendChild(h("div", { class: "auto-note", text: "Exemplo ainda não cadastrado no banco para esta palavra." }));
    if (e.uso) card.appendChild(h("div", { class: "uso" }, [h("b", { text: "Como usar: " }), e.uso]));
    if (e.gr && lang !== "en" && e.gr.art && E.isNoun(e.pos)) card.appendChild(h("div", { class: "uso" }, [h("b", { text: "Gênero e artigo: " }), (e.gr.gen ? e.gr.gen + " · " : "") + e.gr.art]));
    if (e.gr && e.gr.conj) card.appendChild(h("div", { class: "uso" }, [h("b", { text: "Conjugação: " }), e.gr.conj]));
    b.appendChild(card);
    var nav = h("div", { class: "row2" });
    nav.appendChild(h("button", { class: "primary alt", text: "← Anterior", disabled: S.i === 0, onclick: function () { S.i--; renderStudy(); window.scrollTo(0, 0); } }));
    if (S.i < ws.length - 1) nav.appendChild(h("button", { class: "primary", text: "Próxima →", onclick: function () { S.i++; renderStudy(); window.scrollTo(0, 0); } }));
    else nav.appendChild(h("button", { class: "primary", text: "Praticar ▶", onclick: startLessonPractice }));
    b.appendChild(nav);
    b.appendChild(h("button", { class: "link-quiet", text: "Voltar às aulas", onclick: renderLessonHome }));
  }
  function startLessonPractice() {
    var d = S.deck, n = S.n;
    var qs = E.buildLessonPractice(d, n, Math.random);
    runSession({ mode: "lesson", title: "Aula " + (n + 1), questions: qs, deck: d, n: n });
  }

  /* ---------- sessão de exercícios ---------- */
  function runSession(cfg) {
    var R = { cfg: cfg, qs: cfg.questions, i: 0, score: 0, wrong: [], locked: false };
    S = { view: "run", R: R, back: cfg.mode === "grammar" ? "grammar" : "lesson" };
    current = "lesson";
    $$(".page").forEach(function (p) { p.classList.toggle("active", p.id === "lesson"); });
    $$(".nav").forEach(function (b) { b.classList.toggle("active", b.dataset.page === "lesson"); });
    renderQuestion();
    window.scrollTo(0, 0);
  }
  function exitSession() {
    if (window.confirm("Sair agora? O resultado desta sessão não será salvo.")) { var back = S.back || "lesson"; S = { view: "home" }; show(back); }
  }
  function ansText(q, given) { return Array.isArray(given) ? given.join(" ") : String(given); }

  function renderQuestion() {
    var R = S.R, q = R.qs[R.i], cfg = R.cfg, exam = cfg.mode === "exam", lang = (cfg.deck && cfg.deck.lang) || state.lang;
    var b = lessonBody(); clear(b);
    b.appendChild(h("div", { class: "run-top" }, [
      h("span", { class: "eyebrow", text: cfg.title.toUpperCase() + (exam ? " · PROVA" : "") }),
      h("span", { class: "counter", text: (R.i + 1) + "/" + R.qs.length }),
      h("button", { class: "icon-btn small", "aria-label": "Sair", text: "✕", onclick: exitSession })
    ]));
    b.appendChild(h("div", { class: "bar" }, [h("i", { style: "width:" + pct(R.i, R.qs.length) + "%" })]));
    var card = h("div", { class: "quiz-card" });
    var kn = Knight.el("explain", "assistant"); card.appendChild(kn);
    card.appendChild(h("h3", { text: q.prompt }));
    if (q.sentence) card.appendChild(h("div", { class: "cloze", text: q.sentence }));
    if (q.hint) card.appendChild(h("p", { class: "qhint", text: q.hint }));
    if (q.speak) card.appendChild(h("button", { class: "speak inline", "aria-label": "Ouvir", text: "🔊", onclick: function () { speak(q.speak, lang); } }));
    var fb = h("div", { class: "feedback-box", "aria-live": "polite" });
    var nextBtn = h("button", { class: "primary", text: R.i === R.qs.length - 1 ? "Ver resultado" : "Continuar", hidden: true, onclick: nextQuestion });

    function done(res, given, els) {
      if (R.locked) return; R.locked = true;
      R.score += res.ok ? 1 : 0;
      if (!res.ok) R.wrong.push({ q: q, given: ansText(q, given) });
      if (!exam) { E.recordAnswer(state, q, res.ok); save(); }
      if (exam) { setTimeout(nextQuestion, 220); return; }
      Knight.set(kn, res.ok ? "correct" : "wrong");
      fb.className = "feedback-box " + (res.ok ? "ok" : "bad");
      fb.appendChild(h("b", { text: res.ok ? "Correto! ✓" : "Não foi dessa vez" }));
      if (res.note) fb.appendChild(h("div", { text: res.note }));
      if (!res.ok) fb.appendChild(h("div", { text: "Resposta correta: " + q.answer }));
      if (q.explain) fb.appendChild(h("div", { class: "why", text: q.explain }));
      nextBtn.hidden = false;
      if (els && els.focus) nextBtn.focus();
    }

    if (q.type === "choice") {
      var box = h("div", { class: "answers" });
      q.options.forEach(function (o) {
        var btn = h("button", { class: "answer", text: o });
        btn.onclick = function () {
          if (R.locked) return;
          var res = E.checkAnswer(q, o);
          if (exam) btn.classList.add("picked"); else {
            $$(".answers .answer").forEach(function (x) { if (x.textContent === q.answer || (q.accept && q.accept.indexOf(x.textContent) >= 0)) x.classList.add("correct"); });
            if (!res.ok) btn.classList.add("wrong");
          }
          done(res, o);
        };
        box.appendChild(btn);
      });
      card.appendChild(box);
    } else if (q.type === "type") {
      var inp = h("input", { class: "text-answer", type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", placeholder: "Digite aqui" });
      var chk = h("button", { class: "primary", text: "Verificar" });
      var go = function () {
        if (R.locked || !inp.value.trim()) return;
        var res = E.checkAnswer(q, inp.value);
        inp.disabled = true; chk.hidden = true;
        inp.classList.add(res.ok ? "good" : "bad");
        done(res, inp.value);
      };
      chk.onclick = go;
      inp.onkeydown = function (ev) { if (ev.key === "Enter") go(); };
      card.appendChild(inp); card.appendChild(chk);
      setTimeout(function () { try { inp.focus(); } catch (e) { /* ok */ } }, 50);
    } else if (q.type === "order") {
      var built = [], area = h("div", { class: "order-area" }), pool = h("div", { class: "order-pool" });
      var chkO = h("button", { class: "primary", text: "Verificar", disabled: true });
      var redraw = function () {
        clear(area); clear(pool);
        built.forEach(function (t, idx) { area.appendChild(h("button", { class: "chip", text: t.s, onclick: function () { if (R.locked) return; built.splice(idx, 1); redraw(); } })); });
        q.tokens.forEach(function (t) {
          if (built.indexOf(t) >= 0) return;
          pool.appendChild(h("button", { class: "chip", text: t.s, onclick: function () { if (R.locked) return; built.push(t); redraw(); } }));
        });
        chkO.disabled = built.length !== q.tokens.length;
      };
      chkO.onclick = function () {
        if (R.locked) return;
        var given = built.map(function (t) { return t.s; });
        var res = E.checkAnswer(q, given);
        chkO.hidden = true;
        area.classList.add(res.ok ? "good" : "bad");
        done(res, given);
      };
      card.appendChild(area); card.appendChild(pool); card.appendChild(chkO); redraw();
    }
    card.appendChild(fb); card.appendChild(nextBtn);
    b.appendChild(card);
  }
  function nextQuestion() {
    var R = S.R; R.locked = false; R.i++;
    if (R.i >= R.qs.length) finishSession(); else { renderQuestion(); window.scrollTo(0, 0); }
  }

  /* ---------- resultados ---------- */
  function renderResult(o) {
    var b = lessonBody(); clear(b);
    var p = pct(o.score, o.total);
    b.appendChild(Knight.el(o.pass ? "celebrate" : "wrong", "mascot-result"));
    b.appendChild(h("div", { class: "page-title" }, [h("span", { class: "eyebrow", text: o.eyebrow }), h("h1", { text: o.title })]));
    b.appendChild(h("div", { class: "progress-card result " + (o.pass ? "pass" : "fail") }, [
      h("div", { class: "progress-top" }, [h("div", {}, [h("small", { text: "Acertos" }), h("h3", { text: o.score + " de " + o.total })]), h("strong", { text: p + "%" })]),
      h("div", { class: "bar" }, [h("i", { style: "width:" + p + "%" })]),
      h("p", { text: o.msg })
    ]));
    if (o.wrongs && o.wrongs.length) {
      var wrap = h("div", { class: "grammar-card" }, [h("h3", { text: "Revise seus erros" })]);
      o.wrongs.forEach(function (w) {
        wrap.appendChild(h("div", { class: "wrong-row" }, [
          h("b", { text: (w.q.sentence ? w.q.sentence : w.q.prompt) }),
          h("div", { class: "tip", text: "Você respondeu: " + (w.given || "—") + " · Correto: " + w.q.answer })
        ]));
      });
      b.appendChild(wrap);
    }
    (o.buttons || []).forEach(function (bt) { b.appendChild(h("button", { class: "primary" + (bt.alt ? " alt" : "") + " block", text: bt.text, onclick: bt.fn })); });
    window.scrollTo(0, 0);
  }

  function finishSession() {
    var R = S.R, cfg = R.cfg, total = R.qs.length, score = R.score;
    if (cfg.mode === "lesson") {
      var d = cfg.deck, passed = E.completeLesson(state, d.id, cfg.n, score, total);
      save();
      var last = cfg.n >= E.lessonCount(d) - 1;
      var btns = [];
      if (passed && !last) btns.push({ text: "Próxima aula →", fn: function () { startStudy(d, cfg.n + 1); } });
      btns.push({ text: passed ? "Repetir esta aula" : "Estudar de novo", alt: true, fn: function () { startStudy(d, cfg.n); } });
      btns.push({ text: "Voltar às aulas", alt: true, fn: renderLessonHome });
      renderResult({ eyebrow: "AULA " + (cfg.n + 1), title: passed ? "Aula concluída! 🎉" : "Quase lá!", score: score, total: total, pass: passed,
        msg: passed ? "Você passou (mínimo 70%). Seu progresso foi salvo." : "Você precisa de 70% para concluir. Revise as palavras e tente de novo.", wrongs: R.wrong, buttons: btns });
    } else if (cfg.mode === "review") {
      renderResult({ eyebrow: "REVISÃO", title: "Revisão concluída", score: score, total: total, pass: score / total >= 0.7, msg: "Palavras acertadas voltam a contar como aprendidas.", wrongs: R.wrong, buttons: [{ text: "Voltar às aulas", fn: renderLessonHome }] });
    } else if (cfg.mode === "grammar") {
      var gk = cfg.gkey; var prev = state.grammarDone[gk] || 0;
      state.grammarDone[gk] = Math.max(prev, Math.round(score / total * 100)); save();
      renderResult({ eyebrow: "GRAMÁTICA", title: cfg.title, score: score, total: total, pass: score / total >= 0.7, msg: score === total ? "Perfeito!" : "Releia a explicação e tente novamente.", wrongs: R.wrong,
        buttons: [{ text: "Voltar à gramática", fn: function () { S = { view: "home" }; show("grammar"); } }] });
    } else if (cfg.mode === "exam") {
      var lang = cfg.deck.lang, had = E.examPassed(state, lang, "a1");
      var pass = E.finishExam(state, lang, cfg.deck.level, score, total); save();
      var bts = [];
      if (pass && cfg.deck.level === "a1") bts.push({ text: "Ir para o A2 🔓", fn: function () { state.level[lang] = "a2"; save(); S = { view: "home" }; show("lesson"); } });
      bts.push({ text: pass ? "Voltar às aulas" : "Estudar e tentar de novo", alt: pass, fn: function () { state.level[lang] = "a1"; save(); renderLessonHome(); } });
      renderResult({ eyebrow: "PROVA FINAL A1 · " + LANGS[lang].short.toUpperCase(), title: pass ? "Aprovado! 🎉" : "Ainda não foi dessa vez",
        score: score, total: total, pass: pass,
        msg: pass ? (had ? "Você passou de novo. O A2 continua liberado." : "O nível A2 foi desbloqueado!") : "Nota mínima: " + Math.ceil(total * E.PASS_EXAM) + " acertos (70%). Revise as aulas e tente novamente quando quiser.",
        wrongs: R.wrong, buttons: bts });
    }
  }

  /* ---------- prova final ---------- */
  function renderExamIntro(lang) {
    S = { view: "exam", lang: lang };
    current = "lesson";
    $$(".page").forEach(function (p) { p.classList.toggle("active", p.id === "lesson"); });
    $$(".nav").forEach(function (b) { b.classList.toggle("active", b.dataset.page === "lesson"); });
    var b = lessonBody(); clear(b);
    var d = deckOf(lang, "a1"), rec = E.examRec(state, lang, "a1");
    var gb = E.grammarBank(GR, lang, "a1").length;
    b.appendChild(h("div", { class: "page-title" }, [h("span", { class: "eyebrow", text: "PROVA FINAL · " + LANGS[lang].short.toUpperCase() + " A1" }), h("h1", { text: "Prova A1" }), h("p", { text: "Passe para liberar o nível A2." })]));
    var card = h("div", { class: "grammar-card" }, [
      h("h3", { text: "Como funciona" }),
      h("ul", {}, [
        h("li", { text: E.EXAM_VOCAB + " perguntas de vocabulário sorteadas de todo o A1" }),
        h("li", { text: Math.min(E.EXAM_GRAMMAR, gb) + " perguntas de gramática" }),
        h("li", { text: "Nota mínima: 70%" }),
        h("li", { text: "A correção aparece no final. Você pode repetir quantas vezes quiser." })
      ]),
      h("p", { class: "tip", text: rec.attempts.length ? "Tentativas: " + rec.attempts.length + " · Melhor nota: " + rec.best : "Você ainda não fez esta prova." })
    ]);
    b.appendChild(card);
    b.appendChild(h("button", { class: "primary block", text: rec.passed ? "Refazer prova" : "Começar prova", disabled: d.size < E.EXAM_VOCAB, onclick: function () {
      var qs = E.buildExam(d, GR, Math.random);
      runSession({ mode: "exam", title: "Prova A1", questions: qs, deck: d });
    } }));
    if (d.size < E.EXAM_VOCAB) b.appendChild(h("p", { class: "notice", text: "O banco de palavras A1 ainda não está completo neste aparelho." }));
    b.appendChild(h("button", { class: "link-quiet", text: "Voltar", onclick: renderLessonHome }));
  }

  /* ---------- palavras ---------- */
  var W = { lang: "en", lv: "a1", q: "", limit: 100 };
  function renderWords() {
    $$(".filter[data-filter]").forEach(function (b) { b.classList.toggle("active", b.dataset.filter === W.lang); });
    $$(".filter[data-lv]").forEach(function (b) {
      var locked = !E.levelUnlocked(state, W.lang, b.dataset.lv);
      b.classList.toggle("active", b.dataset.lv === W.lv); b.classList.toggle("locked", locked);
      b.textContent = b.dataset.lv.toUpperCase() + (locked ? " 🔒" : "");
    });
    var list = $("#wordList"); clear(list);
    var notice = $("#wordNotice"), more = $("#wordMore");
    if (!E.levelUnlocked(state, W.lang, W.lv)) {
      notice.textContent = "O A2 será liberado quando você passar na prova final do A1.";
      more.hidden = true; $("#wordsSub").textContent = "Nível bloqueado."; return;
    }
    var d = deckOf(W.lang, W.lv), q = E.normLoose(W.q);
    var items = d.words.filter(function (e) { return !q || E.normLoose(e.w).indexOf(q) >= 0 || E.normLoose(e.t).indexOf(q) >= 0; });
    $("#wordsSub").textContent = fmt(items.length) + (q ? " resultado(s)" : " palavras") + " · " + LANGS[W.lang].name + " " + W.lv.toUpperCase();
    items.slice(0, W.limit).forEach(function (e) {
      var r = state.words[d.id + ":" + e.w], learned = r && r.c >= 2;
      var row = h("div", { class: "word-row-wrap" });
      var main = h("button", { class: "word-row" + (learned ? " learned" : ""), "aria-expanded": "false" }, [h("b", { text: displayWord(e, d.lang) }), h("small", { text: e.t })]);
      var det = h("div", { class: "word-detail", hidden: true });
      main.onclick = function () {
        if (!det.hasChildNodes()) {
          det.appendChild(h("div", { class: "tag", text: E.posLabel(e.pos) }));
          if (E.isNoun(e.pos)) { var pl = E.pluralOf(e, d.lang); det.appendChild(h("div", { class: "plural-line", text: pl ? "Plural: " + E.displayName(e, d.lang, true) : "Sem plural usual" })); }
          var ex = E.exampleFor(e, d.lang);
          if (ex) { det.appendChild(h("div", { class: "example", text: ex.t })); if (ex.pt) det.appendChild(h("div", { class: "example-pt", text: ex.pt })); }
          if (e.uso) det.appendChild(h("div", { class: "uso" }, [h("b", { text: "Como usar: " }), e.uso]));
          det.appendChild(h("button", { class: "speak inline", text: "🔊", "aria-label": "Ouvir", onclick: function () { speak(e.w, d.lang); } }));
        }
        det.hidden = !det.hidden; main.setAttribute("aria-expanded", String(!det.hidden));
      };
      row.appendChild(main); row.appendChild(det); list.appendChild(row);
    });
    more.hidden = items.length <= W.limit;
    notice.textContent = d.size ? "Toque em uma palavra para ver exemplo, plural e pronúncia." : "Este banco ainda está vazio.";
  }

  /* ---------- gramática ---------- */
  var G = { lang: "en", lv: "a1", topic: null };
  function renderGrammar() {
    var b = $("#grammarBody"); clear(b);
    if (G.topic) { renderTopic(b); return; }
    b.appendChild(h("div", { class: "page-title" }, [h("span", { class: "eyebrow", text: "ENTENDA AS REGRAS" }), h("h1", { text: "Gramática" }), h("p", { text: "Explicações em português, com exemplos e exercícios." })]));
    langLevelBar(G.lang, G.lv, function (l, v) { G.lang = l; G.lv = v; renderGrammar(); }).forEach(function (x) { b.appendChild(x); });
    if (!E.levelUnlocked(state, G.lang, G.lv)) {
      b.appendChild(h("p", { class: "notice", text: "A gramática do A2 é liberada junto com o nível, depois da prova final do A1." })); return;
    }
    var topics = ((GR[G.lang] || {})[G.lv]) || [];
    if (!topics.length) b.appendChild(h("p", { class: "notice", text: "A gramática de " + LANGS[G.lang].name + " ainda não foi escrita." }));
    topics.forEach(function (t, i) {
      var gk = G.lang + G.lv + ":" + t.id, sc = state.grammarDone[gk];
      b.appendChild(h("button", { class: "language-card topic", onclick: function () { G.topic = t; renderGrammar(); window.scrollTo(0, 0); } }, [
        h("span", { class: "flag", text: String(i + 1) }),
        h("span", {}, [h("b", { text: t.title }), h("small", { text: sc != null ? "Melhor nota: " + sc + "%" : (t.quiz ? t.quiz.length : 0) + " exercícios" })]),
        h("span", { text: "›" })
      ]));
    });
  }
  function renderTopic(b) {
    var t = G.topic;
    b.appendChild(h("button", { class: "link-quiet top", text: "‹ Todos os tópicos", onclick: function () { G.topic = null; renderGrammar(); } }));
    var card = h("div", { class: "grammar-card" });
    card.appendChild(h("span", { class: "tag", text: LANGS[G.lang].name + " · " + G.lv.toUpperCase() }));
    card.appendChild(h("h3", { text: t.title }));
    if (t.intro) card.appendChild(h("p", { text: t.intro }));
    (t.rules || []).forEach(function (r) { card.appendChild(h("p", {}, [h("b", { text: r[0] + " " }), r[1]])); });
    if (t.table && t.table.length) {
      var tb = h("table", { class: "gtable" });
      t.table.forEach(function (row, ri) { tb.appendChild(h("tr", {}, row.map(function (c) { return h(ri === 0 ? "th" : "td", { text: c }); }))); });
      card.appendChild(tb);
    }
    if (t.ex && t.ex.length) {
      var ul = h("ul");
      t.ex.forEach(function (x) { ul.appendChild(h("li", {}, [h("b", { text: x[0] }), " — " + x[1]])); });
      card.appendChild(ul);
    }
    if (t.tip) card.appendChild(h("p", { class: "tip", text: "Dica: " + t.tip }));
    b.appendChild(card);
    if (t.quiz && t.quiz.length) {
      b.appendChild(h("button", { class: "primary block", text: "Praticar (" + t.quiz.length + " exercícios)", onclick: function () {
        var qs = t.quiz.map(function (qz, i) { return E.grammarQuestion({ id: G.lang + G.lv + ":" + t.id + ":" + i, q: qz.q, s: qz.s, o: qz.o, a: qz.a, why: qz.why }, G.lang + "_" + G.lv, Math.random); });
        S.back = "grammar";
        runSession({ mode: "grammar", title: t.title, questions: qs, gkey: G.lang + G.lv + ":" + t.id, deck: deckOf(G.lang, G.lv) });
      } }));
    }
  }

  /* ---------- progresso ---------- */
  function renderProgress() {
    var b = $("#progressBody"); clear(b);
    var n = state.today.d === E.today() ? state.today.n : 0;
    b.appendChild(h("div", { class: "progress-card" }, [h("small", { text: "Hoje" }), h("h2", { text: n + " / " + state.goal }), h("div", { class: "bar" }, [h("i", { style: "width:" + Math.min(100, pct(n, state.goal)) + "%" })]), h("p", { text: n >= state.goal ? "Meta diária cumprida. Parabéns!" : "palavras praticadas hoje (meta diária)" })]));
    var days = E.lastDays(state, 7), maxp = Math.max.apply(null, days.map(function (x) { return x.p; }).concat([1]));
    var hist = h("div", { class: "hist", "aria-label": "Pontos dos últimos 7 dias" }, days.map(function (x) { return h("i", { style: "height:" + Math.max(4, Math.round(x.p / maxp * 100)) + "%", title: x.d + ": " + x.p }); }));
    var best = Object.keys(state.history).reduce(function (m, k) { return Math.max(m, state.history[k].p); }, 0);
    b.appendChild(h("div", { class: "progress-card" }, [h("small", { text: "Seus pontos" }), h("h2", { text: fmt(state.points) }),
      h("p", { text: "Hoje: " + ((state.history[E.today()] || { p: 0 }).p) + " pts · melhor dia: " + best + " pts · limite diário: " + E.DAILY_POINTS_CAP }), hist,
      h("p", { text: "Pontos: " + E.POINTS_WORD + " por palavra acertada (1ª vez no dia), 50 por aula concluída e 100 por prova aprovada. O Premium não dá pontos." })]));
    b.appendChild(h("div", { class: "progress-card" }, [h("small", { text: "Ranking e competições" }), h("h3", { text: "Ranking global indisponível" }),
      h("p", { text: "O ranking entre todos os usuários precisa do servidor Nex, que ainda não está configurado neste app. Seus pontos e histórico já são guardados aqui para participar quando ele for ligado." })]));
    E.LANG_CODES.forEach(function (lang) {
      ["a1", "a2"].forEach(function (lv) {
        var d = deckOf(lang, lv), unlocked = E.levelUnlocked(state, lang, lv);
        var learned = E.learnedCount(state, d), studied = E.studiedCount(state, d), lp = E.lessonsPassed(state, d.id), lt = E.lessonCount(d);
        var card = h("div", { class: "progress-card" }, [
          h("div", { class: "progress-top" }, [h("div", {}, [h("small", {}, [flagEl(lang, 16), " " + LANGS[lang].name + " · " + lv.toUpperCase() + (unlocked ? "" : " 🔒")]), h("h3", { text: fmt(learned) + " / " + fmt(d.size) + " aprendidas" })]), h("strong", { text: pct(learned, d.size) + "%" })]),
          h("div", { class: "bar" }, [h("i", { style: "width:" + pct(learned, d.size) + "%" })]),
          h("p", { text: unlocked ? "Aulas concluídas: " + lp + "/" + lt + " · Palavras estudadas: " + fmt(studied) : "Passe na prova final do A1 para liberar." })
        ]);
        if (lv === "a1") {
          var rec = E.examRec(state, lang, "a1");
          card.appendChild(h("p", { class: "tip", text: rec.passed ? "Prova final A1: aprovado ✓ (melhor nota " + rec.best + ")" : (rec.attempts.length ? "Prova final A1: não aprovado ainda (melhor nota " + rec.best + ")" : "Prova final A1: ainda não feita") }));
        }
        b.appendChild(card);
      });
    });
  }


  /* ---------- tema, perfil e personalização (Premium = só estética) ---------- */
  function applyTheme() {
    var t = state.cosmetics.theme || "nex";
    document.documentElement.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "claro" ? "#ffffff" : "#0b1f3a");
  }
  var SWATCH = { nex: ["#08172b", "#22d3ee"], claro: ["#eef3f8", "#0891b2"], oceano: ["#031c2c", "#2dd4bf"], aurora: ["#0b1630", "#a78bfa"], grafite: ["#121417", "#e2e8f0"] };
  var FRAME_COLOR = { none: "#25466f", simples: "#22d3ee", ouro: "#f5c542", cristal: "#7ae7f5", cavaleiro: "#c9d6e2" };
  function avatarEl() {
    var a = h("div", { class: "avatar frame-" + state.cosmetics.frame });
    if (state.profile.photo) a.appendChild(h("img", { src: state.profile.photo, alt: "Foto de perfil" }));
    else a.appendChild(Knight.el("neutral"));
    return a;
  }
  function pickPhoto(file, done) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = c.height = 128;
        var sz = Math.min(img.width, img.height);
        c.getContext("2d").drawImage(img, (img.width - sz) / 2, (img.height - sz) / 2, sz, sz, 0, 0, 128, 128);
        done(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { done(""); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  var PREMIUM_MSG = "Item Premium: a compra ainda não está disponível, pois depende da configuração da loja e do servidor do Nex. O Premium só libera visual e não altera pontos nem ranking.";
  function renderPersonalize(box) {
    var msg = h("p", { class: "tip", id: "cosMsg", "aria-live": "polite" });
    var name = h("input", { class: "inp", type: "text", maxlength: "24", placeholder: "Seu nome no Nex", "aria-label": "Nome de exibição", value: state.profile.name });
    name.onchange = function () { state.profile.name = name.value.trim().slice(0, 24); save(); };
    var file = h("input", { type: "file", accept: "image/*", hidden: true });
    file.onchange = function () {
      if (!file.files || !file.files[0]) return;
      pickPhoto(file.files[0], function (data) { if (data) { state.profile.photo = data; save(); renderSettings(); } else msg.textContent = "Não foi possível ler essa imagem."; });
    };
    var profile = h("div", { class: "menu-card" }, [h("h3", { text: "Perfil" }), h("p", { text: "A foto fica só neste aparelho." }),
      h("div", { class: "profile-row" }, [avatarEl(), name]),
      h("div", { class: "row2" }, [h("button", { class: "primary alt", text: "Escolher foto", onclick: function () { file.click(); } }),
        h("button", { class: "primary alt", text: "Remover foto", onclick: function () { state.profile.photo = ""; save(); renderSettings(); } })]), file]);
    box.appendChild(profile);

    var themes = h("div", { class: "cos-grid" });
    E.THEMES.forEach(function (t) {
      var ok = E.canUse(state, "theme", t.id), sw = SWATCH[t.id];
      themes.appendChild(h("button", { class: "cos" + (state.cosmetics.theme === t.id ? " active" : "") + (ok ? "" : " lock"), "aria-pressed": String(state.cosmetics.theme === t.id),
        onclick: function () { if (!ok) { msg.textContent = PREMIUM_MSG; return; } state.cosmetics.theme = t.id; save(); applyTheme(); renderSettings(); } },
        [h("span", { class: "sw", style: "background:linear-gradient(135deg," + sw[0] + " 50%," + sw[1] + " 50%)" }), t.nome, h("small", { text: ok ? (t.premium ? "Premium" : "Grátis") : "Premium 🔒" })]));
    });
    var frames = h("div", { class: "cos-grid" });
    E.FRAMES.forEach(function (f) {
      var ok = E.canUse(state, "frame", f.id);
      frames.appendChild(h("button", { class: "cos" + (state.cosmetics.frame === f.id ? " active" : "") + (ok ? "" : " lock"), "aria-pressed": String(state.cosmetics.frame === f.id),
        onclick: function () { if (!ok) { msg.textContent = PREMIUM_MSG; return; } state.cosmetics.frame = f.id; save(); renderSettings(); } },
        [h("span", { class: "sw frame-" + f.id, style: "background:" + FRAME_COLOR[f.id] }), f.nome, h("small", { text: ok ? (f.premium ? "Premium" : "Grátis") : "Premium 🔒" })]));
    });
    box.appendChild(h("div", { class: "menu-card" }, [h("h3", { text: "Cores e temas" }), h("p", { text: "Muda só o visual do app." }), themes]));
    box.appendChild(h("div", { class: "menu-card" }, [h("h3", { text: "Molduras da foto" }), h("p", { text: "Os itens Premium são apenas estéticos." }), frames, msg]));
  }

  /* ---------- menu ---------- */
  function renderSettings() {
    var box = $("#menuTop"); clear(box);
    var lang = state.lang, lv = state.level[lang];
    var pick = h("div", { class: "flag-pick" });
    E.LANG_CODES.forEach(function (l) {
      var d1 = deckOf(l, "a1");
      pick.appendChild(h("button", { class: "flag-opt" + (l === lang ? " active" : ""), "aria-pressed": String(l === lang), onclick: function () { state.lang = l; save(); renderSettings(); renderHome(); } },
        [flagEl(l, 56), h("span", { text: LANGS[l].short }), h("small", { text: d1.size ? fmt(d1.size) + " palavras no A1" : "A1 em breve" })]));
    });
    box.appendChild(h("div", { class: "menu-card" }, [h("h3", { text: "Idioma que estou estudando" }), h("p", { text: "Toque na bandeira para trocar." }), pick]));
    var lvRow = h("div", { class: "chips" });
    ["a1", "a2"].forEach(function (v) {
      var locked = !E.levelUnlocked(state, lang, v);
      lvRow.appendChild(h("button", { class: "chip-goal" + (v === lv ? " active" : ""), text: v.toUpperCase() + (locked ? " 🔒" : ""), onclick: function () { if (locked) { renderExamIntro(lang); show("lesson"); return; } state.level[lang] = v; save(); renderSettings(); renderHome(); } }));
    });
    box.appendChild(h("div", { class: "menu-card" }, [h("h3", { text: "Nível" }), h("p", { text: "O A2 abre quando você passa na prova final do A1." }), lvRow]));
    var goal = h("div", { class: "chips" });
    [5, 10, 15, 20, 25].forEach(function (n) {
      goal.appendChild(h("button", { class: "chip-goal" + (n === state.goal ? " active" : ""), text: String(n), onclick: function () { state.goal = n; save(); renderSettings(); renderHome(); } }));
    });
    box.appendChild(h("div", { class: "menu-card" }, [h("h3", { text: "Meta diária" }), h("p", { text: "Palavras para praticar por dia. É um lembrete, não uma obrigação." }), goal]));
    function ic(path) { var sp = document.createElement("span"); sp.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>'; return sp.firstChild; }
    var sc = h("div", { class: "shortcuts" }, [
      h("button", { class: "shortcut", onclick: function () { S = { view: "home" }; show("lesson"); renderExamIntro(state.lang); } }, [ic('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'), "Prova final A1"]),
      h("button", { class: "shortcut", onclick: function () { show("words"); } }, [ic('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/>'), "Palavras"]),
      h("button", { class: "shortcut", onclick: function () { show("grammar"); } }, [ic('<path d="M4 6h16M4 12h16M4 18h10"/>'), "Gramática"]),
      h("button", { class: "shortcut", onclick: function () { show("progress"); } }, [ic('<path d="M5 20V10M12 20V4M19 20v-7"/>'), "Progresso"])
    ]);
    box.appendChild(h("div", { class: "menu-card" }, [h("h3", { text: "Atalhos" }), sc]));
    var mm = $("#menuMascot"); if (mm && !mm.firstChild) Knight.mount(mm, "greet");
    renderPersonalize(box);
  }
  function bindSettings() {
    $("#backupExport").onclick = function () {
      try { $("#backupBox").value = btoa(unescape(encodeURIComponent(JSON.stringify(state)))); $("#backupMsg").textContent = "Código gerado. Copie e guarde."; } catch (e) { $("#backupMsg").textContent = "Não foi possível gerar o código."; }
    };
    $("#backupImport").onclick = function () {
      var code = $("#backupBox").value.trim();
      try {
        var raw = JSON.parse(decodeURIComponent(escape(atob(code))));
        if (!raw || typeof raw !== "object") throw new Error("x");
        state = E.mergeState(raw); save(); $("#backupMsg").textContent = "Progresso restaurado."; renderSettings();
      } catch (e) { $("#backupMsg").textContent = "Código inválido."; }
    };
    $("#resetBtn").onclick = function () {
      if (!window.confirm("Apagar TODO o progresso deste aparelho?")) return;
      state = E.emptyState(); save(); applyTheme(); S = { view: "home" }; $("#backupBox").value = ""; $("#backupMsg").textContent = "Progresso apagado."; renderSettings();
    };
  }

  /* ---------- init ---------- */
  function init() {
    $$("[data-page]").forEach(function (b) { b.addEventListener("click", function () {
      var p = b.dataset.page;
      if (p === "lesson" && b.classList.contains("quick")) { S = { view: "home" }; continueLesson(); return; }
      if (p === "lesson" && current !== "lesson") S = S && S.view === "run" ? S : { view: "home" };
      show(p);
    }); });
    $("#settingsBtn").onclick = function () { show("settings"); };
    $$(".language-card[data-lang]").forEach(function (b) { b.onclick = function () { state.lang = b.dataset.lang; save(); S = { view: "home" }; show("lesson"); }; });
    $$(".filter[data-filter]").forEach(function (b) { b.onclick = function () { W.lang = b.dataset.filter; W.limit = 100; renderWords(); }; });
    $$(".filter[data-lv]").forEach(function (b) { b.onclick = function () { W.lv = b.dataset.lv; W.limit = 100; renderWords(); }; });
    $("#wordSearch").oninput = function (e) { W.q = e.target.value; W.limit = 100; renderWords(); };
    $("#wordMore").onclick = function () { W.limit += 200; renderWords(); };
    bindSettings();
    $$("[data-flag]").forEach(function (e) { e.classList.add("flagc"); e.innerHTML = FLAG[e.dataset.flag] || ""; });
    var heroK = Knight.mount($("#heroMascot"), "loading");
    Knight.mount($("#logoK"), "neutral"); Knight.mount($("#splashK"), "neutral");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var SPLASH_MIN = /[?&]nosplash\b/.test(location.search) ? 0 : (reduce ? 800 : 3300), t0 = Date.now(), bankDone = false;
    function hideSplash() {
      var sp = $("#splash");
      function finish() { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); window.NexReady = true; Knight.set(heroK, "greet"); }
      if (!sp || sp.classList.contains("off")) return;
      if (!SPLASH_MIN) { finish(); return; }
      sp.classList.add("off"); setTimeout(finish, 650);
    }
    var spEl = $("#splash"); if (spEl) spEl.onclick = function () { if (bankDone && Date.now() - t0 > 1200) hideSplash(); };
    applyTheme();
    save();
    renderHome(); renderSettings(); loadLinks();
    loadBank().then(function () { decks = {}; renderHome(); renderSettings(); if (current === "words") renderWords(); if (current === "lesson" && S.view === "home") renderLessonHome(); bankDone = true; window.NexBank = true; setTimeout(hideSplash, Math.max(0, SPLASH_MIN - (Date.now() - t0))); });
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  window.NexApp = { loaded: function () { return !!window.NexReady; }, bankLoaded: function () { return !!window.NexBank; }, migrated: function () { return migrated; }, getState: function () { return state; }, deckOf: deckOf, show: show, renderLinks: renderLinks };
  init();
})();
