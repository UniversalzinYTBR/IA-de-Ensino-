# HyNex AI 1.2 — professor de idiomas offline

Inglês britânico e espanhol. Sem API paga, sem anúncios, sem Premium. PWA + APK (Capacitor).

## Banco de palavras
`bank/Addlist.json` é o catálogo: cada item aponta para um arquivo de palavras.
```
{ "id": "en_A1_1000", "idioma": "Inglês Britânico", "codigo": "en", "nivel": "A1",
  "arquivo": "bank/linguagem/Ingles_Britanico/A1_EN_1000.json", "quantidade": 1000, "Active": true }
```
- `Active: false` desliga a lista (some do app, sem apagar o arquivo). Sem o campo = ativa.
- Para adicionar o A2: crie o arquivo e acrescente um item no catálogo (`"nivel": "A2"`). O app e o cache offline pegam sozinhos.
- Se `Addlist.json` não existir, o app tenta os caminhos conhecidos (`A1_EN_1000.json`, `A1_ES_1000.json`, …).
- Aceita o formato novo (campos dentro de `gramatica`) e o plano antigo. Plural: `plural` ou `gramatica.plural` (vazio = regra automática; `-` = sem plural).
- **Frases-modelo ("La palabra X se usa en español", "The word X is useful…") e textos de preenchimento ("Entrada do banco original…") NÃO aparecem como exemplo/uso**: o app mostra "exemplo ainda não cadastrado".
- `node scripts/validate-bank.js` confere tudo e grava `RELATORIO_TESTES.md`.

## Rodar / testar
- O banco é carregado por `fetch`: use o APK/PWA ou um servidor (`python3 -m http.server`), não abra o `index.html` direto do arquivo.
- `npm run check` e `python3 tests/ui-smoke.py`.
- GitHub: Actions → "Compilar HyNex AI (APK)".

## Links da tela inicial
`links.json` (nome, url, icone, cor, destaque). Troque `SEU_USUARIO` pelo seu @.
