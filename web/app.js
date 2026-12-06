"use strict";
// Ponte: no Android usa window.Alora (Python via Chaquopy); no navegador (desenvolvimento) usa tools/dev_server.py
const api = (m, a = {}) => new Promise((res, rej) => {
  if (window.Alora) { try { return res(JSON.parse(window.Alora.call(m, JSON.stringify(a)))); } catch (e) { return rej(e); } }
  fetch("/api/" + m, { method: "POST", body: JSON.stringify(a) }).then(r => r.json()).then(res, rej);
});
const $ = s => document.querySelector(s), view = $("#view");
const h = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) { if (a === "on") for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (a === "class") e.className = v; else if (v !== false && v != null) e.setAttribute(a, v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e; };
const clear = () => { view.replaceChildren(); view.scrollTop = 0; };
let S = null, INFO = null, cur = "home";
const FLAGS = { "en-US": ["#b22234", "#fff", "#3c3b6e"], "en-GB": ["#012169", "#fff", "#c8102e"], es: ["#aa151b", "#f1bf00", "#aa151b"], it: ["#009246", "#fff", "#ce2b37"], ja: ["#fff", "#bc002d", "#fff"], ko: ["#fff", "#cd2e3a", "#0047a0"] };
function speak(text, voz) {
  if (!S.voz_ativa) return;
  if (!("speechSynthesis" in window)) return alert("Seu aparelho não oferece síntese de voz neste app. A pronúncia depende do mecanismo de voz instalado no Android.");
  const u = new SpeechSynthesisUtterance(text); u.lang = voz; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function mascot(expr = "normal", msg) {
  const top = $("#top"); top.className = S && S.mascote_posicao ? S.mascote_posicao.replace("topo", "topo") : ""; const box = $("#mascot"); box.replaceChildren();
  if (!S || !S.mascote_ativa) return;
  const f = FLAGS[S.idioma] || FLAGS["en-US"], ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"); svg.setAttribute("width", 44); svg.setAttribute("height", 44); svg.setAttribute("viewBox", "0 0 44 44"); svg.setAttribute("aria-hidden", "true");
  const add = (t, at) => { const e = document.createElementNS(ns, t); for (const k in at) e.setAttribute(k, at[k]); svg.append(e); };
  add("circle", { cx: 22, cy: 22, r: 21, fill: f[0], stroke: "#0003" }); add("rect", { x: 1, y: 15, width: 42, height: 14, fill: f[1] }); add("path", { d: "M22 1a21 21 0 0 1 21 21H22z", fill: f[2], opacity: .6 });
  for (const x of [15, 29]) { add("ellipse", { cx: x, cy: 21, rx: 5, ry: expr === "feliz" ? 3 : 5.5, fill: "#fff", stroke: "#222" }); add("circle", { cx: x + (expr === "pensando" ? 2 : 0), cy: expr === "pensando" ? 19 : 21.5, r: 2.4, fill: "#222" }); }
  if (expr === "pensando") add("path", { d: "M10 11q5-4 10 0", stroke: "#222", fill: "none", "stroke-width": 2 });
  add("path", { d: expr === "feliz" ? "M16 33q6 6 12 0" : expr === "pensando" ? "M17 35h10" : "M17 33q5 3 10 0", stroke: "#222", fill: "none", "stroke-width": 2, "stroke-linecap": "round" });
  box.append(svg); if (msg) box.append(h("div", { class: "bubble" }, msg));
}
function nav(v) { cur = v; document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v)); ({ home, lesson: () => startLesson(), library, grammar, report, settings })[v](); }
const sel = (opts, val) => { const s = h("select"); for (const [k, t] of opts) { const o = h("option", { value: k }, t); if (k === val) o.selected = true; s.append(o); } return s; };
const langOpts = () => INFO.idiomas.map(l => [l.codigo, l.nome]), lvlOpts = () => Object.entries(INFO.niveis).map(([k, v]) => [k, `${k} — ${v}`]);

