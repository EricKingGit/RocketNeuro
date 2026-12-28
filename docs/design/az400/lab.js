
'use strict'
const $=id=>document.getElementById(id), dialog=document.querySelector('dialog')
const paths={
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 help:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M12 12h.01',
 reset:'M3 11a9 9 0 1 1 2 7 M3 4v7h7',
 clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 shield:'M12 22s8-4 8-12V5l-8-3-8 3v5c0 8 8 12 8 12m-4-10 3 3 5-6',
 check:'m5 12 4 4 10-10',x:'M6 6l12 12M6 18 18 6',plus:'M5 12h14M12 5v14',
 bulb:'M9 17c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9zM10 21h4',
 cursor:'m4 3 6 17 2-7 7-3z m9 10 7 7',
 branch:'M6 3v12m0 0c8 0 12-2 12-7M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 dots:'M4 12h.1m7.9 0h.1m7.9 0h.1',
 boards:'M3 4h18v16H3zM9 4v16M15 4v16M5 8h2m4 0h2m4 0h2',
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 pipe:'M8 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M8 12h4V5h4M12 12v7h4M16 2h6v6h-6zM16 16h6v6h-6z',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6',
 folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10H2z',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',
 save:'M7 18a5 5 0 1 1 0-10 6 6 0 0 1 11 2 4 4 0 1 1 0 8M9 16l2 2 5-6',
 lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4',
}
function icon(name,size=17,color='currentColor'){
 return `<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='folder'?color:'none'}" stroke="${color}" stroke-width="${name==='dots'?4:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(id,label,cls='tool',extra='')=>`<button class="${cls}" data-do="${id}" ${extra}>${label}</button>`
const heading=(title,tools='')=>`<div class="heading"><h2>${title}</h2>${tools}</div>`
const box=(t,p)=>`<div class="box"><h3>${t}</h3><p>${p}</p></div>`
const crumb=(act,label,title)=>`<div class="path">${btn(act,label,'link')}${icon('right',13)}${title}</div>`
const pill=(s,c='')=>`<span class="pill ${c}">${s}</span>`
const guideModes=['Guiado','Assistido','Desafio']
const tasks=['Abrir as políticas da main','Exigir revisão e vínculo','Configurar a validação','Criar o Pull Request','Investigar e corrigir a falha','Concluir a integração']
const scenarios=[
 {name:'Portal',repo:'portal-web',branch:'feature/frete',ticket:842,summary:'Frete grátis a partir de R$ 150',brief:'Um erro no frete chegou à produção. Exija revisão e testes antes de integrar novas mudanças.',file:'frete.ts',pipeline:'portal-ci',reviewers:2,initial:'return subtotal > 150 ? 0 : 15;',signature:'function frete(subtotal: number) {',spec:'O frete custa R$ 15 para compras abaixo de R$ 150. A partir de R$ 150, inclusive, o frete é gratuito.',cases:[[149,15],[150,0],[151,0],[0,15],[300,0],[149.99,15]]},
 {name:'Catálogo',repo:'catalog-api',branch:'fix/estoque',ticket:971,summary:'Corrigir a reserva do último item',brief:'Uma reserva esgotou o estoque. Proteja a main do Catálogo e entregue a correção sem ajuda.',file:'reserva.ts',pipeline:'catalog-ci',reviewers:1,initial:'return estoque > pedido;',signature:'function reservar(estoque: number, pedido: number) {',spec:'O pedido deve ter quantidade positiva e não pode superar o estoque. É permitido reservar a última unidade.',cases:[[5,4,true],[5,5,true],[5,0,false],[3,4,false],[0,0,false],[8,-1,false],[1,1,true]]}
]
const key='rocketneuro.preview.az400.lab04.v1'
let mode=0,db={},persistent=true
try{db=JSON.parse(localStorage.getItem(key)||'{}');mode=db.mode||0}catch{persistent=false}
let c,s,menu='',selected='',hint=false,target='',timer,noticeTimer
function init(){
 c=scenarios[mode===2?1:0]
 s=db[c.repo]??={page:'files',viewed:false,policy:{enabled:false,n:1,self:false,linked:false,build:null},pr:false,title:c.summary,linked:false,votes:0,runs:[],code:c.initial,edit:c.initial,complete:false,source:false,hints:0}
 selected='main';hint=false;menu=''

 logId=null
 render()
}
const pol=()=>s.policy
const validReview=()=>pol().enabled&&pol().n===c.reviewers&&!pol().self&&pol().linked
const validBuild=()=>pol().build?.name===c.pipeline&&pol().build.auto&&pol().build.required
const current=()=>s.runs.at(-1)
const passed=()=>current()?.status==='passed'&&current().code===s.code&&current().name===c.pipeline
const approved=()=>s.votes>=pol().n
const ready=()=>s.viewed&&validReview()&&validBuild()&&s.pr&&s.linked&&approved()&&passed()
function phase(){
 if(s.complete)return 6
 if(!s.viewed)return 0
 if(!validReview())return 1
 if(!validBuild())return 2
 if(!s.pr)return 3
 return passed()?5:4
}
function persist(){
 db.mode=mode
 try{localStorage.setItem(key,JSON.stringify(db))}catch{persistent=false}
 $('saved').innerHTML=icon('save',16)+(persistent?'Progresso salvo neste navegador':'Progresso apenas nesta sessão')
}
function notify(text){
 clearTimeout(noticeTimer);$('notice').textContent=text
 noticeTimer=setTimeout(()=>$('notice').textContent='',4200)
}
function popup(title,content,action='',label='Salvar'){
 dialog.innerHTML=heading(`<span id="dialog-title">${title}</span>`,btn('close',icon('x'),'plain','aria-label="Fechar"'))+content+
 `<div class="actions">${btn('close','Cancelar')}${action?btn(action,label,'tool primary'):''}</div>`
 if(!dialog.open)dialog.showModal()
}
function go(page){
 menu='';s.page=page;render()
}
function runBuild(){
 const b=pol().build
 if(!s.pr||!b||s.complete)return
 s.runs.push({id:420+s.runs.length,name:b.name,status:'running',code:s.code,at:Date.now()})
}
function test(code){
 const src=code.trim().replace(/^return\s+/,'').replace(/;$/,'').replace(/\s/g,'')
 const cmp=(a,op,b)=>({'>':a>b,'>=':a>=b,'<':a<b,'<=':a<=b,'==':a===b,'===':a===b,'!=':a!==b,'!==':a!==b})[op]
 // Interpret only the two small expression grammars. Never run learner code.
 const expr=/^(subtotal|\d+(?:\.\d+)?)(>=|<=|>|<|===?|!==?)(subtotal|\d+(?:\.\d+)?)\?(\d+):(\d+)$/.exec(src)
 const terms=src.replace(/[()]/g,'').split('&&').map(t=>/^(pedido|estoque|-?\d+)(>=|<=|>|<|===?|!==?)(pedido|estoque|-?\d+)$/.exec(t))
 if(/[()]/.test(code)||!/^return\s+/.test(code.trim())||(c===scenarios[0]?!expr:terms.some(t=>!t)||terms.length>3))return null
 return c.cases.map(row=>{
  const expected=row.at(-1),args=row.slice(0,-1)
  const val=x=>({subtotal:args[0],estoque:args[0],pedido:args[1]})[x]??Number(x)
  const check=t=>cmp(val(t[1]),t[2],val(t[3]))
  const actual=expr?Number(expr[check(expr)?4:5]):terms.every(check)
  return {args:args.join(', '),expected,actual,ok:expected===actual}
 })
}
function buildTick(){
 clearTimeout(timer)
 const b=current()
 if(b?.status!=='running')return
 const left=1500-(Date.now()-b.at)
 if(left>0){timer=setTimeout(()=>render(),left+25);return}
 b.status=b.name===c.pipeline&&!test(b.code)?.every(x=>x.ok)?'failed':'passed'
}
function nav(){
 const p=s.page
 const link=(id,title,glyph,color,children=false)=>btn(id,(glyph?icon(glyph,18,color):'')+title+(children?`<span class="chev">${icon('down',14)}</span>`:''),'menuitem '+(glyph?'':'sub ')+(children?'group ':'')+((!children&&(p===id||id==='branches'&&p==='policy'||id==='pulls'&&['new','pr'].includes(p)||id==='pipes'&&p==='log'||id==='files'&&p==='edit'))?'on':'' ))
 $('bar').innerHTML=`<div class="dev"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0878d0" d="M1 9l5-3v11l7 2V5L6 6l9-5 8 3v16l-8 3-9-6-5-2z"/></svg>Azure DevOps</div><div class="crumb">Fabrikam<i>/</i>${c.name}<span class="long">/</span><span class="long">${['overview','boards','pipes','log'].includes(p)?({overview:'Overview',boards:'Boards',pipes:'Pipelines',log:'Pipelines'})[p]:'Repos'}</span></div><span class="sim">Simulação local</span><span class="avatar">EU</span>`
 document.querySelector('nav').innerHTML=`<div class="project"><b>${c.name[0]}</b>${c.name}</div>`+link('overview','Overview','overview','#5367bc')+link('boards','Boards','boards','#1981c9')+link('files','Repos','branch','#e55229',true)+link('files','Files')+link('branches','Branches')+link('pulls','Pull requests')+link('pipes','Pipelines','pipe','#1879c9')
}
function showFiles(){
 const main=!s.source
 const rows=[['folder','src','Atualizar regra de negócio','2 h'],['folder','tests','Cobrir casos de limite','4 h'],['file','azure-pipelines.yml','Validar testes no PR','1 dia'],['file','package.json','Atualizar dependências','2 dias'],['file','README.md','Documentar o projeto','3 dias']]
 return `<div class="repo row">${icon('branch',18,'#de5428')}${c.repo}</div>`+
 heading('Files',btn('switch',icon('branch',15)+(main?'main':c.branch)+icon('down',14)))+
 `<div class="table"><div class="tr thead"><span>Name</span><span>Last commit</span><span>Updated</span></div>${rows.map(([type,name,desc,date],i)=>`<div class="tr">${btn('file-'+i,icon(type,18,type==='folder'?'#dda42f':'#748297')+name,'file')}<span>${desc}</span><span>${date}</span></div>`).join('')}</div>`+
 `<div class="box"><h3>${icon('book',18,'#566881')} README.md</h3><p class="meta">${c.name} · ${c.repo}</p><p>${c.spec}</p>${btn('boards',`Ver requisito #${c.ticket} ${icon('right',14)}`,'link','style="margin-top:9px"')}</div>`
}
function branches(){
 return heading('Branches')+`<p class="subtle">${c.repo} · 2 branches</p><div class="table"><div class="tr branch thead"><span>Name</span><span>Last commit</span><span></span></div>`+
 ['main',c.branch].map((name,i)=>`<div class="tr branch"><div class="row">${icon('branch',16)}<strong>${name}</strong>${i?'':pill('Default')}${!i&&Object.values(pol()).some((v,j)=>j!==1&&!!v)?icon('shield',16,'#16805a'):''}</div><span>${!i&&s.complete?'Merged PR #43':i?'Ajustar regra':'Atualizar versão'}</span><div class="dropdown">${btn('menu'+i,icon('dots'),'plain',`aria-label="Mais opções de ${name}" aria-expanded="${menu===name}"`)}${menu===name?`<div class="pop">${btn('policy',icon('shield')+'Branch policies','plain')}${btn('browse',icon('folder')+'View files','plain')}</div>`:''}</div></div>`).join('')+'</div>'
}
function check(id,title,on,major=false){
 return `<label class="check ${major?'major':''}" data-mark="${id}"><input id="${id}" type="checkbox" ${on?'checked':''}>${title}</label>`
}
function policies(){
 const p=pol(),b=p.build
 return crumb('branches','Branches',selected)+heading('Branch policies',pill('main'))+`<p class="subtle">As mudanças são salvas automaticamente nesta simulação.</p>
 <div class="rule">${check('enabled','Require a minimum number of reviewers',p.enabled,true)}
 ${p.enabled?`<div class="indent"><label>Minimum number of reviewers <select id="n" class="control" style="width:70px;display:inline;margin:0 0 0 6px">${[1,2,3,4].map(n=>`<option ${p.n===n?'selected':''}>${n}</option>`).join('')}</select></label>${check('self','Allow requestors to approve their own changes',p.self)}</div>`:''}</div>
 <div class="rule">${check('linked','Check for linked work items',p.linked,true)}${p.linked?'<div class="indent meta">Required</div>':''}</div>
 <div class="between" style="margin-top:20px"><h3>Build Validation</h3>${btn('build',b?'Edit':icon('plus',16)+' Add build policy','tool')}</div>
 ${b?`<div class="box"><strong>${b.name}</strong><p>${b.auto?'Automatic':'Manual'} · ${b.required?'Required':'Optional'}</p></div>`:'<p class="subtle">No build policies configured.</p>'}
 <div class="actions">${btn(s.pr?'pr':'pulls',s.pr?'View pull request':'Pull requests '+icon('arrow',15),'tool primary')}</div>`
}
function buildDialog(){
 const b=pol().build
 popup('Add build policy',`<label class="field">Build pipeline<select id="pipeline">${[c.pipeline,'docs-lint'].map(t=>`<option ${t===b?.name?'selected':''}>${t}</option>`).join('')}</select></label>
 <p class="meta">${c.pipeline} executa os testes da aplicação. docs-lint verifica apenas documentação.</p>
 <label class="field">Trigger<select id="trigger"><option>Automatic</option><option ${b&&!b.auto?'selected':''}>Manual</option></select></label>
 <label class="field">Policy requirement<select id="required"><option>Required</option><option ${b&&!b.required?'selected':''}>Optional</option></select></label>`,'saveBuild','Save')
}

