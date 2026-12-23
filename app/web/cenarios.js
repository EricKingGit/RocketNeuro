// Casos de prática autorais. Somente conteúdo local do RocketNeuro pode apontar para links.
const courseware=(()=>{
 const f=(name,answer,...rest)=>({name,answer,options:[answer,...rest]});
 const t=(name,path,goal,fields,clue,meaning,memo,practice,doc)=>({name,path,goal,fields,clue,meaning,memo,practice,url:'https://learn.microsoft.com/pt-br/'+doc});
 const pair=(id,title,intro,...steps)=>({id,title,intro,steps,origin:'RocketNeuro · Cenário autoral'});
 return {
  'AB-100':[
   pair('approval','Aprovar reembolsos com controle humano','A equipe de atendimento usa um agente para interpretar solicitações. O sistema financeiro precisa impedir pagamentos duplicados e registrar quem aprovou cada exceção.',
    t('Separar decisão e execução','Desenho do fluxo / Power Automate','O texto do cliente varia. Acima de R$ 500, o supervisor deve aprovar. Defina a divisão de responsabilidades entre agente e fluxo.',
     [f('Interpretar o relato','Agente','Comparação numérica','Aprovação manual de todo texto'),f('Avaliar o limite','Condição no fluxo','Opinião do modelo','Sorteio'),f('Valor de R$ 500,01','Aguardar aprovação humana','Pagar imediatamente','Arquivar a solicitação')],
     'above the limit','O limiar é uma regra fixa. A interpretação do texto pode usar IA.','O agente interpreta. O fluxo aplica o limite.','Simule R$ 500 e R$ 500,01. Compare o ramo escolhido e confira se o segundo aguarda o supervisor.','power-automate/modern-approvals'),
    t('Prevenir duplicidade','Processamento / Controle de estado','A solicitação RE-42 foi aprovada. A confirmação do pagamento demorou e o mesmo pedido chegou outra vez. O serviço financeiro permite consultar a situação pela chave de negócio.',
     [f('Chave para as tentativas','RE-42','Data e hora da execução','Um novo GUID por tentativa'),f('Após um timeout','Consultar a operação existente','Emitir novo pagamento','Marcar como recusado'),f('Registro de auditoria','Decisão, responsável e correlação','Somente texto livre','Apenas custo do modelo')],
     'same request retried','O reenvio representa a mesma intenção de pagamento.','Uma intenção, uma chave estável.','Confirme a decisão antes da escrita e use um destino que imponha unicidade ou idempotência. Teste a repetição da mesma chave com resposta atrasada.','credentials/certifications/resources/study-guides/ab-100')),
   pair('alm','Promover uma solução para produção','O time mantém um agente em Power Platform. Ele deve passar por desenvolvimento, homologação e produção com configurações próprias de cada ambiente.',
    t('Escolher o artefato','Power Platform / Soluções','A equipe vai editar a origem no ambiente de desenvolvimento. Os demais ambientes recebem um artefato de compilação controlado.',
     [f('Desenvolvimento','Não gerenciada','Gerenciada'),f('Homologação','Gerenciada','Não gerenciada'),f('Produção','Gerenciada','Não gerenciada')],
     'build artifact','Separe a origem editável do artefato que segue para os demais ambientes.','Edite a origem e promova o pacote gerenciado.','Confira o tipo da solução em cada ambiente. Use controle de versão para a origem e promova o artefato homologado.','power-platform/alm/solution-concepts-alm'),
    t('Controlar conectores','Centro de administração / Políticas de dados','O agente deve combinar Dataverse e SharePoint corporativos. Um conector social permitido para usos pessoais deve ficar isolado dos dados comerciais.',
     [f('Dataverse','Comercial','Não comercial'),f('SharePoint','Comercial','Não comercial'),f('Conector social','Não comercial','Comercial')],
     'keep business data separate','Conectores que precisam compartilhar dados ficam no mesmo grupo permitido.','Agrupe o que coopera, separe o que não pode trocar dados.','Em ambiente de teste, verifique as políticas aplicáveis. Teste o fluxo corporativo e confirme a restrição ao usar um conector do outro grupo.','power-platform/admin/wp-data-loss-prevention'))
  ],
  'AI-103':[
   pair('search','Recuperar documentos por código e significado','Uma central usa Azure AI Search. O índice deve encontrar o código de um produto e também descrições que usam palavras diferentes das usadas na pergunta.',
    t('Desenhar o índice','Azure AI Search / Índice','Use docId como identificador único de texto. O campo body recebe pesquisa textual e o campo category restringe o conjunto antes da recuperação.',
     [f('Campo chave','docId','body','category'),f('Atributo de body','searchable','sortable','key'),f('Atributo de category','filterable','retrievable','sortable')],
     'filter by category','Filtrar por um valor exato e analisar texto são operações diferentes.','Searchable busca texto. Filterable restringe o conjunto.','Teste dois documentos com a mesma palavra e categorias diferentes. Verifique se o filtro mantém apenas a categoria solicitada.','azure/search/search-how-to-create-search-index'),
    t('Montar a consulta','Azure AI Search / Search Explorer','Preserve correspondências literais por SKU e conceituais por vetor em uma única requisição. Identifique a fusão que o serviço usa antes de um eventual reranqueamento semântico.',
     [f('Consulta lexical','search','select','count'),f('Consulta vetorial','vectorQueries','facets','orderby'),f('Fusão das listas','RRF','Somente BM25','Média das distâncias')],
     'keyword and vector','Execute a pesquisa lexical e vetorial na mesma consulta.','A pesquisa híbrida combina posições com RRF.','Compare os resultados da consulta textual, vetorial e híbrida. Valide se um código literal e uma paráfrase retornam o documento certo.','azure/search/hybrid-search-overview')),
   pair('invoice','Extrair dados de faturas e tratar incerteza','O financeiro recebe PDFs de fornecedores diferentes. A equipe precisa extrair valores estruturados e encaminhar casos incertos para uma fila humana.',
    t('Selecionar o modelo','Document Intelligence / Análise','As faturas seguem formatos comerciais comuns. Use um modelo pronto especializado em faturas e recupere o identificador e o total da fatura, não o saldo em aberto.',
     [f('Modelo','prebuilt-invoice','prebuilt-read','prebuilt-receipt'),f('Identificador','InvoiceId','CustomerId','VendorName'),f('Valor total','InvoiceTotal','AmountDue','SubTotal')],
     'total invoice amount','O total da fatura e o saldo a pagar podem divergir.','InvoiceTotal é o total. AmountDue é o que falta pagar.','Compare a saída estruturada com um documento de teste que tenha pagamento parcial. Confira o identificador e o total.','azure/ai-services/document-intelligence/prebuilt/invoice'),
    t('Aplicar o critério de revisão','Fila de validação / Regra interna','A política fictícia exige revisão de todo campo crítico com confiança inferior a 0,90. A fatura A marcou 0,89 no total. B marcou exatamente 0,90. Os demais campos foram aceitos.',
     [f('Fatura A','Revisão humana','Seguir fluxo'),f('Fatura B','Seguir fluxo','Revisão humana'),f('Tipo do limiar','Regra interna','Garantia do Azure')],
     'below the threshold','Um limite definido pela equipe precisa ser testado na fronteira.','Abaixo exclui o próprio limite. Confiança não garante exatidão.','Compare saídas com dados rotulados e ajuste o limite conforme os erros e o custo de revisão. O valor 0,90 é exclusivo deste cenário.','azure/ai-services/document-intelligence/prebuilt/invoice'))
  ]
 }
})();
