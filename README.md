# AI Language Teacher (ALORA STUDIO)

App gratuito e offline de idiomas: inglês americano/britânico, espanhol, italiano, japonês e coreano. Interface HTML/CSS/JS em WebView; motor educacional em **Python** (Chaquopy), sem IA generativa, sem anúncios, sem Premium, sem API paga.

## Compilar no GitHub (APK)
1. Crie um repositório e suba **o conteúdo desta pasta** (com `.github/`).
2. Aba **Actions → Build APK → Run workflow** (roda também a cada push na `main`).
3. Ao terminar, baixe o artefato **AI-Language-Teacher-debug-apk** (APK debug, instalável direto; minSdk 24, ARM 32/64 bits).
O job de testes roda antes do APK. **O APK não foi compilado aqui** (sem Android SDK/rede no meu ambiente): o primeiro build no GitHub é o teste real. Se falhar, mande o log.

## Rodar no computador (desenvolvimento)
    python tools/dev_server.py     # abre http://127.0.0.1:8080
    python tests/test_engine.py    # testes do motor

## Estrutura
engine/alora_teacher/ (motor: vocab, srs, exercises, tutor, conj, sync, api, data/) · banco/<idioma>/lista_NN.json + manifest.json · tools/fontes/*.psv (fonte do banco) e tools/build_vocab.py (gera/valida) · web/ (interface) · android/ (projeto Gradle + Chaquopy) · tests/ · .github/workflows/build-apk.yml

## Adicionar palavras
Acrescente linhas em `tools/fontes/<idioma>.psv` (10 colunas separadas por `|`) e rode `python tools/build_vocab.py`: gera listas de 500, IDs sequenciais, manifest com SHA-256 e falha em duplicata/campo vazio/CEFR inválido.

## Banco atual (REAL, sem enchimento)
Inglês 49 · Espanhol 33 · Italiano 30 · Japonês 30 · Coreano 30 · Mandarim 0 = **172 registros**. A meta pedida (6.000 inglês e 3.000 por idioma) **NÃO foi atingida**. Todos estão com `revisado: false`.

Veja RELATORIO_TECNICO.md.
