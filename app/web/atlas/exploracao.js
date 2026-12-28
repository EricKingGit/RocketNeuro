let chartType='systems',activity='quiz',scope='one',labIndex=0,openedLab=null
const galList=()=>gs.filter(group=>group.paths.length)

const galaxyData=j=>allCodes(j).map(c=>{const x=byCode.get(c);return {id:c,index:exams.indexOf(x),name:x.titulo,custom:x.custom,img:exam(c)[1]}})
function total(){
 return exams.reduce((acc,x)=>acc+new Set(x.scored.filter(q=>state(q).hits>0).map(q=>q.tema)).size,0)
}
function chooseExam(i){
 cert=exams[i];locate(cert.id);selectExam()
 level=2;surface=true;pendingTurn=t;chartType='tests'
}
function testPool(){
 if(scope!=='all')return groups[t].scored
 return cert.scored
}
function runQuestions(){
 const list=testPool()
 if(!list.length)return run(scope==='all'?cert.qs:groups[t].qs)
 const paused=saved.get(cert)
 if(paused&&paused.atlasScope===scope&&(scope==='all'||paused.origin===t))return resume()
 if(scope==='one')topicRun(t)
 else{
  const first=groups.filter(x=>x.scored.length).map(x=>scoped(x.scored,1)[0])
  const included=new Set(first)
  run(shuffle(first.concat(scoped(list.filter(x=>!included.has(x)),Math.max(0,10-first.length)))))
 }
 if(session)session.atlasScope=scope
}
function labList(){
 const domains={'AZ-305':[2],'AZ-400':[0],'AZ-401':[0],'GH-900':[2],SFPC:[2],'AI-103':[4,4],'AB-100':[0,2]}
 const standard=domains[cert.catalogId||cert.id]||[]
 let i=0
 const extra=localCourses().map(l=>{
  const domain=l.custom?cert.topics.indexOf(l.tema):standard[i++]
  return {...l,domain:domain??-1,original:l}
 })
 const mission=workshops.find()
 return [...(mission?[mission]:[]),...(isAZ()?[...az104.lessons,caseLab]:[]),...extra]
}
const visibleLabs=()=>labList().filter(l=>scope==='all'||l.domain===t)
const labPassed=l=>labDone(l.original||l)
function launchLab(){
 const lab=visibleLabs()[labIndex]
 if(!lab)return
 const target=lab.original||lab
 openedLab=target
 if(target.interactive)return workshops.open(true,target)
 if(target===caseLab)return prepareCase()
 openLab(allLabs.indexOf(target))
}
function suggestions(search=true){
 catalogMap()
 let group=-1,pageNum=0
 const personal=gs[3].paths.length
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f\s-]/g,'').toLowerCase()
 modal(`<h2>${search?'Buscar prova':points()+' estrelas de estudo'}</h2>${search?'':'<p>O primeiro acerto com nota deixa a estrela branca. A cor e o anel acompanham o domínio atual. Cada competência conta uma vez por prova, mesmo em rotas diferentes.</p>'}
 <input class="mt" id="findAtlas" autocomplete="off" placeholder="Código, nome ou objetivo" aria-label="Buscar prova">
 <div id="atlasFilters" class="atlasFilters"></div><div id="atlasResults" aria-live="polite"></div>`)
 const field=document.getElementById('findAtlas'),filters=document.getElementById('atlasFilters'),results=document.getElementById('atlasResults')
 const drawMatches=()=>{
  const needle=fold(field.value)
  const matched=exams.filter(x=>gs.some((a,j)=>(group<0||j===group)&&a.paths.some(p=>p[1].includes(x.id)&&fold([a.name,x.id,x.titulo,p[0],p[2]].join(' ')).includes(needle))))
  const limit=5,pages=Math.ceil(matched.length/limit)
  pageNum=Math.max(0,Math.min(pageNum,pages-1))
  filters.innerHTML=['Todas',...gs.slice(0,personal?4:3).map(x=>x.name)].map((n,i)=>`<button data-filter="${i-1}" aria-pressed="${i-1===group}">${n}</button>`).join('')
  results.innerHTML=matched.length?`<div class="rnList">${matched.slice(pageNum*limit,(pageNum+1)*limit).map(x=>`<button data-click="atlasOpen ${exams.indexOf(x)}">${esc(x.id)} · ${esc(x.titulo)} ${x.custom?'· Pessoal ':''} · ${nstar(x.id)}/${x.topics.length} ★</button>`).join('')}</div><div class="spread mt"><small>${word(matched.length,'prova','provas')}</small>${pages>1?`<div class="flex"><button data-pg="-1" aria-label="Anterior" ${pageNum===0?'disabled':''}>‹</button>${pageNum+1} / ${pages}<button data-pg="1" aria-label="Próxima" ${pageNum===pages-1?'disabled':''}>›</button></div>`:''}</div>`:'<p>Nenhuma prova encontrada.</p>'
 }
 filters.onclick=ev=>{if(ev.target.dataset.filter!==undefined){group=+ev.target.dataset.filter;pageNum=0;drawMatches();field.focus()}}
 results.onclick=ev=>{if(ev.target.dataset.pg){pageNum+=+ev.target.dataset.pg;drawMatches();results.querySelector('button')?.focus()}}
 field.oninput=()=>{pageNum=0;drawMatches()}
 field.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();results.querySelector('[data-click]')?.click()}}
 drawMatches();field.focus()
}
function atlasContinue(){
 const x=cert,paused=saved.get(x),seenCount=x.scored.filter(seen).length
 const current=paused?.items[paused.index]||x.scored.filter(seen).sort((a,b)=>state(b).last-state(a).last)[0]
 const topicName=current?.tema||x.topics[0]
 const resumeText=paused?'Continuar sessão':seenCount?'Continuar estudo':'Explorar planeta'
 const count=paused?paused.index+1:seenCount,tot=paused?paused.items.length:x.scored.length
 return `<section class="next">${btn('current','','planetBubble planet','Abrir planeta '+x.id).replace('class="planetBubble','style="background-image:var(--p'+exam(x.id)[1]+')" class="planetBubble')}<div class="stack grow"><div class="label">${paused||seenCount?'Continue de onde parou':'Comece por aqui'}</div><strong>${esc(x.id)} · ${esc(topicName)}</strong><small>${esc(x.titulo)}</small></div>
 <div class="progress"><div class="row"><span>${paused?'Questão':'Questões vistas'}</span><strong>${count}/${tot}</strong></div><div class="meter"><i style="background:linear-gradient(90deg,#5796ff ${tot?count*100/tot:0}%,var(--line) 0)"></i></div></div>
 ${btn(paused?'resume':'current',ic(paused?'Play':'Globe',16)+resumeText,'primary')}${btn('summary',ic('ArrowUpRight',18),'square','Visão geral')}</section>`
}

