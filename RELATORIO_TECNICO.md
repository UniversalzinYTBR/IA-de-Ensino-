# Relatório técnico — ALORA STUDIO (AI Language Teacher + ALORA Language Vote)

## Resultado dos testes (executados de verdade)
- Motor do app: `python tests/test_engine.py` → 17 testes, OK (integridade/IDs do banco, SHA-256, variantes EN, 6 idiomas × 6 níveis sem fallback, busca, correção, nota, histórico, SRS de 5 exposições, gramática, conjugação, salvamento offline, backup, atualização do banco, sincronização).
- Interface em 360 px (Playwright/Chromium): configuração, aula (apresentação + múltipla escolha), Palavras, Gramática, Relatório, Ajustes, sem erro de JS e sem rolagem horizontal. **Não cobriu** exercícios de ordenar, correspondência e digitação em navegador.
- Site: `python tests/test_vote.py` → 11 testes, OK (login/logout, CSRF, criar/abrir/encerrar, voto, validação, duplicatas, limite de tentativas, resultados ocultos/liberados, CSV, persistência após reinício, 40 votos concorrentes).
- **Compilação do APK: NÃO testada** (sem Android SDK/rede). Config Chaquopy 15.0.1 + AGP 8.2.2 + Gradle 8.5 escrita pela documentação, pode precisar de ajuste.

## Implementado
App: 6 idiomas (EN-US/EN-GB com variantes), 6 níveis CEFR (nível sem conteúdo mostra aviso, nunca cai para A1), repetição espaçada (~5 exposições iniciais), exercícios: múltipla escolha, tradução, lacuna, ordenar, construir frase, identificar erro, correspondência, leitura, áudio (voz do Android), revisão; correção com explicação; nota diária 0–10; meta diária (padrão 25); histórico, evolução por idioma/nível, assuntos a revisar; biblioteca e busca; gramática (14 lições) e conjugação por regras (es, it, en, ja, ko); mascote de bandeira com olhos e posição configurável; atualização do banco (HTTPS + SHA-256); backup/restauração; envio manual de progresso com consentimento (token não é salvo); tudo offline.
Site: tudo da especificação (página pública, painel, rodadas, CSV agregado, scrypt, CSRF, limites, auditoria, render.yaml, backup).

## LIMITAÇÕES REAIS
1. **Vocabulário: 172 registros, não 21.000.** Gerar milhares de palavras com IPA/tradução corretas sem inventar não coube numa execução. Pode continuar por lotes (peça "lote 2 de espanhol" etc.).
2. Mandarim: 0 registros (opcional futuro). Gramática de mandarim ausente.
3. Nada foi revisado por falante nativo (`revisado:false`); IPA de japonês/coreano omitido (há leitura/romanização). CEFR de ja/ko é aproximado.
4. **Reconhecimento de fala não implementado** (só reprodução, via voz instalada no Android).
5. Motor é de regras, não IA generativa. Conjugação cobre só verbos regulares + poucos irregulares.
6. Leitura: 1 texto por idioma. Exercício de ordenar não existe para japonês.
7. Sincronização é manual (envio do backup a um servidor HTTPS seu); não há servidor central pronto.
8. Site: sem garantia de um voto por pessoa; sem tela para apagar voto individual; PostgreSQL só preparado, não implementado; disco persistente no Render exige plano pago.
