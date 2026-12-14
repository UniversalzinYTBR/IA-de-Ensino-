# Relatório Nex 2.0

## Concluído e testado
- Identidade **Nex / Nex Studio** aplicada: título, cabeçalho, textos, manifest, nome Android (`appName` Nex), splash, ícones, README, workflow e nomes internos. Marca antiga removida; restam apenas as chaves de armazenamento antigas, usadas só para migrar o progresso (`js/app.js`).
- **Cavaleiro Nex** em código (SVG, sem imagem): capacete branco/cinza-claro, visor em H ciano, sem contorno preto pesado. 7 expressões (saudação, explicação, acerto, erro, comemoração, carregamento, neutra), piscada suave, animações só de transform/opacity e desligadas com "reduzir movimento". Aparece na home, no menu, nas aulas e exercícios (pequeno, no canto do cartão), nos resultados e no splash. Ícone e splash gerados dele.
- Novo tema ciano/branco/azul-marinho/cinza-claro, sem brilhos nem gradientes pesados.
- Personalização: tema Claro e moldura Ciano grátis; temas Oceano/Aurora/Grafite e molduras Ouro/Cristal/Cavaleiro como Premium (visual apenas). Foto de perfil local.
- Pontos (10/palavra na 1ª vez do dia, 50/aula, 100/prova, teto 500/dia) e histórico dos últimos 7 dias.
- Migração do progresso do app anterior (automática no mesmo navegador; por código de backup no APK).
- Testes: 11.338 verificações do motor + teste de interface em celular (marca, 7 expressões, temas, bloqueio Premium, moldura, pontos, migração): passando.

## Abertura cinematográfica (nova)
Feita em código (sem vídeo, sem imagem pesada), no estilo do vídeo enviado: fundo azul-marinho com vinheta, o cavaleiro sobe e aparece, o visor **acende** com um halo ciano que pulsa, "Nex Studio" entra com o texto fechando o espaçamento, empurrão lento de câmera (zoom) e barra fina de carregamento. Dura no mínimo ~3,3 s e só libera o app depois que o banco de palavras carregou; toque na tela para pular (depois de 1,2 s e com o banco pronto); ao sair faz um zoom e some. Usa só transform/opacity (leve para pouca RAM) e respeita "reduzir movimento". O splash nativo do Android (`assets/splash.png`) foi refeito no mesmo visual. Sem trilha sonora (o vídeo enviado tem áudio; não foi incluído).

## Francês e italiano (novo)
- 100 palavras reais em cada, todas **completas** (tradução, classe, exemplo próprio com tradução, explicação de uso, plural, gênero e artigo definido). Validador: 100/100 completas, 0 duplicadas.
- Artigos tratados por idioma: francês le/la/l'/les; italiano il/lo/l'/la/i/gli/le (guardados no banco). Plurais irregulares explícitos (travail → travaux, uomo → uomini…).
- Bandeiras redondas da França e da Itália, cartões na home, filtros, menu, aulas e lista de palavras.
- Revisão por falante nativo ainda pendente (campo `revisado: false` no banco).

## NÃO feito / depende de infraestrutura
- **Francês e italiano — só 100 palavras cada** (meta final de 1.000): faltam 900 em cada. Sem A2 e sem gramática escrita nesses idiomas (a aba mostra "ainda não foi escrita").
- **Contas Ymail, login, recuperação, sincronização, ranking global, competições:** sem servidor ainda. Veja `docs/SERVIDOR.md`. O app mostra "Ranking global indisponível".
- **Premium (compra):** itens ficam bloqueados; falta loja/servidor para vender e validar. Hoje ninguém consegue desbloquear.
- **Builds:** o APK é gerado pelo workflow do GitHub, mas não foi executado aqui. Windows 10/11 e Linux: não há build nativo (só PWA no navegador). **Nenhuma compatibilidade Android 8.1–16 / Windows / Linux está testada.**
- Prova final A1 existe também para francês e italiano, mas com só 100 palavras ela ainda não representa o nível A1 completo.
- Banco: en_a1 768 de 1.000 completas; es_a1 20 de 1.000; sem listas A2 (ver `RELATORIO_TESTES.md`).