const disks=__DISKS__,disk=j=>disks[j%4]
const spiralHome=j=>`<span class="tiltedDisk"><img alt="" src="${disk(j)}"></span>`
const pause=()=>btn('motion',ic(moving?'Pause':'Play',level===0?18:16),level===0?'ico glass':'square',moving?'Pausar animações':'Ativar animações')
function labels(j){
 const a=galaxyData(j)
 return `<span class="gtitle">${ic(gs[j].icon,23)}<span class="stack"><strong>${gs[j].name}</strong><small>${word(a.length,'prova','provas')}</small></span>${ic('ChevronRight',16)}</span>`
}
function galaxies(){
 const layout=innerWidth<=680?(galList().length>3?[[25,23,56],[75,23,53],[25,69,55],[75,69,54]]:[[48,18,77],[25,62,55],[75,62,54]]):(galList().length>3?[[14,54,27],[38,36,24],[62,57,27],[86,35,24]]:[[20,54,35],[52,34,26],[79,54,32]])
 return `<div class="maphead"><div class="grow"><div class="label">${ic('Orbit',18)} Atlas <span>/</span> ${galList().length} galáxias</div><h1>Explorar galáxias</h1></div><div class="controls">${btn('search',ic('List',17)+`<span>${exams.length} provas</span>`,'glass','Ver provas em lista')}${pause()}</div></div>
 <div class="chart galaxies ${galList().length>3?'four':''}">${galList().map((name,i)=>{
  let [x,y,w]=layout[i]
  return `<button class="gal g${i}" data-act="galaxy:${i}" style="--x:${x}%;--y:${y}%;--w:${w}%;--c:${['#83caff','#ffbe79','#c8aeff','#6ce9db'][i]}">${spiralHome(i)}${labels(i)}</button>`
 }).join('')}</div><div class="mapbase"><span class="key"><i></i> Escolha uma galáxia para explorar seus objetivos</span>${btn('goals',ic('Route',17)+'Ver rotas','glass')}</div>`
}


