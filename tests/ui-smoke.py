# Teste de interface (Playwright): python3 tests/ui-smoke.py
import os, json
from playwright.sync_api import sync_playwright
root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
import threading, functools, http.server, socketserver
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
class Q(H.func):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); srv.allow_reuse_address = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
url0 = "http://127.0.0.1:%d/index.html" % srv.server_address[1]
url = url0 + "?nosplash"
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 360, "height": 740})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "links.json" not in m.text and "Failed to load resource" not in m.text else None)
    pg.on("dialog", lambda d: d.accept())
    pg.goto(url); pg.wait_for_function("window.NexApp && window.NexApp.loaded()")
    assert pg.locator("#home .flagc").count() >= 3, "bandeiras redondas na home"
    assert pg.evaluate("getComputedStyle(document.querySelector('.language-card .flagc')).borderRadius") in ("50%", "50% 50% 50% 50%"), "bandeira em círculo"
    assert pg.locator("#heroMascot svg").count() == 1 and pg.evaluate("document.querySelector('#heroMascot .knight').dataset.mood") == "greet", "cavaleiro na home"
    assert pg.evaluate("document.title") == "Nex" and "HyNex" not in pg.content(), "marca Nex, sem marca antiga"
    pg.wait_for_function("!document.getElementById('splash')", timeout=3000)
    for m in ["greet","explain","correct","wrong","celebrate","loading","neutral"]:
        assert pg.evaluate("(m)=>{const e=Knight.el(m);return e.querySelectorAll('path,line').length>8 && e.dataset.mood===m}", m), "expressão " + m
    assert "Olá" in pg.inner_text("#home"), "home"
    assert pg.locator(".link-btn").count() == 1, "link do instagram"
    assert pg.evaluate("NexApp.deckOf('es','a1').size") == 1000 and pg.evaluate("NexApp.deckOf('en','a1').size") == 1000, "banco JSON (Addlist) carregado"
    assert "A2: em breve" in pg.inner_text('[data-langsub="es"]'), "A2 sem lista aparece como em breve"
    assert pg.locator(".language-card").count() == 4 and pg.locator("#home .language-card .flagc").count() == 4, "4 idiomas com bandeira redonda"
    assert pg.evaluate("[NexApp.deckOf('fr','a1').size, NexApp.deckOf('it','a1').size]") == [100, 100], "francês e italiano carregados"
    assert "A1: 100 palavras" in pg.inner_text('[data-langsub="fr"]')
    for lg, art in (("fr", "l'"), ("it", "l'")):
        pg.click('.language-card[data-lang="%s"]' % lg); pg.click('.nav[data-page="home"]'); pg.click('.quick[data-page="lesson"]')
        assert pg.locator("#lessonBody .lesson-card .word").count() == 1
        txt = ""
        for i in range(19):
            txt += pg.inner_text("#lessonBody .lesson-card") + "\n"; pg.click('#lessonBody .primary:has-text("Próxima")')
        assert "Exemplo ainda não cadastrado" not in txt and "Como usar" in txt, lg + ": aula com exemplo real e uso"
        pg.click('.nav[data-page="words"]'); pg.click('.filter[data-filter="%s"]' % lg); pg.fill("#wordSearch", "água" if lg == "fr" else "uomo")
        pg.locator(".word-row").first.click(); det = pg.inner_text(".word-detail:not([hidden])")
        assert ("Plural: les eaux" in det) if lg == "fr" else ("Plural: gli uomini" in det), lg + ": plural com artigo: " + det
        pg.fill("#wordSearch", ""); pg.click('.nav[data-page="home"]')
    pg.click('.language-card[data-lang="en"]'); pg.click('.nav[data-page="home"]')
    assert "A1: 1.000" in pg.inner_text('[data-langsub="en"]'), "texto do cartão vem do banco"
    assert pg.evaluate("NexApp.deckOf('es','a1').words.every(w => !/palabra .* se usa/.test(w.ex))"), "sem frase-modelo nos exemplos"
    pg.screenshot(path="/home/claude/work/shot_home.png", full_page=True)
    # idioma espanhol -> lista de aulas
    pg.click('.language-card[data-lang="es"]')
    assert "Hora da aula" in pg.inner_text("#lessonBody")
    assert pg.locator(".lesson-btn").count() >= 10
    # A2 bloqueado
    pg.click('#lessonBody .filter:has-text("A2")')
    assert "bloqueado" in pg.inner_text("#lessonBody")
    pg.click('#lessonBody .filter:has-text("A1")')
    # estudo da aula 1
    pg.click('.nav[data-page="home"]'); pg.click('.quick[data-page="lesson"]')
    assert "Aprenda as palavras" in pg.inner_text("#lessonBody")
    for i in range(19): pg.click('#lessonBody .primary:has-text("Próxima")')
    pg.click('#lessonBody .primary:has-text("Praticar")')
    n = 0
    while "Aula concluída" not in pg.inner_text("#lessonBody") and "Quase lá" not in pg.inner_text("#lessonBody") and n < 40:
        n += 1
        body = pg.locator("#lessonBody")
        if pg.locator(".answers .answer").count():
            pg.locator(".answers .answer").first.click()
        elif pg.locator(".text-answer").count():
            pg.fill(".text-answer", "xx"); pg.click('#lessonBody .primary:has-text("Verificar")')
        elif pg.locator(".order-pool .chip").count():
            while pg.locator(".order-pool .chip").count(): pg.locator(".order-pool .chip").first.click()
            pg.click('#lessonBody .primary:has-text("Verificar")')
        pg.click('#lessonBody .primary:has-text("Continuar"), #lessonBody .primary:has-text("Ver resultado")')
    assert n == 20, "20 perguntas na aula, houve %d" % n
    assert "Acertos" in pg.inner_text("#lessonBody") and pg.locator(".mascot-result svg").count() == 1, "mascote no resultado"
    pg.screenshot(path="/home/claude/work/shot_result.png")
    st = pg.evaluate("JSON.parse(localStorage.getItem('nex_v1'))")
    assert "es_a1" in st["lessons"] and len(st["words"]) > 0, "progresso salvo"
    # persiste após recarregar
    pg.reload(); st2 = pg.evaluate("JSON.parse(localStorage.getItem('nex_v1'))")
    assert st2["lessons"] == st["lessons"], "persistência"
    # prova: 40 perguntas, sem feedback imediato
    pg.click('.nav[data-page="lesson"]')
    pg.click('#lessonBody .primary:has-text("Fazer prova final")')
    pg.click('#lessonBody .primary:has-text("Começar prova")')
    cnt = 0
    while pg.locator(".run-top").count() and cnt < 60:
        cnt += 1
        if pg.locator(".answers .answer").count(): pg.locator(".answers .answer").first.click()
        elif pg.locator(".text-answer").count(): pg.fill(".text-answer", "xx"); pg.click('#lessonBody .primary:has-text("Verificar")')
        elif pg.locator(".order-pool .chip").count():
            while pg.locator(".order-pool .chip").count(): pg.locator(".order-pool .chip").first.click()
            pg.click('#lessonBody .primary:has-text("Verificar")')
        pg.wait_for_timeout(300)
    assert cnt == 40, "prova com 40 perguntas, houve %d" % cnt
    assert "Revise seus erros" in pg.inner_text("#lessonBody")
    assert not pg.evaluate("NexApp.getState().exam.es.a1.passed"), "reprovado não libera"
    # libera A2 via estado (como se tivesse passado) e confere o desbloqueio na tela
    pg.evaluate("(()=>{const s=NexApp.getState();s.exam.es.a1.passed=true;localStorage.setItem('nex_v1',JSON.stringify(s))})()")
    pg.reload(); pg.click('.nav[data-page="lesson"]'); pg.click('#lessonBody .filter:has-text("A2")')
    assert "bloqueado" not in pg.inner_text("#lessonBody")
    # palavras, gramática, progresso, ajustes
    pg.click('.nav[data-page="words"]'); pg.fill("#wordSearch", "casa")
    assert pg.locator(".word-row").count() >= 1
    pg.locator(".word-row").first.click(); assert pg.locator(".word-detail:not([hidden])").count() == 1
    
    pg.evaluate("NexApp.show('grammar')"); pg.click(".topic >> nth=0")
    pg.click('#grammarBody .primary:has-text("Praticar")')
    for i in range(3):
        pg.locator(".answers .answer").first.click(); pg.click('#lessonBody .primary:has-text("Continuar"), #lessonBody .primary:has-text("Ver resultado")')
    assert "GRAMÁTICA" in pg.inner_text("#lessonBody")
    pg.click('.nav[data-page="progress"]'); assert "aprendidas" in pg.inner_text("#progressBody") and "Seus pontos" in pg.inner_text("#progressBody") and pg.evaluate("NexApp.getState().points") > 0, "pontos"; assert "Ranking global indisponível" in pg.inner_text("#progressBody")
    pg.click('.nav[data-page="settings"]'); assert pg.locator(".flag-opt .flagc").count() == 4 and pg.locator("#menuMascot svg").count() == 1, "menu com bandeiras e mascote"
    pg.click('.flag-opt >> nth=1'); assert pg.evaluate("NexApp.getState().lang") == "es"
    pg.click('.chip-goal:has-text("20")'); assert pg.evaluate("NexApp.getState().goal") == 20
    pg.click('.cos:has-text("Oceano")'); assert "Premium" in pg.inner_text("#cosMsg") and pg.evaluate("NexApp.getState().cosmetics.theme") == "nex", "tema premium bloqueado"
    pg.click('.cos:has-text("Claro")'); assert pg.evaluate("document.documentElement.dataset.theme") == "claro", "tema grátis aplica"
    pg.click('.cos:has-text("Ouro")'); assert pg.evaluate("NexApp.getState().cosmetics.frame") == "none", "moldura premium bloqueada"
    pg.click('.cos:has-text("Ciano")'); assert pg.locator(".avatar.frame-simples").count() == 1, "moldura grátis"
    pg.fill('input[aria-label="Nome de exibição"]', "Fredy"); pg.keyboard.press("Tab"); assert pg.evaluate("NexApp.getState().profile.name") == "Fredy"
    pg.click("#backupExport"); code = pg.input_value("#backupBox"); assert len(code) > 20
    pg.click("#resetBtn"); assert pg.evaluate("Object.keys(NexApp.getState().words).length") == 0
    pg.fill("#backupBox", code); pg.click("#backupImport"); assert pg.evaluate("Object.keys(NexApp.getState().words).length") > 0, "restaurar backup"
    # link com ícone/cor personalizados
    pg.evaluate("NexApp.renderLinks({titulo:'T',links:[{nome:'A',url:'https://x.com',icone:'🔥',cor:'#00ff88'},{nome:'ruim',url:'javascript:alert(1)',icone:'x',cor:'red'}]})")
    assert pg.locator(".link-btn").count() == 1, "url insegura bloqueada"
    # migração: progresso salvo pela versão anterior continua no Nex
    pg2 = b.new_page(); pg2.add_init_script("if(!localStorage.getItem('nex_v1')) localStorage.setItem('hynex_v2', JSON.stringify({v:2,lang:'es',goal:15,level:{en:'a1',es:'a1'},words:{'es_a1:hola':{c:2,w:0,t:1}},lessons:{es_a1:{done:{0:{best:18,total:20,at:1,passed:true}}}},exam:{},today:{d:'',n:0},grammarDone:{}}))")
    pg2.goto(url); pg2.wait_for_function("window.NexApp && window.NexApp.loaded()")
    assert pg2.evaluate("NexApp.migrated()") and pg2.evaluate("NexApp.getState().goal") == 15 and pg2.evaluate("NexApp.getState().words['es_a1:hola'].c") == 2 and pg2.evaluate("Object.keys(NexApp.getState().lessons.es_a1.done).length") == 1, "migração do progresso antigo"
    assert pg2.evaluate("localStorage.getItem('hynex_v2') !== null"), "dados antigos não são apagados"
    # abertura cinematográfica: aparece, dura o mínimo, só libera o app depois e some
    import time
    pg3 = b.new_page(viewport={"width": 360, "height": 640}); t0 = time.time(); pg3.goto(url0, wait_until="commit")
    pg3.wait_for_selector("#splash .sp-name", timeout=3000)
    assert "Nex Studio" in pg3.inner_text("#splash .sp-name") and pg3.locator("#splash .kn-visor").count() == 1, "splash com cavaleiro e nome"
    pg3.wait_for_function("NexApp.bankLoaded()", timeout=5000)
    assert not pg3.evaluate("NexApp.loaded()"), "app só é liberado depois da abertura"
    pg3.wait_for_function("NexApp.loaded()", timeout=8000); dur = time.time() - t0
    assert dur >= 3.2, "abertura dura pelo menos ~3s (levou %.1fs)" % dur
    assert pg3.locator("#splash").count() == 0, "splash removido"
    # toque para pular só depois do banco carregado e de 1,2 s
    pg4 = b.new_page(); pg4.goto(url0, wait_until="commit"); pg4.wait_for_function("NexApp.bankLoaded()"); pg4.wait_for_timeout(1400); pg4.click("#splash")
    pg4.wait_for_function("NexApp.loaded()", timeout=3000)
    b.close()
print("UI OK; erros de console:", errs[:5])
assert not errs
