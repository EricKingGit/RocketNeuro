
function saveDialog(){
 const ex=bridge.exam
 dialog('Salvar laboratório',`<p>${esc(ex.id)} · ${project.pages.length} tela(s)</p>
 <label class="prop">Título<input id="labTitle" maxlength="105" value="${esc(project.title)}"></label>
 <label class="prop">Competência<select id="labTopic">${option('','Geral · toda a prova','')+ex.topics.map(t=>option(t,t,bridge.existing?.tema)).join('')}</select></label>
 ${note('Teste o roteiro e confira as respostas antes de compartilhar.'+(bridge.existing?' Alterar o conteúdo reinicia o progresso deste laboratório.':''))}`,'Salvar laboratório',()=>{})
 const d=$('dialog'),confirm=d.querySelector('[data-cmd=confirm]')
 confirm.onclick=async()=>{
  if(confirm.disabled)return
  try{
   const data=validate({...project,title:$('labTitle').value})
   confirm.disabled=true
   await bridge.commit(data,$('labTopic').value)
  }catch(e){confirm.disabled=false;$('err').textContent=e.message}
 }
}
function exportVisual(){
 try{
  const data=validate(project,false)
  const text=JSON.stringify({format:'RocketNeuro.Visual',version:1,project:data})
  check(new Blob([text]).size<=limit,'O projeto excede 8 MB.')
  saveDownload(bridge.exam.id+'-Laboratorio.rnlab.json',text,'application/json')
 }catch(e){notify(e.message)}
}
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
  check(f.size<=limit,'Escolha um projeto de até 8 MB.')
  const d=JSON.parse((await f.text()).replace(/^\uFEFF/,''))
  let rows
  if(['RocketNeuro.Visual','RocketNeuro.Visual.Preview'].includes(d?.format)&&d.version===1)rows=[validate(d.project,false)]
  else{
   const items=d?.format==='RocketNeuro.Labs'?d.labs:d?.format==='RocketNeuro'?d.exam?.labs:null
   check(Array.isArray(items),'Use um projeto .rnlab.json ou um pacote .rocketneuro.')
   rows=items.filter(l=>l?.code==='VISUAL').map(l=>validate(l.project))
  }
  check(rows.length,'Não há laboratórios visuais neste arquivo.')
  if(rows.length===1)return replaceProject(rows[0],'Importar projeto')
  dialog('Importar laboratório',`<label class="prop">Projeto<select id="labImport">${rows.map((p,j)=>option(j,p.title,0)).join('')}</select></label><p>O projeto substituirá o rascunho atual. Você pode desfazer.</p>`,'Importar',()=>applyProject(rows[+$('labImport').value]))
 }catch(e){notify(e instanceof SyntaxError?'JSON inválido. Confira o projeto.':e.message)}
}
function applyProject(data){
 change(()=>{project=data;pid=project.pages.find(p=>p.id==='create')?.id||data.pages[0].id;sel=current().items.find(i=>i.id==='bucket')?.id||'';tab='rule';zoom=0;drawer='';pan=false})
}
let lastRequest=''
function aiDialog(){
 const d=$('dialog')
 const external='external'
 const choices=docHost?Object.entries(docProviders).map(([k,v])=>option(k,v[0],'openai')).join(''):''
 d.innerHTML=`<div class="pair"><h2>${ic('target',20)} Criar com IA</h2>${tool('close','close','Fechar')}</div>
 <label class="prop">O que o aluno deve praticar?<textarea id="request" maxlength="1800" placeholder="Ex. Crie um laboratório de AWS S3 para configurar um bucket privado e ativar o versionamento.">${esc(lastRequest)}</textarea></label>
 <label class="prop">Provedor<select id="provider">${choices}${option(external,'Usar outra IA por copiar e colar',docHost?'':external)}</select></label>
 <label class="prop" id="modelRow">Modelo<input id="model" maxlength="100"></label>
 <p id="providerInfo"></p>
 <div id="manualAI" hidden>${btn('copyPrompt','Copiar pedido completo','copy','plain wide')}
 <textarea id="prompt" readonly hidden></textarea>
 <label class="prop">Resposta da IA em JSON<textarea id="response" maxlength="80000" placeholder="Cole aqui o JSON para montar o rascunho."></textarea></label></div>
 ${note('O pedido inclui o código '+esc(bridge.exam.id)+', o texto acima e as instruções de formato. Não inclua segredos. O resultado substitui o rascunho após a validação. Você pode desfazer e revisar antes de salvar.')}
 <p id="err" role="status"></p><div class="inline">${btn('close','Cancelar','','plain')}<button class="primary" id="makeAI"></button></div>`
 const provider=$('provider'),make=$('makeAI'),request=$('request'),info=$('providerInfo'),model=$('model'),err=$('err')
 const update=()=>{
  const manual=provider.value===external
  $('manualAI').hidden=!manual;$('modelRow').hidden=manual||provider.value==='m365'
  info.textContent=manual?'Copie o pedido para a IA de sua escolha e cole a resposta abaixo. Para conectar diretamente, abra o executável do Windows.':docProviders[provider.value][2]
  model.value=manual?'':docProviders[provider.value][1]
  make.textContent=manual?'Montar rascunho':'Gerar · 1 chamada'
  err.textContent=''
 }
 const source=()=>{
  lastRequest=request.value.trim()
  check(lastRequest,'Descreva o que você quer praticar.')
  return JSON.stringify({certificacao:bridge.exam.id,pedido:lastRequest})
 }
 provider.onchange=update;update()
 d.querySelector('[data-cmd=copyPrompt]').onclick=async()=>{
  try{
   const text=instructions+'\n\n'+source(),out=$('prompt')
   out.value=text;out.hidden=false;out.select()
   try{await navigator.clipboard.writeText(text);err.textContent='Pedido copiado. Cole na sua IA.'}
   catch{err.textContent='Use Ctrl+C para copiar o pedido selecionado.'}
  }catch(e){err.textContent=e.message}
 }
 let cancelled=false
 d.addEventListener('close',()=>{cancelled=true;if(docFlow?.studio)stopDoc()},{once:true})
 make.onclick=async()=>{
  if(make.disabled)return
  try{
   const manual=provider.value===external
   const input=manual?'':source()
   make.disabled=provider.disabled=model.disabled=request.disabled=true
   err.textContent=manual?'Conferindo telas e regras…':'Confirme no Windows. Aguarde ou cancele para interromper.'
   const data=manual?blueprint($('response').value):await generate(provider.value,model.value.trim(),input)
   if(cancelled||!d.open||!document.host.isConnected)return
   d.close();applyProject(data)
   notify('Rascunho gerado. Revise os valores, teste as telas e salve quando estiver pronto.')
  }catch(e){err.textContent=e.message}
  finally{make.disabled=provider.disabled=model.disabled=request.disabled=false}
 }
 d.showModal();request.focus()
}
new ResizeObserver(resize).observe($('canvas'))
if(bridge.player){
 practice=bridge.record.practice;challenge=bridge.record.challenge
 start(bridge.record.mode)
}else{
 if(bridge.restore){
  project=bridge.restore;pid=project.pages[0].id;saved=false
 }
 render()
 if(bridge.restore)notify('Rascunho recuperado. Use Arquivo para criar outro projeto.')
 if(bridge.ask==='prints')screenshotDialog()
 else if(bridge.ask)aiDialog()
}