function galaxyMap(){
 const systems=galaxy().paths.map(p=>({name:esc(p[0]),ids:p[1],personal:p[4]})),selectedIndex=s,idx=exams.indexOf(cert)
 const byTest=chartType==='tests',a=galaxy(),tiles=byTest?galaxyData(g).map(v=>({act:'direct:'+v.index,title:v.id,desc:esc(v.name)+(v.custom?' · Pessoal':''),short:'',chosen:v.index===idx,pic:img(v.img)})):
 systems.map((q,j)=>({act:'path:'+j,title:q.name,desc:q.ids.join(' · ')+(q.personal?' · Pessoal':''),short:q.ids.join(' · '),chosen:j===selectedIndex,pic:`<i class="token">${ic('Orbit',18)}</i>`}))
 const total=Math.ceil(tiles.length/3)
 page=Math.min(page,total-1)
 const items=tiles.slice(page*3,page*3+3)
 const markers=items.map((o,j)=>{
  return `<button data-act="${o.act}" class="node ${o.chosen?'lit':''}" style="--delay:${j*80}ms" aria-label="${esc(o.title+' '+o.desc)}"><i class="beacon"></i><span class="coord">${o.title}${o.short?`<small>${o.short}</small>`:''}</span></button>`
 }).join('')
 const arrows=total>1?`<div class="sectorBar">${btn('older',ic('ChevronLeft',20),'roundBtn','Setor anterior')}<div class="sectors"><span aria-live="polite">Setor ${page+1} de ${total}</span>${total<=7?`<div class="dots">${Array.from({length:total},(_,j)=>`<i class="${page===j?'active':''}"></i>`).join('')}</div>`:''}</div>${btn('newer',ic('ChevronRight',20),'roundBtn','Próximo setor')}</div>`:`<div class="sectorName">${ic('Crosshair',16)}${byTest?'Escolha uma prova':'Escolha o sistema'}</div>`
 const change=btn('map:systems',ic('Orbit',16)+'Sistemas','','',`aria-pressed="${!byTest}"`)+btn('map:tests',ic('Globe',16)+'Provas','','',`aria-pressed="${byTest}"`)
 return `<div class="split"><section class="sky macro sector">${sky('nursery')}
 <div class="skyhead" style="--blue:${nurseryThemes[g].tint}">${label(a.icon,'Galáxia')}<h1>${esc(a.name)}</h1></div><nav aria-label="Explorar por" class="skyTabs">${change}</nav>
 <div class="skyfield ${byTest?'fast':''} ${page%2?'mirror':''}">${markers}</div>${arrows}</section>
 <aside class="detail pane routes">${label(byTest?'Globe':'Orbit',byTest?'Provas':'Sistemas')}<h2>${byTest?'Escolha uma prova':'Seus objetivos'}</h2>
 <p>${byTest?'Abra um planeta para resolver questões ou praticar em laboratório.':'Escolha uma estrela para ver as provas que fazem parte desse objetivo.'}</p>
 <div class="line"><span class="range">${page*3+1}–${page*3+items.length} de ${tiles.length}</span>${btn('all',ic('Search',16)+'Buscar prova','plain')}</div>
 <div class="rows">${items.map(o=>row(o.act,o.pic,o.title,o.desc,ic('ChevronRight',16),o.chosen?'on':'')).join('')}</div>
 <div class="push"></div>${btn('organize',ic('Plus')+'Gerenciar provas pessoais','plain wide')}</aside></div>`
}


