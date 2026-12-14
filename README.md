# Nex — professor de idiomas offline
Desenvolvido por **Nex Studio**. Inglês britânico, espanhol, francês e italiano. O aprendizado é gratuito e funciona offline depois de instalado.

## O que tem
- Aulas de 20 palavras, exercícios variados, prova final A1 (libera o A2), gramática em português.
- **Cavaleiro Nex**: assistente desenhado em código (`js/knight.js`, SVG), com expressões de saudação, explicação, acerto, erro, comemoração e carregamento.
- Abertura cinematográfica em código (`#splash` em `index.html`/`style.css`).
- Tema ciano / branco / azul-marinho / cinza-claro (variáveis CSS em `style.css`).
- Pontos e histórico de desempenho (guardados no aparelho).
- Personalização: tema claro grátis; temas e molduras Premium (só estética, não mudam pontos nem ranking).
- Perfil com foto (só no aparelho) e moldura.
- Backup/restauração do progresso por código (também restaura o progresso da versão anterior do app).

## Banco de palavras
`bank/Addlist.json` é o catálogo (`Active: true/false`); cada lista aponta para um arquivo em `bank/linguagem/`. Frases-modelo e textos de preenchimento nunca aparecem como exemplo. `node scripts/validate-bank.js` valida e gera `RELATORIO_TESTES.md`.

## Rodar e testar
- Banco carregado por `fetch`: use o APK/PWA ou um servidor local (`python3 -m http.server`).
- `npm run check` (banco + motor) e `python3 tests/ui-smoke.py` (interface, Playwright).
- GitHub: Actions → "Compilar Nex (APK)". Ícones e splash saem de `assets/` (gerados do cavaleiro). `minSdk` 27 (Android 8.1).

## Documentos
- `RELATORIO.md` — concluído e pendente.
- `docs/MIGRACAO.md` — como levar o progresso do app anterior.
- `docs/SERVIDOR.md` — contas, ranking e sincronização (ainda não implementados): contrato e o que falta configurar.
- `links.json` — links da tela inicial (nome, url, ícone, cor, destaque).