async function boot() {
  INFO = await api("init"); S = INFO.settings;
  setTimeout(() => $("#splash").classList.add("hide"), 900);
  if (!S.configurado) return setup(); $("#nav").hidden = false; nav("home");
}
function setup() {
  clear(); mascot("normal", "Olá! Vamos configurar?"); const nome = h("input", { placeholder: "Seu nome", maxlength: 40, "aria-label": "Nome" }), id = sel(langOpts(), S.idioma), nv = sel(lvlOpts(), "A1"), meta = h("input", { type: "number", min: 1, max: 200, value: 25 });
  view.append(h("h1", {}, "Bem-vindo ao AI Language Teacher"), h("div", { class: "card" }, h("label", {}, "Nome", nome), h("label", {}, "Idioma de estudo", id), h("label", {}, "Seu nível", nv), h("label", {}, "Meta diária (aulas)", meta),
    h("button", { on: { click: async () => { const r = await api("set_settings", { nome: nome.value, idioma: id.value, nivel: nv.value, meta_diaria: +meta.value, configurado: true }); if (r.erro) return alert(r.erro); S = r; INFO.settings = r; $("#nav").hidden = false; nav("home"); } } }, "Começar")));
}
async function home() {
  clear(); const d = await api("dashboard"), m = await api("mascot"); mascot(d.due ? "pensando" : "normal", m.msg); const pct = Math.min(100, 100 * d.lessons_today / d.goal);
  const lang = INFO.idiomas.find(l => l.codigo === S.idioma);
  view.append(h("h1", {}, `Olá${S.nome ? ", " + S.nome : ""}!`), h("div", { class: "card" }, h("h2", {}, `${lang.nome} · nível ${S.nivel}`), h("div", { class: "bar", role: "progressbar", "aria-valuenow": d.lessons_today, "aria-valuemax": d.goal }, h("i", { style: `width:${pct}%` })),
    h("p", { class: "mut" }, `Aulas hoje: ${d.lessons_today}/${d.goal} · Nota de hoje: ${d.score_today ?? "—"} · Revisões: ${d.due} · Sequência: ${d.streak} dia(s)`), h("button", { on: { click: () => nav("lesson") } }, "Começar aula")),
    d.revisar.length ? h("div", { class: "card" }, h("h2", {}, "Assuntos para revisar"), h("ul", {}, d.revisar.map(r => h("li", {}, `${r.assunto} — ${Math.round(r.acerto * 100)}% de acerto em ${r.tentativas} tentativas`)))) : null);
}
// ---------- aula ----------
async function startLesson(items, titulo) {
  clear(); let r = items ? { exercicios: items } : await api("next_session", { lang: S.idioma, nivel: S.nivel, n: 5 });
  if (r.erro) { mascot("pensando"); return view.append(h("div", { class: "card" }, h("h2", {}, "Sem conteúdo neste nível"), h("p", {}, r.mensagem || r.erro))); }
  const list = r.exercicios; let i = 0; if (r.aviso) view.append(h("p", { class: "mut" }, r.aviso));
  const next = async () => { if (i >= list.length) return finish(!!items); renderEx(list[i++], i, list.length, next); }; next();
}
async function finish(isGrammar) {
  clear(); mascot("feliz"); const f = await api("finish_lesson", { lang: S.idioma, nivel: S.nivel });
  view.append(h("div", { class: "card" }, h("h1", {}, f.erro ? "Aula encerrada" : `Nota da aula: ${f.nota_aula}`), h("p", {}, f.erro || `Aulas hoje: ${f.dashboard.lessons_today}/${f.dashboard.goal}`), h("button", { on: { click: () => nav("home") } }, "Voltar ao início"), " ", h("button", { class: "sec", on: { click: () => nav("lesson") } }, "Outra aula")));
}
function renderEx(ex, n, total, next) {
  clear(); const card = h("div", { class: "card" }), fb = h("div"); view.append(h("p", { class: "mut" }, `Exercício ${n} de ${total}`), card, fb);
  const send = async resp => { card.querySelectorAll("button,input").forEach(b => b.disabled = true); const r = await api("answer", { id: ex.id, resposta: resp }); if (r.erro) return alert(r.erro);
    mascot(r.correct ? "feliz" : "pensando"); fb.append(h("div", { class: "fb " + (r.correct ? "ok" : "no"), role: "status" }, h("b", {}, r.correct ? "✔ Correto! " : r.almost ? "◐ Quase. " : "✘ Não foi dessa vez. "), r.explicacao), h("p", {}, h("button", { on: { click: next } }, "Continuar"))); };
  const speakBtn = (t, v) => h("button", { class: "sec", "aria-label": "Ouvir", on: { click: () => speak(t, v) } }, "🔊 Ouvir");
  if (ex.tipo === "ensinar") { const w = ex.palavra; card.append(h("h2", {}, "Palavra nova"), h("div", { class: "word" }, w.palavra), w.leitura && w.leitura !== w.palavra ? h("div", {}, w.leitura) : null, w.romanizacao ? h("div", { class: "mut" }, w.romanizacao) : null,
      w.ipa ? h("div", { class: "mut" }, `/${w.ipa}/`) : null, h("p", {}, h("b", {}, w.traducao), ` · ${w.classe} · ${w.cefr}`), h("p", {}, w.exemplo, h("br"), h("span", { class: "mut" }, w.exemplo_traducao)), speakBtn(w.speak, ex.voz), " ", h("button", { on: { click: () => send("ok").then(() => { fb.replaceChildren(); next(); }) } }, "Entendi")); return; }
  if (ex.texto) card.append(h("p", { class: "card" }, ex.texto, " ", speakBtn(ex.texto, (INFO.idiomas.find(l => l.codigo === S.idioma) || {}).voz)));
  card.append(h("h2", {}, ex.pergunta)); if (ex.speak) card.append(speakBtn(ex.speak, ex.voz));
  if (ex.tipo === "mc") ex.opcoes.forEach(o => card.append(h("button", { class: "opt", on: { click: () => send(o) } }, o)));
  else if (["traducao", "lacuna", "audicao"].includes(ex.tipo)) { if (ex.frase) card.append(h("p", { class: "word" }, ex.frase)); if (ex.dica) card.append(h("p", { class: "mut" }, ex.dica)); const inp = h("input", { autocomplete: "off", autocapitalize: "off", "aria-label": "Resposta" }); card.append(inp, h("button", { on: { click: () => send(inp.value) } }, "Verificar")); inp.focus(); }
  else if (ex.tipo === "ordenar") { const out = [], line = h("p", { class: "word" }, "…"), pool = h("div", { class: "row" }); const redraw = () => line.textContent = out.join(" ") || "…";
    ex.tokens.forEach(t => { const b = h("button", { class: "chip", on: { click: () => { out.push(t); b.disabled = true; redraw(); } } }, t); pool.append(b); });
    card.append(line, pool, h("p", {}, h("button", { class: "sec", on: { click: () => { out.length = 0; pool.querySelectorAll("button").forEach(b => b.disabled = false); redraw(); } } }, "Limpar"), " ", h("button", { on: { click: () => send(out) } }, "Verificar"))); }
  else if (ex.tipo === "correspondencia") { const pairs = {}; let left = null; const L = h("div"), R = h("div"), show = () => { Lb.forEach(b => b.classList.toggle("sel", b.textContent === left)); };
    const Lb = ex.esquerda.map(t => h("button", { class: "opt", on: { click: () => { left = t; show(); } } }, t)), Rb = ex.direita.map(t => h("button", { class: "opt", on: { click: () => { if (!left) return; pairs[left] = t; Lb.find(b => b.textContent === left).textContent = left; Lb.find(b => b.textContent === left).dataset.p = t; Lb.find(b => b.textContent === left).title = "→ " + t; mark(); left = null; show(); } } }, t));
    const mark = () => { Rb.forEach(b => b.style.opacity = Object.values(pairs).includes(b.textContent) ? .4 : 1); card.querySelector("#par").textContent = Object.entries(pairs).map(([a, b]) => `${a} → ${b}`).join("  ·  "); };
    L.append(...Lb); R.append(...Rb); card.append(h("div", { class: "grid2" }, L, R), h("p", { class: "mut", id: "par" }), h("button", { on: { click: () => send(pairs) } }, "Verificar")); }
}
// ---------- biblioteca ----------
async function library() {
  clear(); mascot(); const q = h("input", { type: "search", placeholder: "Buscar palavra, tradução ou número", "aria-label": "Buscar" }), nv = sel([["", "Todos os níveis"], ...lvlOpts()], ""), out = h("div");
  const run = async () => { const r = q.value.trim() ? await api("search", { lang: S.idioma, q: q.value }) : await api("library", { lang: S.idioma, nivel: nv.value || null, tamanho: 100 }); const ws = r.resultados || r.palavras; out.replaceChildren(h("p", { class: "mut" }, `${ws.length} palavra(s)${r.total ? " de " + r.total : ""}`), ...ws.map(w => h("div", { class: "card" }, h("b", {}, w.palavra), w.leitura && w.leitura !== w.palavra ? ` (${w.leitura})` : "", w.romanizacao ? ` · ${w.romanizacao}` : "", w.ipa ? ` /${w.ipa}/` : "", h("br"), `${w.traducao} · ${w.classe} · ${w.cefr} · ${w.numero}${w.estado ? " · " + w.estado : ""}`, h("br"), h("span", { class: "mut" }, `${w.exemplo} — ${w.exemplo_traducao}`), h("br"), h("button", { class: "sec", on: { click: () => speak(w.palavra, (INFO.idiomas.find(l => l.codigo === S.idioma) || {}).voz) } }, "🔊")))); };
  q.addEventListener("input", run); nv.addEventListener("change", run); view.append(h("h1", {}, "Biblioteca de palavras"), q, nv, out); run();
}
// ---------- gramática e conjugação ----------
async function grammar() {
  clear(); mascot(); const r = await api("grammar_list", { lang: S.idioma }), verb = h("input", { placeholder: "Verbo na forma de dicionário", autocapitalize: "off" }), res = h("div");
  view.append(h("h1", {}, "Gramática"), r.licoes.length ? r.licoes.map(l => h("button", { class: "opt", on: { click: () => lessonG(l.id) } }, `${l.nivel} · ${l.titulo}`)) : h("p", {}, "Sem lições para este idioma ainda."),
    h("div", { class: "card" }, h("h2", {}, "Conjugação"), verb, h("button", { on: { click: async () => { const c = await api("conjugate", { lang: S.idioma, verbo: verb.value }); res.replaceChildren(c.erro ? h("p", {}, c.erro) : h("div", {}, h("b", {}, c.tempo), h("table", {}, Object.entries(c.formas).map(([k, v]) => h("tr", {}, h("td", {}, k), h("td", {}, v)))), c.passado ? h("p", {}, "Passado: " + c.passado) : null, c.aviso ? h("p", { class: "mut" }, c.aviso) : null)); } } }, "Conjugar"), res));
}
async function lessonG(id) {
  clear(); const l = await api("grammar_lesson", { lang: S.idioma, id }); if (l.erro) return view.append(l.erro);
  view.append(h("button", { class: "sec", on: { click: () => nav("grammar") } }, "← Voltar"), h("div", { class: "card" }, h("h1", {}, l.titulo), h("p", {}, l.explicacao), l.exemplos.map(e => h("p", {}, h("b", {}, e.o), h("br"), h("span", { class: "mut" }, e.t))), h("button", { on: { click: async () => { const r = await api("grammar_exercises", { lang: S.idioma, id }); startLesson(r.exercicios); } } }, "Praticar")));
}
// ---------- relatório ----------
async function report() {
  clear(); mascot(); const r = await api("report", { dias: 14 }), d = r.dashboard;
  view.append(h("h1", {}, "Relatórios"), h("div", { class: "card" }, h("h2", {}, "Histórico (14 dias)"), r.historico.length ? h("table", {}, h("tr", {}, ["Dia", "Aulas", "Acertos", "Erros", "Nota"].map(x => h("th", {}, x))), r.historico.map(x => h("tr", {}, [x.dia, x.aulas, x.acertos, x.erros, x.nota].map(v => h("td", {}, v))))) : h("p", {}, "Ainda sem atividade.")),
    h("div", { class: "card" }, h("h2", {}, "Por idioma"), h("table", {}, h("tr", {}, ["Idioma", "Vistas", "Dominadas", "Acerto"].map(x => h("th", {}, x))), d.por_idioma.map(x => h("tr", {}, [x.nome, x.palavras_vistas, x.dominadas, x.acerto == null ? "—" : Math.round(x.acerto * 100) + "%"].map(v => h("td", {}, v)))))),
    h("div", { class: "card" }, h("h2", {}, "Por nível (idioma atual)"), d.por_nivel.length ? h("ul", {}, d.por_nivel.map(x => h("li", {}, `${x.nivel}: ${Math.round(x.acerto * 100)}% em ${x.tentativas} tentativas`))) : h("p", {}, "Sem dados.")),
    h("div", { class: "card" }, h("h2", {}, "Precisam de revisão"), d.revisar.length ? h("ul", {}, d.revisar.map(x => h("li", {}, `${x.assunto} (${Math.round(x.acerto * 100)}%)`))) : h("p", {}, "Nada urgente.")),
    h("div", { class: "card" }, h("h2", {}, "Últimos erros"), r.ultimos_erros.length ? h("ul", {}, r.ultimos_erros.map(x => h("li", {}, `${x.assunto} · ${x.tipo}`))) : h("p", {}, "Nenhum erro registrado.")));
}
// ---------- ajustes e dados ----------
async function settings() {
  clear(); mascot(); const nome = h("input", { value: S.nome, maxlength: 40 }), id = sel(langOpts(), S.idioma), nv = sel(lvlOpts(), S.nivel), meta = h("input", { type: "number", min: 1, max: 200, value: S.meta_diaria }),
    pos = sel([["topo-esquerda", "Topo à esquerda"], ["topo-centro", "Topo ao centro"], ["topo-direita", "Topo à direita"]], S.mascote_posicao), cb = (k, t) => { const c = h("input", { type: "checkbox" }); c.checked = !!S[k]; c.style.width = "auto"; c.dataset.k = k; return h("label", { class: "row" }, c, t); };
  const mas = cb("mascote_ativa", "Mostrar mascote"), voz = cb("voz_ativa", "Pronúncia por voz (depende do mecanismo de voz do Android)"), syn = cb("sync_consentido", "Autorizar sincronização manual");
  const box = h("textarea", { rows: 5, placeholder: "Backup JSON" }), url = h("input", { placeholder: "https://…/manifest.json" }), surl = h("input", { placeholder: "https://servidor/sync" }), tok = h("input", { type: "password", placeholder: "Token (não é salvo)", autocomplete: "off" }), msg = h("p", { class: "mut", role: "status" });
  view.append(h("h1", {}, "Ajustes"), h("div", { class: "card" }, h("label", {}, "Nome", nome), h("label", {}, "Idioma", id), h("label", {}, "Nível", nv), h("label", {}, "Meta diária", meta), h("label", {}, "Posição da mascote", pos), mas, voz, syn,
    h("button", { on: { click: async () => { const r = await api("set_settings", { nome: nome.value, idioma: id.value, nivel: nv.value, meta_diaria: +meta.value, mascote_posicao: pos.value, mascote_ativa: mas.querySelector("input").checked, voz_ativa: voz.querySelector("input").checked, sync_consentido: syn.querySelector("input").checked }); if (r.erro) return msg.textContent = r.erro; S = r; INFO.settings = r; msg.textContent = "Salvo."; mascot(); } } }, "Salvar")),
    h("div", { class: "card" }, h("h2", {}, "Dados"), h("p", { class: "mut" }, `Banco: ${INFO.total_palavras} palavras · versão ${INFO.versao_banco}`), url, h("button", { class: "sec", on: { click: async () => { const r = await api("update_bank", { url: url.value }); msg.textContent = r.erro || (r.atualizado ? `Banco atualizado (v${r.versao}).` : "Já está atualizado."); INFO = await api("init"); } } }, "Atualizar banco"),
      box, h("button", { class: "sec", on: { click: async () => { box.value = JSON.stringify(await api("export_data")); msg.textContent = "Backup gerado: copie o texto acima."; } } }, "Gerar backup"), " ", h("button", { class: "sec", on: { click: async () => { try { const r = await api("import_data", { dados: JSON.parse(box.value) }); msg.textContent = r.erro || `Backup restaurado (${r.palavras_mescladas} palavras).`; } catch { msg.textContent = "JSON inválido."; } } } }, "Restaurar backup"),
      surl, tok, h("button", { class: "sec", on: { click: async () => { const r = await api("push_sync", { url: surl.value, token: tok.value }); tok.value = ""; msg.textContent = r.erro || "Sincronizado."; } } }, "Enviar progresso"), msg,
      h("button", { class: "no", on: { click: async () => { if (confirm("Apagar TODO o progresso e as configurações deste aparelho?")) { await api("reset_data", { confirmar: true }); location.reload(); } } } }, "Apagar meus dados")),
    h("p", { class: "mut" }, "ALORA STUDIO · motor educacional baseado em regras (não é IA generativa)."));
}
document.querySelectorAll("#nav button").forEach(b => b.addEventListener("click", () => nav(b.dataset.v)));
boot().catch(e => { view.textContent = "Erro ao iniciar: " + e; $("#splash").classList.add("hide"); });
