# Relatório de testes — banco de palavras Nex

Gerado por `node scripts/validate-bank.js` (lê `bank/Addlist.json`).

| Lista | Meta | Palavras | Completas | Sem exemplo real | (frase-modelo) | Sem trad. do exemplo | Sem uso real | Exemplo sem a palavra | Duplicadas | Inválidas | Falta |
|---|---|---|---|---|---|---|---|---|---|---|---|
| en_a1 | 1000 | 1000 | 768 | 232 | 232 | 232 | 232 | 0 | 0 | 0 | 232 |
| es_a1 | 1000 | 1000 | 20 | 779 | 779 | 779 | 980 | 1 | 0 | 0 | 980 |
| fr_a1 | 1000 | 100 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 900 |
| it_a1 | 1000 | 100 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 900 |

## Situação por idioma
- Inglês Britânico: **NÃO CONCLUÍDO** — sem lista ativa no Addlist.json para: A2
- Espanhol: **NÃO CONCLUÍDO** — sem lista ativa no Addlist.json para: A2
- Francês: **NÃO CONCLUÍDO**
- Italiano: **NÃO CONCLUÍDO**

O script não confirma se as traduções estão corretas: isso exige revisão humana.

## Problemas e avisos (2)
- Tradução do exemplo igual ao exemplo: es_a1 #64 (nunca)
- Exemplo sem a palavra: es_a1 #123 (querer)
