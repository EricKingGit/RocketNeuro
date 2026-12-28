# Questões interativas

Em **Biblioteca → Gerenciar provas**, crie ou edite uma prova pessoal. Em **Nova questão**, escolha o formato. Para carregar um lote, use **Importar dados prontos**. Use **Importar .rocketneuro** na tela anterior para instalar uma prova completa.

O pacote de exemplo `entregas/Formatos.rocketneuro` é gerado por `python app/gerar.py`. Ele contém seis questões adaptadas da AZ-104. A demonstração tem histórico separado. Para praticar no banco incluído, pesquise pelo ID na biblioteca da certificação.

| Formato | Como praticar | Exemplos |
|---|---|---|
| Lacunas e código | Escolha um valor em cada lista dentro da frase ou do código. | AZ-104 T48, T95, T105, T143, T183 e AI-103 B99 |
| Ordenação | Arraste uma ação para uma posição ou toque nas ações em ordem. Toque em uma etapa preenchida para liberar a ação. Arraste entre posições para trocar. Pode haver ações excedentes. | AZ-104 T201 e AI-103 B21 |
| Área clicável | Selecione os controles na captura. Amplie e role para ver detalhes. Para desfazer, selecione a região novamente. | AZ-104 T17 e T181 |
| Sim ou Não | Use **Treinar série** na lista de questões. Responda a uma proposta por vez. Após avançar, a resposta fica bloqueada nessa rodada. Em matrizes, responda a todas as linhas antes de confirmar. | AZ-104 T34–T35 e T47, AI-103 B218–B220 |

Os filtros e o limite da rodada podem selecionar apenas parte de uma série. Os cartões continuam com autoavaliação. A nota de uma questão exige todas as partes corretas. As cinco ordenações com ressalvas da AZ-104 continuam sem nota.

## Abas de referência

Abra **Gerenciar provas → Editar → Nova questão → Abas de referência**. Use **Adicionar aba**, dê um título e inclua uma ou mais fontes de consulta. Para montar uma tabela, copie as células da planilha com o cabeçalho. A captura de uma aba serve para consulta, inclusive nas questões de área clicável, que têm sua própria imagem para responder.

Para reutilizar as abas, informe um nome de conjunto antes de salvar. Na próxima questão, selecione esse conjunto. Marque **Editar estas abas em todas as questões do conjunto** para fazer uma alteração em comum. Escolha **Somente nesta questão** para desvincular a questão e criar referências individuais. O aplicativo remove um conjunto quando a última questão deixa de usá-lo.

Na prática, a primeira aba é sempre **Questão**. As setas para a esquerda e para a direita alternam entre abas quando uma delas tem foco. Home e End levam à primeira e à última. As respostas permanecem selecionadas. Use **Tela cheia** para ler detalhes da imagem e Esc para voltar. As abas continuam disponíveis após a correção.

O comando `python app/gerar.py` gera `entregas/Referencias.rocketneuro`, um exemplo independente com duas capturas do Azure e duas questões. O comando `node testes/referencias.cjs` testa o editor, a troca de abas e a transferência entre perfis.

### Como importar referências

No JSON, use `exhibits` na questão. Cada aba precisa de um `label` exclusivo e de conteúdo em `text`, `image`, `table` ou `code`. Para imagens, use uma URL de dados PNG, JPEG ou WebP em base64, com descrição em `alt` e fonte em `credit`. O editor faz a conversão de arquivos locais. Não são aceitas URLs externas. Use até 12 abas por questão e tabelas de até 100 linhas por 16 colunas, com texto em cada célula. O limite de 8 MB por prova inclui as imagens.

Para compartilhar, defina `exhibitSet` e `exhibits` em uma questão. Nas demais, informe apenas o mesmo `exhibitSet`. Em tabelas HTML, CSV e XLSX, inclua esses campos no JSON da coluna **Estrutura**.

```json
[
  {
    "text": "Em qual região está a VM de testes?",
    "options": ["East US", "Brazil South"],
    "correct": [1],
    "exhibitSet": "Ambiente de testes",
    "exhibits": [
      {"label": "Recursos", "table": [["Nome", "Região"], ["vm-test", "Brazil South"]]},
      {"label": "Consulta", "code": "az vm list --output table"}
    ]
  },
  {
    "text": "A consulta lista as máquinas virtuais em formato de tabela?",
    "form": "decision",
    "correct": [0],
    "exhibitSet": "Ambiente de testes"
  }
]
```

