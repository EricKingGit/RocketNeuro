[English (United States)](CONTRIBUTING.en-US.md)

# Como contribuir com o RocketNeuro

Para relatar um erro ou sugerir uma melhoria, [abra uma issue](https://github.com/EricKingGit/RocketNeuro/issues/new). Inclua a versão, o navegador ou a edição do Windows, os passos para reproduzir o problema e o resultado esperado. Para corrigir uma questão, informe o código da prova, o identificador da questão e uma fonte pública.

Não publique backups, chaves, dados de clientes, conversas privadas ou questões confidenciais de exames. Para demonstrar um problema, crie um exemplo fictício. Se o problema envolver uma vulnerabilidade, evite expor detalhes sensíveis numa issue pública.

## Propor uma alteração

1. Faça um fork no GitHub e clone sua cópia.
2. Crie uma branch a partir de `main`, por exemplo com `git switch -c corrigir-revisao`.
3. Altere os arquivos de origem e faça um teste local. Com Python 3.10 ou superior, execute `python -B -X utf8 app/gerar.py --html` e abra `entregas/web/index.html`.
4. Confira o que mudou com `git status` e `git diff`. Faça o commit e envie a branch para seu fork.
5. Abra um pull request para `EricKingGit/RocketNeuro`, branch `main`. Descreva a mudança, os testes e, se for uma alteração visual, inclua uma captura sem informações pessoais.

O mantenedor revisa as propostas e decide quais incorporar. Para mudanças de armazenamento, confira a leitura de backups anteriores e a troca de arquivos entre dispositivos. Consulte os [testes do projeto](README.md#testes-da-interface).

## Questões e materiais

Envie apenas conteúdos autorais ou com autorização de redistribuição. Informe a origem e a licença. Preserve os identificadores de questões que já existem para manter o histórico de estudo. Use novos identificadores para novas questões.

O código original do projeto usa a [licença MIT](LICENSE). Materiais de terceiros mantêm seus próprios avisos e licenças.
