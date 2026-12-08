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
url = "http://127.0.0.1:%d/index.html" % srv.server_address[1]
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 360, "height": 740})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "links.json" not in m.text and "Failed to load resource" not in m.text else None)
    pg.on("dialog", lambda d: d.accept())
    pg.goto(url); pg.wait_for_function("window.HXApp && window.HXApp.loaded()")
    assert pg.locator("#home .flagc").count() >= 3, "bandeiras redondas na home"
    assert pg.evaluate("getComputedStyle(document.querySelector('.language-card .flagc')).borderRadius") in ("50%", "50% 50% 50% 50%"), "bandeira em círculo"
    assert pg.locator("#heroMascot svg").count() == 1, "mascote fofo"
    assert "Olá" in pg.inner_text("#home"), "home"
    assert pg.locator(".link-btn").count() == 1, "link do instagram"
    assert pg.evaluate("HXApp.deckOf('es','a1').size") == 1000 and pg.evaluate("HXApp.deckOf('en','a1').size") == 1000, "banco JSON (Addlist) carregado"
    assert "A2: em breve" in pg.inner_text('[data-langsub="es"]'), "A2 sem lista aparece como em breve"
    assert "A1: 1.000" in pg.inner_text('[data-langsub="en"]'), "texto do cartão vem do banco"
    assert pg.evaluate("HXApp.deckOf('es','a1').words.every(w => !/palabra .* se usa/.test(w.ex))"), "sem frase-modelo nos exemplos"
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
    st = pg.evaluate("JSON.parse(localStorage.getItem('hynex_v2'))")
    assert "es_a1" in st["lessons"] and len(st["words"]) > 0, "progresso salvo"
    # persiste após recarregar
    pg.reload(); st2 = pg.evaluate("JSON.parse(localStorage.getItem('hynex_v2'))")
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
    assert not pg.evaluate("HXApp.getState().exam.es.a1.passed"), "reprovado não libera"
    # libera A2 via estado (como se tivesse passado) e confere o desbloqueio na tela
    pg.evaluate("(()=>{const s=HXApp.getState();s.exam.es.a1.passed=true;localStorage.setItem('hynex_v2',JSON.stringify(s))})()")
    pg.reload(); pg.click('.nav[data-page="lesson"]'); pg.click('#lessonBody .filter:has-text("A2")')
    assert "bloqueado" not in pg.inner_text("#lessonBody")
    # palavras, gramática, progresso, ajustes
    pg.click('.nav[data-page="words"]'); pg.fill("#wordSearch", "casa")
    assert pg.locator(".word-row").count() >= 1
    pg.locator(".word-row").first.click(); assert pg.locator(".word-detail:not([hidden])").count() == 1
    
    pg.evaluate("HXApp.show('grammar')"); pg.click(".topic >> nth=0")
    pg.click('#grammarBody .primary:has-text("Praticar")')
    for i in range(3):
        pg.locator(".answers .answer").first.click(); pg.click('#lessonBody .primary:has-text("Continuar"), #lessonBody .primary:has-text("Ver resultado")')
    assert "GRAMÁTICA" in pg.inner_text("#lessonBody")
    pg.click('.nav[data-page="progress"]'); assert "aprendidas" in pg.inner_text("#progressBody")
    pg.click('.nav[data-page="settings"]'); assert pg.locator(".flag-opt .flagc").count() == 2 and pg.locator("#menuMascot svg").count() == 1, "menu com bandeiras e mascote"
    pg.click('.flag-opt >> nth=1'); assert pg.evaluate("HXApp.getState().lang") == "es"
    pg.click('.chip-goal:has-text("20")'); assert pg.evaluate("HXApp.getState().goal") == 20
    pg.click("#backupExport"); code = pg.input_value("#backupBox"); assert len(code) > 20
    pg.click("#resetBtn"); assert pg.evaluate("Object.keys(HXApp.getState().words).length") == 0
    pg.fill("#backupBox", code); pg.click("#backupImport"); assert pg.evaluate("Object.keys(HXApp.getState().words).length") > 0, "restaurar backup"
    # link com ícone/cor personalizados
    pg.evaluate("HXApp.renderLinks({titulo:'T',links:[{nome:'A',url:'https://x.com',icone:'🔥',cor:'#00ff88'},{nome:'ruim',url:'javascript:alert(1)',icone:'x',cor:'red'}]})")
    assert pg.locator(".link-btn").count() == 1, "url insegura bloqueada"
    b.close()
print("UI OK; erros de console:", errs[:5])
assert not errs