function status(label,ok,action='',fail=false){
 return `<div class="status">${icon(ok?'check':fail?'x':'clock',18,ok?'#0b8d5e':fail?'#c32843':'#ae7310')}<span>${label}</span>${action}</div>`
}
function pr(){
 const b=pol().build,r=current(),fail=r?.status==='failed',runs=r?.status==='running'
 return crumb('pulls','Pull requests','#43')+heading(esc(s.title),pill(s.complete?'Completed':'Active',s.complete?'good':''))+`<div class="row">${icon('branch')}${c.branch}${icon('arrow',15)} main</div>`+
 (s.complete?`<div class="note">PR #43 integrado à main. O item #${c.ticket} foi concluído.</div>`:'')+
 `<div class="box"><div class="between"><h3>Policy checks</h3>${btn('policy','Branch policies','link')}</div>`+
 (pol().enabled?status(`${s.votes} de ${pol().n} aprovações independentes`,approved(),!approved()?btn('review','Request review'):''):status('Sem revisão obrigatória',false))+
 status(s.linked?`#${c.ticket} · ${c.summary}`:'Nenhum item de trabalho vinculado',s.linked,s.linked?'':btn('link','Link work item'))+
 (b?status(`${b.name} · ${r?'#'+r.id+' '+(fail?'Failed':runs?'Running':'Succeeded'):'Aguardando execução'}${b.required?'':' (opcional)'}`,r?.status==='passed',r?btn('log','View logs'):btn('queue','Queue build'),fail):status('Sem validação de build',false))+
 `</div>${!s.complete&&!ready()?`<div class="note warn">${icon('lock',15)} ${fail&&b?.required?'Build obrigatório com falha. A integração está bloqueada.':!validReview()||!validBuild()?'A proteção da main ainda não atende à missão. Confira as políticas antes de concluir o laboratório.':'Aguardando as verificações obrigatórias.'}</div>`:''}
 <div class="actions">${btn('edit','View changes')}${!s.complete?btn('complete','Complete','tool primary',ready()?'':'disabled'):btn('overview','Overview')}</div>`
}
function runs(){
 return heading('Pipelines')+`<div class="repo row">${icon('pipe',18,'#1266b5')}${c.pipeline}</div>`+
 (!s.runs.length?`<div class="note">Nenhuma execução para este PR.</div>`:'')+
 s.runs.slice().reverse().map(b=>`<div class="status">${btn('log-'+b.id,`#${b.id} · ${b.name}`,'link')}<span>PR #43</span>${pill(b.status,b.status==='failed'?'bad':b.status==='passed'?'good':'')}</div>`).join('')+
 `<div class="actions">${btn(s.pr?'pr':'pulls','Pull requests')}${s.pr&&!s.complete&&pol().build?btn('queue','Run pipeline','tool primary',current()?.status==='running'?'disabled':''):''}</div>`
}
let logId
function logPage(){
 const b=s.runs.find(r=>r.id===logId)||current()
 if(!b)return runs()
 const results=test(b.code)
 const lines=b.status==='running'?'Running tests…':b.name!==c.pipeline?'✓ docs-lint · README.md':results?results.map(t=>t.ok?`<span class="okline">✓</span> ${c.file.split('.')[0]}(${t.args})`:`<span class="errorline">✕ ${c.file.split('.')[0]}(${t.args})\n  Expected: ${t.expected}\n  Received: ${t.actual}</span>`).join('\n'):'<span class="errorline">Expressão não reconhecida pelo simulador.</span>'
 return crumb('pipes','Pipelines',b.name)+heading('Run #'+b.id,pill(b.status,b.status==='failed'?'bad':b.status==='passed'?'good':''))+
 `<pre>01  Checkout · ${c.branch}\n02  npm ci\n03  ${b.name===c.pipeline?'npm test':'npm run lint:docs'}\n\n${lines}\n\n${b.status==='running'?'…':b.status==='failed'?'<span class="errorline">##[error] Process exited with code 1</span>':'<span class="okline">Job succeeded</span>'}</pre>
 <div class="actions">${btn('pr','Pull request #43')}${!s.complete?btn('edit','Edit '+c.file,'tool primary'):''}</div>`
}
function editor(){
 return crumb(s.pr?'pr':'files',s.pr?'Pull request #43':'Files','src / '+c.file)+heading(c.file,pill(s.complete?'main':c.branch))+
 `<p class="subtle">${c.spec}</p><div class="editor">${esc(c.signature)}<label><input id="code" autocomplete="off" spellcheck="false" aria-label="Código da regra" value="${esc(s.edit)}" ${s.complete||!s.pr?'readonly':''}></label>}</div>
 <p class="meta" style="margin-top:10px">Editor simulado · Edite a linha de retorno usando ${c===scenarios[0]?'uma comparação e o operador ternário ? :':'comparações simples, sem parênteses, combinadas com &&'}.</p><div id="lint" role="status"></div>
 <div class="actions">${btn(s.pr?'pr':'files',s.pr?'View pull request':'Files')}${s.pr&&!s.complete?btn('commit','Commit changes','tool primary'):''}</div>`
}
function pageBody(){
 switch(s.page){
 case 'overview':return heading('Overview')+box(c.name,c.brief)+box('Item #'+c.ticket,c.spec)+btn('files','Open repository','tool primary')
 case 'boards':return heading('Boards')+box('#'+c.ticket+' · '+c.summary,c.spec)+pill(s.complete?'Done':'Active',s.complete?'good':'')+`<div class="actions">${btn(s.pr?'pr':'pulls','Pull requests')}</div>`
 case 'branches':return branches()
 case 'policy':return policies()
 case 'pulls':return heading('Pull requests',s.pr?'':btn('new','New pull request','tool primary'))+(s.pr?`<div class="status">${btn('pr','#43 · '+esc(s.title),'link')} ${pill(s.complete?'Completed':'Active')}</div>`:box('Active','Nenhum Pull Request aberto para '+c.repo+'.'))
 case 'new':return crumb('pulls','Pull requests','New')+heading('New pull request')+
 `<div class="row">${icon('branch')}${c.branch} ${icon('arrow')} ${pill('main')}</div><label class="field">Title<input id="title" maxlength="90" value="${esc(s.title)}"></label>
 <div class="between"><h3>Work items</h3>${btn('link',s.linked?'Change':icon('plus',14)+' Link work item')}</div>
 ${s.linked?`<div class="note">#${c.ticket} · ${c.summary}</div>`:''}
 ${box('1 changed file','src/'+c.file)}<div class="actions">${btn('pulls','Cancel')}${btn('create','Create','tool primary')}</div>`
 case 'pr':return pr()
 case 'pipes':return runs()
 case 'log':return logPage()
 case 'edit':return editor()
 default:return showFiles()
 }
}
function coaching(i){
 const p=pol(),page=s.page
 const back=['No menu do projeto, abra <b>Branches</b> em Repos para localizar a branch que recebe as alterações.','branches']
 if(i<=2&&page!=='policy'){
  if(page!=='branches')return back
  if(menu==='main')return ['Escolha <b>Branch policies</b> para definir as condições de integração.','policy']
  return ['Na linha <b>main</b>, abra o menu de três pontos à direita. As regras se aplicam à branch de destino.','menu0']
 }
 if(i===1){
  if(!p.enabled)return ['Ative <b>Require a minimum number of reviewers</b>. A tarefa exige duas aprovações independentes.','enabled']
  if(p.n!==c.reviewers)return ['Ajuste <b>Minimum number of reviewers</b> para '+c.reviewers+'.','n']
  if(p.self)return ['Desmarque <b>Allow requestors to approve their own changes</b> para que o voto do autor não conte.','self']
  return ['Ative <b>Check for linked work items</b>. Mantenha a autoaprovação desmarcada.','linked']
 }
 if(i===2)return ['Em <b>Build Validation</b>, '+(p.build?'edite a política':'adicione uma política')+' e selecione <b>'+c.pipeline+'</b>, <b>Automatic</b> e <b>Required</b>. Salve em <b>Save</b>.','build']
 if(i===3){
  if(page==='pulls')return ['Selecione <b>New pull request</b>. A alteração já está na branch '+c.branch+'.','new']
  if(page==='new')return s.linked?['Confira o destino <b>main</b> e selecione <b>Create</b> para iniciar a validação.','create']:['Use <b>Link work item</b> para vincular o item <b>#'+c.ticket+'</b> à alteração.','link']
  return ['Abra <b>Pull requests</b> em Repos para propor a mudança em '+c.branch+'.','pulls']
 }
 if(page==='pulls')return ['Abra o <b>PR #43</b> para conferir as políticas.','pr']
 if(i===4){
  if(current()?.status==='running')return ['Aguarde a execução do pipeline. A validação é automática a cada novo commit.','']
  if(page==='edit')return ['No valor de R$ 150, o frete já deve ser zero. Troque <b>&gt;</b> por <b>&gt;=</b> e use <b>Commit changes</b>.','code']
  if(page==='log')return ['Compare <b>Expected</b> e <b>Received</b> para a entrada 150. Abra <b>Edit frete.ts</b> para corrigir a condição.','edit']
  if(page==='pr')return ['O build falhou. Abra <b>View logs</b> e identifique qual valor de compra produziu o frete incorreto.','log']
  if(page==='pipes')return ['Abra a execução mais recente do pipeline de validação.','log-'+current()?.id]
 }
 if(i===5&&page==='pr'){
  if(!s.linked)return ['Use <b>Link work item</b> para vincular o requisito #'+c.ticket+'.','link']
  if(!approved())return ['Selecione <b>Request review</b> para solicitar os votos dos revisores fictícios.','review']
  return ['A revisão e a validação passaram. Use <b>Complete</b> para integrar a alteração à main.','complete']
 }
 if(page==='log')return ['Volte ao <b>Pull request #43</b> para conferir a validação atualizada.','pr']
 return ['Abra <b>Pull requests</b> e volte ao PR #43.','pulls']
}
function guide(){
 const i=phase(),isChallenge=mode===2
 const hints=[
 'As políticas protegem a branch que recebe o código. Configurar a branch de origem deixaria a main desprotegida.',
 'A revisão independente ajuda a encontrar erros. O vínculo obrigatório mantém a mudança rastreável até o requisito.',
 'Automatic inicia o build a cada atualização do PR. Required impede a integração enquanto a validação falhar.',
 'Um PR permite avaliar a diferença entre as branches antes de alterar a main.',
 'Um teste de limite revela diferenças entre “acima de” e “a partir de”. Use o menor exemplo que reproduz a falha.',
 'A aprovação humana e o build verificam riscos diferentes. Um não substitui o outro.'
 ]
 const goals=['Localize as regras de proteção da branch de destino.','Exija exatamente duas aprovações, sem voto do autor, e um item de trabalho vinculado.','Exija o pipeline de testes da aplicação em toda atualização do PR.','Abra um PR de '+c.branch+' para main com o item #'+c.ticket+'.','Investigue a falha e envie a correção na branch de origem.','Obtenha os votos necessários e finalize o PR.']
 const [text,action]=i<6?coaching(i):['','']
 target=action
 const showing=mode===0||hint
 const title=i===6?'Missão concluída':isChallenge?'Desafio independente':'Guia da missão'
 const top=`<div class="between"><h2 class="row">${icon(i===6?'shield':isChallenge?'target':'book',21,'#8cbfff')}${title}</h2><span class="count">${i} de 6</span></div><div class="progress"><span style="width:${i/6*100}%"></span></div>`
 const end=`<div class="note">PR #43 integrado · ${c.repo}</div><p>${s.votes} ${s.votes===1?'aprovação':'aprovações'} · ${s.runs.length} execuções · ${s.hints} ajudas solicitadas.</p><div class="tip"><h4>O que você demonstrou</h4>Você protegeu a main, vinculou um requisito, corrigiu a regra e entregou um build verde. ${s.runs.some(r=>r.status==='failed')?'O histórico em Pipelines permite comparar a falha com a correção.':''}</div>`+btn(isChallenge?'reset':'mode2',isChallenge?'Refazer desafio':'Tentar outro projeto sem ajuda '+icon('arrow'),'guideBtn')
 const challenge=`<p>Proteja a main com uma aprovação independente, sem voto do autor, vínculo obrigatório e testes automáticos obrigatórios.</p><div class="tip"><h4>Entrega esperada</h4>Integre a branch ${c.branch} após corrigir o defeito do item #${c.ticket}. Consulte Boards para conferir o requisito. Verifique as evidências em Pipelines.</div><div class="tip"><h4>Ambiente independente</h4>Seu avanço no Portal está salvo. Use Guiado ou Assistido para voltar.</div>`
 $('guide').innerHTML=top+(i===6?end:isChallenge?challenge:tasks.map((label,j)=>`<div class="step ${j<i?'done':j===i?'active':''}"><div class="num">${j<i?icon('check',15):j+1}</div><div><h3>${label}</h3>
 ${j===i?`<div class="instruction">${showing?text:goals[j]}</div>`+(showing?action?btn('spot',icon('cursor',15)+'Mostrar onde clicar','hint'):'':btn('hint',icon('bulb',16)+'Pedir uma dica','hint')):''}</div></div>`).join('')+`<div class="tip"><h4>${icon('bulb',17)}Por que isso importa?</h4>${hints[i]}</div>`)
}

function render(){
 buildTick()
 document.querySelector('.modes').innerHTML=guideModes.map((name,j)=>btn('mode'+j,icon(['book','help','target'][j],16)+name,'',`aria-pressed="${mode===j}"`)).join('')
 $('brief').textContent=c.brief
 nav()
 $('view').innerHTML=pageBody()
 guide()
 persist()

}
function locate(){
 const t=document.querySelector(`[data-mark="${target}"]`)||$(target)||document.querySelector(`[data-do="${target}"]`)
 if(!t)return
 t.scrollIntoView({block:'center',inline:'center',behavior:'smooth'})
 t.classList.add('beacon','flash')
 setTimeout(()=>t.classList.remove('beacon','flash'),4000)
 s.hints++;persist()
}
function showFile(i){
 if(i===0){
  if(s.source&&s.pr||s.complete)return go('edit')
  return popup('src / '+c.file,`<p>${s.source?'Prévia da alteração na branch de origem. Crie um PR para editar a correção.':'Versão atual da main. A mudança está em '+c.branch+'.'}</p><pre>${esc(c.signature)}\n  ${esc(s.source?s.code:c===scenarios[0]?'return 15;':'return false;')}\n}</pre>`)
 }
 if(i===1)return popup('tests / '+c.file.replace('.ts','.test.ts'),`<p>Casos de teste do pipeline ${c.pipeline}</p><pre>${c.cases.map(t=>`(${t.slice(0,-1).join(', ')}) → ${t.at(-1)}`).join('\n')}</pre>`)
 if(i===2)return popup('azure-pipelines.yml','<p>Pipeline de testes executado pela política de validação do Azure Repos.</p><pre>trigger: none\npool:\n  vmImage: ubuntu-latest\nsteps:\n  - script: npm ci\n  - script: npm test</pre>')
 if(i===3)return popup('package.json','<pre>{\n  "name": "'+c.repo+'",\n  "scripts": { "test": "vitest run" }\n}</pre>')
 popup('README.md',`<p>${c.spec}</p>`)
}
function act(id){
 const previous=phase()
 if(id==='close'){dialog.close();return}
 if(id==='hint'){hint=true;s.hints++;guide();persist();return}
 if(id==='spot')return locate()
 if(id.startsWith('mode')){
  mode=Number(id.at(-1));init();return
 }
 if(id==='reset')return popup('Reiniciar '+c.name+'?',`<p>Apagar apenas a tentativa deste projeto simulado? ${mode===2?'A prática no Portal será mantida.':'Guiado e Assistido compartilham o mesmo projeto.'}</p>`,'confirmReset','Reiniciar')
 if(id==='confirmReset'){dialog.close();delete db[c.repo];init();return}
 if(id.startsWith('file-'))return showFile(Number(id.at(-1)))
 if(id==='switch'){s.source=!s.source;render();return}
 if(id==='menu0'||id==='menu1'){
  const name=id==='menu0'?'main':c.branch
  menu=menu===name?'':name;render();return
 }
 if(id==='browse'){s.source=menu===c.branch;return go('files')}
 if(id==='policy'){
  if(menu===c.branch){
   menu='';render()
   return popup(c.branch,`<p>Esta branch contém a alteração proposta. O objetivo do laboratório é proteger a branch que recebe a integração.</p>`)
  }
  if(s.complete)return notify('Laboratório concluído. Reinicie para editar as políticas.')
  s.viewed=true;selected='main'
 }
 if(id==='build')return buildDialog()
 if(id==='saveBuild'){
  pol().build={name:$('pipeline').value,auto:$('trigger').value==='Automatic',required:$('required').value==='Required'}
  dialog.close()
  if(pol().build.auto)runBuild()
  notify('Política salva em main.')
 }
 if(id==='link')return popup('Link work item',`<p>Selecione o requisito associado à alteração.</p><label class="field">Work item<select id="ticket"><option value="">Select a work item</option><option value="711">#711 · Atualizar a página de ajuda</option><option value="${c.ticket}">#${c.ticket} · ${c.summary}</option></select></label><p class="red" id="linkError" role="status"></p>`,'saveLink','Link')
 if(id==='saveLink'){
  if($('ticket').value!==String(c.ticket)){
   $('linkError').textContent='Esse vínculo não corresponde ao requisito da alteração. Confira o item em Boards.';return
  }
  s.linked=true;dialog.close()
 }
 if(id==='create'){
  if(!s.title.trim())return notify('Digite um título para o Pull Request.')
  s.pr=true;s.page='pr'
  if(pol().build?.auto)runBuild()
 }
 if(id==='review'){
  s.votes=pol().n;notify('Revisão simulada concluída por '+['Ana','Bruno','Lia','Davi'].slice(0,s.votes).join(', ')+'.')
 }
 if(id==='queue'){runBuild();s.page='pr'}
 if(id==='log'||id.startsWith('log-')){
  logId=id==='log'?current().id:Number(id.slice(4));id='log'
 }
 if(id==='commit'){
  const tests=test(s.edit)
  if(!tests){$('lint').innerHTML='<div class="note warn">O editor não reconheceu esta expressão. Mantenha o return e use apenas os operadores indicados.</div>';return}
  if(s.code===s.edit)return notify('Edite a linha antes de criar o commit.')
  s.code=s.edit;s.page='pr'
  if(pol().build?.auto)runBuild()
  notify('Commit registrado em '+c.branch+'.')
 }
 if(id==='complete'&&ready())return popup('Complete pull request',`<p>Integrar <b>${c.branch}</b> à <b>main</b> e concluir o item #${c.ticket}?</p><p class="meta">Esta ação ocorre somente no projeto fictício.</p>`,'merge','Complete merge')
 if(id==='merge'&&ready()){s.complete=true;dialog.close()}
 if(phase()!==previous)hint=false
 if(['files','boards','overview','branches','pulls','new','policy','pipes','pr','log','edit'].includes(id))go(id)
 else render()
 if(s.complete&&id==='merge')$('guide').scrollIntoView({block:'nearest'})
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-do]')
 if(el)act(el.dataset.do)
 else if(menu){menu='';render()}
})
document.addEventListener('input',ev=>{
 if(ev.target.id==='title'){s.title=ev.target.value;persist()}
 if(ev.target.id==='code'){s.edit=ev.target.value;persist()}
})
document.addEventListener('change',ev=>{
 const {id,checked,value}=ev.target
 if(['enabled','n','self','linked'].includes(id)&&s.page==='policy'&&!s.complete){
  pol()[id]=id==='n'?Number(value):checked
  hint=false;render()
  $(id)?.focus({preventScroll:true})
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu){menu='';render()}})
document.querySelector('.reset').innerHTML=icon('reset',18)
document.querySelector('.time').innerHTML=icon('clock',14)+' 15 min'
init()
