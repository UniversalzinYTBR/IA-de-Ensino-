# Relatório HyNex AI 1.2 — compatibilidade do banco

## O que foi adaptado
- Leitura do catálogo `bank/Addlist.json` (lista, arquivo, nível, `Active`), com recarga offline pelo service worker.
- Formato novo de palavra (`gramatica.*`, `id`, `revisado`, `status_conteudo`) e formato antigo, ambos aceitos.
- Frases-modelo e textos de preenchimento filtrados (não viram exemplo nem "como usar").
- Cartões de idioma mostram a quantidade real do banco; nível sem lista aparece "em breve".
- Aula mostra gênero/artigo (espanhol) e conjugação quando houver dado real.
- Validador e testes atualizados; removido o `app.js` antigo da raiz (era da v0.1 e não era usado).

## Testes
11.338 verificações do motor + interface em celular: passando. Também testado: sem catálogo (usa caminhos conhecidos), lista com `Active:false` e lista A2 nova adicionada.

## Contagem real (palavras completas = exemplo real + trad. + uso real + plural)
| Lista | Meta | No arquivo | Completas |
|---|---|---|---|
| en_a1 | 1.000 | 1.000 | 768 |
| es_a1 | 1.000 | 1.000 | 20 |
| A2 (inglês e espanhol) | 3.000 | sem lista no Addlist | 0 |
Em en_a1, 232 palavras têm só a frase-modelo; em es_a1, 779. Nenhum idioma está concluído.
