# RocketNeuro

**Português (Brasil)** · [English (United States)](README.en-US.md)

**[Estudar online](https://app.rocketneuro.iarossi.tech/)** · [Baixar para Windows x64](https://github.com/EricKingGit/RocketNeuro/releases/latest/download/RocketNeuro-win-x64.zip) · [Site oficial](https://rocketneuro.iarossi.tech/) · [Como contribuir](CONTRIBUTING.md) · [Pagar um café pelo GitHub Sponsors](https://github.com/sponsors/EricKingGit)

O RocketNeuro é um aplicativo gratuito e de código aberto para estudar para certificações da Microsoft, da CertiProf e do GitHub no navegador ou no Windows. Pratique com questões e laboratórios, confira as explicações e organize suas revisões por tema.

**Windows** — Extraia o ZIP inteiro e abra `RocketNeuro/RocketNeuro.exe`. O aplicativo requer o WebView2 Runtime e o .NET Framework 4.8. O executável não possui assinatura digital.

**Web** — Clique em **Estudar online** para começar no celular ou no computador, sem cadastro. O progresso fica salvo no navegador. Para estudar offline, [gere o HTML localmente](#usar-a-partir-do-código-fonte). Os conectores de IA e o OCR estão disponíveis apenas no Windows.

Abra o **Atlas** e escolha uma galáxia, um objetivo e uma prova. No planeta, alterne entre **Questões** e **Laboratórios**. Escolha **Uma competência** para estudar um continente ou **Todas as competências** para percorrer o planeta inteiro. Use a busca para ir direto à prova. A [galeria interativa](docs/design/index.html) demonstra a navegação.

### Simulado

Em **Questões → Todas as competências**, selecione **Simulado**. O atalho também está em **Visão geral**. Ele prioriza questões inéditas e seleciona até 50 itens com nota, sem repetir questões na mesma rodada. Se o banco tiver menos de 50, o botão mostra o tamanho disponível.

Em **Personalizar treino → Modo → Simulado**, use os filtros habituais, escolha a quantidade e ative ou desative o cronômetro e os pesos por competência. O cronômetro mede o tempo decorrido, sem prazo para entrega. A distribuição usa os pesos de treino da prova ou, na falta deles, a proporção do banco. A opção fica indisponível para um único tema, menos de dez questões ou filtros que não comportam a distribuição.

Você pode alterar respostas e usar a bandeira para voltar antes da entrega. Marque **Chutei ou tive dúvida** para incluir um acerto na revisão. Ao entregar, consulte a correção e o resultado por competência. Erros e dúvidas alimentam a revisão. As regras de domínio, estrelas e medalhas continuam valendo. O desafio de Conquistas permanece independente.

O progresso das questões entregues fica salvo no perfil. A sessão pausada e o detalhamento do último simulado de cada prova ficam disponíveis até fechar ou recarregar o aplicativo.

Em **Menu → Idiomas**, escolha separadamente a interface, os enunciados e alternativas e as ajudas. O padrão segue o idioma do navegador. Se ele não for inglês nem português, o aplicativo usa português do Brasil. Para praticar em inglês com dicas em português, mude apenas o idioma das questões. As traduções incluem texto gerado automaticamente e podem conter erros. Os dados pessoais permanecem no idioma de origem.

Em **Gerenciar provas**, galáxia e objetivo são opcionais. Os arquivos antigos continuam em **Meu universo**. Uma competência agrupa as questões e os laboratórios associados. Para levar material produzido com IA no Windows até a web, exporte o arquivo `.rocketneuro`. O backup JSON contém o progresso.

Você pode pausar uma rodada por prova enquanto o aplicativo estiver aberto. Iniciar outra rodada da mesma prova substitui a anterior. As respostas corrigidas continuam no histórico após fechar.

Cada galáxia tem sua própria combinação de cores, nebulosas e aglomerados de estrelas. O foguete Pioneiro, cometas e meteoritos cruzam o mapa em três tamanhos e também aparecem ao explorar sistemas e planetas. O botão de pausa interrompe as animações. Se você prefere movimento reduzido no dispositivo, elas começam pausadas.

## Usar a partir do código-fonte

Baixe e extraia o repositório ou clone-o pelo Git. Na pasta do projeto, com Python 3.10 ou superior, execute o comando abaixo.

```powershell
python -B -X utf8 app/gerar.py --html
```

Abra `entregas/web/index.html` no navegador. Esse modo usa apenas a biblioteca padrão do Python e os arquivos do repositório. Funciona offline. Os conectores de IA do Windows são opcionais.

## Estudar no celular e no computador

Mantenha um endereço HTTPS estável. Cada navegador e o programa do Windows têm armazenamento próprio. Não envie dados de usuários para a hospedagem.

O procedimento funciona do Windows para a web e da web para o Windows.

1. No aparelho de origem, abra **Meu backup → Exportar progresso** e guarde o arquivo JSON em local privado.
2. Se criou ou importou provas particulares ou laboratórios adicionais, exporte também os respectivos arquivos `.rocketneuro`. No destino, importe esses arquivos primeiro em **Gerenciar provas**. As provas incluídas já estão nas duas versões.
3. Abra **Meu backup → Importar progresso do RocketNeuro** no destino e selecione o JSON. Confira a mensagem de importação.

Prevalece o registro mais recente de cada questão, laboratório ou trilha. Tentativas feitas nos dois aparelhos para a mesma questão não são somadas. O backup inclui favoritos, dúvidas, histórico e trilhas pessoais. A rodada em andamento fica de fora. Não há sincronização automática. Ao trocar de dispositivo, refaça a exportação.

## Começar a prática da AZ-104

Selecione **AZ-104**. Abra **Treinar** para o banco de 315 itens e **Laboratórios** para praticar. Dos 315, 295 pontuam e 20 são discussões. As [notas da auditoria](certificacoes/AZ-104/AVALIACAO.md) descrevem a procedência e as limitações.

A compilação completa gera também um recorte de 178 questões de escolha única e múltipla em `entregas/AZ-104.rocketneuro`. O banco completo já acompanha o aplicativo.

Abra **Laboratórios** ou use o atalho no início. Siga o [roteiro de sete sessões](certificacoes/AZ-104/ROTEIRO.md). O RocketNeuro inclui 12 laboratórios guiados com 24 tarefas e um desafio de oito tarefas. Os exercícios são simulações autorais de configuração e funcionam offline com progresso por perfil. Os roteiros externos da Microsoft podem exigir recursos reais.

As tarefas ficam separadas do banco de perguntas e da contagem das provas. Os históricos anteriores continuam compatíveis. O backup JSON 1.5 inclui respostas de treino, rascunhos dos laboratórios, melhor nota do desafio e horário de início. O tempo continua correndo em segundo plano.

## Minha trilha de revisão

1. Responda ao treino. Se estiver em dúvida, confirme com **Chutei ou tive dúvida**. Uma resposta errada vale como erro, mesmo com essa marcação. Cartões, favoritos e discussões sem nota ficam de fora.
2. Ao terminar, use **Criar trilha desta rodada**. Em **Revisão → Criar trilha com IA**, escolha as pendências da prova ou inclua o histórico de questões já recuperadas. Erros repetidos têm prioridade. Dentro do tema, o RocketNeuro procura termos em comum nas pistas e respostas para formar pares. Uma questão isolada também pode gerar duas tarefas.
3. Confira as questões e a quantidade de chamadas. No Windows, selecione o provedor e confirme uma vez por lote. Cada chamada propõe um laboratório. O limite é de 50 por lote. Se algo falhar, confira e salve os resultados válidos antes de sair. Use **Ampliar com IA** para gerar o restante sem repetir as questões já cobertas.
4. Em **Revisão** ou **Laboratórios**, abra **Ver trilha**. Pratique offline e refaça as questões. Um acerto seguro retira a questão das pendências. O laboratório continua acessível.

A versão 1.4 e as anteriores misturavam cartões e dúvidas. A migração usa somente evidências disponíveis e pode deixar chutes antigos sem classificação. O plano pessoal, os gabaritos gerados e o progresso acompanham **Meu backup**. Eles ficam fora dos pacotes `.rocketneuro`. A restauração prefere a trilha mais recente por prova, inclusive se ela foi apagada.

## Laboratórios interativos

No Atlas, abra o planeta da prova e selecione **Laboratórios**. Na Biblioteca, abra **Laboratórios** e escolha a prova. A primeira missão tem seis etapas. A orientação está em português e os controles simulados preservam termos que aparecem na ferramenta. Os exercícios anteriores continuam disponíveis abaixo.

| Prova | O que você pratica |
|---|---|
| AZ-400 | Configurar políticas de branch, investigar uma falha no pipeline e integrar um PR |
| AZ-104 | Conceder e testar acesso no escopo de um grupo de recursos |
| AZ-305 | Ensaiar uma recuperação em rede isolada e conferir os prazos |
| AZ-401 | Definir instruções para o Copilot, revisar a sugestão e testar o código |
| AI-103 | Examinar um rastreamento e ajustar os filtros de uma busca híbrida |
| AB-100 | Criar uma aprovação e impedir processamento duplicado |
| GH-900 | Corrigir um problema em outra branch e fechar a issue pelo PR |
| SFPC | Planejar uma Sprint, tratar um impedimento e inspecionar a entrega |

**Guiado** indica onde clicar e explica as decisões. **Assistido** revela uma dica quando você pede. Alterne livremente entre os dois na mesma prática. **Desafio** usa outro caso, sem dicas, com progresso separado. Reiniciar apaga a tentativa do caso ativo e mantém as conquistas. O tempo de 15 minutos é uma estimativa. Os ambientes funcionam offline com dados fictícios e verificações locais. Somente os links de documentação abrem páginas externas.

## Editor visual de laboratórios

Em **Biblioteca → Laboratórios**, escolha a certificação e abra **Criar laboratório → Abrir editor visual**. O editor também funciona em provas pessoais.

1. Use **Arquivo → Usar modelo AWS S3** para explorar um exemplo. Para começar em branco, escolha **Novo laboratório**. Uma captura opcional ocupa a área de 920 × 700. Use imagens sem dados pessoais.
2. Arraste componentes. Em **Regras**, configure valores de prática e desafio. Em **Guia**, use `{valor}` para mostrar o valor de prática na dica. Na aba **Ação**, conecte telas com botões ou áreas clicáveis. A última tela precisa de uma ação **Concluir laboratório**.
3. **Testar laboratório** abre uma tentativa temporária. Para estudar e registrar progresso, clique em **Salvar**, escolha a competência e abra o exercício na Biblioteca ou no planeta do Atlas. O editor recupera o último rascunho local ao reabrir. Rascunhos não salvos ficam fora do backup.
4. Em **Arquivo → Exportar projeto**, baixe um `.rnlab.json` com as imagens, regras e respostas. **Importar projeto** aceita o arquivo da prévia, o formato atual e um laboratório visual de um pacote `.rocketneuro`. Salve na certificação de destino. Para compartilhar todos os laboratórios adicionados, exporte o pacote na lista de laboratórios. Instale os pacotes antes de importar o backup de progresso.

### Criar a partir de prints

Abra **Laboratórios → Criar laboratório → Criar a partir de prints**. O mesmo comando está no editor. Escolha um título, descreva o objetivo e os valores da prática e do desafio. Arraste, selecione ou cole até 16 capturas PNG, JPG ou WebP e ordene-as conforme o procedimento. Antes de importar, oculte dados reais, credenciais e identificadores. As imagens farão parte do rascunho e do projeto exportado.

No Windows, inicie o Ollama com um modelo de visão local instalado. A opção padrão usa `qwen3-vl:8b-instruct`. Confirme a janela nativa. Cada chamada envia ao servidor local uma captura e o objetivo. No modo manual, disponível também na web, copie o pedido, anexe as imagens na mesma ordem à IA de sua escolha e cole o JSON de resposta.

Revise os controles sobre cada imagem, desmarque detecções incorretas e ajuste os títulos. Se a IA não localizar a ação principal, o editor cria um botão de avanço. No editor, confira as posições, as opções de listas, as regras e os destinos. As caixas de seleção e os grupos de opções usam inicialmente o mesmo valor na prática e no desafio. O print é um fundo estático. Valores impressos em tabelas e avisos permanecem iguais em todas as tentativas. Teste o percurso antes de salvar.

O teste `node testes/prints.cjs` usa dados fictícios e respostas simuladas. O modo opcional `--local` requer o servidor de visão, o executável compilado em `work` e a compilação de `testes/visao-local.cs` em `work/VisaoLocal.exe` com o compilador do .NET Framework. Esse modo envia quatro capturas do simulador S3 ao Ollama local pela rotina nativa. O modo `--replay` reaproveita as respostas gravadas pelo teste local.

### Criar com IA

Clique em **Criar com IA** e descreva a tarefa. Por exemplo, “Crie duas telas para registrar um incidente de e-mail e encaminhá-lo à equipe responsável”. No Windows, escolha o provedor, confira o modelo e autorize a chamada. Na web, copie o pedido completo para uma IA e cole o JSON na mesma janela.

A IA propõe de duas a cinco telas com até quatro campos por tela. O RocketNeuro monta os formulários, a navegação, as dicas e os critérios de correção. O pedido leva as instruções de formato, o código da prova e a descrição digitada. A geração não lê imagens, questões ou histórico. Revise a precisão técnica e teste os dois casos antes de salvar. Para imitar o visual de um produto, use o modelo S3 ou adicione capturas manualmente.

## Criar laboratórios para qualquer prova

Selecione a certificação e abra **Laboratórios → Criar laboratório**. Em uma importação de documento, tabela, JSON ou pacote de prova, marque **Criar laboratório após salvar as questões**. As questões ficam salvas primeiro. Há também um atalho na correção de questões independentes com nota. Ele avisa antes de sair da rodada.

- Para testar um caso fora do catálogo, importe [Central de serviços](app/web/pratica/Central-de-servicos.rocketneuro) em **Gerenciar provas** e abra a prova SD-101.
- Em **Laboratório interativo**, escolha um modelo para personalizar o contexto e as orientações, mantendo a interface e as regras da simulação. Para outras áreas, escolha **Ambiente próprio**. Substitua o exemplo de atendimento pelo seu caso, informe seis tarefas e defina um valor esperado por tarefa em cada cenário. A correção ignora diferenças de caixa e espaços extras.
- **Prática rápida sem IA** funciona no HTML e no Windows. Informe o caso, duas tarefas, de dois a quatro campos por tarefa, os valores possíveis e a resposta de cada campo. Inclua uma pista, a explicação e um procedimento de conferência.
- **Gerar com IA** no executável usa um pedido por cenário. Selecione o tema e confira o texto das questões antes de autorizar. O RocketNeuro confere o formato e se as pistas constam no material. Revise a técnica antes de salvar. Cada nova atividade pode ser editada ou removida.
- Provas próprias levam os laboratórios no mesmo `.rocketneuro`. Provas incluídas aceitam um suplemento `.rocketneuro` com os laboratórios adicionais. Ambos usam **Gerenciar provas → Importar .rocketneuro**. O progresso é pessoal. Para transferi-lo, instale os pacotes antes de restaurar o JSON.

## Compartilhar uma prova sem recompilar

Em **Nova questão** ou **Editar questão**, abra **Abas de referência** para incluir capturas, texto, tabelas e código. Você pode compartilhar o mesmo conjunto de abas entre questões da prova. No treino, consulte as abas sem perder a resposta. Experimente as questões T207 a T215 da AZ-104 ou importe `entregas/Referencias.rocketneuro`. Veja o [guia de formatos](docs/formatos.md#abas-de-referência).

O app lê arquivos `.rocketneuro` de v1 a v5. O editor exporta v1 para bancos convencionais, v2 para questões interativas, v3 para abas de referência, v4 para provas com laboratórios interativos e v5 para laboratórios visuais. Suplementos com laboratórios interativos usam `RocketNeuro.Labs` v2 e passam a v3 quando incluem o editor visual. Quem receber um pacote v3 precisa de uma versão do aplicativo com suporte a abas. O tema inicial é escuro. Os botões **Escuro** e **Claro** ficam no menu e lembram a preferência por perfil.

1. Em **Gerenciar provas → Nova prova**, defina um código único e o título. Você também pode registrar a fonte e as condições de uso. As provas incluídas no aplicativo são protegidas.
2. Em **Nova questão**, marque a resposta ou as respostas corretas. Para destacar trechos depois da confirmação, copie palavras exatas do enunciado e separe os trechos com `|`. Complete o significado e a explicação. Em **Para lembrar**, associe a pista à decisão e, se ajudar, compare alternativas ou inclua um exemplo. A resposta resumida em branco usa o gabarito. Veja [os campos opcionais e exemplos de importação](docs/formatos.md#para-lembrar).
3. Para incluir um lote, selecione **Importar dados prontos**. O editor aceita alternativas, lacunas, ordenação, áreas clicáveis, associações, matrizes e séries de Sim ou Não. Confira o total e confirme a inclusão. É possível acompanhar as dicas incompletas e avaliar as pistas de redação no próprio editor.
4. Clique em **Exportar .rocketneuro** e compartilhe o arquivo com o nome da prova. Ele inclui os gabaritos. Envie apenas conteúdo que você pode compartilhar. O tema, as respostas pessoais, o histórico e as outras provas ficam de fora.
5. O colega abre **Gerenciar provas → Importar .rocketneuro** e confere a prévia. Se o código já existir, o aplicativo mostra a revisão, as diferenças e pede confirmação antes de substituir a prova. O histórico é mantido por código de prova e de questão. Preserve o ID ao corrigir uma questão e use um novo ID para uma questão diferente.

Para testar a importação, use o [pacote fictício EX-100](testes/exemplos/EX-100.rocketneuro). É possível remover a prova em **Gerenciar provas → Editar → Remover prova deste perfil**. Remover uma prova conserva o histórico caso você a reinstale.

### Formatos do editor

Veja [como criar e importar questões interativas](docs/formatos.md). A compilação completa inclui `entregas/Formatos.rocketneuro`, uma prova de demonstração com seis questões e histórico separado.

- CSV, XLSX e HTML usam uma tabela. Baixe o [modelo CSV](testes/exemplos/Modelo-RocketNeuro.csv) ou use o modelo do editor. Use a primeira aba da planilha com valores, sem fórmulas, ou a primeira tabela do HTML. A importação de HTML lê apenas a tabela estruturada. O limite é de 8 MB por arquivo e 3.000 questões por prova.
- Para alternativas, as colunas mínimas são Enunciado, A, B e Gabarito. Para questões interativas, use Enunciado e Estrutura. O editor aceita até H. No gabarito, use `B` ou `A,C`. As demais colunas são ID, Tema, Trecho, Significado, Dica e Explicação. Ao omitir o ID, o aplicativo gera um. Para IDs próprios use letras seguidas de números, como Q12.
- JSON aceita a lista do modelo questoes.json com uma linha de alternativas ou objetos com `question`, `options` e `correctIndex` iniciado em zero. Para várias respostas use `correct` com uma lista de índices. Para distribuir a prova pronta use a exportação .rocketneuro.
- **Ajuda com IA** prepara uma instrução com enunciado e gabarito. Se o navegador já disponibilizar um modelo local compatível, o editor tenta sugerir uma dica. Caso contrário, copie o pedido para a IA de sua preferência e cole o JSON da resposta. Essa ajuda por questão funciona separadamente do conversor de documentos. Revise a sugestão antes de salvar.

### Como escolher a importação

| O que você tem | Caminho em Gerenciar provas | Precisa de IA? |
|---|---|---|
| JSON de questões, CSV, XLSX, tabela HTML | Nova prova → criar a prova → Importar dados prontos | Não |
| Prova da equipe | Importar .rocketneuro | Não |
| PDF, imagem, Word, slides ou texto com alternativas e gabarito | Converter documento → Ler material → Extrair sem IA | Não, se as questões seguirem o padrão reconhecido |
| Apostila teórica ou questões em outro formato | Converter documento → Ler material → Usar IA nesta conversão | Sim, para gerar questões ou interpretar a estrutura |

Em uma prova que você criou, **Editar** também oferece os dois caminhos de importação. O conversor começa com IA desativada. No Windows, o reconhecimento de imagens (OCR) funciona localmente. Confira o texto, as respostas, os trechos e as dicas antes de compartilhar. Quem já usa o RocketNeuro 1.1 pode receber o arquivo `.rocketneuro` v1 criado no 1.2.

Consulte [o guia de conversão](CONECTORES.txt) para formatos, limites e configuração. Consulte também as páginas oficiais sobre [cobrança da API da OpenAI](https://help.openai.com/en/articles/8156019), [API da Anthropic](https://support.claude.com/en/articles/9876003-why-is-claude-api-usage-billed-separately-from-my-paid-claude-plan), [Ollama local](https://docs.ollama.com/api/generate) e [permissões da prévia Microsoft 365 Copilot](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/api/ai-services/chat/copilotroot-post-conversations).

### Dados locais e atualização de versão

As provas locais ficam em IndexedDB, no perfil do aplicativo ou do navegador. **Meu backup** salva o histórico e os laboratórios em JSON. Ao mudar de computador, exporte também os .rocketneuro e instale-os no novo perfil antes de restaurar o progresso. A edição 1.6 usa o mesmo perfil dos executáveis anteriores. Feche o aplicativo antigo e extraia a nova versão completa em outra pasta. Ao abrir o HTML em um caminho diferente, o navegador pode usar outro armazenamento.

## Abrir e distribuir

- Se baixou o aplicativo compilado, extraia todo o conteúdo de `RocketNeuro-win-x64.zip` e abra `RocketNeuro/RocketNeuro.exe`. Se [compilou localmente](#gerar-e-verificar), abra `entregas/Equipe/RocketNeuro.exe`.
- O executável é local e sem assinatura digital. Requer Windows x64 com .NET Framework 4.8 e Edge WebView2 Runtime. O executável carrega a interface embutida em memória. Para atualizar a versão 1.5.0, extraia o novo ZIP em uma pasta vazia. Isso evita manter o HTML antigo na pasta de instalação. O perfil de estudo do Windows permanece no mesmo local. A consulta às fontes externas exige internet.

### Catálogo do Atlas

| Galáxia | Planeta | Questões | Com nota |
|---|---|---:|---:|
| Microsoft | AB-100 | 399 | 369 |
| Microsoft | AI-103 | 326 | 326 |
| Microsoft | AZ-104 | 315 | 295 |
| Microsoft | AZ-305 | 16 | 16 |
| Microsoft | AZ-400 | 120 | 120 |
| Microsoft | AZ-401 | 20 | 20 |
| CertiProf | SFPC | 12 | 12 |
| GitHub | GH-900 | 14 | 14 |
| **Total** | **8 provas** | **1.222** | **1.172** |

Na AB-100, AI-103 e AZ-104, selecione o banco **RocketNeuro · autoral** para estudar as 100 questões R1 a R100 de cada prova. Todas têm abas de referência e contam para a nota. Cada questão parte da configuração original, mesmo quando o cenário se repete. Na AZ-104, busque **Malha Sul** no Banco de questões para encontrar R1 a R5 e use **Treinar seleção**. Os dados e as tabelas são fictícios. O arquivo `variacoes.json` de cada prova guarda os textos em português e inglês com um gabarito compartilhado.

A AZ-400 preserva as questões D1 a D20. D21 a D120 são 100 questões autorais em 20 cenários com abas de referência. Uma rodada ponderada de 50 usa 6 questões de fluxo, 6 de controle de versão, 27 de pipelines, 7 de segurança e 4 de instrumentação. Os pesos são escolhas de treino. A nota é a porcentagem de questões inteiramente corretas.

No **Mapa de estudos**, abra **Galáxias** e escolha a instituição. Cada sistema reúne as provas de um objetivo. Escolha um planeta e toque em um continente para estudar aquela competência. Você pode girar o planeta, pausar o movimento ou escolher um tema na lista. O número dentro da estrela identifica a competência. O primeiro acerto com nota deixa a estrela branca. O anel, a cor e o percentual na lista mostram o domínio atual, que pode subir ou cair. Na trilha abaixo do sistema ou planeta, o anel ao redor de cada prova mostra o domínio da prova inteira. Selecione uma prova para abrir o planeta ou **Objetivo** para consultar os requisitos. A AZ-104 aparece em mais de um sistema e mantém um único histórico.

As cinco novas trilhas trazem questões autorais, exercícios práticos e links para os guias dos provedores. Veja as [fontes e licenças dos laboratórios](certificacoes/FONTES-ATLAS.md). O mapa apresenta uma seleção de caminhos de estudo. Consulte o provedor para conferir os requisitos da credencial e a disponibilidade do exame.

As provas importadas aparecem em **Meu universo**. Se uma prova pessoal já usava um dos cinco novos códigos, o RocketNeuro mantém o código pessoal e acrescenta `-ROCKETNEURO` ao identificador da prova incluída. Para mudar de dispositivo, importe os pacotes pessoais antes de restaurar o backup JSON.

### Conquistas e domínio por assunto

Abra **Conquistas** pelo troféu no topo do app. Em **Minhas provas**, você pode registrar uma aprovação ou remover a indicação. A bandeira é um registro pessoal, sem envio de documentos. O troféu dourado reconhece o desempenho no desafio do RocketNeuro. A validação oficial de credenciais cabe ao provedor da prova.

- O domínio é a porcentagem de questões pontuáveis consolidadas no assunto ou na prova. Acerte a mesma questão sem dúvida duas vezes com intervalo mínimo de 24 horas. Erro ou dúvida reinicia a contagem dessa questão. Cartões e discussões ficam de fora. Um acerto antigo com data e resultado seguro pode valer como primeiro acerto.
- As medalhas de bronze, prata, ouro e diamante são permanentes e correspondem a 25%, 50%, 75% e 100% de domínio por assunto. Selecione um assunto para ver o que falta e treinar.
- Selecione uma medalha ou uma conquista da coleção para ver a animação Órbita com Aurora. O foguete Pioneiro e seu rastro acompanham a cor da medalha. A seta circular repete a entrada de dois segundos. Use o botão de pausa para interromper o movimento. O app respeita a preferência do dispositivo por movimento reduzido.
- As provas importadas recebem medalhas automaticamente. O símbolo identifica o assunto e a cor indica o nível. Para assuntos com o mesmo nome do catálogo, o app reutiliza o símbolo correspondente. Para os demais, escolhe pela ordem dos assuntos. O desafio usa um troféu e o código da prova.
- O desafio opcional exige 80% de acertos sem dúvida. Ele sorteia uma questão por assunto, até dez, e completa cinco questões quando há poucos assuntos e o banco permite. Bancos menores usam todas as questões com nota. Cada resposta também conta para a revisão.
- As conquistas e aprovações ficam no dispositivo e entram no backup JSON pessoal. O arquivo compartilhável da prova continua separado do histórico.

### Comece pela AB-100

1. Em **Material**, siga o plano de sete dias com 60 perguntas autorais em inglês. Consulte as fontes da Microsoft.
2. Em **Treinar**, faça uma rodada com as opções ocultas até formular sua resposta. Na correção, veja o trecho em inglês, seu sentido em português, a resposta e a frase de memorização.
3. Para um diagnóstico rápido, use **Comparar em 20 questões**. A rodada sorteia 10 de cada fonte, dá preferência a inéditas e separa os resultados no final. A tela **Revisão** mostra o histórico por fonte e os acertos de primeira sem dúvida.
4. Confira [a avaliação dos bancos](AVALIACAO.md). Faça a [avaliação oficial](https://aiskillsnavigator.microsoft.com/pt-br/credentials/cert-c8cd10e21263eb422163f34e3672bc61b015f187af7467ca6355b4c3f02cd88a?search=ab-100) com login para praticar outros cenários. O aplicativo é independente da Microsoft.

### Progresso

Cada pessoa usa a própria conta do Windows. O executável guarda os dados em `%LOCALAPPDATA%\RocketNeuro\Perfil`. Os identificadores das questões mantidas continuam os mesmos para preservar o histórico existente. O HTML no navegador tem armazenamento próprio e pode depender do caminho do arquivo. A tela **Meu backup** permite salvar e importar um JSON entre instalações do RocketNeuro. A importação considera o registro mais recente de cada questão disponível na edição de destino. Uma rodada aberta e o histórico de simuladores antigos ficam fora desse processo.

Erros e dúvidas retornam em dez minutos. O intervalo de acertos seguros aumenta até 30 dias. Os cartões com autoavaliação influenciam a revisão e ficam fora da taxa de acertos. As questões para discussão ficam disponíveis em **Questões** e em **Treinar → Seleção → Discussão sem nota**.

## Organização do projeto

| Pasta | Finalidade |
|---|---|
| `app/web` | Interface, lógica de estudo e armazenamento local |
| `app/windows` | Programa WinForms que abre o conteúdo local no WebView2 |
| `app/conteudo.py` e `app/gerar.py` | Leitura dos bancos, cálculos, validação e empacotamento |
| `certificacoes/AZ-104` | 315 questões, pistas em português, arquivos originais MIT, roteiro e simulador local |
| `certificacoes/AB-100` | Plano, fontes, 60 itens autorais P, 239 itens E, pistas e revisão |
| `certificacoes/AI-103` | 226 questões do banco B e sete estudos de caso em `questoes.json`, pistas e licença MIT |
| `testes` | Auditoria do conteúdo, verificação do pacote e testes de interface |
| `entregas` | Pacote e arquivos gerados localmente |
| `work` | SDK em cache, compilações, perfis de teste e capturas locais |

O código de cada questão é estável dentro da certificação. R identifica as questões autorais do Atlas. B identifica o [AI-103 Practice Exam](https://github.com/sefstratiou-ai/ai-103-practice-exam), E o [Exam-Prep](https://github.com/eugnmueller-87/Exam-Prep) e P o material autoral. T identifica o [AZ-104 Trainer](https://github.com/cpowell202/az104-trainer). Os projetos B, E e T trazem licença MIT.

## Gerar e verificar

Execute na raiz do projeto, com Python 3.10 ou superior.

```powershell
python -X utf8 app/az104.py
python -X utf8 app/conteudo.py
python -X utf8 testes/qualidade.py
python -X utf8 app/gerar.py
python -X utf8 testes/pacotes.py
node testes/simulado.cjs
```

Para gerar somente o HTML, use `python -X utf8 app/gerar.py --html`. Esse modo grava apenas `entregas/web/index.html`. Na compilação para Windows, o gerador compacta a mesma página e a incorpora como recurso de `RocketNeuro.exe`. A compilação completa usa o compilador C# do .NET Framework de 64 bits e o Windows 10 SDK com UnionMetadata. O gerador procura o SDK WebView2 e as bibliotecas de autenticação do Microsoft Entra em cache, baixa do NuGet os pacotes necessários e confere o SHA-256. O PDF.js 5.6.205 vem em `app/vendor/pdfjs` junto com a licença Apache 2.0.

### Pacote para download

Para distribuir uma versão compilada, execute os dois comandos na raiz.

```powershell
python -B -X utf8 app/gerar.py --zip
python -B -X utf8 testes/pacotes.py --zip
```

Anexe apenas `entregas/RocketNeuro-win-x64.zip` à versão correspondente no GitHub Releases. Preserve o nome para manter o link de download do Windows. Mantenha o pacote de hospedagem somente no computador local. Os arquivos gerados ficam fora do controle de versão.

### Licença e contribuições

O código original do RocketNeuro usa a [licença MIT](LICENSE). Os bancos da comunidade, as fontes, os ícones e as bibliotecas de terceiros mantêm as respectivas licenças. Veja os avisos no código-fonte, em **Sobre e licenças** e na pasta `licencas` do pacote Windows. Consulte o [guia de contribuição](CONTRIBUTING.md) para sugerir melhorias ou correções.

### Testes da interface

Execute `node testes/atlas.cjs` para verificar galáxias, planetas, pontuação e material de cada nova prova. Execute `node testes/hospedagem.cjs` com Playwright e Edge para conferir o HTML em uma origem HTTPS simulada. O teste verifica a exibição de texto importado e os bloqueios de scripts e conexões. As regras de servidor do `.htaccess` precisam ser verificadas em Apache.

Use `node testes/dispositivos.cjs --windows` após a compilação completa no Windows para testar o ciclo web → executável → web. O teste usa dados fictícios e perfis temporários. Sem `--windows`, ele testa o HTML local e a página para hospedagem em dois perfis do navegador.

Execute `node testes/editor-visual.cjs` para conferir o editor, o conector simulado e as transferências. Use `node testes/interativos.cjs` para verificar os oito ambientes, a prática e os desafios. Execute `node testes/interativos-editor.cjs` para verificar criação, edição, transferência e retomada entre perfis.

Para testar a interface, use `node testes/treino.cjs` com o módulo Playwright disponível e o Edge instalado. Execute também `node testes/gerenciador.cjs` com JSZip disponível para o teste da planilha e da troca entre perfis. Use `node testes/trilha-revisao.cjs entregas [caminho-do-HTML-1.4]` para verificar a trilha pessoal, a interrupção de lotes, a restauração e, opcionalmente, a migração. O comando `node testes/trilhas.cjs` testa criação, compartilhamento e IA simulada. Para conferir a transferência manual de progresso entre o computador e um perfil móvel, use `node testes/dispositivos.cjs`. O teste `node testes/compatibilidade.cjs` verifica a separação entre uma prova importada e uma prova incluída com o mesmo código. O comando `node testes/laboratorios.cjs` verifica as 24 tarefas, o caso cronometrado e o backup no Edge em modo offline. O comando `node testes/documentos.cjs` usa também pdf-lib, simula o serviço de IA e verifica importação offline. Para testar a leitura em uma instalação anterior, acrescente `entregas <caminho-do-HTML-antigo>`. O teste `testes/contratos.cs` usa respostas HTTP simuladas. Os testes usam um perfil temporário. O parâmetro `--verificar` do executável abre uma janela invisível em perfil de teste, corrige uma questão, recarrega o progresso e muda a certificação. O retorno zero indica sucesso. Também confere tema, persistência de uma prova temporária e gravação de .rocketneuro, CSV e JSON. O diálogo interativo de salvar do Windows requer conferência manual.

### Incorporar uma certificação à compilação, apenas para mantenedores

As trilhas do Atlas usam `trilha.json` e `questoes.txt`. Cada cabeçalho lista a competência, uma explicação e uma atividade. As demais linhas contêm o identificador, o enunciado com a pista entre asteriscos, a alternativa correta, três distratores, a justificativa e o lembrete individual, separados por barras verticais. Use `\n` para separar linhas do lembrete e crases para destacar código. O gerador reposiciona a resposta. Para vincular a prova a um sistema, atualize `app/web/atlas/catalogo.js`.

Para o formato JSON, crie uma pasta em `certificacoes` com `trilha.json` e `questoes.json`. Para um banco simples, a trilha usa os campos id, titulo, sobre, meta, links e license. Os links são pares de nome e URL HTTPS. Use uma lista de questões seguindo o exemplo abaixo. Os índices do gabarito começam em zero e o trecho da pista deve constar literalmente no texto. O gerador inclui automaticamente todas as pastas com `trilha.json`. Mantenha materiais pessoais fora da árvore de fontes e importe-os pelo aplicativo. Inclua apenas questões autorais ou com permissão de redistribuição e preserve as licenças. Não inclua conteúdo confidencial de exames.

```json
[
  {
    "id": "C1", "bank": "C", "form": "single", "tema": "Integração",
    "text": "Which protocol allows a client to discover tools on an MCP server?",
    "rows": [["", ["MCP", "SMTP", "DNS", "NTP"], [0]]],
    "take": "O servidor oferece um catálogo de ferramentas por meio do protocolo MCP.",
    "src": [["Microsoft Learn", "https://learn.microsoft.com/en-us/microsoft-copilot-studio/agent-extend-action-mcp"]],
    "clues": [["text", "discover tools"]],
    "meaning": "Descobrir ferramentas disponíveis.",
    "result": "MCP", "memo": "MCP apresenta ferramentas ao agente."
  }
]
```

Antes de compartilhar novos materiais, confira os direitos de uso e as fontes. Os textos de avaliação específicos da AB-100 devem ser revistos sempre que a fonte, as ressalvas ou o guia de habilidades mudarem.

## Traduções

Os textos incluem traduções locais com OPUS-MT (Jörg Tiedemann e Santhosh Thottingal, 2020), modelos inglês–português e português–inglês distribuídos pelo Argos Translate. Os modelos não são necessários em tempo de execução. O conteúdo original e suas atribuições permanecem no projeto.

## Proteção de arquivos locais

Em um clone novo, execute `python app/protecao.py install` na raiz. O comando instala verificações locais de commit e push e preserva hooks personalizados já existentes. Para incluir termos privados, use um por linha em `.git/info/private-patterns`. Em execução automatizada, use a variável de ambiente `PROJECT_PRIVATE_TERMS` com o mesmo formato. Mantenha os termos fora do repositório.

Use `python app/protecao.py index` para conferir todo o índice. O commit verifica os arquivos preparados. O push verifica os objetos novos, inclusive commits intermediários. O empacotamento também verifica o conteúdo de distribuição. Uma cópia exata de arquivos de instruções locais, credenciais reconhecidas ou termos reservados pode interromper essas operações. Confira a mensagem e remova o conteúdo indicado. Os hooks são locais e exigem instalação em cada clone.
