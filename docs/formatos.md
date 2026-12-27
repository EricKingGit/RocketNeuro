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

## Dados para importar

### Para lembrar

Ligue a pista que muda a decisão ao conceito. Se duas alternativas parecem servir, indique o que distingue uma da outra. Um exemplo curto ajuda a reconhecer a mesma regra com outros nomes. Evite repetir a explicação ou propor uma tarefa sobre o tema inteiro.

| CSV, XLSX ou tabela HTML | JSON | Uso |
|---|---|---|
| Dica | `memo` | Associação principal |
| Comparação | `comparison` | Diferença entre alternativas |
| Exemplo | `example` | Aplicação ou código entre crases |

Os três campos são opcionais e juntos comportam até 1.000 caracteres, contando quebras de linha. Ao importar dados prontos, o editor reúne as partes em um único lembrete editável, salvo como `memo` nos pacotes v1 e v2. Sem texto próprio, a revisão tenta mostrar uma associação local baseada nas pistas e no gabarito, por exemplo uma sequência em ordem ou um código preenchido. Essa associação acompanha mudanças no gabarito e não altera o pacote. Sem informação suficiente, o cartão pode ficar sem lembrete.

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
