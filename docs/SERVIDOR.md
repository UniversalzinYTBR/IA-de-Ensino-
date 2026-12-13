# Contas Ymail, sincronização e ranking — STATUS: NÃO IMPLEMENTADO
O app hoje funciona 100% local. Nada abaixo está ligado; não existe servidor.

## O que o servidor precisa ter (requisitos do projeto)
- HTTPS obrigatório (certificado real); app só fala com `https://`.
- Identificadores `usuario@ymail.br|es` e `usuario@ymail.con.br|es`: **identificadores internos**, não e-mails (sem envio/recebimento até existir domínio e serviço de e-mail reais). Disponibilidade e unicidade checadas no servidor (normalizar minúsculas; um único registro por identificador).
- Senha: hash lento com salt por usuário (scrypt/argon2), nunca texto simples. Sessões com token aleatório guardado só como hash, expiração e revogação. Limite de tentativas de login por conta e por IP, com espera crescente.
- Recuperação de conta sem e-mail: código de recuperação gerado no cadastro (mostrado uma vez, guardado só como hash).
- Sincronização: o app envia o estado (o mesmo JSON do backup); servidor guarda criptografado em repouso (AES-256-GCM, chave fora do banco) e resolve conflitos por versão. Backups periódicos com teste de restauração.
- Ranking justo: o servidor **recalcula** os pontos a partir de eventos validados (limite diário, 1ª vez por palavra/dia), nunca confia no total enviado pelo app. Premium não entra na conta de pontos.
- GitHub guarda só código, versões e builds. Segredos (chaves, senhas, tokens) ficam em variáveis de ambiente do servidor, nunca no repositório.

## Contrato previsto (cliente ↔ servidor)
`POST /v1/ymail/check` · `POST /v1/auth/register` · `POST /v1/auth/login` · `POST /v1/auth/logout` · `POST /v1/auth/recover` · `GET|PUT /v1/sync` · `POST /v1/rank/events` · `GET /v1/rank?periodo=dia|semana|mes|geral`

## O que falta para ligar
Servidor + domínio + certificado, escolha do banco de dados, definição da política de privacidade (LGPD) e então a tela de conta no app. O ranking local de pontos e o histórico já existem no app e serão a fonte dos eventos.
