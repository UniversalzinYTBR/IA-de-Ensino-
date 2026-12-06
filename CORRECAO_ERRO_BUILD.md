CORREÇÃO DO ERRO DE SINCRONIA DO BANCO

O erro acontecia porque tools/build_vocab.py recriava banco/manifest.json
somente com os registros de vocabulário (172 palavras), apagando do manifesto
as informações das 9.000 frases. Os arquivos de frases continuavam no banco,
mas deixavam de aparecer no manifesto.

Correção aplicada:
- tools/build_vocab.py agora gera um manifesto combinado: vocabulário + frases.
- O manifesto registra 6.000 frases em inglês e 3.000 em espanhol.
- O script valida IDs e campos obrigatórios das frases e calcula SHA-256.
- A geração foi executada duas vezes e o manifesto permaneceu idêntico.
- Os 17 testes do motor passaram.

IMPORTANTE PARA O GITHUB:
1. Extraia este ZIP.
2. Atualize/substitua os arquivos do repositório pelos arquivos desta versão.
3. Faça commit e push das alterações, especialmente:
   - tools/build_vocab.py
   - banco/manifest.json
4. Só depois execute Actions > Build APK > Run workflow.

O workflow compara o resultado gerado com o que está commitado. Se você executar
o workflow antes de enviar o novo script e o novo manifesto ao GitHub, o diff
ainda poderá falhar.

OBSERVAÇÃO:
Esta correção resolve o erro de sincronização do manifesto. Ela não significa
que as 9.000 frases já estejam integradas aos exercícios do aplicativo. O banco
de frases continua separado, conforme descrito em banco/LEIA-ME.txt.
