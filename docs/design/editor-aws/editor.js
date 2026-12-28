
;(()=>{
'use strict'
const $=key=>document.getElementById(key)
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={
 play:'M6 4v16l14-8z',back:'M20 12H4m7-7-7 7 7 7',undo:'M3 11h12a6 6 0 0 1 0 12M3 11l6-6m-6 6 6 6',redo:'M21 11H9a6 6 0 0 0 0 12m12-12-6-6m6 6-6 6',
 down:'M6 9l6 6 6-6',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',up:'M6 15l6-6 6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M18 6 6 18',
 screen:'M3 4h18v13H3zM8 21h8m-4-4v4',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',text:'M5 7V4h14v3M12 4v16m-4 0h8',
 input:'M8 5H3v14h5m8 0h5V5h-5M10 3h4m-2 0v18m-2 0h4',button:'M11 18H2V6h20v7m-9-1 3 9 2-4 4-2z',select:'M2 5h20v14H2zM13 10l3 3 3-3M5 11h4',
 check:'M4 12l5 5L20 6',toggle:'M4 4h16v16H4zM8 12l3 3 5-6',spot:'M9 3H3v6m0 6v6h6m6 0h6v-6m0-6V3h-6m-6 6 3 10 2-5 5-2z',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',trash:'M3 6h18M6 6l1 15h10l1-15m-8 0V3h4v3m-4 4v7m4-7v7',
 folder:'M3 5h6l2 2h10v13H3z',pencil:'M4 16 16 4l4 4L8 20H4zM14 6l4 4',file:'M6 3h8l5 5v13H6zM14 3v6h5M9 13h6m-6 4h4',
 export:'M5 15v5h14v-5M12 3v13m-5-5 5 5 5-5',import:'M5 15v5h14v-5M12 16V3M7 8l5-5 5 5',
 image:'M3 4h18v16H3zM4 18l6-6 3 3 4-5 4 5M7 8h2v2H7z',save:'M8 17H6a4 4 0 1 1 0-8 6.5 6.5 0 0 1 13 1 4 4 0 0 1-1 8m-9-2 3 3 5-6',
 settings:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zm5 10h4v4h-4z',layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 rule:'M12 2l10 10-10 10L2 12zM8 12l3 3 5-6',guide:'M12 6Q6 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
 hand:'M6 12V6a2 2 0 0 1 4 0v5-7a2 2 0 1 1 4 0v7-5a2 2 0 0 1 4 0v6-3a1.5 1.5 0 0 1 3 0v7l-4 6H9l-7-8q0-3 4-2z',cursor:'M5 3l15 9-7 1 4 7-3 1-4-7-5 5z',
 search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',menu:'M4 6h16M4 12h16M4 18h16',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 15v2',bucket:'M4 6l2 13q6 4 12 0l2-13M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M5 13q7 4 14 0',
 bell:'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zm5 3h4',terminal:'M2 4h20v16H2zM6 9l3 3-3 3m6 0h5',more:'M4 12h.1M12 12h.1M20 12h.1'
}
const ic=(name,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='more'?4:1.8}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
const btn=(id,label,i='',cls='',title='',extra='')=>`<button type="button" data-cmd="${id}" class="${cls}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''} ${extra}>${i?ic(i):''}${label}</button>`
const tool=(id,i,label,cls='',disabled=false)=>btn(id,'',i,'icon '+cls,label,disabled?'disabled':'')
const option=(k,v,cur)=>`<option value="${esc(k)}" ${String(k)===String(cur)?'selected':''}>${esc(v)}</option>`
const palette={input:'Campo de texto',select:'Lista suspensa',toggle:'Checkbox',button:'Botão',text:'Texto',spot:'Área clicável'}
const W=920,H=700,KEY='rocketneuro.preview.studio.aws.1'
const regions=['US East (N. Virginia) us-east-1','US West (Oregon) us-west-2','South America (São Paulo) sa-east-1']
const item=(id,type,label,x,y,w,h,attrs={})=>({id,type,label,x,y,w,h,...attrs})
const page=(id,title,skin,items=[])=>({id,title,skin,items})
function example(){
 return {title:'Bucket privado no S3',intro:'Crie um bucket para guardar as cópias de segurança da equipe de dados. Proteja os arquivos contra acesso público e alterações acidentais.',pages:[
 page('home','Console da AWS','home',[
 item('service','button','Amazon S3',60,248,380,74,{to:'list',action:'go',style:'service',tip:'Abra Amazon S3 em Recently visited.',why:'O S3 armazena objetos em buckets.'})]),
 page('list','Lista de buckets','list',[
 item('new','button','Create bucket',724,155,162,40,{action:'go',to:'create',tip:'Clique em Create bucket acima da tabela.',why:'Cada bucket tem uma região e um nome próprios.'})]),
 page('create','Criar bucket','create',[
 item('region','select','AWS Region',60,218,381,75,{values:regions,initial:regions[0],rule:'equal',want:regions[2],alt:regions[1],tip:'Abra a lista de regiões e escolha {valor}.',why:'O local de armazenamento é definido na criação.'}),
 item('bucket','input','Bucket name',473,218,382,75,{placeholder:'Enter bucket name',rule:'equal',want:'rn-backup-dados',alt:'rn-auditoria-logs',message:'O nome não corresponde ao pedido da equipe.',tip:'Em Bucket name, digite {valor}.',why:'Neste cenário, a equipe usa um nome definido no inventário.'}),
 item('public','toggle','Block all public access',60,403,762,38,{initial:'Sim',rule:'equal',want:'Sim',alt:'Sim',tip:'Mantenha o bloqueio de acesso público marcado.',why:'O cenário exige que os dados permaneçam privados.'}),
 item('version','select','Bucket Versioning',60,544,510,46,{style:'radio',values:['Disable','Enable'],initial:'Disable',rule:'equal',want:'Enable',alt:'Enable',tip:'Em Bucket Versioning, marque {valor}.',why:'O versionamento permite recuperar versões anteriores de um objeto.'}),
 item('cancel','button','Cancel',595,631,110,41,{style:'link',action:'go',to:'list'}),
 item('save','button','Create bucket',718,631,166,41,{action:'check',to:'result',tip:'Confira os valores e clique em Create bucket.',why:'O simulador compara as configurações com os requisitos do projeto.'})]),
 page('result','Bucket criado','result',[
 item('done','button','Concluir laboratório',642,587,242,44,{action:'finish',tip:'Confira o recurso na tabela e conclua o laboratório.'})])
 ]}
}
let project=example(),pid='create',sel='bucket',tab='rule',mode='edit',zoom=0,scale=1,pan=false,drag=null,undo=[],redo=[],timer,warning='',run=null,practice=null,challenge=null,drawer='',saved=true
const current=()=>project.pages.find(p=>p.id===pid)||project.pages[0]
const selected=()=>current().items.find(i=>i.id===sel)
const uid=()=> 'n'+crypto.getRandomValues(new Uint32Array(2)).join('')
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const edit=()=>mode==='edit'
const controllers=['input','select','toggle']
const isField=i=>controllers.includes(i.type)
const all=()=>project.pages.flatMap(p=>p.items)
const value=i=>run?.data[i.id]??i.initial??''
const want=i=>mode==='challenge'?i.alt:i.want
const activeRule=i=>isField(i)&&i.rule&&i.rule!=='none'
const valid=i=>!activeRule(i)||(i.rule==='required'?!!value(i).trim():i.rule==='prefix'?value(i).trim().startsWith(want(i)):value(i).trim()===want(i))
const notify=t=>{clearTimeout(timer);$('toast').textContent=t;$('toast').classList.add('visible');timer=setTimeout(()=>$('toast').classList.remove('visible'),3400)}
const snapshot=()=>({project:structuredClone(project),pid,sel,tab})
function remember(state=snapshot()){
 undo.push(state);if(undo.length>32)undo.shift()
 redo=[];practice=challenge=null
}
function store(){
 try{localStorage.setItem(KEY,JSON.stringify(project));saved=true}catch{saved=false}
}
function change(fn){
 remember();fn();store();render()
}
function historyStep(from,to){
 if(!from.length)return
 to.push(snapshot());({project,pid,sel,tab}=from.pop());practice=challenge=null;store();render()
}
function navigate(id,focus=''){
 pid=id;sel=focus;tab='general';pan=false;drawer='';zoom=0;warning='';render()
}
function selectedItem(i){
 if(i.id!==sel)tab='general'
 sel=i.id;drawer='';draw();inspector();tools()
}


const brand=`<div class="brand"><img width="33" height="33" src="../../../app/web/rocket/sinapse.svg" alt="">RocketNeuro</div>`
const s3=`<span class="s3">${ic('bucket',25)}</span>`
const awsLogo=`<div class="awsLogo">aws<svg width="44" height="12" viewBox="0 0 44 12"><path d="M1 1Q21 15 40 3M35 2l7-1-2 6" fill="none" stroke="#ffad33" stroke-width="2" stroke-linecap="round"/></svg></div>`
const head=`<div class="awshead">${awsLogo}<i></i>${ic('grid',21)}<span class="query">${ic('search',18)} Search <small>[Alt+S]</small></span><b></b>${ic('terminal',20)}${ic('bell',20)}${ic('info',20)}<i></i>Global ${ic('down',15)}<i></i>RN Labs ${ic('down',15)}</div>`
function background(p){
 if(p.photo)return `<img class="photo" src="${p.photo}" alt="">`
 if(p.skin==='blank')return ''
 const name=esc(run?.data.bucket||'rn-backup-dados')
 const bar=`<div class="crumbs">${ic('menu',22)}<b>Amazon S3</b>${ic('next',14)}${p.skin==='list'?'Buckets':'<b>Buckets</b>'+ic('next',14)+(p.skin==='create'?'Create bucket':name)}</div>`
 const title=(text,y=98)=>`<div class="awsTitle" style="top:${y}px">${s3}${text}</div>`
 const card=(y,h,html)=>`<div class="awsCard" style="top:${y}px;height:${h}px">${html}</div>`
 const table=`<div class="table"><div><b>Name</b><b>AWS Region</b><b>Creation date</b></div>
 ${p.skin==='result'?`<div><a>${name}</a><span>${esc(run?.data.region||regions[2])}</span><span>Just now</span></div>`:''}
 <div><a>rn-site-assets</a><span>${regions[0]}</span><span>May 18, 2026</span></div>
 <div><a>rn-dev-reports</a><span>${regions[2]}</span><span>May 10, 2026</span></div></div>`
 if(p.skin==='home')return head+`<div class="homeBg">Console Home <span>Welcome back, RN Labs</span></div>`+
 card(184,170,'<strong>Recently visited</strong><div class="infra">EC2 &nbsp; · &nbsp; IAM &nbsp; · &nbsp; CloudWatch</div>')+
 card(376,246,'<strong>AWS Health</strong><div class="metrics"><div>Open issues<b>0</b></div><div>Scheduled changes<b>0</b></div><div>Other notifications<b>2</b></div></div>')
 if(p.skin==='list')return head+bar+title('Amazon S3')+card(142,441,'<strong>General purpose buckets <small>(2)</small></strong><div class="find">'+ic('search')+' Find buckets by name</div>'+table)
 if(p.skin==='result')return head+bar+`<div class="success">${ic('check',22)} Successfully created bucket “${name}”</div>`+card(182,374,'<strong>General purpose buckets <small>(3)</small></strong>'+table+`<div class="audit">${ic('lock')} Block all public access &nbsp; <b>${(run?.data.public||'Sim')==='Sim'?'On':'Off'}</b> &nbsp; · &nbsp; Versioning &nbsp; <b>${esc(run?.data.version||'Enable')}</b></div>`)
 return head+bar+title('Create bucket')+card(153,173,'<strong>General configuration</strong>')+
 card(343,135,'<strong>Block Public Access settings for this bucket</strong><div class="fineAws">Keep this setting on to prevent public access to this bucket and its objects.</div>')+
 card(495,116,'<strong>Bucket Versioning</strong>')
}
function component(i,mini=false){
 const v=value(i),live=!edit()&&!mini,k=esc(i.label),id=`data-field="${i.id}" aria-label="${k}"`,off=live?'':'disabled'
 let content=''
 switch(i.type){
 case 'text':content=`<div class="paragraph">${k}</div>`;break
 case 'spot':case 'button':
 content=`<button type="button" data-action="${i.id}" aria-label="${k}" class="call ${i.type==='spot'?'invisible':i.style||''}" ${off}>${i.style==='service'?s3:''}${i.type==='spot'?(edit()?ic('spot')+k:''):k}${i.style==='service'?ic('next'):''}</button>`;break
 case 'input':content=`<label>${k}<input type="text" ${id} maxlength="100" value="${esc(v)}" placeholder="${esc(i.placeholder)}" ${off}></label>`;break
 case 'select':content=i.style==='radio'?`<div class="radios">${i.values.map(o=>`<label><input type="radio" ${id} name="${i.id}" value="${esc(o)}" ${o===v?'checked':''} ${off}>${esc(o)}</label>`).join('')}</div>`:`<label>${k}<select ${id} ${off}>${i.values.map(o=>option(o,o,v)).join('')}</select></label>`;break
 case 'toggle':content=`<label class="tick"><input type="checkbox" ${id} ${v==='Sim'?'checked':''} ${off}>${k}</label>`;break
 }
 const pick=!mini&&edit()&&i.id===sel
 if(mini)content=content.replace('<button ','<div ').replace('</button>','</div>')
 return `<div class="node type-${i.type} ${pick?'picked':''}" data-id="${i.id}" style="left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px">${content}${pick?`<span class="tag">${ic(i.type,15)}${palette[i.type]}</span><i></i><i></i><i></i><i data-resize title="Arraste para redimensionar"></i>`:''}</div>`
}
const contents=(p,mini=false)=>background(p)+p.items.map(i=>component(i,mini)).join('')
function draw(){
 $('scene').inert=!!run?.done
 $('scene').innerHTML=contents(current())
 $('canvas').className=pan?'pan':''
 if(!edit()&&run.mark)highlight(run.mark)
}
function resize(){
 const box=$('canvas')
 scale=zoom||Math.max(.3,Math.min((box.clientWidth-40)/W,(box.clientHeight-40)/H,1.48))
 $('scene').style.transform=`scale(${scale})`
 $('size').style.width=W*scale+'px';$('size').style.height=H*scale+'px'
 if($('pct'))$('pct').textContent=Math.round(scale*100)+'%'
}
function top(){
 const status=saved?`${ic('save',18)} Salvo localmente`:`${ic('info')} Exporte para salvar`
 $('bar').innerHTML=brand+`<span class="slash"></span>`+(edit()?`<span class="title">Editor visual</span><span class="badge">Prévia</span><div class="fill"></div><span class="status">${status}</span>
 <span class="slash"></span>${tool('undo','undo','Desfazer (Ctrl+Z)','',!undo.length)}${tool('redo','redo','Refazer (Ctrl+Y)','',!redo.length)}
 ${btn('file','Arquivo '+ic('down',14),'folder','plain','Arquivo')}
 <div class="split">${btn('test','<span>Testar laboratório</span>','play','primary','Testar laboratório')}${tool('testmenu','down','Opções do teste','primary')}</div>`:
 `${btn('return','Voltar ao editor','back','plain')}<div class="fill"></div><div class="modes">${['guided','assisted','challenge'].map((m,i)=>btn('mode:'+m,['Guiado','Assistido','Desafio'][i],['guide','info','target'][i],mode===m?'on':'')).join('')}</div>${tool('restart','reset','Reiniciar esta tentativa')}`)
}
function left(){
 $('left').innerHTML=`<div class="project"><div class="pair"><span class="eyebrow">Laboratório</span>${tool('renameLab','pencil','Editar laboratório')}</div><h1>${esc(project.title)}</h1></div>
 <div class="block"><div class="pair"><h2>Telas <small>${project.pages.length}</small></h2>${tool('addPage','plus','Adicionar tela','add')}</div>
 <div class="pages">${project.pages.map((p,j)=>`<button class="page ${pid===p.id?'active':''}" data-cmd="page:${p.id}"><div class="thumb"><div class="mini" inert>${contents(p,true)}</div></div><div><small>TELA ${String(j+1).padStart(2,'0')}</small><b>${esc(p.title)}</b></div></button>`).join('')}</div></div>
 <div class="block palette"><h2>Componentes</h2><div class="tiles">${Object.entries(palette).map(([k,v])=>btn('add:'+k,v,k,'tile','Inserir '+v,`draggable="true" data-kind="${k}"`)).join('')}</div>
 ${btn('background','Usar captura de tela','image','upload')}</div>`
}
function tools(){
 let index=project.pages.indexOf(current())
 $('tools').innerHTML=`${edit()?tool('left','layers','Telas e componentes','drawerBtn')+`<div class="group">${tool('pointer','cursor','Selecionar e mover',pan?'':'on')}${tool('hand','hand','Deslocar tela ampliada',pan?'on':'')}</div><i></i>`:''}
 <span class="crumb">${edit()?esc(current().title):esc(project.title)}</span>${edit()?tool('pageConfig','settings','Propriedades da tela'):'<span class="badge">Simulação local</span>'}<div class="fill"></div>
 ${tool('out','minus','Diminuir zoom')}<button id="pct" data-cmd="fit" title="Ajustar à área"></button>${tool('in','plus','Aumentar zoom')}${tool('fit','fit','Ajustar à área')}${tool('right',edit()?'settings':'guide',edit()?'Propriedades':'Guia da missão','drawerBtn')}`
 $('foot').innerHTML=edit()?`<span>${ic('cursor',15)} Arraste os componentes para posicioná-los</span><div class="fill"></div>${tool('prev','prev','Tela anterior','',index===0)}Tela ${index+1} de ${project.pages.length}${tool('next','next','Próxima tela','',index===project.pages.length-1)}`:`${ic('screen',16)} ${esc(current().title)}<div class="fill"></div>Ambiente fictício · Offline`
 resize()
}
function render(){
 document.body.className=edit()?'editing':'testing'
 $('right').scrollTop=0
 document.body.dataset.drawer=drawer
 top();if(edit())left();tools();draw();inspector();resize()
}


function field(key,label,v,kind='text',extra=''){
 const a=`data-key="${key}" ${extra}`,list=Array.isArray(kind)
 return `<label class="prop">${label}${list?`<select ${a}>${kind.map(k=>Array.isArray(k)?option(...k,v):option(k,k,v)).join('')}</select>`:kind==='area'?`<textarea ${a} maxlength="480">${esc(v)}</textarea>`:`<input ${a} type="${kind}" value="${esc(v)}" maxlength="100">`}</label>`
}
const note=msg=>`<div class="note">${ic('info',16)}<span>${msg}</span></div>`
const tabs=(items)=>`<div class="tabs">${items.map(([k,t])=>btn('tab:'+k,t,'',tab===k?'on':'')).join('')}</div>`
function inspector(){
 const pane=$('right')
 if(!edit())return guide()
 const i=selected(),p=current()
 const heading=`<div class="pair"><h2>Propriedades</h2>${tool('hide','close','Fechar painel','drawerBtn')}</div>`
 if(!i){
  pane.innerHTML=heading+`<div class="identity">${ic('screen',20)}<span>${esc(p.title)}</span></div>`+field('title','Nome da tela',p.title)+
  `<h3>Plano de fundo</h3>`+btn('background',p.photo?'Trocar captura':'Usar captura de tela','image','plain wide')+
  (p.photo?btn('clearPhoto','Remover captura','trash','wide'):'')+note('A captura ocupa a tela de 920 × 700. Adicione campos e áreas clicáveis sobre a imagem. Use dados fictícios.')+
  '<h3>Ordem das telas</h3><div class="inline">'+btn('earlier','Subir','up','plain','',''+(p===project.pages[0]?'disabled':''))+btn('later','Descer','down','plain','',p===project.pages.at(-1)?'disabled':'')+'</div>'+
  '<div class="list">'+p.items.map(el=>btn('pick:'+el.id,esc(el.label),el.type)).join('')+'</div>'+
  btn('duplicatePage','Duplicar tela','copy','plain wide')+btn('removePage','Excluir tela','trash','danger wide','',project.pages.length<2?'disabled':'')
  return
 }
 const action=['button','spot'].includes(i.type)
 if(i.type==='text'||(tab==='rule'&&!action&&!isField(i)))tab='general'
 const f=(k,label,kind='text',v=i[k])=>field(k,label,v,kind)
 const input=i.type==='toggle'?['Sim','Não']:i.type==='select'?i.values:'text'
 let body=''
 if(tab==='general'){
  body=f('label',i.type==='text'?'Conteúdo':'Rótulo',i.type==='text'?'area':'text')
  if(i.type==='input')body+=f('placeholder','Texto de exemplo')
  if(i.type==='select')body+=f('values','Opções · uma por linha','area',i.values.join('\n'))+f('style','Exibição',[['','Lista suspensa'],['radio','Botões de opção']])
  if(isField(i))body+=f('initial','Valor inicial',input)
  if(i.type==='button')body+=f('style','Aparência',[['','Principal'],['link','Link'],['service','Serviço S3']])
  body+='<h3>Posição e tamanho</h3><div class="coords">'+['X','Y','Largura','Altura'].map((s,j)=>f('xywh'[j],s,'number')).join('')+'</div>'
  if(action||isField(i))body+=btn('tab:rule',action?'Configurar ação':'Editar validação','rule','wide plain')
 }else if(tab==='rule'&&isField(i)){
  body=`<h3>${ic('rule',16)} Validação</h3>`+f('rule','Condição',[['equal','É igual a'],...(i.type==='input'?[['prefix','Começa com'],['required','Está preenchido']]:[]),['none','Sem validação']])
  if(['equal','prefix'].includes(i.rule)){
   body+=f('want','Valor esperado',input)+f('alt','Valor no desafio',input)
  }
  if(activeRule(i))body+=f('message','Mensagem de erro','area',i.message||'Confira o valor deste campo.')+note('O botão com a ação <b>Validar e avançar</b> verifica os campos desta tela.')
  else body+=note('O aluno pode avançar com qualquer valor neste campo.')
 }else if(tab==='rule'){
  body=f('action','Ao clicar',[['go','Abrir tela'],['check','Validar e avançar'],['finish','Concluir laboratório']])
  if(i.action!=='finish')body+=f('to','Tela de destino',project.pages.map(p=>[p.id,p.title]))
  body+=note(i.action==='go'?'A navegação mantém os valores preenchidos.':i.action==='finish'?'Confere os campos obrigatórios de todas as telas antes de encerrar.':'O aluno pode corrigir os erros antes de avançar.')
 }else{
  body=f('tip','Orientação e dica','area')+(isField(i)?'<p class="muted">Use <b>{valor}</b> para inserir a resposta da prática.</p>':'')+f('why','Por que isso importa?','area')+note('A orientação aparece no Guiado e sob demanda no Assistido. O Desafio mostra apenas os requisitos.')
 }
 pane.innerHTML=heading+`<div class="identity"><div>${ic(i.type,21)}</div><span>${esc(i.label)}<small>${palette[i.type]}</small></span></div>`+
 (i.type==='text'?'':tabs([['general','Geral'],['rule',action?'Ação':'Regras'],['guide','Guia']]))+
 `<div class="props">${body}</div><div class="endActions">${btn('duplicate','Duplicar','copy')}${tool('delete','trash','Excluir componente','danger')}</div>`
}
function updateProp(el){
 const key=el.dataset.key,i=selected()||current(),old=i[key]
 let v=el.value
 if(key!=='tip'&&key!=='why'&&key!=='placeholder'&&key!=='message'&&key!=='initial'&&!v.trim())v=old
 if(key==='style')v=el.value
 if(key==='values')v=[...new Set(el.value.split('\n').map(x=>x.trim()).filter(Boolean))].slice(0,25)
 if(Array.isArray(v)&&!v.length)v=old
 if(['x','y','w','h'].includes(key)){
  const ranges={x:[0,W-i.w],y:[0,H-i.h],w:[36,W-i.x],h:[24,H-i.y]}
  v=clamp(Math.round(+v),...ranges[key])
 }
 if(JSON.stringify(old)===JSON.stringify(v)){if(!Array.isArray(v))el.value=v;return}
 remember();i[key]=v
 if(key==='values')for(const k of ['want','alt','initial'])if(!v.includes(i[k]))i[k]=v[0]
 if(key==='style'&&i.type==='select')i.h=Math.min(H-i.y,v==='radio'?48:76)
 store();draw()
 if(key==='title'){
  const b=$('left').querySelector('.page.active b:last-child:not(.mini *)');if(b)b.textContent=v
 }
 // Preserve the next click when a text box loses focus.
 if(['values','style','rule','action'].includes(key))inspector()
 else{
  const title=$('right').querySelector('.identity span')
  if((key==='label'||key==='title')&&title.firstChild)title.firstChild.textContent=v
  if(['x','y','w','h'].includes(key))el.value=v
 }
 if(key==='title')document.querySelector('.crumb').textContent=v
 const mini=$('left').querySelector('.page.active .mini');if(mini)mini.innerHTML=contents(current(),true)
 const status=document.querySelector('.status')
 status.innerHTML=saved?ic('save')+' Salvo localmente':ic('info')+' Exporte para salvar'
 document.querySelector('[data-cmd=undo]').disabled=false
 document.querySelector('[data-cmd=redo]').disabled=true
}
function add(kind,point){
 if(current().items.length>=60)return notify('Limite de 60 componentes por tela.')
 const [w,h]=({input:[268,74],select:[244,74],toggle:[252,42],button:[154,42],spot:[150,46],text:[245,55]})[kind]
 const defaults={input:{rule:'required',initial:'',want:'Exemplo',alt:'Outro'},select:{rule:'equal',values:['Opção 1','Opção 2'],initial:'Opção 1',want:'Opção 2',alt:'Opção 2'},toggle:{rule:'equal',initial:'Não',want:'Sim',alt:'Sim'},button:{action:'go'},spot:{action:'go'}}
 const n=current().items.length,id=uid(),next=project.pages[project.pages.indexOf(current())+1]||project.pages[0]
 const x=point?point.x-w/2:60+20*(n%5),y=point?point.y-h/2:90+(n*84)%470
 const i=item(id,kind,palette[kind],clamp(Math.round(x),0,W-w),clamp(Math.round(y),0,H-h),w,h,{...defaults[kind],to:next.id})
 change(()=>{current().items.push(i);sel=id;tab='general';drawer='';pan=false})
}
function duplicate(){
 const i=selected()
 if(!i||current().items.length>=60)return
 const copy={...structuredClone(i),id:uid(),x:Math.min(W-i.w,i.x+18),y:Math.min(H-i.h,i.y+30)}
 change(()=>{current().items.push(copy);sel=copy.id})
}
function move(e){
 const d=drag
 if(!d)return
 if(d.pan){$('canvas').scrollTo(d.x+d.sx-e.clientX,d.y+d.sy-e.clientY);return}
 let dx=Math.round((e.clientX-d.sx)/scale),dy=Math.round((e.clientY-d.sy)/scale)
 if(!d.state&&Math.abs(dx)+Math.abs(dy)<4)return
 d.state??=snapshot()
 const i=selected()
 if(d.resize){
  i.w=clamp(d.w+dx,36,W-i.x);i.h=clamp(d.h+dy,24,H-i.y)
 }else{
  i.x=clamp(d.x+dx,0,W-i.w);i.y=clamp(d.y+dy,0,H-i.h)
 }
 draw()
}
function endDrag(){
 if(drag?.state){remember(drag.state);store();render()}
 drag=null
}
$('canvas').onpointerdown=e=>{
 if(document.activeElement?.dataset.key)document.activeElement.blur()
 if(!edit()||e.button!==0)return
 const a=e.target.closest('.node'),sx=e.clientX,sy=e.clientY
 if(pan)drag={pan:true,x:$('canvas').scrollLeft,y:$('canvas').scrollTop,sx,sy}
 else if(a){
  const i=current().items.find(i=>i.id===a.dataset.id)
  drag={...i,sx,sy,resize:e.target.hasAttribute('data-resize')}
  selectedItem(i)
 }else{sel='';inspector();draw();return}
 e.preventDefault();$('canvas').setPointerCapture(e.pointerId)
}
$('canvas').onpointermove=move
$('canvas').onpointerup=$('canvas').onpointercancel=endDrag
$('left').ondragstart=e=>{const tile=e.target.closest('[data-kind]');if(tile)e.dataTransfer.setData('application/x-rn-item',tile.dataset.kind)}
$('scene').ondragover=e=>e.preventDefault()
$('scene').ondrop=e=>{
 e.preventDefault();if(!edit())return
 const kind=e.dataTransfer.getData('application/x-rn-item'),r=$('scene').getBoundingClientRect()
 if(Object.hasOwn(palette,kind))add(kind,{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale})
}


function start(which,from){
 $('toast').classList.remove('visible')
 const key=which==='challenge'
 mode=which;drawer='';pan=false;zoom=0;warning=''
 const blank=()=>({pid:from||project.pages[0].id,data:{},help:false,errors:0,done:false})
 run=key?(challenge??=blank()):(practice??=blank())
 pid=run.pid;run.mark='';render()
}
function goTo(id){
 $('toast').classList.remove('visible')
 run.pid=pid=id;run.mark='';run.help=false;drawer='';warning='';zoom=0;render()
}
function objective(i){
 if(i.rule==='required')return 'Preenchimento obrigatório'
 return (i.rule==='prefix'?'Prefixo · ':'')+want(i)
}
function guide(){
 const pane=$('right'),p=current(),fields=p.items.filter(activeRule),missing=fields.find(i=>!valid(i))
 const action=p.items.find(i=>i.action==='check'||i.action==='finish')||p.items.find(i=>i.action)
 const goal=missing||action
 const hint=goal?.tip?.replaceAll('{valor}',want(goal)||'')|| (missing?'Confira '+goal.label+' e use o valor solicitado.':action?'Clique em '+action.label+'.':'Adicione uma ação para prosseguir.')
 const guided=mode==='guided'||run.help
 const progress=project.pages.indexOf(p)
 const requirements=mode==='challenge'&&!fields.length&&progress===0?all().filter(activeRule):fields
 pane.innerHTML=`<div class="pair"><h2>${ic('guide',19)} ${mode==='challenge'?'Desafio independente':'Guia da missão'}</h2>${tool('hide','close','Fechar painel','drawerBtn')}</div>`+
 (run.done?`<div class="won">${ic('check',33)}</div><h2>Laboratório concluído</h2><p>Você concluiu o roteiro com ${run.errors} tentativa(s) de validação incorreta(s).</p>`+
 all().filter(activeRule).map(i=>`<div class="req ok">${ic('check')}<span>${esc(i.label)}<small>${esc(value(i))}</small></span></div>`).join('')+
 btn(mode==='challenge'?'restart':'mode:challenge',mode==='challenge'?'Refazer desafio':'Tentar desafio','target','wide primary')+btn('return','Editar laboratório','pencil','wide plain'):
 `<div class="dots">${project.pages.map((_,j)=>`<i class="${j<=progress?'ok':''}"></i>`).join('')}</div>
 <div class="eyebrow">Tela ${progress+1} de ${project.pages.length}</div><h2>${esc(p.title)}</h2>
 <p>${esc(project.intro)}</p>
 ${warning?`<div role="alert" class="warn">${esc(warning)}</div>`:''}
 ${requirements.map(i=>`<div class="req ${valid(i)&&mode!=='challenge'?'ok':''}">${ic(valid(i)&&mode!=='challenge'?'check':'target',16)}<span>${esc(i.label)}<small>${esc(objective(i))}</small></span></div>`).join('')}
 ${mode==='challenge'?note('Projeto separado, sem dicas. A prática fica guardada até você voltar ao editor.'):guided?`<div class="hint"><strong>${ic('cursor')} Próximo passo</strong><p>${esc(hint)}</p>${goal?btn('show','Mostrar onde clicar','target','plain wide'):''}</div>${goal?.why?'<h3>Por que isso importa?</h3><p>'+esc(goal.why)+'</p>':''}`:btn('help','Pedir uma dica','info','wide plain')}`)
}
function highlight(id){
 const el=$('scene').querySelector(`[data-id="${id}"]`)
 if(!el)return
 el.classList.add('mark');el.scrollIntoView({block:'nearest',inline:'nearest'})
 setTimeout(()=>el.classList.remove('mark'),3200)
}
function execute(id){
 if(edit()||run.done)return
 const action=current().items.find(i=>i.id===id)
 if(!action)return
 const end=action.action==='finish'
 const bad=(end?all():current().items).find(i=>!valid(i))
 if(action.action!=='go'&&bad){
  const page=project.pages.find(p=>p.items.includes(bad))
  if(page.id!==pid)goTo(page.id)
  run.errors++;warning=mode==='challenge'?'A configuração ainda não atende aos requisitos. Revise os valores.':bad.label+' · '+(bad.message||'Confira o valor esperado.')
  guide();notify(warning)
  if(mode!=='challenge')highlight(bad.id)
  return
 }
 if(end){run.done=true;guide();$('scene').inert=true;drawer='right';document.body.dataset.drawer=drawer;return}
 if(!project.pages.some(p=>p.id===action.to))return notify('Defina a tela de destino no editor.')
 goTo(action.to)
}
$('scene').oninput=e=>{
 if(edit()||run.done)return
 const el=e.target,id=el.dataset.field
 if(!id)return
 run.data[id]=el.type==='checkbox'?(el.checked?'Sim':'Não'):el.value
 warning='';$('toast').classList.remove('visible');run.mark='';guide()
}
function menu(el,content){
 const pop=$('pop'),r=el.getBoundingClientRect()
 pop.innerHTML=content;pop.hidden=false
 pop.style.left=clamp(r.right-pop.offsetWidth,6,innerWidth-pop.offsetWidth-6)+'px'
 pop.style.top=r.bottom+8+'px'
}
function dialog(title,body,confirm,action){
 const d=$('dialog')
 d.innerHTML=`<div class="pair"><h2>${esc(title)}</h2>${tool('close','close','Fechar')}</div>${body}<p id="err"></p><div class="inline">${btn('close','Cancelar','','plain')}${btn('confirm',confirm,'','primary')}</div>`
 d.querySelector('[data-cmd=confirm]').onclick=()=>{
  try{action();d.close()}catch(e){$('err').textContent=e.message}
 }
 d.showModal()
}
function named(lab=false,newPage=false){
 if(newPage&&project.pages.length>=16)return notify('Limite de 16 telas.')
 dialog(lab?'Editar laboratório':'Nova tela',`<label class="prop">Nome<input id="name" maxlength="70" value="${esc(lab?project.title:'Nova tela')}"></label>`+
 (lab?`<label class="prop">Missão<textarea id="mission" maxlength="480">${esc(project.intro)}</textarea></label>`:`<label class="prop">Modelo<select id="skin">${[['blank','Tela em branco'],...project.pages.map(p=>[p.id,'Cópia de '+p.title])].map(o=>option(...o,'blank')).join('')}</select></label>`),lab?'Salvar':'Criar tela',()=>{
 const title=$('name').value.trim()
 if(!title)throw Error('Informe o nome.')
 if(lab)return change(()=>{project.title=title;project.intro=$('mission').value.trim()})
 copyPage(project.pages.find(p=>p.id===$('skin').value),title)
 })
 $('name').select()
}
function copyPage(source,title){
 if(project.pages.length>=16)return notify('Limite de 16 telas.')
 const p=source?structuredClone(source):page('',title,'blank')
 p.title=title;p.id=uid()
 p.items.forEach(i=>i.id=uid())
 change(()=>{project.pages.push(p);pid=p.id;sel='';drawer='';zoom=0;pan=false})
}
function replaceProject(data,caption){
 dialog(caption,`<p>O rascunho atual será substituído por <b>${esc(data.title)}</b> com ${data.pages.length} tela(s). Você pode desfazer a troca.</p>`,'Continuar',()=>{
 change(()=>{project=data;pid=data.pages.find(p=>p.id==='create')?.id||data.pages[0].id;sel=current().items.find(i=>i.id==='bucket')?.id||'';tab='rule';zoom=0;drawer='';pan=false})
 })
}
function download(){
 const text=JSON.stringify({format:'RocketNeuro.Visual.Preview',version:1,project},null,2)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}))
 a.download=(project.title.replace(/[^\p{L}0-9]+/gu,'-').slice(0,56)||'Lab')+'.rnlab.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function validate(p){
 const check=x=>{if(!x)throw Error('Projeto inválido. Use um JSON exportado por esta prévia.')}
 const ids=new Set()
 function identifier(k){check(typeof k==='string'&&/^[a-zA-Z][a-zA-Z0-9]{0,50}$/.test(k)&&!(k in Object.prototype)&&!ids.has(k));ids.add(k)}
 const label=x=>typeof x==='string'&&x.length<=500
 check(label(p?.title)&&label(p.intro)&&Array.isArray(p.pages)&&p.pages.length>0&&p.pages.length<=16)
 for(const page of p.pages){
  identifier(page.id);check(label(page.title)&&['blank','home','list','create','result'].includes(page.skin))
  check(!page.photo||typeof page.photo==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(page.photo))
  check(Array.isArray(page.items)&&page.items.length<=60)
  for(const i of page.items){
   identifier(i.id)
   check(typeof i.type==='string'&&Object.hasOwn(palette,i.type)&&label(i.label))
   check([undefined,'','link','radio','service'].includes(i.style))
   check([i.x,i.y,i.w,i.h].every(Number.isInteger)&&i.x>=0&&i.y>=0&&i.w>=36&&i.h>=24&&i.x+i.w<=W&&i.y+i.h<=H)
   for(const k of ['initial','tip','why','message','placeholder','want','alt','to'])check(i[k]===undefined||label(i[k]))
   check([undefined,'none','equal','prefix','required'].includes(i.rule))
   if(['equal','prefix'].includes(i.rule))check(label(i.want)&&label(i.alt))
   if(i.type==='select')check(Array.isArray(i.values)&&i.values.length>0&&i.values.length<=25&&i.values.every(label))
   if(['button','spot'].includes(i.type))check(['go','check','finish'].includes(i.action))
   else check(!i.action)
  }
 }
 return p
}
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
  if(f.size>26000000)throw Error()
  const d=JSON.parse(await f.text())
  if(d.format!=='RocketNeuro.Visual.Preview'||d.version!==1)throw Error()
  replaceProject(validate(d.project),'Importar projeto')
 }catch{notify('Use um arquivo .rnlab.json desta prévia de até 26 MB.')}
}
$('photo').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 if(f.size>1800000||!['image/png','image/jpeg','image/webp'].includes(f.type))return notify('Escolha PNG, JPG ou WebP de até 1,8 MB.')
 const reader=new FileReader(),p=current()
 reader.onload=async()=>{
  const image=new Image();image.src=reader.result
  try{await image.decode()}catch{return notify('Imagem inválida.')}
  if(!edit()||p!==current())return
  change(()=>{p.photo=reader.result;sel='';drawer=''})
  notify('Captura aplicada. Arraste um campo ou uma área clicável para a tela.')
 }
 reader.readAsDataURL(f)
}


