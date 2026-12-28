
builders['AZ-104']=()=>{
 const group=challenge?'rg-faturas':'rg-vendas',team=challenge?'Financeiro':'Auditoria',account=challenge?'stcontas':'stvendas'
 const res=account+'/relatorios',role=challenge?'Storage Blob Data Reader':'Reader'
 const scope=challenge?res:group
 const options=['Reader','Contributor','Storage Blob Data Reader','Storage Blob Data Contributor','Owner']
 const resources=['Produção',group,account,res,'rg-interno']
 const targets=['Configuração de VM', 'Baixar relatório','Alterar relatório','Editar VM','Consultar rg-interno']
 const yes=challenge?[false,true,false,false,false]:[true,false,false,false,false]
 s.scope??=group;s.role??='Contributor';s.member??='Operações'
 function effective(){
  const all=s.scope==='Produção',mgmt=['Owner','Reader','Contributor'].includes(s.role)
  const vm=mgmt&&(all||s.scope===group),blob=!mgmt&&s.scope!=='rg-interno'
  return s.member!==team?targets.map(()=>false):[vm,blob,blob&&s.role==='Storage Blob Data Contributor',vm&&s.role!=='Reader',mgmt&&(all||s.scope==='rg-interno')]
 }
 const detail=()=>line('Escopo',s.scope)+line('Função',s.role)+line('Grupo',s.member)
 return {name:group,icon:'shield',brief:'Libere somente a leitura de relatórios financeiros, sem ampliar acesso ao restante da conta.',
 challenge:`Conceda a ${team} acesso de leitura aos blobs apenas em ${res}. Use a identidade do grupo, sem chaves.`,criteria:'Verifique a negativa inicial, use o escopo mínimo e comprove que o grupo não pode escrever nem inspecionar as VMs. Faça a conferência final.',
 success:`${team} recebeu somente o acesso solicitado.`,lesson:'Você avaliou a herança de RBAC, separou o acesso ao recurso do acesso aos dados e verificou permissões negativas.',
 steps:[
 step(1,'probe','Verificar o acesso inicial','Confirme a falha de leitura da Auditoria.','Em <b>Check access</b>, teste o acesso inicial da Auditoria.','Um teste negativo antes da mudança ajuda a comprovar seu efeito.'),
 step(0,'resource1','Localizar o escopo','Abra o grupo que contém todas as VMs de vendas.','Abra <b>rg-vendas</b> na lista de recursos. Ele contém as VMs atuais e futuras.','Uma atribuição acima do grupo também alcançaria recursos fora do pedido.'),
 step(2,'add','Iniciar a atribuição','Crie uma atribuição pelo controle de acesso do grupo.','Em <b>Access control (IAM)</b>, selecione <b>+ Add role assignment</b>.','Escolher o recurso antes da atribuição determina até onde o acesso se propaga.'),
 step(3,'role','Aplicar acesso mínimo','Conceda ao grupo Auditoria somente a leitura das configurações.','Escolha <b>Reader</b>, selecione <b>Auditoria</b> em Members e confirme em <b>Review + assign</b>.','Reader permite consultar configurações. O conteúdo dos blobs requer funções de dados.'),
 step(1,'probe','Testar as permissões','Verifique o acesso efetivo após a alteração.','Clique em <b>Check access</b>. Confira se a leitura das VMs passou e se os demais testes continuam negados.','Uma autorização ampla pode resolver o chamado e ainda criar exposição desnecessária.'),
 step(4,'finish','Conferir a evidência','Registre o escopo e os testes aprovados.','Confira a atribuição e selecione <b>Encerrar chamado</b>.','A evidência reúne principal, função, escopo e permissões observadas.')],
 pages:[
 ['All resources',()=>heading('All resources')+note(`Chamado #314 · ${team} precisa ${challenge?'ler os blobs apenas do contêiner relatorios.':'consultar as configurações de todos os recursos de rg-vendas, sem acesso a dados ou escrita.'}`)+resources.map((v,i)=>choose('resource'+i,v,['Subscription','Resource group','Storage account','Container','Resource group'][i],s.pos>=2&&s.scope===v)).join(''),'overview'],
 ['Check access',()=>heading('Check access')+line('Grupo',team)+line('Identidade','Microsoft Entra ID')+actions(primary('probe','Check access'))+(s.probed?table(['Operação','Esperado','Efetivo'],targets.map((t,i)=>[t,yes[i]?'Permitir':'Negar',s.assigned&&effective()[i]?'Permitido':'Negado'])):'')+(s.assigned?btn('manage','Revisar atribuição','link'):'')+(s.pos===5?actions(btn('tab4','Ver evidências')):''),'target'],
 ['Access control (IAM)',()=>heading('Access control (IAM)')+line('Escopo',s.pos>=2?s.scope:'Selecione um recurso')+actions(primary('add',s.assigned?'Substituir atribuição':'+ Add role assignment'))+(s.assigned?box('Role assignments',detail()):note('Nenhuma atribuição direta neste exercício.')),'shield'],
 ['Add role assignment',()=>heading('Add role assignment')+(s.pos<3?note('Abra uma atribuição no IAM do recurso.'):line('Scope',s.scope)+field('role','Role',options)+field('member','Members',['Operações','Auditoria','Financeiro'])+actions(btn('tab0','Change scope'),primary('assign','Review + assign'))),'plus'],
 ['Activity log',()=>heading('Activity log')+(s.assigned?box('Role assignment · Succeeded',detail()):note('Ainda não há alterações.'))+(s.pos>=5?note('Cinco verificações de acesso aprovadas.','pass')+actions(primary('finish','Encerrar chamado')):''),'file']],
 invalidate:{role:3,member:3},invalidateState(){s.assigned=false;s.probed=false},
 act(id){
  if(id==='probe'){
   s.probed=true
   if(!s.pos)return advance(1,1,'A leitura necessária foi negada. Investigue o escopo.')
   if(!s.assigned)return fail('O grupo ainda não tem uma atribuição aplicável.')
   if(s.member!==team)return fail('A atribuição foi feita para outro grupo. Revise Members.')
   if(s.scope!==scope)return fail('O escopo não corresponde ao limite solicitado. Volte à lista de recursos e substitua a atribuição.')
   if(s.role!==role)return fail('Compare as operações negadas e permitidas. Revise a função e substitua a atribuição.')
   advance(5,1,'Os acessos permitidos e negados correspondem ao pedido.')
  }else if(id.startsWith('resource')){
   if(!s.pos)return fail('Registre primeiro a situação inicial em Check access.')
   s.scope=resources[+id.slice(8)];s.probed=s.assigned=false;advance(2,2)
  }else if(id==='add')advance(3,3)
  else if(id==='manage')openPage(2)
  else if(id==='assign'){s.assigned=true;s.probed=false;advance(4,1,'Atribuição aplicada no ambiente de teste.')}
  else if(id==='finish')advance(6,4)
 }}
}
builders['AZ-305']=()=>{
 const vm=challenge?'vm-pagamentos':'vm-pedidos',rpo=challenge?5:10,rto=challenge?25:30
 const points=[['Latest processed',8,14],['Latest',2,22],['Latest app-consistent',18,12]]
 s.vm??='';s.point??=points[2][0];s.net??='vnet-prod'
 const point=()=>points.find(p=>p[0]===s.point)||points[2]
 const times=()=>line('Última transação recuperada','13:'+String(60-point()[1]).padStart(2,'0'))+line('Primeira resposta válida','14:'+String(point()[2]).padStart(2,'0'))
 return {icon:'pipe',name:'vault-sul',brief:'Recupere o serviço de pagamentos com perda máxima de cinco minutos.',challenge:`Simule a recuperação de ${vm} às 14h em uma rede isolada. Limites de perda e retomada de ${rpo} e ${rto} minutos.`,criteria:'Entre as opções válidas priorize a retomada mais rápida. Teste a aplicação, registre os tempos e limpe os recursos temporários.',
 success:'Ensaio encerrado e rede de produção preservada.',lesson:'Você escolheu um ponto a partir do RPO e do RTO, confirmou a recuperação da aplicação e removeu a réplica temporária.',
 steps:[
 step(1,'vm0','Abrir o item replicado','Localize a VM de pedidos no cofre de recuperação.','Em <b>Replicated items</b>, abra <b>vm-pedidos</b>.','O ensaio deve usar o item que já replica para o destino.'),
 step(2,'drill','Iniciar o ensaio','Teste a réplica sem interromper a produção.','Escolha <b>Test failover</b>. A opção Failover atende a uma recuperação real.','Uma simulação isolada permite validar o plano sem trocar o ambiente ativo.'),
 step(3,'point','Dimensionar a recuperação','Atenda aos limites com a menor indisponibilidade possível.','Compare as estimativas. Selecione <b>Latest processed</b>, use <b>vnet-dr-test</b> e confirme em <b>OK</b>.','Processar alterações mais recentes pode reduzir a perda de dados e aumentar o tempo de recuperação.'),
 step(4,'health','Validar a aplicação','Verifique a resposta do serviço restaurado.','Execute <b>Test application</b> para testar a réplica, além de verificar o estado da VM.','Uma VM em execução não garante que o serviço já responda.'),
 step(4,'loss','Medir perda e retomada','Calcule a perda e o intervalo até a recuperação.','Use 14h como referência. Preencha a diferença até a última transação e o tempo até a primeira resposta, em minutos. Salve o relatório.','O RPO olha para os dados anteriores à falha. O RTO mede a retomada posterior.'),
 step(2,'cleanup','Remover a réplica de teste','Finalize o ensaio e remova a cópia temporária.','Selecione <b>Cleanup test failover</b> e confirme a remoção.','Limpar os recursos conclui o teste sem desfazer a proteção da origem.')],
 pages:[
 ['Overview',()=>heading('Recovery Services vault')+box('Plano de continuidade',`${vm} · Incidente às 14h. Perda máxima de ${rpo} min e retorno em até ${rto} min. Entre opções elegíveis, escolha a mais rápida.`)+line('Rede de produção','vnet-prod')+line('Rede isolada','vnet-dr-test')+line('Destino','East US 2')+actions(btn('tab1','Replicated items'))],
 ['Replicated items',()=>heading('Replicated items')+['vm-pedidos','vm-pagamentos','vm-bi'].map((v,i)=>choose('vm'+i,v,'Protected',s.vm===v)).join('')],
 ['Site Recovery',()=>heading('Site Recovery')+(s.pos?line('Item',s.vm)+line('Replicação','Healthy')+line('Teste',s.complete?'Cleaned up':s.pos>=3?'Running':'Ready')+(s.pos>=3?actions(btn('tab4','Ver réplica'),primary('cleanup','Cleanup test failover')):actions(btn('real','Failover'),primary('drill','Test failover'))):note('Selecione um item replicado.'))],
 ['Test failover',()=>heading('Test failover')+note(`Objetivos de ${vm} · RPO ≤ ${rpo} min · RTO ≤ ${rto} min. Use a opção válida mais rápida.`)+table(['Recovery point','Perda (min)','Retomada (min)'],points)+(s.pos===2?field('point','Recovery point',points.map(p=>p[0]))+field('net','Azure virtual network',['vnet-prod','vnet-dr-test'])+actions(primary('run','OK')):note('Inicie o teste pela página do item replicado.'))],
 ['Virtual machines',()=>heading('Virtual machines')+(s.pos<3||s.complete?note('Nenhuma VM de teste.'):line('VM',vm+'-test')+line('Network',s.net)+line('Power state','Running')+(s.pos===3?actions(primary('health','Test application')):box('HTTP 200 · Incidente às 14h',times())+(s.pos===4?field('loss','Perda de dados (min)')+field('delay','Tempo de retomada (min)')+actions(primary('report','Salvar relatório')):note('Relatório salvo.','pass'))))]],
 act(id){
  if(/^vm\d$/.test(id)){
   if(s.pos>=3)return openPage(4)
   if(['vm-pedidos','vm-pagamentos','vm-bi'][+id.at(-1)]!==vm)return fail('Este item não pertence ao serviço do plano.')
   s.vm=vm;advance(1,2)
  }else if(id==='real')fail('A operação transferiria o serviço de produção. Nenhuma alteração foi aplicada.')
  else if(id==='drill')advance(2,3)
  else if(id==='run'){
   if(s.net==='vnet-prod')return fail('O ambiente de teste entraria em conflito com a rede de produção.')
   if(point()[1]>rpo)return fail('O ponto selecionado perde mais dados do que o contrato permite.')
   if(point()[2]>Math.min(...points.filter(p=>p[1]<=rpo).map(p=>p[2])))return fail('O RPO é atendido, mas outro ponto válido permite retomar antes.')
   advance(3,4,'Réplica de teste provisionada.')
  }else if(id==='health')advance(4,4)
  else if(id==='report'){
   if(Number(s.loss)!==point()[1]||Number(s.delay)!==point()[2])return fail('Confira os horários observados, em vez de copiar os limites do contrato.')
   advance(5,2,'Relatório anexado ao ensaio.')
  }else if(id==='cleanup')advance(6,2)
 }}
}
