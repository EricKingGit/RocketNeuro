const achievements=(()=>{
const paths={
flag:'<path d="M5 22V3c6-5 8 5 15 0v11c-7 5-9-5-15 0"/>',
check:'<path d="m4 12 5 5L20 6"/>',
right:'<path d="m9 5 7 7-7 7"/>',
guard:'<path d="m12 2 9 4v5q-1 8-9 11Q4 19 3 11V6zm-4 10 3 3 5-6"/>',
storage:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
screen:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M12 18v4m-5 0h10M7 9l3 2-3 2m6 0h3"/>',
network:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
pulse:'<path d="M1 12h5l4-9 4 18 4-9h5"/>',
plan:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 14 3 3 5-6"/>',
layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
agent:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3h-2M2 12v3m20-3v3M9 12v2m6-2v2m-5 3h4"/>',
vision:'<path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h4"/>',
voice:'<path d="M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4"/>',
team:'<circle cx="9" cy="8" r="4"/><path d="M2 20a7 6 0 0 1 14 0M16 5a3 3 0 0 1 0 6m2 4q4 1 4 5"/>',
branch:'<circle cx="6" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="7" r="3"/><path d="M6 8v8m0 0c0-6 12 0 12-6"/>',
pipeline:'<rect x="2" y="3" width="7" height="7" rx="2"/><rect x="15" y="14" width="7" height="7" rx="2"/><path d="M9 6h5q5 0 5 5M15 18h-5q-5 0-5-5"/>',
code:'<path d="m7 6-5 6 5 6M17 6l5 6-5 6M14 3l-4 18"/>',
book:'<path d="M20 2H7a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h13zM4 19q0 3 3 3h13M9 6h6m-6 4h4"/>',
world:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
compass:'<circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7z"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18m-13 5h2m4 0h2"/>',
cloud:'<path d="M6 19a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8Z"/>',
rocket:'<path d="M7 14q1-9 14-12Q20 14 10 17zm1-4H4L1 14h6m7 1v5l-4 3v-6M6 18l-4 4"/><circle cx="15" cy="8" r="1.7"/>',
orbit:'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="13" ry="3" transform="rotate(-35 12 12)"/>',
return:'<path d="M3 3v6h6M4 9a9 9 0 1 1 0 8m4-4 3 3 5-6"/>',
flask:'<path d="M8 2h8m-7 0v7L3 19q-1 3 2 3h14q3 0 2-3L15 9V2M6 14h12"/><circle cx="12" cy="18" r=".7"/>',
trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0zm0 2H2v2q0 6 5 6m11-8h4v2q0 6-5 6m-5 2v6m-5 0h10"/>'
}
const icon=n=>'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>'
const tiers=['','Bronze','Prata','Ouro','Diamante'],cuts=[0,.25,.5,.75,1]
const palette=[['#a0aec3','#405578'],['#ffc89d','#bd5c33'],['#effaff','#6c8fb4'],['#fff19e','#f59621'],['#b0fbff','#27bce3'],['#9bd6ff','#3571ed'],['#dabaff','#9655f4'],['#aaffdf','#1cbe97']]
const medal=(i,shape,key,big=false,intro=false)=>medals.render(i,shape,paths[shape],key,big,intro)
const replayIcon='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 1.6 7"/></svg>'
function stage(i,shape,key,intro,earned){
 const label=earned?'Rever conquista':'Ver animação'
 return `<div class="rnStage">${medal(i,shape,key,true,intro)}
 <button type="button" class="rnReplay" data-click="achievement replay ${key}" aria-label="${label}" title="${label}">${replayIcon}</button></div>`
}

const orbit='<div class="rn-orbit" aria-hidden="true"><svg viewBox="0 0 440 264"><g transform="rotate(-23 220 132)" fill="none" stroke="#8ebfff" stroke-width="1"><ellipse cx="220" cy="132" rx="211" ry="59" opacity=".42"/><ellipse cx="220" cy="132" rx="242" ry="84" stroke-dasharray="3 6" opacity=".36"/></g></svg>'

// O registro pessoal e os prêmios ficam separados das respostas e das provas exportáveis.
const store='rocketneuro.achievements.v1'
const id=e=>e.lessons?'@'+(e.catalogId||e.id):e.id
const specials=['launch','orbit','recovery','science','challenge']
const emblems={launch:[5,'rocket'],orbit:[6,'orbit'],recovery:[7,'return'],science:[1,'flask'],challenge:[3,'trophy']}
let archive=new Map()
const entry=e=>archive.get(id(e))||{approved:false,changed:0,won:[],peaks:[]}
const backup=()=>Array.from(archive)
function persist(){
 try{localStorage.setItem(store,JSON.stringify(backup()))}catch{warning()}
}
function merge(data){
 if(data===undefined)return archive
 if(!Array.isArray(data))throw Error()
 const copy=new Map(archive)
 for(const pair of data){
  if(!Array.isArray(pair)||pair.length!==2)throw Error()
  const [code,r]=pair,old=copy.get(code)
  if(typeof code!=='string'||!code||typeof r?.approved!=='boolean'||!Number.isSafeInteger(r.changed)||r.changed<0||
     r.changed>8640000000000000||!Array.isArray(r.won)||r.won.some(x=>!specials.includes(x))||!Array.isArray(r.peaks))throw Error()
  const peaks=new Map(old?.peaks)
  for(const p of r.peaks){
   if(!Array.isArray(p)||p.length!==2||typeof p[0]!=='string'||!Number.isInteger(p[1])||p[1]<1||p[1]>4)throw Error()
   peaks.set(p[0],Math.max(peaks.get(p[0])||0,p[1]))
  }
  const {approved,changed}=old&&old.changed>=r.changed?old:r
  const joined={approved,changed,won:[...new Set([...(old?.won||[]),...r.won])],peaks:[...peaks]}
  if(JSON.stringify(joined)!==JSON.stringify(old))copy.set(code,joined)
 }
 return copy
}
function restore(copy){
 let count=0
 for(const [k,r] of copy)if(archive.get(k)!==r)count++
 if(count){archive=copy;persist()}
 syncPeaks()
 return count
}
try{archive=merge(JSON.parse(localStorage.getItem(store)||'[]'))}catch{warning()}

// A primeira resposta segura inicia o intervalo. Repetições no mesmo dia não o reiniciam.
function secure(r){
 const g=gradedState(r)
 return g.outcome==='sure'?r.secureSince||g.at:0
}
function mastered(q){
 const r=state(q),since=secure(r)
 return !!since&&gradedState(r).at-since>=day
}
function grade(r,ok,now){
 if(!ok){delete r.secureSince;return}
 if(r.attempts>r.hits)r.recovered=true
 const since=secure(r)
 r.secureSince=since&&since<now?since:now
}
function readGrade(r,v){
 if(r.secureSince!==undefined){
  const g=gradedState(v)
  if(!Number.isSafeInteger(r.secureSince)||r.secureSince<=0||g.outcome!=='sure'||r.secureSince>g.at||
    (r.secureSince<g.at&&v.hits-g.guesses<2))throw Error()
  v.secureSince=r.secureSince
 }
 if(r.recovered!==undefined){
  if(r.recovered!==true||!v.hits||v.attempts<=v.hits)throw Error()
  v.recovered=true
 }
}
const percentage=(n,total)=>total?Math.floor(100*n/total):null
const percent=(n,total)=>total?percentage(n,total)+'%':'—'
const masteryValue=qs=>percentage(qs.filter(mastered).length,qs.length)
const mastery=qs=>qs.length?masteryValue(qs)+'%':'—'
const masteryTier=value=>cuts.reduce((best,cut,i)=>value>=cut*100?i:best,0)
function stats(e=cert){
 const map=new Map(e.topics.map(name=>[name,{name,qs:[],count:0,hits:0}]))
 let count=0,recovered=0
 for(const q of e.scored){
  const row=map.get(q.tema),r=state(q)
  row.qs.push(q)
  if(mastered(q)){row.count++;count++}
  if(r.hits)row.hits++
  if(r.recovered||r.attempts>r.hits&&gradedState(r).outcome==='sure')recovered++
 }
 const peaks=new Map(entry(e).peaks),rows=[...map.values()]
 for(const t of rows){
  t.size=t.qs.length
  t.tier=masteryTier(percentage(t.count,t.size))
  t.peak=Math.max(t.tier,peaks.get(t.name)||0)
 }
 const scored=rows.filter(t=>t.size)
 const size=Math.min(e.scored.length,Math.max(5,Math.min(10,scored.length)))
 return {count,rows,scored,recovered,size,goal:Math.ceil(size*.8)}
}
const score=s=>s.results.filter(r=>r.sure).length
const passed=s=>s.challenge&&s.total===s.items.length&&score(s)>=s.challenge
function updatePeaks(record,d){
 const peaks=new Map(record.peaks),news=[]
 for(const t of d.rows){
  if(t.tier>(peaks.get(t.name)||0)){
   peaks.set(t.name,t.tier)
   news.push(t)
  }
 }
 if(news.length)record.peaks=[...peaks]
 return news
}
// Atualiza os marcos também para quem já tinha progresso antes da mudança de faixas.
function syncPeaks(catalog=exams){
 if(!Object.keys(db).length)return
 let changed=false
 for(const e of catalog){
  const record=entry(e)
  if(updatePeaks(record,stats(e)).length){archive.set(id(e),record);changed=true}
 }
 if(changed)persist()
}
function unlock(d,s,labs){
 const record=entry(cert),news=updatePeaks(record,d).map(t=>({label:tiers[t.tier]+' · '+h(t.name),art:[t.tier,topicShape(t.name)]}))
 const win=(key,label,ok)=>{
  if(ok&&!record.won.includes(key)){record.won.push(key);news.push({key,label,art:emblems[key]})}
 }
 win('launch','Decolagem',d.scored.some(t=>t.hits))
 win('orbit','Em órbita',d.scored.length&&d.scored.every(t=>t.hits))
 win('recovery','Volta por cima',d.recovered&&d.recovered>=Math.min(5,cert.scored.length))
 win('science','Cientista',labs?.goal&&labs.done>=labs.goal)
 win('challenge','Desafio '+h(cert.id),s&&passed(s))
 if(news.length){archive.set(id(cert),record);persist()}
 return news
}
function labStats(){
 const list=rocket.atlasUI.labList()
 return {goal:Math.min(3,list.length),done:list.filter(l=>labDone(l.original||l)).length}
}
function checkLabs(){return unlock(stats(),null,labStats()).some(a=>a.key==='science')}
function celebration(art,label){
 return `<div class="rnCelebration">${stage(...art,'earned',true,true)}<div><b>${label}</b>${medals.motionButton()}</div></div>`
}
function labAward(){return celebration(emblems.science,'Cientista')}
const tr=(pt,en)=>language('ui')==='en-US'?en:pt
function afterAnswer(s){
 const d=stats(),t=d.rows.find(x=>x.name===s.q.tema)
 const awards=unlock(d,s)
 let msg=!s.ok||s.flag?tr('De volta à revisão','Back in review'):mastered(s.q)?tr('Questão consolidada','Question mastered'):
 tr('Acerto seguro. Confirme após 24 h','Confident answer. Confirm after 24 h')
 const prize=awards.find(a=>a.key!=='challenge')
 const labels=awards.map(a=>a.label).join(' · ')
 return '<div class="rnEarned">'+(prize?celebration(prize.art,labels):labels?'<b>'+icon('trophy')+' '+labels+'</b>':'')+
  msg+' · '+percent(t.count,t.size)+' '+tr('de domínio no assunto','topic mastery')+'</div>'
}
function challenge(d){
 if(rocket.pendingChallenge())return rocket.resumeChallenge()
 const items=shuffle(d.scored).slice(0,d.size).map(t=>shuffle(t.qs)[0])
 const chosen=new Set(items)
 items.push(...shuffle(cert.scored.filter(q=>!chosen.has(q))).slice(0,d.size-items.length))
 run(shuffle(items),'quiz',d.goal)
}
function practice(t){
 const now=Date.now()
 const rank=q=>mastered(q)?3:secure(state(q))?now-secure(state(q))>=day?0:2:1
 run(shuffle(t.qs).sort((a,b)=>rank(a)-rank(b)).slice(0,10))
}

// Os nomes vêm do catálogo, não do texto traduzido. Provas pessoais reutilizam
// a mesma arte para assuntos conhecidos e uma sequência local para os demais.
const symbols=new Map()
for(const [shape,topics] of Object.entries({
 guard:['Identidades e governança','Identidade e governança','Segurança e IA responsável','Segurança e conformidade','Acesso e segurança','Implantar e governar'],
 storage:['Armazenamento','Armazenamento de dados'],
 screen:['Computação','Ambiente e automação'],
 network:['Redes virtuais'],
 pulse:['Monitoramento e recuperação','Instrumentação','Observabilidade e resposta'],
 plan:['Planejar a solução','Planejamento e gestão','Gestão de projetos'],
 layers:['Desenhar a arquitetura'],
 agent:['Agentes e IA generativa','Planejamento com agentes'],
 vision:['Visão e mídia'],
 file:['Extração e documentos','Artefatos e compromissos'],
 voice:['Texto e fala'],
 return:['Continuidade de negócios'],
 cloud:['Infraestrutura'],
 team:['Fluxo e colaboração','Colaboração','Responsabilidades'],
 branch:['Controle de versão','Git e GitHub'],
 pipeline:['Pipelines e implantação','Pipelines assistidos'],
 code:['Código e revisão'],
 book:['Repositórios'],
 world:['Comunidade'],
 compass:['Empirismo e valores'],
 calendar:['Eventos']
}))for(const topic of topics)symbols.set(topic,shape)
const shapes=[...new Set(symbols.values())]
const topicShape=name=>symbols.get(name)||shapes[cert.topics.indexOf(name)%shapes.length]
const colors=['#70afff','#ab94ff','#68d1d1','#f8b762','#f88fbc']
const planet=e=>`<span class="planet" style="background-image:var(--p${rocket.atlasUI.planet(e.id)})"></span>`
const trophy=e=>entry(e).won.includes('challenge')
function flag(e,i){
 const on=entry(e).approved
 return `<button class="declared" aria-pressed="${on}" data-click="achievement flag ${i}" title="${on?'Remover aprovação informada':'Registrar aprovação'}">${icon('flag')}${on?'Aprovação informada por mim':'Já passei na prova'}</button>`
}
function inventory(){
 return `<h2>Minhas provas</h2><p class="helper">Marque as provas em que você já passou. Esse registro pessoal pode ser removido a qualquer momento. Apenas os acertos contam para o domínio.</p>
 <div class="inventory">${exams.map((e,i)=>`<div class="passport">${planet(e)}
 <div class="fill"><b>${h(e.id)} · ${h(e.titulo)}</b><p class="muted">${mastery(e.scored)} de domínio</p>
 ${trophy(e)?'<strong class="gold">'+icon('trophy')+' Desafio concluído</strong>':''}</div>
 ${flag(e,i)}<button data-click="achievement open ${i}">Ver conquistas ${icon('right')}</button></div>`).join('')}</div>`
}
function row(t,i){
 const pct=percent(t.count,t.size)
 return `<button class="subject" data-click="achievement subject ${i}" style="--c:${colors[i%5]}" aria-pressed="${sel===i}">
 <span class="orb">${icon(topicShape(t.name))}</span><span><span class="name">${h(t.name)}
 ${t.peak?`<span class="tier" style="--metal:${palette[t.peak][0]}">${tiers[t.peak]}</span>`:''}</span>
 <span class="track"><i style="width:${t.size?pct:0}"></i></span></span>
 <span><b>${pct}</b><span class="count">${t.count}/${t.size}</span></span></button>`
}
function nextAward(t,intro){
 if(!t.size)return '<div class="box award"><h3>Discussão sem nota</h3><p class="helper">Este assunto fica fora do cálculo de domínio.</p></div>'
 const next=Math.min(4,t.peak+1),left=Math.ceil(t.size*cuts[next])-t.count
 const info=tr(`${left===1?'Falta 1 questão':'Faltam '+left+' questões'} para chegar a ${cuts[next]*100}%.`,
  `${left} more ${left===1?'question':'questions'} to reach ${cuts[next]*100}%.`)
 const waiting=t.qs.filter(q=>!mastered(q)&&secure(state(q)))
 const ready=waiting.filter(q=>Date.now()-secure(state(q))>=day).length
 const due=waiting.length&&!ready?new Date(Math.min(...waiting.map(q=>secure(state(q))))+day):null
 const tier=chosenTier&&chosenTier<=t.peak?chosenTier:next
 return `<div class="box award" style="--glow:${palette[tier][0]}">
 <div class="eyebrow">${tier<=t.peak?'Medalha conquistada':'Próxima medalha'}</div>
 ${stage(tier,topicShape(t.name),'next',intro,tier<=t.peak)}
 <h3>${tiers[tier]} ${tr('em','in')} ${h(t.name)}</h3>
 <p class="muted">${!left?'Todas as questões consolidadas':tier<=t.peak?tr('Conquistada aos ','Earned at ')+cuts[tier]*100+'% · '+percent(t.count,t.size)+' '+tr('de domínio atual','current mastery'):info}</p>
 ${t.peak?`<div class="earnedTiers">${tiers.slice(1,next+1).map((name,i)=>`<button data-click="achievement tier ${i+1}" aria-pressed="${tier===i+1}" title="${name} · ${cuts[i+1]*100}% · ${i+1<=t.peak?'Conquistada':'Próxima medalha'}"><span class="${i+1<=t.peak?'':'locked'}">${medal(i+1,topicShape(t.name),'tier'+i)}</span>${name}</button>`).join('')}</div>`:''}
 ${waiting.length?`<p class="muted">${ready?tr('Prontas para confirmar','Ready to confirm')+' · '+ready:
 tr('Próxima confirmação','Next confirmation')+' · '+due.toLocaleString(language('ui'),{dateStyle:'short',timeStyle:'short'})}</p>`:''}
 <button class="cta" data-click="achievement practice">Treinar assunto ${icon('right')}</button></div>`
}
function collection(d,labs,intro){
 const won=entry(cert).won,limit=Math.min(5,cert.scored.length)
 const badges=[
  ['launch','Decolagem','Primeiro acerto com nota.'],
  ['orbit','Em órbita','Acerte uma questão em cada assunto.',d.scored.filter(t=>t.hits).length,d.scored.length],
  ['recovery','Volta por cima','Acerte sem dúvida questões que você errou.',d.recovered,limit],
  ['science','Cientista','Conclua laboratórios desta prova.',labs.done,labs.goal],
  ['challenge','Desafio '+h(cert.id),d.size?
   tr(`Acerte pelo menos ${d.goal} de ${d.size} sem marcar dúvida. A medalha reconhece seu desempenho no app. Pode tentar sem estudo prévio.`,
   `Get at least ${d.goal} of ${d.size} right without guessing. The medal recognizes in-app performance. No prior practice required.`):'Sem questões com nota.']
 ].filter(([key])=>key!=='science'||labs.goal||won.includes(key))
 const [key,name,hint,n,total]=badges.find(b=>b[0]===opened)||badges.at(-1)
 const done=won.includes(key)
 const button=key==='challenge'&&d.size?`<button class="cta" data-click="achievement challenge">${rocket.pendingChallenge()?'Continuar desafio':done?'Refazer desafio':'Fazer desafio'} ${icon('right')}</button>`:
 key==='science'&&labs.goal?'<button class="cta" data-click="go labs">Laboratórios</button>':''
 return `<div class="box"><div class="row between"><h3>Minha coleção</h3><span class="muted">${badges.filter(b=>won.includes(b[0])).length} / ${badges.length}</span></div>
 <div class="shelf" style="--cols:${badges.length}">${badges.map(([k,label])=>`<button data-click="achievement badge ${k}" aria-pressed="${k===key}" aria-label="${label} · ${won.includes(k)?'Conquistada':'Bloqueada'}">
 <span class="${won.includes(k)?'':'locked'}">${medal(...emblems[k],k)}</span>${label}</button>`).join('')}</div>
 <div class="detail" aria-live="polite">${stage(...emblems[key],'detail',intro,done)}
 <div class="fill"><b>${done?icon('check')+' ':''}${name} · ${done?'Conquistada':key==='challenge'?'Desafio opcional':'Bloqueada'}</b>
 <p>${hint}${total&&!done?' '+n+'/'+total:''}</p></div>${button}</div></div>`
}
let sel=0,opened='challenge',list=false,help=false,chosenTier=0
function dashboard(intro){
 const d=stats(),labs=labStats()
 unlock(d,null,labs)
 if(!d.rows[sel])sel=0
 const n=cert.scored.length,record=entry(cert)
 return `<div class="banner">
 ${orbit}${planet(cert)}</div>
 ${trophy(cert)?'<button id="rnEmblem" data-click="achievement badge challenge" aria-label="Rever conquista" title="Desafio concluído">'+medal(...emblems.challenge,'hero')+'</button>':''}
 <div class="eyebrow">${h(cert.id)} · ${h(cert.titulo)}</div>
 <h2><strong>${percent(d.count,n)}</strong> de domínio</h2>
 <div class="subline">${n?d.count+' de '+n+' questões consolidadas':'Sem questões com nota.'}</div>
 ${flag(cert,exams.indexOf(cert))}
 ${record.approved&&n&&!trophy(cert)?'<button class="declared" data-click="achievement offer">'+icon('trophy')+' Desafio opcional</button>':''}
 </div>
 <div class="panels">
 <div class="box"><div class="row between"><h3>Domínio por assunto</h3>
 <button class="help" data-click="achievement help" aria-expanded="${help}">Como funciona?</button></div>
 ${help?`<p class="helper">Para consolidar uma questão, acerte duas vezes sem dúvida com pelo menos 24 horas de intervalo. Erro ou dúvida reinicia a contagem dessa questão. Cartões e discussões ficam fora do cálculo.</p>
 <p class="helper">O domínio mede a parcela de questões com nota já consolidadas. Bronze aos 25%, prata aos 50%, ouro aos 75% e diamante aos 100%. Você mantém as medalhas mesmo se o domínio cair.</p>`:''}
 <div class="subjects">${d.rows.map(row).join('')}</div></div>
 ${nextAward(d.rows[sel],intro==='next')}</div>
 ${collection(d,labs,intro==='detail')}`
}
function render(keep=false,intro=keep?'':'next'){
 const body=list?inventory():dashboard(intro)
 if(keep&&$('rn-acervo')){
  const top=document.querySelector('#rnPage .subjects')?.scrollTop
  const y=scrollY,action=document.activeElement?.dataset.click
  $('rnPage').innerHTML=body
  if(top)document.querySelector('#rnPage .subjects').scrollTop=top
  if(action)document.querySelector('#rnPage [data-click="'+CSS.escape(action)+'"]')?.focus({preventScroll:true})
  window.scrollTo(0,y)
  return
 }
 show(`<div id="rn-acervo"><div class="tabs"><h1>${icon('trophy')} Conquistas</h1>
 <button class="tab" data-click="achievement home" aria-pressed="${!list}">${h(cert.id)}</button>
 <button class="tab" data-click="achievement list" aria-pressed="${list}">Minhas provas</button>${medals.motionButton()}</div>
 <div class="page" id="rnPage">${body}</div></div>`,'achievements')
}
function home(){
 const d=stats()
 sel=Math.max(0,d.rows.indexOf(d.scored.slice().sort((a,b)=>remaining(a)-remaining(b))[0]))
 function remaining(t){return t.peak===4?Infinity:Math.ceil(t.size*cuts[t.peak+1])-t.count}
 list=help=false;opened='challenge';chosenTier=0;render()
}
function action(a,b){
 switch(a){
  case 'motion':return medals.toggle()
  case 'replay':return medals.replay(b)
  case 'tier':chosenTier=+b;break
  case 'list':list=true;return render()
  case 'open':cert=exams[+b];save();return home()
  case 'home':list=false;return render()
  case 'flag':{
   const e=exams[+b],r=entry(e)
   r.approved=!r.approved;r.changed=Date.now()
   archive.set(id(e),r);persist();opened='challenge';break
  }
  case 'help':help=!help;break
  case 'badge':opened=b;break
  case 'subject':sel=+b;chosenTier=0;break
  case 'offer':opened='challenge';break
  case 'practice':return practice(stats().rows[sel])
  case 'challenge':return challenge(stats())
 }
 render(true,a==='badge'||a==='offer'?'detail':a==='subject'||a==='tier'?'next':'')
 if(a==='badge')$('rn-detail')?.scrollIntoView({block:'nearest'})
 if(a==='offer'||a==='subject'&&innerWidth<720){
  const el=document.querySelector(a==='offer'?'#rn-acervo .detail .cta':'#rn-acervo .award .cta')
  el?.focus({preventScroll:true});el?.scrollIntoView({block:'center'})
 }
}
function refresh(){
 if($('rnPage'))render()
 else if(session?.challenge)finish(session)
}
function finish(s){
 const win=passed(s)
 show(`<div id="rn-acervo"><div class="box award ${win?'win':''}">
 <div class="eyebrow">Desafio · ${h(cert.id)}</div>
 ${win?stage(...emblems.challenge,'result',true,true)+medals.motionButton():medal(0,'trophy','result')}
 <h2>${win?'Desafio concluído':'Continue praticando'}</h2>
 <p class="helper">${score(s)} de ${s.items.length} acertos sem dúvida · ${tr('Meta','Goal')} ${s.challenge}</p>
 <button class="cta" data-click="go achievements">Ver conquistas ${icon('right')}</button>
 <button data-click="achievement challenge">Refazer desafio</button></div></div>`,'achievements')
}
return {afterMock:()=>unlock(stats()),home,refresh,action,mastery,masteryValue,masteryTier,syncPeaks,entry,trophy,grade,readGrade,afterAnswer,finish,checkLabs,labAward,backup,merge,restore}
})()
