# Migração do progresso
- **Mesmo aparelho/navegador (PWA):** o Nex lê automaticamente o progresso salvo pela versão anterior e o copia para a chave nova. Os dados antigos **não são apagados**. (Testado.)
- **APK:** o identificador Android mudou para `com.nexstudio.nex`. Por isso o Nex é instalado como outro app e **não enxerga** os dados do app antigo.
  1. No app antigo: Menu → Backup → *Gerar código* e copie o código.
  2. No Nex: Menu → Backup → cole o código → *Restaurar*.
  O código antigo é aceito (testado). Pontos começam em zero porque o app antigo não tinha pontos.
- Só desinstale o app antigo depois de restaurar e conferir o progresso.
