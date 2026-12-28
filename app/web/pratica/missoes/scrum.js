
builders.SFPC=()=>{
 const name=challenge?'Logística':'Loja',goal=challenge?'Permitir rastrear a entrega':'Concluir uma compra com Pix'
 const tickets=challenge?['Salvar código de rastreio','Exibir status ao cliente','Mudar ícone do mapa','Consultar rastreio no parceiro substituto']:['Gerar cobrança Pix','Confirmar pagamento','Reorganizar o rodapé','Validar pagamento pelo serviço alternativo']
 const ids=challenge?[34,35,36,37]:[12,13,14,15],load=challenge?[3,5,3,2]:[5,3,2,2],blocked=challenge?0:1
 const label=i=>'#'+ids[i]+' · '+tickets[i]
 const points=()=>load.reduce((n,v,i)=>n+(s['pick'+i]?v:0),0)
 const lane=(title,items)=>`<div class="lane"><strong>${title}</strong>${items.map(i=>`<div class="ticket">${esc(label(i))}<br><small>${load[i]} pts</small></div>`).join('')}</div>`
 const impediment=challenge?'O parceiro atual suspendeu o rastreio. O substituto também salva o código.':'O serviço de confirmação ficará fora do ar. O alternativo oferece a mesma validação.'
 const dod='Implementação concluída, testes de aceitação aprovados e integração verificada.'
 s.replace??=String(ids[2]);s.demo??='';s.action??=''
 return {guide:()=>s.pos===5&&s.presented?{tab:5,target:'action',how:'Registre uma <b>ação de melhoria</b>, um responsável e um prazo. Selecione <b>Registrar melhoria</b>.'}:null,icon:'boards',name,brief:'O parceiro de rastreamento saiu do ar. Ajuste o plano mantendo a Meta da Sprint.',challenge:`Meta da Sprint · ${goal}. Escolha os dois itens essenciais que cabem nos 8 pontos disponíveis. Ao surgir o impedimento, renegocie o escopo preservando a meta.`,
 criteria:'Valide o incremento pela Definição de Pronto. Apresente apenas itens prontos e registre uma melhoria de processo com responsável e prazo.',
 success:'Sprint inspecionada e experimento de melhoria registrado.',lesson:'Você preservou a Meta da Sprint, adaptou o plano com o Product Owner e separou a inspeção do produto da melhoria do processo. Pontos são uma convenção desta equipe.',
 steps:[
 step(0,'plan','Conhecer a meta','Leia a meta e abra o planejamento.','Confira o objetivo de compra com Pix e selecione <b>Iniciar planejamento</b>.','A Meta da Sprint explica por que a equipe está trabalhando.'),
 step(1,'pick0','Montar o Sprint Backlog','Selecione o trabalho necessário à meta com capacidade de 8 pontos.','Marque <b>#12 e #13</b>. Confirme em <b>Iniciar Sprint</b>.','A previsão é dos Developers. A capacidade ajuda a negociar o escopo, sem se tornar o objetivo.'),
 step(2,'daily','Inspecionar o progresso','Faça a Daily Scrum e identifique o impedimento.','Abra o quadro e selecione <b>Realizar Daily Scrum</b>.','Os Developers inspecionam o progresso em direção à meta e adaptam o plano.'),
 step(2,'replace','Adaptar o plano','Substitua o item impedido por uma rota que preserve a meta.','Troque <b>#13</b> por <b>#15</b> e confirme a renegociação com o Product Owner.','O escopo pode ser renegociado à medida que o time aprende mais, preservando a Meta da Sprint.'),
 step(3,'accept','Verificar o incremento','Execute os critérios da Definição de Pronto.','Execute <b>Testes de aceitação</b> e <b>Verificar integração</b>. Depois mova os itens para Pronto.','Um item que não atende à Definição de Pronto não integra o incremento.'),
 step(4,'demo','Inspecionar e melhorar','Demonstre os itens prontos e planeje uma melhoria para a próxima Sprint.','Informe <b>12, 15</b> na Sprint Review. Depois, na Retrospectiva, registre uma ação com responsável e prazo.','Na Review, inspecione o produto com as partes interessadas. Na retrospectiva, melhore a forma de trabalhar.')],
 pages:[
 ['Produto',()=>heading('Produto · '+name)+box('Meta da Sprint',goal)+box('Definição de Pronto',dod)+line('Capacidade estimada','8 pontos')+actions(primary('plan','Iniciar planejamento')),'book'],
 ['Planejamento',()=>heading('Sprint Planning')+note(goal)+(s.pos===1?ids.slice(0,3).map((_,i)=>toggle('pick'+i,label(i)+' · '+load[i]+' pts')).join('')+actions(primary('startSprint','Iniciar Sprint')):table(['Item','Pontos'],ids.slice(0,3).map((_,i)=>[label(i),load[i]])))],
 ['Quadro',()=>heading('Sprint 07')+(s.pos<2?note('Aguardando planejamento.'):
 `<div class="pair">${lane(s.pos>=5?'Pronto':'Em andamento',s.pos<4?[0,1]:[1-blocked,3])}${lane('Product Backlog',s.pos<4?[2]:[blocked,2])}</div>`+(s.pos===2?actions(primary('daily','Realizar Daily Scrum')):s.pos===3?note(impediment,'warn')+field('replace','Item a retirar da Sprint',ids.slice(0,3).map(String))+line('Adicionar',label(3))+actions(primary('adapt','Renegociar com Product Owner')):actions(btn('tab3','Ver incremento')))),'boards'],
 ['Incremento',()=>heading('Incremento')+note(dod)+(s.pos>=4?line('Implementação','Concluída')+line('Aceitação',s.accepted?'Aprovada':'Pendente')+line('Integração',s.integrated?'Verificada':'Pendente')+actions(btn('accept','Testes de aceitação'),btn('integrate','Verificar integração'),primary('done','Mover para Pronto')):note('Aguardando adaptação do plano.'))],
 ['Sprint Review',()=>heading('Sprint Review')+(s.pos<5?note('Confira o incremento.'):lane('Pronto',[1-blocked,3])+(s.presented?box('Feedback recebido','A jornada funciona. O próximo incremento pode incluir notificações.')+actions(btn('tab5','Retrospectiva')):field('demo','IDs a demonstrar, separados por vírgula')+actions(primary('present','Demonstrar incremento'))))],
 ['Retrospectiva',()=>heading('Sprint Retrospective')+(s.presented?note('O impedimento foi descoberto tarde. Planeje um experimento para antecipar esse risco.')+field('action','Ação de melhoria',null,'Ex. testar a dependência no planejamento')+field('responsible','Responsável')+field('deadline','Prazo')+actions(primary('finish','Registrar melhoria')):note('Conclua a Sprint Review.'))]],
 act(id){
  if(id==='plan'){if(!s.pos)advance(1,1);else openPage(1)}
  if(id==='startSprint'){
   if(points()>8)return fail('O conjunto supera os oito pontos disponíveis nesta equipe.')
   if(!s.pick0||!s.pick1)return fail('A jornada ainda não pode ser concluída pelo cliente.')
   advance(2,2,'Sprint iniciada com '+points()+' pontos.')
  }
  if(id==='daily')advance(3,2)
  if(id==='adapt'){
   if(+s.replace!==ids[blocked])return fail('Esse ajuste mantém a dependência indisponível ou remove trabalho necessário à meta.')
   advance(4,3,'Plano renegociado. A meta permanece a mesma.')
  }
  if(id==='accept')s.accepted=true
  if(id==='integrate')s.integrated=true
  if(id==='done'){
   if(!s.accepted||!s.integrated)return fail('A Definição de Pronto ainda não foi atendida.')
   advance(5,4)
  }
  if(id==='present'){
   const items=String(s.demo).split(',').map(x=>Number(x.trim().replace('#','')))
   if(items.length!==2||!items.includes(ids[1-blocked])||!items.includes(ids[3]))return fail('Inclua exatamente os itens concluídos do incremento.')
   s.presented=true;openPage(5)
  }
  if(id==='finish'){
   if([s.action,s.responsible,s.deadline].some(x=>!String(x||'').trim()))return fail('Faltam ação, responsável ou prazo para o experimento.')
   advance(6,5)
  }
 }}
}
