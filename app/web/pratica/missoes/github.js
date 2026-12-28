
builders['GH-900']=()=>{
 const issue=challenge?82:47,repo=challenge?'loja':'calculadora',branch=challenge?'fix/total':'fix/subtracao'
 const fn=challenge?'total':'subtrair',file=fn+'.js',expr=challenge?'a * b':'a - b',expected=challenge?30:7
 const problem=challenge?'O total de 10 unidades a R$ 3 retorna 13. O esperado é 30.':'Subtrair 3 de 10 retorna 13. O esperado é 7.'
 s.label??='enhancement';s.owner??='Unassigned';s.body??='';s.patch??='return a + b;';s.base??='develop';s.close??=''
 const correct=()=>String(s.patch).replace(/\s/g,'').replace(/;$/,'')===('return'+expr.replaceAll(' ',''))
 return {icon:'branch',name:repo,brief:problem,challenge:`Registre a falha como bug atribuído a você, documente os valores observado e esperado e trabalhe em ${branch}.`,criteria:`Corrija ${file}, valide o cálculo e abra um PR para main. Vincule a issue com uma palavra de fechamento e confirme o encerramento após o merge.`,
 success:`Issue #${issue} encerrada automaticamente no merge.`,lesson:'Você usou a issue para documentar a falha e isolou a correção em uma branch. O vínculo do PR com a branch padrão encerrou o item.',
 steps:[
 step(1,'newIssue','Registrar o problema','Inicie uma issue no repositório da calculadora.','Em <b>Issues</b>, clique em <b>New issue</b>.','A issue documenta o defeito e permite acompanhar a correção.'),
 step(1,'body','Documentar a reprodução','Informe valores obtido e esperado, classifique e assuma o bug.','No corpo, registre que o retorno foi <b>13</b> e o esperado era <b>7</b>. Selecione <b>bug</b> e <b>Assign yourself</b>. Clique em <b>Create</b>.','Uma descrição verificável fornece o teste de regressão.'),
 step(0,'branchName','Isolar a mudança','Crie a branch fix/subtracao a partir de main.','Informe <b>fix/subtracao</b> em Branch name e use <b>Create branch</b>.','Uma branch separa trabalho em andamento da versão publicada.'),
 step(2,'patch','Corrigir a operação','Faça um commit que resolva o defeito.','Altere a instrução para <b>return a - b;</b> e selecione <b>Commit changes</b>.','O código deve implementar a operação correta para quaisquer entradas, não apenas retornar o valor do exemplo.'),
 step(3,'base','Vincular o Pull Request','Use a branch padrão e um vínculo de fechamento automático.','Selecione <b>main</b> como base. Escreva <b>Fixes #47</b> na descrição e clique em <b>Create pull request</b>.','O GitHub interpreta palavras de fechamento em PRs dirigidos à branch padrão.'),
 step(3,'merge','Verificar e integrar','Confirme o check e integre o PR.','Confira o teste e a issue vinculada. Selecione <b>Merge pull request</b>.','A issue permanece aberta até que o PR seja integrado.')],
 pages:[
 ['Code',()=>heading(repo,pill('Public'))+line('Default branch','main')+box('README.md',problem)+(s.pos===2?field('branchName','Branch name')+actions(primary('createBranch','Create branch')):line('Branch',s.pos>=3?branch:'main'))+choose('openFile',file,s.pos>=3?'Edit':'Read only')],
 ['Issues',()=>heading('Issues',!s.pos?primary('newIssue','New issue'):'')+note(problem)+(s.pos===1?field('body','Reprodução e resultado esperado')+field('label','Labels',['enhancement','bug','documentation'])+field('owner','Assignees',['Unassigned','Assign yourself'])+actions(primary('createIssue','Create')):s.pos>=2?box(`#${issue} · ${s.complete?'Closed':'Open'}`,esc(s.body))+pill('bug'):'')],
 ['Editor',()=>heading(file,pill(s.pos>=3?branch:'main'))+pre(`function ${fn}(a, b) {\n  ${s.pos>=4?s.patch:'return a + b;'}\n}`)+(s.pos===3?field('patch','Linha 2')+actions(primary('commit','Commit changes')):note('A edição é feita na branch de correção.'))],
 ['Pull requests',()=>heading('Pull requests')+(s.pos<4?note('Aguardando commit.'):s.pos===4?line('Compare',branch)+field('base','Base',['develop','main'])+field('close','Description')+actions(primary('openPR','Create pull request')):box('PR #103 · '+(s.complete?'Merged':'Open'),`${branch} → main · ${esc(s.close)}`)+line('Checks',`${fn}(10,3) = ${expected} · Passed`)+actions(primary('merge','Merge pull request')))],
 ['Actions',()=>heading('Actions')+(s.checked?pre(`npm test\n${fn}(10,3) · expected ${expected}\n${s.pos>=4?'✓ passed':'✕ failed'}`):note('Nenhum commit em teste.')),'pipe']],
 act(id){
  if(id==='newIssue')advance(1,1)
  if(id==='createIssue'){
   if(![13,expected].every(n=>String(s.body).split(/\D+/).includes(String(n))))return fail('Inclua o retorno incorreto e o valor correto no relato.')
   if(s.owner!=='Assign yourself'||s.label!=='bug')return fail('Confira a classificação do defeito e o responsável.')
   advance(2,0,`Issue #${issue} criada. Use a branch ${branch}.`)
  }
  if(id==='openFile'){if(s.pos<3)return fail('A branch padrão está protegida. Registre o bug e crie a branch indicada.');openPage(2)}
  if(id==='createBranch'){
   if(s.branchName!==branch)return fail('O padrão de branch para este item é '+branch+'.')
   advance(3,2)
  }
  if(id==='commit'){
   s.checked=true
   if(!correct())return fail(`O teste de ${fn}(10, 3) precisa retornar ${expected}. Use return com os dois parâmetros e um operador aritmético.`)
   advance(4,3,`Check aprovado. Relacione a issue #${issue} ao PR.`)
  }
  if(id==='openPR'){
   if(s.base!=='main')return fail('A base não é a branch padrão. O vínculo automático não terá o efeito esperado.')
   if(!new RegExp('\\b(?:fix(?:es|ed)?|close[sd]?|resolve[sd]?)\\s+#'+issue+'\\b','i').test(String(s.close)))return fail('A descrição precisa de uma palavra de fechamento e do número correto da issue.')
   advance(5,3)
  }
  if(id==='merge')advance(6,1)
 }}
}
builders['AZ-401']=()=>{
 const repo=challenge?'catalog':'checkout',file=challenge?'src/limit.ts':'src/cart.ts',fn=challenge?'aceita':'desconto',boundary=challenge?8:100
 const req=challenge?'Aceitar até 8 itens, incluindo 8.':'Aplicar desconto a partir de R$ 100, inclusive.'
 const path='.github/copilot-instructions.md',operator=challenge?'<':'>'
 const verify=challenge?'npm run test:limits':'npm test'
 s.instructions??='';s.prompt??='';s.filename??='.github/instructions.md';s.command??='npm run build'
 const diff=()=>pre(`diff --git ${file}\n- return false;\n+ return valor ${operator}${s.pos>=4?'=':''} ${boundary};\n\n${s.pos>=4?'M tests/'+fn+'.test.ts':'M docs/README.md'}`)
 const policy=()=>note(`Escopo · ${file} e testes. Preserve a API e a documentação. Verificação local · ${verify}.`)
 return {name:repo,icon:'book',brief:'Revise uma sugestão de limite de estoque antes de aceitar o trabalho do Copilot.',challenge:req+' Crie instruções gerais do repositório com o caminho permitido e o comando de testes. Delegue a alteração citando arquivo, limite e testes.',criteria:'Rejeite o arquivo fora de escopo, inclua o valor de fronteira na revisão e valide o patch revisado pelo comando do projeto antes de aprovar.',
 success:'Patch aprovado após revisão e teste de fronteira.',lesson:'Você orientou a ferramenta com contexto do projeto, revisou o escopo do diff e verificou a sugestão com testes. A simulação usa respostas locais predeterminadas.',
 steps:[
 step(0,'newFile','Identificar as convenções','Leia o README e crie um arquivo de instruções geral.','Leia o escopo no README e clique em <b>Add file</b>.','As instruções devem refletir os comandos realmente usados pelo projeto.'),
 step(1,'filename','Definir instruções do projeto','Use instruções gerais com arquivo autorizado e comando de teste.','Escolha <b>.github/copilot-instructions.md</b>. Escreva “Altere apenas <b>src/cart.ts</b> e testes. Rode <b>npm test</b>.” Salve.','O caminho define a abrangência das instruções. O texto orienta o agente, sem conceder permissões.'),
 step(2,'prompt','Delegar uma tarefa','Descreva o arquivo, a regra e o teste de limite.','Peça para alterar <b>src/cart.ts</b>, aplicar desconto a partir de <b>100</b> e criar um <b>teste</b> de fronteira. Envie em <b>Start task</b>.','Um pedido verificável permite comparar o patch ao requisito.'),
 step(3,'comment','Revisar o diff','Identifique o erro de fronteira e o arquivo indevido.','Comente “Remova <b>README.md</b> do diff e inclua o valor <b>100</b> no teste de limite”. Use <b>Request changes</b>.','A primeira versão ignorou a igualdade e alterou documentação fora do escopo.'),
 step(4,'command','Executar a verificação','Rode a suíte prescrita no README.','Selecione <b>npm test</b> e clique em <b>Run</b>.','Compilar não comprova a regra de negócio. A suíte exercita os valores antes, no limite e depois dele.'),
 step(3,'approve','Aprovar a revisão','Confira o novo diff e aprove somente após os testes.','Veja o operador <b>&gt;=</b>, confira o arquivo de teste e clique em <b>Approve</b>.','A decisão de aceitar a mudança cabe ao revisor.')],
 pages:[
 ['Repository',()=>heading(repo)+box('README.md',req)+policy()+actions(primary('newFile','Add file'))],
 ['Instructions',()=>heading('Repository instructions')+policy()+(s.pos===1?field('filename','File name',['.github/instructions.md',path,'.vscode/settings.json'])+code('instructions','Instruções em Markdown')+actions(primary('save','Commit changes')):s.pos>1?pre(path+'\n'+s.instructions):note('Crie um arquivo pelo repositório.'))],
 ['Copilot',()=>heading('Copilot',pill('Simulado'))+box('Issue #26',req)+(s.pos===2?code('prompt','Task')+actions(primary('send','Start task')):s.pos>2?pre(s.prompt):note('Prepare as instruções do projeto.'))],
 ['Files changed',()=>heading('Pull request #27')+(s.pos<3?note('Nenhuma sugestão recebida.'):diff()+(s.pos===3?field('comment','Review comment')+actions(btn('approve','Approve'),primary('reject','Request changes')):line('Testes',s.pos>=5?'Passed':'Pending')+actions(btn('tab4','Checks'),primary('approve','Approve'))))],
 ['Checks',()=>heading('Checks')+(s.pos<3?note('Sem execução.'):field('command','Comando',['npm run build','npm test','npm run test:limits'])+actions(primary('run','Run'))+(s.pos>=5?table(['Entrada','Resultado'],[boundary-1,boundary,boundary+1].map(x=>[x,(challenge?x<=boundary:x>=boundary)?'true ✓':'false ✓'])):''))]],
 act(id){
  if(id==='newFile'){if(!s.pos)advance(1,1);else openPage(1)}
  if(id==='save'){
   if(s.filename!==path||!String(s.instructions).includes(file)||!String(s.instructions).includes(verify))return fail('Confira o caminho das instruções gerais e explicite arquivo e comando previstos no README.')
   advance(2,2)
  }
  if(id==='send'){
   if(!String(s.prompt).includes(file)||!String(s.prompt).includes(boundary)||!/test/i.test(s.prompt))return fail('Faltou especificar o arquivo, o limite ou o teste esperado.')
   advance(3,3,'Sugestão simulada pronta para revisão.')
  }
  if(id==='reject'){
   if(!/README/i.test(s.comment)||!String(s.comment).includes(boundary))return fail('Identifique o arquivo fora do escopo e a entrada que falha na fronteira.')
   advance(4,4,'Patch atualizado. Confirme a nova versão em Files changed.')
  }
  if(id==='run'){
   if(s.command!==verify)return fail('Este comando não executa a suíte definida no projeto.')
   if(s.pos<4)return fail(`Teste de ${boundary} falhou. Esperado true, obtido false.`)
   advance(5,4,'Três testes aprovados.')
  }
  if(id==='approve'){if(s.pos!==5)return fail('Há uma revisão ou um teste obrigatório pendente.');advance(6,3)}
 }}
}