O pacote v3 armazena cada conjunto uma vez em `exam.exhibitSets`, uma lista de objetos com `name` e `tabs`. As questões em `exam.qs` apontam para o nome em `exhibitSet`. As abas individuais ficam em `exhibits`. A importação de dados prontos também aceita um objeto JSON com `qs` e `exhibitSets`. Provas sem abas nem laboratórios interativos continuam usando v1 ou v2.

## Laboratórios interativos

O [exemplo da Central de serviços](../app/web/pratica/Central-de-servicos.rocketneuro) contém duas questões e um laboratório completo. Importe o arquivo em **Gerenciar provas**. Abra **SD-101 → Laboratórios** para executar ou editar o exemplo.

- Provas próprias com laboratórios interativos usam `format` igual a `RocketNeuro`, `version` 4 e a lista `exam.labs`. As abas de referência e as questões seguem os formatos anteriores.
- Suplementos para as provas incluídas usam `RocketNeuro.Labs`, versão 2, com `examId` e `labs` na raiz. Suplementos só com práticas rápidas continuam na versão 1.
- Cada laboratório interativo contém `id` (L e 16 dígitos hexadecimais maiúsculos), `interactive` igual a `true`, `title`, `intro`, `challenge`, `code` e seis orientações em `tips`. O campo opcional `tema` associa o exercício a uma competência. Para usar um ambiente do catálogo, informe em `code` o código da prova que fornece o modelo. As ações e validações são as do aplicativo.
- Para uma sequência própria, use `CUSTOM`, o nome do ambiente em `environment` e seis objetos em `actions`. Cada objeto traz `name`, `goal`, `reason`, `value` para a prática e `variant` para o desafio. Pelo menos uma resposta precisa variar. A comparação de texto ignora caixa e espaços extras. As respostas ficam visíveis no arquivo.
- A importação aceita apenas dados declarativos. O progresso fica no backup pessoal. Atualizar um laboratório com o mesmo ID e mudanças de conteúdo reinicia a tentativa desse exercício.

## Projetos do editor visual

O editor exporta um arquivo JSON de até 8 MB com `format` igual a `RocketNeuro.Visual`, `version` 1 e `project`. Aceita também `RocketNeuro.Visual.Preview` v1. Os projetos têm título, introdução e até 16 telas em `pages`, com até 60 componentes em `items` por tela. A importação aceita imagens PNG, JPEG e WebP de até 1,8 MB cada. Use **Arquivo → Importar projeto** para revisar e salvar um exercício na prova selecionada.

O tipo `VISUAL` usa `interactive` verdadeiro, `revision` e `project`. Os pacotes completos com esse tipo usam `RocketNeuro` v5 ou `RocketNeuro.Labs` v3. Os arquivos levam imagens, instruções e respostas. O backup de progresso contém os valores preenchidos de prática e desafio. Instale a mesma revisão do laboratório antes de restaurar o progresso.

Em **Criar com IA**, a resposta é um roteiro de formulários em `screens`. O aplicativo cria os identificadores, posições, regras e transições localmente e abre o rascunho. O botão de copiar pedido fornece um exemplo completo para uso com outra IA.

### Capturas com reconhecimento de controles

O assistente aceita até 16 arquivos PNG, JPG ou WebP de até 15 MB cada. Normaliza cada imagem para PNG ou JPEG, com no máximo 1600 × 1400 pixels e 1,8 MB. O projeto final continua limitado a 8 MB. O modo manual aceita uma lista JSON ordenada com um objeto por tela. O botão **Copiar pedido completo** fornece o esquema. Cada resposta contém `title`, `fields`, uma ação principal em `action` ou `null` e um comentário opcional em `review`. As caixas usam [esquerda, topo, direita, base] de 0 a 1000. O editor converte as posições para a área de 920 × 700 preservando a proporção da imagem. Em projetos com capturas reconhecidas, `fit` mantém a proporção e `overlay` evita repetir o rótulo impresso. O arquivo inclui imagens e gabaritos.

## Dados para importar

### Para lembrar

Ligue a pista que muda a decisão ao conceito. Se duas alternativas parecem servir, indique o que distingue uma da outra. Um exemplo curto ajuda a reconhecer a mesma regra com outros nomes. Evite repetir a explicação ou propor uma tarefa sobre o tema inteiro.

| CSV, XLSX ou tabela HTML | JSON | Uso |
|---|---|---|
| Dica | `memo` | Associação principal |
| Comparação | `comparison` | Diferença entre alternativas |
| Exemplo | `example` | Aplicação ou código entre crases |

