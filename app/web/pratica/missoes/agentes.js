
builders['AI-103']=()=>{
 const org=challenge?'Sol':'Mar',index=challenge?'garantias':'trocas',days=challenge?60:30
 const docs=[
 ['A','Mar','live',30,3,3],['B','Sol','live',60,2,2],['C',org,'draft',90,1,1],['D',org,'live',5,4,4]]
 const query={search:challenge?'GAR-8 garantia':'TRO-2 troca',vectorQueries:[{kind:'text',text:challenge?'garantia':'prazo de troca',fields:'contentVector'}],filter:`tenant eq '${org}'`,top:2}
 const filter=`tenant eq '${org}' and status eq 'live'`
 s.query??=JSON.stringify(query,null,2)
 const parse=()=>{try{return JSON.parse(s.query)}catch{return null}}
 function retrieve(){
  const q=parse()
  if(!q||typeof q.search!=='string'||typeof q.filter!=='string'||!Number.isInteger(q.top)||q.top<1||q.top>4)return null
  const predicates=q.filter.trim()?q.filter.trim().split(/\s+and\s+/i).map(s=>/^(tenant|status)\s+eq\s+'([^']+)'$/.exec(s.trim())):[]
  if(predicates.some(x=>!x))return null
  const vector=q.vectorQueries?.[0],hybrid=!!q.search.trim()&&vector?.kind==='text'&&vector?.fields==='contentVector'&&!!vector?.text
  const rows=docs.filter(d=>predicates.every(p=>d[p[1]==='tenant'?1:2]===p[2])).sort((a,b)=>a[4]-b[4]).slice(0,q.top)
  return {hybrid,rows,predicates}
 }
 const results=()=>table(['ID','Cliente','Estado','Prazo'],(retrieve()?.rows||[]).map(d=>d.slice(0,4)))
 return {icon:'target',name:'assistente-'+index,brief:'A garantia exibida para Sol usa uma minuta interna. Recupere apenas os documentos autorizados.',challenge:`Ajuste o índice ${index} para o cliente ${org}. Reproduza o incidente no playground e examine as fontes.`,criteria:`Mantenha a consulta híbrida, top 2 e apenas documentos live do tenant ${org}. Confira se a resposta cita ${days} dias e promova a versão avaliada.`,
 success:'Agente publicado com as fontes verificadas.',lesson:'Você separou qualidade de ranking, autorização, vigência da fonte e fidelidade da resposta. Em produção o servidor deve impor o filtro de tenant.',
 steps:[
 step(1,'ask','Reproduzir o incidente','Teste a pergunta do cliente Mar.','No <b>Playground</b>, use <b>Run</b> e confira o prazo citado.','Uma resposta fluente pode estar ancorada numa versão incorreta.'),
 step(2,'trace','Identificar a fonte','Inspecione a origem da citação.','Em <b>Tracing</b>, abra <b>Retrieve documents</b>. Compare o status da fonte C com a política publicada.','O rastreamento mostra os documentos que chegaram ao contexto antes da geração.'),
 step(3,'index0','Abrir o índice','Encontre o índice usado nas trocas.','Selecione o índice <b>trocas</b> para abrir o Search explorer.','Os filtros dependem de campos filtráveis no índice certo.'),
 step(4,'query','Restringir a busca','Recupere os dois documentos publicados do cliente, mantendo texto e vetor.','Em <b>filter</b>, troque o valor por <b>'+filter+'</b>. Mantenha search, vectorQueries e top. Clique em <b>Search</b>.','Combinar palavras e vetores ajuda a recuperar trechos. O filtro restringe o conjunto elegível.'),
 step(5,'evaluate','Avaliar a resposta','Compare citação, prazo e escopo nos testes.','Abra <b>Evaluation</b> e execute <b>Run evaluation</b>. Confira se a citação principal traz 30 dias.','Valide o conjunto recuperado, inclusive os itens que não aparecem na resposta final.'),
 step(5,'publish','Publicar a versão','Promova a configuração aprovada.','Selecione <b>Publish</b> após revisar os resultados.','Uma versão avaliada pode ser rastreada até o filtro que produziu a resposta.')],
 pages:[
 ['Overview',()=>heading('Agents')+box('Atendimento · versão 12',`Cliente ${org} · índice ${index} · política publicada de ${days} dias. O piloto retornou 90 dias.`)+line('Modelo','chat-prod')+line('Ferramenta','Azure AI Search')+actions(btn('tab1','Open playground'))],
 ['Playground',()=>heading('Agent playground')+box('Usuário',`Qual o prazo de ${challenge?'garantia':'troca'} para ${org}?`)+(s.pos?box('Agente',s.pos>=5?`${days} dias [${challenge?'B':'A'}]`:'90 dias [C]'):'')+actions(primary('ask','Run'),btn('tab2','Tracing'))],
 ['Tracing',()=>heading('Tracing')+(s.pos?choose('trace','Retrieve documents','Trace #90 · 183 ms')+(s.pos>=2?pre(`query → ${index}\nsource → C\nstatus → draft\ntenant → ${org}\nanswer → 90 dias`)+btn('tab3','Open indexes','link'):''):note('Aguardando uma execução.'))],
 ['Indexes',()=>heading('Azure AI Search')+['trocas','garantias','catalogo'].map((x,i)=>choose('index'+i,x,'4 docs')).join('')],
 ['Search explorer',()=>heading('Search explorer')+(s.pos<3?note('Selecione o índice após inspecionar a consulta.'):line('Index',index)+line('Filterable','tenant, status')+note(`Sessão do servidor · ${org}. Apenas status live. Use condições OData com eq e and.`)+code('query','Query JSON')+actions(primary('search','Search'))+(s.searched?results():'')+(s.pos>=4?actions(btn('tab5','Evaluation')):''))],
 ['Evaluation',()=>heading('Evaluation')+(s.pos<4?note('Aguardando uma consulta válida.'):results()+actions(primary('evaluate','Run evaluation'))+(s.pos>=5?box('3 / 3 · Passed',`Prazo ${days} dias · fonte ${challenge?'B':'A'} · isolamento OK`)+actions(primary('publish','Publish')):''))]],
 invalidate:{query:3},invalidateState(){s.searched=false},
 act(id){
  if(id==='ask'){if(!s.pos)advance(1,1);else openPage(2)}
  else if(id==='trace'){if(s.pos===1)advance(2,2);else openPage(3)}
  else if(id.startsWith('index')){
   if(s.pos<2)return fail('Inspecione a origem da resposta antes de alterar o índice.')
   if(['trocas','garantias','catalogo'][+id.at(-1)]!==index)return fail('O trace aponta para outro índice.')
   if(s.pos===2)advance(3,4);else openPage(4)
  }else if(id==='search'){
   const r=retrieve()
   s.searched=!!r
   if(!r)return fail('Confira o JSON e a sintaxe do filtro. Este simulador aceita comparações eq unidas por and.')
   if(!r.hybrid)return fail('Falta a consulta textual ou a consulta vetorial em contentVector.')
   if(r.rows.some(d=>d[1]!==org))return fail('O conjunto retornou dados de outro cliente.')
   if(r.rows.some(d=>d[2]!=='live'))return fail('Um documento em rascunho continua elegível.')
   if(parse().top!==2||r.rows.length!==2||r.predicates.length!==2)return fail('São necessários dois resultados e os dois filtros de publicação e cliente.')
   advance(4,4,'Consulta validada. Confira os documentos recuperados.')
  }else if(id==='evaluate'){
   if(retrieve()?.rows[0]?.[3]!==days)return fail('A citação principal não sustenta o prazo esperado.')
   advance(5,5)
  }else if(id==='publish')advance(6,5)
 }}
}
builders['AB-100']=()=>{
 const cutoff=challenge?1200:500,person=challenge?'Diretoria':'Supervisão',order=challenge?'RV-89':'RV-42'
 const condition=()=>`${s.attribute} ${s.operator} ${s.limit}`
 s.attribute??='Valor';s.operator??=challenge?'>':'>=';s.limit??=String(cutoff);s.to??='Solicitante';s.key??='Execução'
 const approved=x=>s.attribute==='Valor'&&(s.operator==='>'?x>Number(s.limit):x>=Number(s.limit))
 const values=[cutoff-0.01,cutoff,cutoff+0.01]
 const evalRows=()=>values.map(v=>[v.toFixed(2),approved(v)?'Aprovação':'Automático',(challenge?v>=cutoff:v>cutoff)?'Aprovação':'Automático'])
 const req=`${person} aprova valores ${challenge?'a partir de':'acima de'} R$ ${cutoff}. Os demais são automáticos. Bloqueie pagamentos sem aprovação e deduplique por solicitação.`
 return {icon:'pipe',name:'Reembolsos',brief:'Uma nova alçada inclui o próprio limite. Corrija o fluxo antes de ativá-lo.',challenge:req,criteria:`Abra o fluxo Reembolsos. Teste os limites, trate a recusa e simule uma segunda entrega de ${order} sem duplicar a baixa. Ative o fluxo.`,
 success:'Fluxo ativo. Uma solicitação, um pagamento.',lesson:'Você separou a interpretação do agente da decisão financeira, testou a fronteira da alçada e impediu um efeito duplicado.',
 steps:[
 step(0,'flow','Abrir o fluxo','Encontre o fluxo de reembolsos.','Abra <b>Reembolsos</b> em My flows.','Abra a automação certa e confira o ambiente antes de publicar.'),
 step(1,'save','Configurar a aprovação','Garanta aprovação da Supervisão e pagamento somente na saída autorizada.','Em <b>If yes</b>, atribua a aprovação à <b>Supervisão</b>. Ative o bloqueio em caso de recusa e salve o rascunho.','Enviar o pedido de aprovação não garante o aceite. O fluxo precisa aguardar e verificar o resultado.'),
 step(2,'test','Testar valores de fronteira','Teste os valores nos dois lados do limite e o próprio limite.','Use <b>Test</b> e inspecione a linha de R$ 500. Compare a rota real com a esperada.','Uma diferença de um centavo muda a rota quando o operador é estrito.'),
 step(1,'operator','Corrigir a condição','Aplique a regra de valor estritamente superior a R$ 500.','Escolha <b>Valor &gt; 500</b> e selecione <b>Salvar e testar</b>.','O valor igual ao limite segue o ramo automático desta política.'),
 step(3,'key','Evitar pagamento duplicado','Impeça que uma repetição cause uma segunda transferência.','Escolha <b>Solicitação</b> como chave estável e clique em <b>Reenviar evento</b>.','Um novo ID de execução representa outra tentativa da mesma operação.'),
 step(4,'enable','Ativar a automação','Confira a evidência e habilite a versão.','Confira os testes e clique em <b>Turn on</b>.','A ativação exige evidência de aprovação, recusa e repetição.')],
 pages:[
 ['My flows',()=>heading('My flows')+note(req)+choose('flow','Reembolsos',s.complete?'On':'Draft')+choose('other','Pesquisa de satisfação','On')],
 ['Designer',()=>heading('Flow designer')+(!s.pos?note('Abra um fluxo.'):
 `<div class="flow"><strong>When a request is received</strong><p>${order} · Valor em BRL</p></div>
 <div class="flow"><strong>Condition</strong><div class="pair">${field('attribute','Campo',['Valor','Quantidade'])}${field('operator','Operador',['>','>='])}</div>${field('limit','Limite')}</div>
 <div class="pair"><div class="flow"><b class="green">If yes</b><p>Start and wait for an approval</p>${field('to','Assigned to',['Solicitante','Supervisão','Diretoria'])}${toggle('block','Bloquear se recusado')}</div><div class="flow"><b class="red">If no</b><p>Processar automaticamente</p></div></div>`+actions(primary('save',s.pos>=3?'Salvar e testar':'Save'))),'pipe'],
 ['Test',()=>heading('Test flow')+note(req)+(s.pos>=2?line('Condition',condition())+actions(primary('test','Test'))+(s.pos>=3?table(['R$','Obtido','Esperado'],evalRows())+actions(btn('tab1','Editar condição'),s.pos>=4?btn('tab3','Run history'):''):''):note('Salve o fluxo primeiro.'))],
 ['Run history',()=>heading('Run history')+(s.pos<4?note('Há verificações de condição pendentes.'):table(['Solicitação','Execução','Status'],[[order,'RUN-1','Pago'],[order,'RUN-2','Reenvio']])+field('key','Chave única do pagamento',['Execução','Solicitação','Valor'])+actions(primary('replay','Reenviar evento'))+(s.replayed?note(s.key==='Solicitação'?'Chave já processada · 1 pagamento':'Duplicidade ou colisão entre solicitações.','warn'):'')).toString()],
 ['Details',()=>heading('Flow details')+line('Status',s.complete?'On':'Draft')+(s.pos<5?note('Valide limites e repetição.'):line('Aprovação',person)+line('Teste de recusa','Sem pagamento')+line('Teste de repetição','Uma baixa')+actions(primary('enable','Turn on')))]],
 invalidate:{to:1,block:1,attribute:3,limit:3,operator:3,key:4},invalidateState(){s.replayed=false},
 act(id){
  if(id==='other')return fail('O gatilho deste fluxo trata pesquisas, sem dados de pagamento.')
  if(id==='flow'){if(!s.pos)advance(1,1);else openPage(1)}
  if(id==='save'){
   if(s.to!==person||!s.block)return fail('Confira o aprovador e o que ocorre quando o pedido é recusado.')
   if(s.pos<3)return advance(2,2)
   if(evalRows().some(r=>r[1]!==r[2])||Number(s.limit)!==cutoff){openPage(2);return fail('O teste de fronteira diverge da regra de negócio.')}
   advance(4,2,'Condição e recusa validadas.')
  }
  if(id==='test'){if(s.pos<4)advance(3,2)}
  if(id==='replay'){
   s.replayed=true
   if(s.key!=='Solicitação')return fail('A chave deve sobreviver a novas execuções sem confundir dois pedidos de mesmo valor.')
   advance(5,4,'Repetição detectada sem segunda baixa.')
  }
  if(id==='enable')advance(6,4)
 }}
}