let returnState
function command(cmd,el){
 const [id,arg]=cmd.split(':'),p=current(),i=selected(),n=project.pages.indexOf(p)
 switch(id){
 case 'file':return menu(el,btn('renameLab','Editar missão','pencil')+btn('new','Novo laboratório','plus')+'<hr>'+btn('import','Importar projeto','import')+btn('export','Exportar projeto','export')+'<hr>'+btn('restore','Restaurar exemplo AWS','reset'))
 case 'new':return replaceProject({title:'Meu laboratório',intro:'Complete as tarefas do ambiente simulado.',pages:[page('first','Início','blank')]},'Novo laboratório')
 case 'restore':return replaceProject(example(),'Restaurar exemplo AWS')
 case 'renameLab':return named(true)
 case 'import':return $('file').click()
 case 'export':return download()
 case 'background':return $('photo').click()
 case 'clearPhoto':return change(()=>delete p.photo)
 case 'testmenu':return menu(el,btn('test','Desde o início','play')+btn('here','A partir desta tela','screen')+btn('alone','Testar desafio','target'))
 case 'test':case 'here':case 'alone':
  returnState={pid,sel,tab,zoom};practice=challenge=null
  return start(id==='alone'?'challenge':'guided',id==='here'?pid:null)
 case 'return':({pid,sel,tab,zoom}=returnState);mode='edit';run=null;drawer='';return render()
 case 'mode':return start(arg)
 case 'restart':
  if(mode==='challenge')challenge=null;else practice=null
  return start(mode)
 case 'help':run.help=true;return guide()
 case 'show':drawer='';document.body.dataset.drawer='';return highlight((p.items.find(i=>!valid(i))||p.items.find(i=>i.action==='check'||i.action==='finish')||p.items.find(i=>i.action))?.id)
 case 'close':return $('dialog').close()
 case 'left':case 'right':drawer=drawer===id?'':id;document.body.dataset.drawer=drawer;return
 case 'hide':drawer=matchMedia('(max-width:620px) and (min-height:670px)').matches?'fold':'';document.body.dataset.drawer='';return
 case 'page':return navigate(arg)
 case 'prev':case 'next':return navigate(project.pages[n+(id==='prev'?-1:1)].id)
 case 'pageConfig':sel='';drawer='right';return render()
 case 'pick':return selectedItem(p.items.find(i=>i.id===arg))
 case 'addPage':return named(false,true)
 case 'duplicatePage':return copyPage(p,'Cópia · '+p.title)
 case 'removePage':
  if(project.pages.length===1)return
  return dialog('Excluir tela?',`<p>As ações que abrem esta tela serão redirecionadas para a primeira tela restante.</p>`,'Excluir',()=>change(()=>{
   project.pages.splice(n,1);pid=project.pages[0].id;sel=''
   all().forEach(i=>{if(i.to===p.id)i.to=pid})
  }))
 case 'earlier':case 'later':return change(()=>{project.pages.splice(n,1);project.pages.splice(n+(id==='earlier'?-1:1),0,p)})
 case 'tab':tab=arg;return inspector()
 case 'add':return add(arg)
 case 'duplicate':return duplicate()
 case 'delete':if(i)change(()=>{p.items=p.items.filter(x=>x!==i);sel=''});return
 case 'undo':return historyStep(undo,redo)
 case 'redo':return historyStep(redo,undo)
 case 'pointer':case 'hand':pan=id==='hand';return render()
 case 'in':case 'out':case 'fit':zoom=id==='fit'?0:clamp(scale+(id==='in'?.1:-.1),.25,2);return resize()
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cmd]'),a=e.target.closest('[data-action]')
 const closed=$('pop').hidden
 $('pop').hidden=true
 if(b){
  if(!closed&&['file','testmenu'].includes(b.dataset.cmd))return
  command(b.dataset.cmd,b)
 }else if(a)execute(a.dataset.action)
})
$('right').onchange=e=>{if(e.target.dataset.key)updateProp(e.target)}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('pop').hidden=true;document.body.dataset.drawer=drawer='';return}
 if(!edit()||e.target.matches('input,textarea,select')||$('dialog').open)return
 const key=e.key.toLowerCase()
 const cmd=(e.ctrlKey||e.metaKey)?({z:e.shiftKey?'redo':'undo',y:'redo',d:'duplicate'}[key]):key==='delete'?'delete':''
 if(cmd){e.preventDefault();command(cmd)}
})
try{const data=localStorage.getItem(KEY);if(data)project=validate(JSON.parse(data))}catch{saved=false}
if(current().id!==pid){pid=project.pages[0].id;sel=''}
new ResizeObserver(resize).observe($('canvas'))
render()
})()