function studyPanel(){
 const groups=cert.topics
 const paused=saved.get(cert),canResume=paused?.atlasScope===scope&&(scope==='all'||paused.origin===t)
 const available=testPool().length
 const phase=()=>!available?'Abrir discussão':canResume?'Continuar sessão':scope==='all'?'Treinar todas as competências':'Treinar competência'
 const isLab=activity==='labs',all=scope==='all',ls=visibleLabs(),allLabs=labList(),examName=exam()[0]
 const toggle=(name,labels,values,sel,icons)=>`<nav class="toggle ${name}" aria-label="${name==='activity'?'Tipo de atividade':'Conteúdo do estudo'}">${labels.map((text,i)=>btn(name+':'+values[i],(icons?ic(icons[i],17):'')+text,'','',`aria-pressed="${sel===values[i]}"`)).join('')}</nav>`
 const head=toggle('activity',['Questões','Laboratórios'],['quiz','labs'],activity,['List','FlaskConical'])
 const filters=toggle('scope',['<strong>Uma competência</strong><small aria-hidden="true">(um continente)</small>','<strong>Todas as competências</strong><small aria-hidden="true">(planeta inteiro)</small>'],['one','all'],scope)
 const title=all?'Todas as competências':groups[t]
 let body,cta=''
 if(isLab){
  const doneCount=ls.filter(labPassed).length
  labIndex=Math.min(labIndex,Math.max(0,ls.length-1))
  body=`<div class="line labShelf"><strong>${all?'Todos os laboratórios':esc(groups[t])}</strong>${!all?btn('skills','Trocar','plain'):''}</div>`
  if(ls.length){
   body+=`<div class="labcount">${doneCount} de ${ls.length} concluídos</div><div class="labsList">${ls.map((l,i)=>btn('labpick:'+i,`<span class="labNum">${labPassed(l)?ic('Check',17):String(i+1).padStart(2,'0')}</span><span class="grow"><strong>${esc(l.title)}</strong><small>${all?esc(groups[l.domain]||'Geral')+' · ':''}${l.code==='VISUAL'?'Visual · '+l.project.pages.length+' telas':(l.interactive?'Interativo · 6':l.steps.length)+' etapas'}${l.minutes?' · '+l.minutes+' min':''}</small></span>${i===labIndex?ic('Check',17):''}`,'labPick'+(i===labIndex?' chosen':''),'',`aria-pressed="${i===labIndex}"`)).join('')}</div>`
   cta=btn('launchLab',ic('FlaskConical',17)+(ls[labIndex].interactive&&labWork[ls[labIndex].id]?(labWork[ls[labIndex].id].step===(ls[labIndex].project?.pages.length||6)?'Ver resultado':'Continuar laboratório'):labPassed(ls[labIndex])?'Refazer laboratório':'Iniciar laboratório')+ic('ArrowRight',18),'primary wide')
  }else{
   body+=`<p class="emptyLab">${allLabs.length?'Esta competência ainda não tem laboratório. Consulte os de outras competências.':'Esta prova pessoal ainda não tem laboratórios.'}</p>`
   cta=allLabs.length?btn('scope:all','Ver todos os laboratórios','primary wide'):btn('activity:quiz','Praticar com questões','primary wide')
  }
 }else{
  body=`<div class="line skillsHead"><h3>Competências</h3><small>${all?groups.length:1} de ${groups.length} no treino</small></div>${skillsList(all)}${groups.length>7?`<div class="line">${btn('page:-1',ic('ChevronLeft'),'square','Anteriores')}<small>${offset/7+1} / ${Math.ceil(groups.length/7)}</small>${btn('page:1',ic('ChevronRight'),'square','Próximas')}</div>`:''}`
  cta=btn('runQ',ic('Play',17)+phase()+ic('ArrowRight',18),'primary wide')
 }
 return `<aside class="detail pane practice">${planetHeader()}<h2>${examName}</h2>
 ${head}<p class="helper">${isLab?'Resolva um cenário prático em etapas e valide suas configurações.':!cert.scored.length?'Escolha uma questão para discussão.':all?'Treine com correção imediata ou faça o simulado com correção no fim.':'Para fazer o simulado completo, selecione “Todas as competências”.'}</p>
 ${filters}${body}<div class="push"></div>${!isLab?`<div class="summary">${canResume?'Questão '+(paused.index+1)+' de '+paused.items.length:!available?'Discussão sem nota':(all?'Todas as competências':esc(title))+' · '+word(Math.min(available,all?Math.max(10,topics().filter(x=>x.scored.length).length):10),'questão','questões')+' por rodada'}</div>`:''}
 ${cta}
 ${isLab?'':`<div class="atlasButtons">
  ${all&&available?btn("planetMock",ic("Clock3",16)+simulado.label(),"mockBtn"):''}
  ${btn("planetSetup","Personalizar treino","plain")}
 </div>`}
 <div class="line">${btn('credential',ic('Trophy',16)+' Requisitos','plain')}${btn('material',ic('BookMarked',16)+' Material','plain')}</div></aside>`
}
function syncScope(){
 const groups=cert.topics,all=scope==='all'
 const panel=app.querySelector('.practice')
 if(!panel)return
 const names=app.querySelector('.placetitle')
 names.innerHTML=all?'<strong>Todas as competências</strong><small>(planeta inteiro)</small>':skillCaption()
 app.querySelector('.surface').classList.toggle('fullPlanet',all)
 app.querySelectorAll('.pinpoint button').forEach((node,i)=>{
  node.classList.toggle('chosen',!all&&i+offset===t)
  node.setAttribute('aria-pressed',String(all||i+offset===t))
 })
 const selected=panel.querySelector('.labPick.chosen'),box=panel.querySelector('.labsList')
 if(selected&&box)box.scrollTop=Math.max(0,selected.offsetTop-box.offsetTop-68)
}

