
// Exercícios locais. Créditos e textos MIT completos na seção Sobre e nos pacotes.
Object.assign(courseware, (()=>{
 function task(name,goal,meaning,practice,...rows){
  const fields=rows.map(([name,answer,...other])=>({name,answer,options:[answer,...other]}))
  return {name,path:'Atlas / '+name,goal,clue:fields.map(f=>f.name).join(' + '),meaning,memo:practice,practice,fields}
 }
 function lab(title,intro,origin,...steps){return [{id:'atlas01',title,intro,origin,steps}]}
 return {
 'AZ-305':lab('Recuperar o portal de pedidos','O portal pode perder dez minutos de pedidos e precisa voltar em uma hora. Traduza o acordo em uma estratégia de recuperação.','Adaptação de Azure Cert Prep · A9, A10, A11',
 task('Metas de continuidade','A falha aconteceu às 14h. Escolha o ponto de recuperação mais antigo aceitável e o prazo máximo de retomada.','Subtraia o RPO do instante da falha e acrescente o RTO para achar o limite de retomada.','Repita o cálculo para uma falha às 18h.',
 ['Dados recuperados até','13h50','13h00','13h30'],['Volta até','15h00','14h10','16h00']),
 task('Ensaio de recuperação','A equipe exige cópias síncronas entre zonas da região e uma prova de que o serviço pode ser recuperado de uma exclusão lógica.','Redundância de zona trata falhas físicas. Uma cópia histórica testada permite voltar no tempo.','Verifique o último pedido e o tempo até a primeira compra bem-sucedida.',
 ['Armazenamento','ZRS','LRS','GRS sem zonas'],['Evidência','Restaurar backup isolado e medir','Ler o SLA do fornecedor','Contar zonas'])),
 'AZ-400':lab('Do backlog à entrega','A equipe mantém código no GitHub e requisitos no Azure Boards. Planeje como acompanhar cada mudança e identificar uma fila lenta.','Adaptação de Azure Cert Prep · D1, D2, D5',
 task('Revisão da mudança','Vincule uma mudança ao requisito e exija revisão antes de integrar a branch curta à main.','O vínculo registra a intenção e uma política de branch faz cumprir a revisão.','Identifique onde localizar a aprovação depois do merge.',
 ['Rastreabilidade','Item do Boards ligado ao PR','Nome do runner','Contagem de commits'],['Integração','PR com revisão obrigatória','Commit direto','Etiqueta opcional']),
 task('Indicadores de entrega','A entrega ocorreu sexta às 15h e o commit na quarta às 15h da mesma semana. Houve quatro implantações na semana, uma delas causou falha.','A duração entre commit e entrega é medida em horas corridas. Divida as mudanças com falha pelo total.','Compare com uma semana com oito implantações e uma falha.',
 ['Lead time','48 horas','24 horas','72 horas'],['Taxa de falhas','25%','4%','75%'])),
 'AZ-401':lab('Triagem assistida no Azure Boards','Uma equipe recebe um defeito no fluxo de compras. O Copilot pode analisar o backlog e propor uma correção sujeita a revisão.','Adaptação de Microsoft Learning · G1, G6, G14',
 task('Análise do backlog','Permita consultar itens do projeto sem modificá-los. Peça uma síntese que permita conferir as fontes.','A análise só exige leitura. Os IDs permitem voltar ao registro original.','Liste os campos necessários para comparar dois relatos de defeito.',
 ['Permissão na triagem','Leitura no projeto','Administrador global','Escrita em todos os projetos'],['Evidência','IDs dos itens e critérios','Resumo sem referências','Apenas total de itens']),
 task('Encaminhar uma proposta','Depois de aprovada a tarefa, delegue uma correção isolada e assegure que a main só mude após testes e autorização humana.','A proposta fica separada do aceite. As regras do repositório controlam a entrada na main.','Defina o resultado esperado de um teste de regressão.',
 ['Entrega do agente','PR vinculado ao bug','Push direto na main','Fechar o bug sem alteração'],['Regra de integração','CI e revisor obrigatório','Autoaprovação do agente','Notificação por email'])),
 'GH-900':lab('Corrigir a calculadora','A operação de subtração retorna 13 ao receber 10 e 3. Organize o relato e a correção no GitHub.','Adaptação de gh900-practice · H6, H7, H8',
 task('Registrar o defeito','Registre o erro como bug, atribua a você mesmo e associe a correção à versão 1.0.','Labels classificam, assignees indicam responsáveis e milestones agrupam entregas.','Escreva os passos que reproduzem o erro e o resultado esperado.',
 ['Registro','Issue com label bug','Release','Gist'],['Responsável','Assignee','Milestone','Tag'],['Versão planejada','Milestone','Watch','Fork']),
 task('Propor a correção','Envie a correção para revisão e inclua o valor esperado no teste automatizado de subtração.','Um PR torna a mudança revisável. A verificação precisa comparar o valor calculado com a diferença.','Vincule o PR à issue e confira a execução do GitHub Actions.',
 ['Resultado esperado','7','13','-7'],['Revisão','Pull request','Push direto em main','Criar uma tag'])),
 'SFPC':lab('Replanejar uma Sprint','Durante uma Sprint, a equipe percebe um impedimento e precisa ajustar o plano de entrega.','RocketNeuro · S5, S7, S8, S9, S10',
 task('Replanejamento diário','O objetivo continua válido. Quem adapta o plano de execução e em qual evento diário inspeciona o progresso?','Os Developers ajustam seu plano para atingir a Meta da Sprint.','Diferencie o objetivo da Sprint das tarefas para alcançá-lo.',
 ['Responsáveis','Developers','Patrocinador','Cliente'],['Evento','Daily Scrum','Sprint Review','Retrospectiva']),
 task('Inspeção e aprendizado','O time quer discutir com clientes o resultado pronto e depois ajustar internamente o modo de trabalho.','A Review trata do produto. A retrospectiva procura melhorias no trabalho do time.','Descreva uma ação de melhoria para a próxima Sprint.',
 ['Produto','Sprint Review','Sprint Planning','Daily Scrum'],['Processo','Sprint Retrospective','Sprint Review','Refinamento']))
 }
})())
