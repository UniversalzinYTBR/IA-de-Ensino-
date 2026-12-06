"""Teste de fumaça da interface em tela de 360px (precisa de playwright + chromium e do dev_server rodando em :8080)."""
import sys
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 360, "height": 640}); pg.set_default_timeout(8000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("http://127.0.0.1:8080"); pg.wait_for_selector("text=Bem-vindo")
    pg.fill("input[placeholder='Seu nome']", "Teste"); pg.select_option("select >> nth=0", "es"); pg.click("button:has-text('Começar')"); pg.wait_for_selector("text=Olá, Teste")
    pg.click("#nav >> text=Aula"); tipos = set()
    ANY = "button.opt, button:has-text('Entendi'), input[aria-label='Resposta'], h1:has-text('Nota da aula')"
    for _ in range(40):
        pg.wait_for_selector(ANY)
        if pg.locator("h1:has-text('Nota da aula')").count(): break
        if pg.locator("button:has-text('Entendi')").count(): pg.click("button:has-text('Entendi')"); tipos.add("ensinar")
        elif pg.locator("button.opt").count(): pg.locator("button.opt").first.click(); pg.wait_for_selector("button:has-text('Continuar')"); pg.click("button:has-text('Continuar')"); tipos.add("mc")
        else: pg.fill("input[aria-label='Resposta']", "x"); pg.click("button:has-text('Verificar')"); pg.wait_for_selector("button:has-text('Continuar')"); pg.click("button:has-text('Continuar')"); tipos.add("texto")
    print("fim da aula:", pg.locator("h1:has-text('Nota da aula')").count() == 1, sorted(tipos))
    for v in ("Palavras", "Gramática", "Relatório", "Ajustes"): pg.click(f"#nav >> text={v}"); pg.wait_for_timeout(300); print(v, "ok")
    ow = pg.evaluate("document.documentElement.scrollWidth"); print("scrollWidth", ow, "(viewport 360)"); print("erros JS:", errs)
    assert ow <= 360 and not errs; print("UI OK"); b.close()