Os três campos são opcionais e juntos comportam até 1.000 caracteres, contando quebras de linha. Ao importar dados prontos, o editor reúne as partes em um único lembrete editável, salvo como `memo` nos pacotes. Sem texto próprio, a revisão tenta mostrar uma associação local baseada nas pistas e no gabarito, por exemplo uma sequência em ordem ou um código preenchido. Essa associação acompanha mudanças no gabarito e não altera o pacote. Sem informação suficiente, o cartão pode ficar sem lembrete.

### Exemplos de questões

Salve a lista abaixo como JSON. Os índices das respostas começam em zero. Os IDs são opcionais na inclusão de um lote. Em uma atualização por pacote, mantenha os IDs das questões correspondentes para conservar o histórico.

```json
[
  {"text":"Complete a regra.","form":"dropdown","rows":[["Aprovar quando o saldo for ___ ao custo.",["inferior","igual ou superior"],[1]]]},
  {"text":"Complete a consulta.","form":"code","code":"Eventos | {{filtro}} Total > 10","rows":[["{{filtro}}",["where","project"],[0]]],"memo":"Uma condição decide quais linhas permanecem.","comparison":"where filtra linhas. project escolhe colunas.","example":"`Eventos | where Total > 10`"},
  {"text":"Prepare um arquivo novo e salve seu conteúdo.","form":"order","options":["Salvar","Criar","Digitar","Excluir"],"correct":[1,2,0]},
  {"text":"Ana pode editar o pedido?","form":"decision","series":"permissoes","intro":"Ana só tem acesso de leitura.","correct":[1]},
  {"text":"Ana pode consultar o pedido?","form":"decision","series":"permissoes","intro":"Ana só tem acesso de leitura.","correct":[0]},
  {"text":"Avalie as afirmações sobre o valor 4.","form":"matrix","rows":[["É par.",["Sim","Não"],[0]],["É primo.",["Sim","Não"],[1]]]}
]
```

- Cada linha de `rows` contém um rótulo, uma lista de alternativas e uma lista de índices corretos. Em `code`, cada marcador no código precisa de uma linha. Em `dropdown`, sem `___`, a lista aparece após o rótulo. Os nomes legados `hotspot` e `match` também aceitam linhas.
- Em `order`, a sequência em `correct` determina o número de etapas. Cada ação aparece no máximo uma vez. Também é possível usar `rows` com a mesma lista de ações em cada etapa e um índice por etapa.
- Em `decision`, 0 significa Sim e 1 significa Não. Repita `series` para agrupar itens e informe o cenário em `intro`. A sequência segue a posição das questões no banco.
- Em `area`, prefira carregar a captura pelo editor, arrastar os retângulos e marcar as áreas corretas. Para gerar o JSON, use `image` com uma URL de dados base64 PNG, JPEG ou WebP, `options` com os nomes dos controles e `correct` com os índices corretos. Cada entrada em `regions` corresponde a uma opção e contém `[x, y, largura, altura]` em porcentagens desde o canto superior esquerdo. Não sobreponha áreas. Inclua distrações, descrição em `alt` e atribuição em `credit`. As imagens ficam no pacote e funcionam offline.
- Em CSV, XLSX e tabelas HTML, coloque o texto em **Enunciado** e o objeto JSON com os campos do formato na coluna **Estrutura**. Para imagens grandes, prefira JSON ou o editor. O limite é de 8 MB por banco e 3.000 questões.
- A conversão automática de documentos com perguntas convencionais é um fluxo separado. Ela não deduz regiões clicáveis de PDFs nem reconstrói interações ausentes do material.

## Revisão dos materiais

O catálogo aplica os ajustes em `app/formatos.py`. Os bancos de origem permanecem intactos. A comparação dos tipos da AI-103 (226) e AZ-104 (215) com os materiais locais não encontrou questões classificadas incorretamente como escolha simples ou múltipla. Na AI-103, os quatro agrupamentos de três decisões usam os identificadores da fonte. As listas de código preservam a sintaxe original nos dois idiomas.

As conversões de P18, A3, D5, G4, H6, S4, T17, T34, T35, T143 e T181 são adaptações editoriais. T201 recebeu uma ação extra de teste para distinguir o failover real. As questões autorais e os 239 itens do Exam-Prep da AB-100 não continham uma versão interativa anterior nos arquivos consultados.

As capturas [rg-access-control.png](../certificacoes/AZ-104/fontes/rg-access-control.png) e [rg-overview.png](../certificacoes/AZ-104/fontes/rg-overview.png) são da [documentação do Microsoft Azure](https://learn.microsoft.com/en-us/azure/role-based-access-control/check-access), Microsoft, [CC BY 4.0](https://github.com/MicrosoftDocs/azure-docs/blob/main/LICENSE). O RocketNeuro sobrepõe áreas de resposta às capturas originais.
