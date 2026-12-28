# Referências visuais do RocketNeuro

Abra a [galeria local](index.html) e escolha a [área de estudo](estudo/rocketneuro.html). A simulação é independente do aplicativo e usa dados fictícios de AZ-104. Reinicie a demonstração pelo rodapé.

A [prévia do editor visual](editor-aws/index.html) abre o formulário de criação de um bucket no S3 simulado. Altere o valor esperado de **Bucket name** na aba **Regras**, selecione **Testar laboratório** e percorra as quatro telas. O menu ao lado do botão de teste também permite iniciar na tela em edição. O menu **Arquivo** restaura o exemplo, cria um lab em branco ou transfere um projeto da prévia em `.rnlab.json`. O app principal não lê esse formato experimental.

Para criar uma tela com captura, use **+** em **Telas**, escolha uma tela em branco e carregue uma imagem fictícia em **Usar captura de tela**. A captura preenche a área de 920 × 700. Adicione uma área clicável, ajuste sua posição e escolha o destino na aba **Ação**. Defina a ação **Concluir laboratório** no último botão. Os arquivos exportados incluem as imagens e as respostas. O rascunho fica no navegador quando há armazenamento local disponível. O teste é temporário e usa dados fictícios. A simulação representa um recorte do [fluxo de criação de buckets do S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/create-bucket-overview.html). Execute `python docs/design/editor-aws/gerar.py` para gerar a versão portátil em `output/editor-aws/Editor-Visual-AWS.html`.

A [prévia do laboratório AZ-400](az400/index.html) simula um projeto do Azure DevOps sem conexão externa. Guiado e Assistido compartilham o projeto Portal. O Desafio usa o Catálogo e tem progresso próprio. Use o botão de reinício para limpar somente o projeto em exibição. Execute `python docs/design/az400/gerar.py` para gerar a versão de arquivo único em `output/az400/Laboratorio-AZ400.html`.

O símbolo aprovado é **Sinapse**. Use o [SVG](../../app/web/rocket/sinapse.svg) junto ao nome RocketNeuro e o [ICO](../../app/windows/RocketNeuro.ico) no Windows. O gerador incorpora as versões de 16, 32 e 256 pixels do ICO no HTML para abas e atalhos. As versões menores têm circuitos simplificados.

- **Órbita** abre a área de estudo em azul escuro, com o próximo passo, indicadores e acesso aos temas.
- **Pulsar** mantém o azul da tela inicial e usa uma faixa com ondas na área de questões. A sessão permite navegar entre questões, marcar e rever dúvidas e retomar a rodada.
- [**Atlas**](atlas/index.html) apresenta galáxias, sistemas, planetas e continentes. A prévia serve como referência visual. O aplicativo usa as provas e os históricos disponíveis no perfil local.

A paleta escolhida para todas as telas é a opção 1, **Azul Órbita**, com variações clara e escura. As cores dos planetas distinguem os temas e as cores de acerto, erro e dúvida sinalizam o resultado. Os números, o perfil e o conteúdo da demonstração são ilustrativos. O aplicativo preserva as modalidades de estudo, a revisão espaçada, as questões sem nota e os dados locais. O histórico registra a última prática de cada questão. O mapa se adapta à quantidade de temas de cada banco.

O gerador do aplicativo não lê esta pasta. Atualize a referência e o índice quando o desenho mudar.