function draw(){
 cruise?.stop();cruise=null
 flybys?.stop();flybys=null
 root.host.dataset.motion=moving?'on':'off'
 if(level===0){
  app.innerHTML='<div class="homeShell"><div class="field darkbg galaxies"><div class="dust"></div>'+sky()+galaxies()+'</div>'+atlasContinue()+'</div>'
 }else{
  const crumbsUI=`<div class="crumbs">${btn('galaxies',ic('Galaxy',20)+'Galáxias','homecrumb')}${ic('ChevronRight',14)}${btn('systems',ic(gs[g].icon,16)+gs[g].name,'middle')}${level===2?ic('ChevronRight',14)+btn('pathpick',esc(path()[0])+ic('ChevronRight',14),'lastcrumb'):''}</div>`
  const controls=`<div class="tools">${level===1?btn('all','Todas as provas','outline'):btn('change',ic('Route',17)+'Trocar rota','outline')}${pause()}</div>`
  const levels=level===2?`<nav aria-label="Exibição">${btn('backspace',ic('Orbit',17)+'Sistema','','',`aria-pressed="${!surface}"`)}${btn('landing',ic('Globe',17)+'Planeta','','',`aria-pressed="${surface}"`)}</nav>`:''
  const content=level===1?galaxyMap()+'<div class="homeShell">'+atlasContinue()+'</div>':`<div class="split">${surface?closeup():system()}${detail()}</div>`
  app.innerHTML=`<div class="context">${crumbsUI}<div class="actionbar">${levels}${controls}</div></div>${content}`
  syncScope()
 }
 stars();startGlobe()
 cruise=startCruise($('.strip .route'))
 flybys=startFlybys($('.flybys'),level===0?'galaxies':level===1?'sector':surface?'surface':'system')
}
function updatePanel(){
   if(!surface)return
   $('.detail').outerHTML=studyPanel()
   syncScope()
  }

// Redraw only when crossing the breakpoint used to position galaxy buttons.
matchMedia('(max-width:680px)').addEventListener('change',()=>{
 if(app && app.isConnected && level===0)draw()
})
