// Uma sessão e um resultado por prova, em memória, independentes do treino e do desafio.
const simulado=(()=>{
const paused=new WeakMap(),reports=new WeakMap()
const button=(id,txt,cls='',extra='')=>'<button class="'+cls+'" data-click="sim '+id+'" '+extra+'>'+txt+'</button>'
const clock=t=>[Math.floor(t/3600000),Math.floor(t/60000)%60,Math.floor(t/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
const size=()=>Math.min(50,cert.scored.length)
const label=()=>paused.has(cert)?'Continuar simulado':'Simulado · '+size()
const homeButton=()=>size()?button('quick',ic('play')+label(),'simHero'):''
const colors=['#85adff','#bd99fa','#4cd5c0','#ffb574','#f38eae','#63d4ff','#a4cb7c']
let running=null,timer
function recent(){
 const s=reports.get(cert)
 if(!s)return ''
 return '<article class="spread simRecent"><div><div class="cap">Último simulado</div><b>'+s.hits+' / '+s.items.length+'</b> · '+s.redo.length+' para revisar</div>'+button('report','Ver resultado '+ic('go'),'plain')+'</article>'
}
function sync(){
 if(!running)return
 const now=performance.now()
 running.ms+=now-running.started
 running.started=now
 if($('simClock'))$('simClock').textContent=clock(running.ms)
}
function onView(quiz){
 if(running&&(!quiz||running!==session)){
  sync()
  clearInterval(timer)
  running=null
 }
}
function configure(index){
 go('setup')
 $('theme').value=index===null?'':String(index)
 refresh()
}
function config(){
 return '<section id="mockSettings" hidden><div class="spread"><h3>Simulado</h3><span class="fine">Correção ao finalizar</span></div>'+
  '<div class="simChecks"><label><input type="checkbox" id="timed" checked> Usar cronômetro</label>'+
  '<label><input type="checkbox" id="balance" data-change="sim update" checked> '+(cert.practiceWeights?'Seguir os pesos de '+h(cert.catalogId||cert.id):'Distribuir por competência')+'</label></div>'+
  '<div id="weights"></div><p id="mixInfo" class="fine"></p></section>'
}
// Maiores restos. Sem perfil, usamos a proporção de itens com nota em cada tema.
function quotas(n){
 const weights=cert.topics.map(t=>cert.practiceWeights?.[t]??cert.scored.filter(q=>q.tema===t).length)
 const total=weights.reduce((a,b)=>a+b,0)||1
 const counts=weights.map(x=>Math.floor(x*n/total))
 const order=weights.map((x,j)=>[j,(x*n)%total]).sort((a,b)=>b[1]-a[1])
 const left=n-counts.reduce((a,b)=>a+b,0)
 for(let i=0;i<left;i++)counts[order[i][0]]++
 return counts
}
function settings(custom){
 const a=custom?viewList.filter(q=>!q.amb):cert.scored
 const n=custom?Math.min(a.length,+$('size').value):size(),counts=quotas(n)
 const reason=custom&&$('theme').value!==''?'A seleção está limitada a uma competência.':
  n<10?'A distribuição por peso fica disponível a partir de 10 questões.':
  counts.some((k,j)=>a.filter(q=>q.tema===cert.topics[j]).length<k)?'Os filtros deixam poucas questões em uma ou mais competências.':''
 return {a,n,counts,reason}
}
function update(){
 if(!$('mockSettings'))return
 const mock=$('mode').value==='mock'
 $('mockSettings').hidden=!mock
 $('start').innerHTML=mock?'Iniciar simulado '+ic('go'):'Iniciar rodada '+ic('go')
 if(!mock)return
 const {a,n,counts,reason}=settings(true),b=$('balance')
 if(reason){
  if(!b.disabled)b.dataset.before=String(b.checked)
  b.checked=false;b.disabled=true
 }else if(b.disabled){b.disabled=false;b.checked=b.dataset.before==='true'}
 $('weights').innerHTML=b.checked?'<div class="mixBar">'+counts.map((k,j)=>k?'<i style="background:'+colors[j%colors.length]+';flex:'+k+'"></i>':'').join('')+'</div><div class="mixLabels">'+
  counts.map((k,j)=>k?'<span><i style="background:'+colors[j%colors.length]+'"></i>'+h(cert.topics[j])+' <b>'+k+'</b></span>':'').join('')+'</div>':''
 $('mixInfo').textContent=!n?'Selecione questões com nota.':reason||'Você pode mudar as respostas até entregar. Erros e acertos com dúvida entram na revisão.'
 $('available').textContent=n+' na rodada · '+a.length+' disponíveis'
 $('start').disabled=!n
}
function choose(a,n,counts){
 const pick=(list,m)=>shuffle(list).sort((x,y)=>Number(seen(x))-Number(seen(y))).slice(0,m)
 const items=counts?counts.flatMap((k,j)=>pick(a.filter(q=>q.tema===cert.topics[j]),k)):pick(a,n)
 const sets=new Map()
 for(const q of shuffle(items)){
  const k=q.exhibitSet||q.section&&cert.cases[q.section]||q
  if(!sets.has(k))sets.set(k,[])
  sets.get(k).push(q)
 }
 return grouped([...sets.values()].flat())
}
function launch(custom=false,planet=false){
 const current=paused.get(cert)
 if(current){
  if(custom)return modal('<h2>Simulado pausado</h2><p>Começar outro simulado descarta as respostas que ainda não foram entregues.</p><div class="flex">'+button('quick','Continuar simulado','primary')+button('replace','Começar outro')+'</div>')
  current.planet=planet
  return jump(current.index)
 }
 const {a,n,counts,reason}=settings(custom)
 if(!n)return
 const items=choose(a,n,!reason&&(!custom||$('balance').checked)?counts:null)
 const pages=items.map(q=>({q,...questionInputs(q),doubt:false,marked:false}))
 paused.set(cert,{mode:'mock',planet,items,pages,timed:!custom||$('timed').checked,ms:0,redo:[],hits:0,options:true,done:false})
 jump(0)
}
function jump(i){
 const s=paused.get(cert)
 if(!s?.pages[i])return
 session=s
 const {q,answers,order}=s.pages[i]
 Object.assign(s,{index:i,q,answers,order})
 if(s.timed&&!running){
  running=s;s.started=performance.now()
  timer=setInterval(sync,500)
 }
 paint()
}
function pause(){
 const s=paused.get(cert)
 if(!s)return
 s.focused=false
 session=null
 if(s.planet)rocket.atlas()
 else go('home')
}
function caption(s){
 return '<div class="simTop"><span class="cap">Simulado · '+(s.index+1)+' de '+s.items.length+'</span>'+(s.timed?'<b class="simTime">'+ic('rev')+' <span id="simClock">'+clock(s.ms)+'</span></b>':'')+'</div>'
}
const complete=p=>p.q.rows.every((r,j)=>r[2].length===p.answers[j].length)
const correct=p=>complete(p)&&p.q.rows.every((r,j)=>r[2].every(k=>p.answers[j].includes(k)))
const answered=s=>s.pages.filter(complete).length
const marked=s=>s.pages.filter(p=>p.marked).length
function rail(){
 const s=session,N=s.items.length,n=answered(s)
 return '<div class="spread"><h2>Simulado</h2><b>'+n+' / '+N+'</b></div>'+bar(n,N)+'<div class="rnTiles simTiles">'+s.pages.map((p,i)=>button('jump '+i,String(i+1).padStart(2,'0'),(complete(p)?'filled ':'')+(p.marked?'marked':''),'aria-label="Questão '+(i+1)+(complete(p)?' respondida':' pendente')+(p.marked?' marcada':'')+'" '+(i===s.index?'aria-current="step"':''))).join('')+'</div><div class="simLegend"><span>Respondidas · '+n+'</span><span>Para voltar · '+marked(s)+'</span></div>'+button('submit','Finalizar simulado',n===N?'primary':'')+button('pause','Pausar e sair','plain')
}
function changed(){
 const p=session.pages[session.index]
 if(p.answers.some((a,i)=>a.length>p.q.rows[i][2].length))$('quantity').textContent=ui.translate('Confira a quantidade de alternativas e responda a todas as partes.')
 refreshRail()
}
function refreshRail(){
 if(!$('simRail'))return
 const y=$('simRail').querySelector('.rnTiles')?.scrollTop||0
 $('simRail').innerHTML=rail();$('simRail').querySelector('.rnTiles').scrollTop=y
}
function draw(top,prompt){
 const s=session,i=s.index,p=s.pages[i],q=p.q,N=s.items.length
 const body=prompt+interactiveOptions(q)+'<p id="quantity" role="alert" class="fine"></p><div class="simActions"><label><input id="unsure" data-change="sim doubt" type="checkbox" '+(p.doubt?'checked':'')+'> Chutei ou tive dúvida</label><div class="flex">'+(i?button('jump '+(i-1),'Anterior','plain'):'')+(i+1<N?button('jump '+(i+1),'Próxima '+ic('go'),'primary'):button('submit','Finalizar simulado','primary'))+'</div></div>'
 show(top+referenceView(q,body)+'</article></div><div class="rnRail"><article id="simRail">'+rail()+'</article><p class="fine">A bandeira marca onde voltar. A dúvida envia a questão para revisão, mesmo se você acertar.</p></div></div></div>','setup',true)
 updateMarkButton();bindReferenceView()
 const tiles=$('simRail').querySelector('.rnTiles'),current=tiles.querySelector('[aria-current]')
 tiles.scrollTop=current.offsetTop-tiles.clientHeight/2
}
function updateMarkButton(){
 const p=session.pages[session.index]
 $('flag').innerHTML=ic('pin')+(p.marked?'Marcada':'Voltar depois')
 $('flag').setAttribute('aria-pressed',String(p.marked))
}
function confirmEnd(){
 const s=session,missing=s.items.length-answered(s),i=s.pages.findIndex(p=>!complete(p)),flag=s.pages.findIndex(p=>p.marked)
 modal('<div class="cap">'+h(cert.id)+' · Simulado</div><h2>'+(missing?(missing===1?'Falta ':'Faltam ')+missing+' de '+s.items.length:'Entregar respostas?')+'</h2><p>'+marked(s)+' para voltar · '+s.pages.filter(p=>p.doubt).length+' com dúvida</p><p>'+(missing?'Responda a todas as questões antes de entregar.':'Ao entregar, você verá a correção e os pontos para revisar.')+'</p><div class="flex">'+(missing?button('jump '+i,'Ir à primeira pendente','primary'):button('end','Entregar e corrigir','primary'))+(flag!==-1?button('jump '+flag,'Rever marcadas'):'')+'</div>')
}
function finish(){
 const s=paused.get(cert)
 if(!s||session!==s||!s.pages.every(complete))return
 sync()
 paused.delete(cert)
 const now=Date.now()
 for(const page of s.pages){
  page.ok=correct(page)
  if(page.ok)s.hits++
  if(!page.ok||page.doubt)s.redo.push(page.q)
  applyGrade(page.q,'mock',page.ok,page.doubt,now)
 }
 save()
 s.awards=achievements.afterMock()
 reports.set(cert,s)
 report(s)
}
function report(s){
 session=null
 const N=s.pages.length,miss=N-s.hits,guess=s.redo.length-miss,secure=s.hits-guess
 const rows=cert.topics.map((name,j)=>{
 const ps=s.pages.filter(p=>p.q.tema===name),n=ps.length,c=ps.filter(p=>p.ok).length
 return n?'<div class="domain"><span>'+h(name)+'</span><div class="bar"><i style="background:'+colors[j%colors.length]+';width:'+100*c/n+'%"></i></div><b>'+c+' / '+n+'</b></div>':''
 }).join('')
 const items=(label,filter)=>'<div class="simGroup"><h3>'+label+'</h3><div class="flex">'+s.pages.map((p,i)=>filter(p)?button('detail '+i,String(i+1).padStart(2,'0'),'tiny'):'').join('')+'</div></div>'
 const review=s.redo.length?button('retry','Rever '+s.redo.length+(s.redo.length===1?' questão ':' questões ')+ic('go'),'primary')+button('trail','Criar trilha'):''
 show('<div class="orbit simReport"><div class="spread rnHead"><h1>Resultado do simulado</h1>'+button('home','Visão geral','plain')+'</div><section class="hero"><div><div class="cap">'+h(cert.id)+' · '+(s.timed?clock(s.ms):'Sem cronômetro')+'</div><h2>'+s.hits+' de '+N+(s.hits===1?' acerto · ':' acertos · ')+pct(s.hits,N)+'</h2><p>'+secure+' sem dúvida · '+guess+(guess===1?' acerto com dúvida · ':' acertos com dúvida · ')+miss+(miss===1?' erro':' erros')+'</p><div class="flex">'+review+button('achievements','Ver conquistas','plain')+'</div></div></section>'+(s.awards.length?'<p class="tip">Conquistas · '+s.awards.map(a=>a.label).join(' · ')+'</p>':'')+'<div class="simCols"><article><h2>Acertos por competência</h2>'+rows+'</article><article><h2>Correção por questão</h2><p class="fine">Selecione um número para ver a explicação.</p>'+(miss?items('Erros · '+miss,p=>!p.ok):'')+(guess?items('Acertos com dúvida · '+guess,p=>p.ok&&p.doubt):'')+'<details><summary>Acertos seguros · '+secure+'</summary>'+items('',p=>p.ok&&!p.doubt)+'</details></article></div><p class="fine">'+('O domínio depende de confirmar acertos seguros após 24 horas. '+s.redo.length+(s.redo.length===1?' questão entrou na revisão.':' questões entraram na revisão.'))+'</p></div>','review')
}
function detail(i){
 const s=reports.get(cert),p=s.pages[i],q=p.q
 const details=q.rows.map(([label,opts,k],r)=>'<div class="line"><b translate="no">'+h(label)+'</b><p>Sua resposta · '+studyHelp(p.answers[r].map(v=>opts[v]).join(' / '))+'</p><p class="simKey">Gabarito · '+studyHelp(k.map(v=>opts[v]).join(' / '))+'</p></div>').join('')
 const body='<div class="cap">'+(p.ok?p.doubt?'Acerto com dúvida':'Acerto seguro':'Resposta incorreta')+'</div>'+
  (q.intro?'<p class="tip">'+studyHelp(q.intro)+'</p>':'')+'<p class="stem" translate="no">'+h(q.text)+'</p>'+
  (q.image?'<img class="simImage" src="'+h(q.image)+'" alt="'+h(q.alt)+'">':'')+
  (q.code?'<pre>'+h(q.code)+'</pre>':'')+details+
  [q.meaning,q.take,q.note].filter(Boolean).map(text=>'<p>'+studyHelp(text)+'</p>').join('')+links(q.src||[])
 const nav=(i?button('detail '+(i-1),'Anterior'):'')+(i<s.items.length-1?button('detail '+(i+1),'Próxima '+ic('go'),'primary'):'')
 show('<div class="spread top"><h1>Questão '+(i+1)+' de '+s.items.length+'</h1>'+button('report','Voltar ao resultado')+'</div><article>'+referenceView(q,body)+'<div class="flex mt">'+nav+'</div></article>','review')
 bindReferenceView()
}
function action(a,b,el){
 if($('popup').open)$('popup').close()
 const last=reports.get(cert)
 switch(a){
  case 'home':return go('home')
  case 'pause':return pause()
  case 'quick':return launch()
  case 'update':return update()
  case 'replace':paused.delete(cert);return launch(true)
  case 'jump':return jump(+b)
  case 'doubt':session.pages[session.index].doubt=el.checked;return
  case 'mark':{
   const p=session.pages[session.index]
   p.marked=!p.marked
   updateMarkButton()
   return refreshRail()
  }
  case 'submit':return confirmEnd()
  case 'end':return finish()
  case 'report':return report(last)
  case 'retry':return run(last.redo,'quiz')
  case 'trail':return planReview(last.redo)
  case 'detail':return detail(+b)
  case 'achievements':return go('achievements')
 }
}
return {action,launch,draw,changed,homeButton,config,update,onView,recent,configure,label,pause,caption}
})()
