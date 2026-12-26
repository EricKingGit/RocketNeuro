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
rocket:'<path d="M7 14q1-9 14-12Q20 14 10 17zm1-4H4L1 14h6m7 1v5l-4 3v-6M6 18l-4 4"/><circle cx="15" cy="8" r="1.7"/>',
orbit:'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="13" ry="3" transform="rotate(-35 12 12)"/>',
return:'<path d="M3 3v6h6M4 9a9 9 0 1 1 0 8m4-4 3 3 5-6"/>',
flask:'<path d="M8 2h8m-7 0v7L3 19q-1 3 2 3h14q3 0 2-3L15 9V2M6 14h12"/><circle cx="12" cy="18" r=".7"/>',
trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0zm0 2H2v2q0 6 5 6m11-8h4v2q0 6-5 6m-5 2v6m-5 0h10"/>'
}
const icon=n=>'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>'
const tiers=['','Bronze','Prata','Ouro','Diamante'],cuts=[0,.25,.5,.8,1]
const palette=[['#a0aec3','#405578'],['#ffc89d','#bd5c33'],['#effaff','#6c8fb4'],['#fff19e','#f59621'],['#b0fbff','#27bce3'],['#9bd6ff','#3571ed'],['#dabaff','#9655f4'],['#aaffdf','#1cbe97']]
function medal(i,shape,key,big=false){
 const [a,b]=palette[i],k='rnGem'+key
 const stars=Array.from({length:15},(_,j)=>'<circle cx="90" cy="18" r="1.35" transform="rotate('+j*24+' 90 64)" fill="'+a+'"/>').join('')
 return '<svg class="medal" viewBox="0 0 180 145" aria-hidden="true"><defs><linearGradient id="'+k+'" x2=".7" y2="1"><stop stop-color="'+b+'"/><stop offset=".32" stop-color="'+a+'"/><stop offset=".47" stop-color="#fffcec"/><stop offset=".62" stop-color="'+b+'"/><stop offset=".84" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient><radialGradient id="'+k+'g" cx=".32" cy=".1" r=".96"><stop stop-color="'+b+'"/><stop offset=".52" stop-color="#233965"/><stop offset="1" stop-color="#0e1836"/></radialGradient></defs>'+
 '<g fill="url(#'+k+')"><path d="M62 80 43 138l22-9 12 13 16-50m25-12 19 58-22-9-12 13-16-50"/><path fill="#182d57" d="m66 88-14 41 13-6 10 10 10-41m29-4 14 41-13-6-10 10-10-41"/>'+
 (big?'<path d="M47 48 2 33l11 19 37 12M47 68 12 57l13 17 26 7M49 85l-20-6 14 14 15 4M133 48l45-15-11 19-37 12m3 4 35-11-13 17-26 7m2 4 20-6-14 14-15 4"/>':'')+
 '<path d="m90 7 29 9 22 22 6 28-10 29-20 18-27 9-27-9-20-18-10-29 6-28 22-22Z" stroke="'+a+'" stroke-width="1.3"/><circle cx="90" cy="64" r="50" fill="#142448"/>'+stars+'<circle cx="90" cy="64" r="41.5"/><circle cx="90" cy="64" r="38" fill="url(#'+k+'g)"/><path d="M55 60Q64 22 106 32L69 70Z" fill="white" opacity=".075"/></g>'+
 '<g transform="translate(66 40) scale(2)" fill="none" stroke="'+a+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[shape]+'</g><path d="m90 6 3 9 9 2-9 3-3 9-3-9-9-3 9-2z" fill="#fff7d9"/>'+
 (big?'<path d="m28 7 2 9 8 2-8 2-2 8-2-8-8-2 8-2zm120 91 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="'+a+'"/>':'')+'</svg>'
}

const orbit='<div class="rn-orbit" aria-hidden="true"><svg viewBox="0 0 440 264"><g transform="rotate(-23 220 132)" fill="none" stroke="#8ebfff" stroke-width="1"><ellipse cx="220" cy="132" rx="211" ry="59" opacity=".42"/><ellipse cx="220" cy="132" rx="242" ry="84" stroke-dasharray="3 6" opacity=".36"/></g></svg>'

// O registro pessoal e os prêmios ficam separados das respostas e das provas exportáveis.
const store='rocketneuro.achievements.v1'
const id=e=>e.lessons?'@'+(e.catalogId||e.id):e.id
const specials=['launch','orbit','recovery','science','challenge']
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
const percent=(n,total)=>total?Math.floor(100*n/total)+'%':'—'
const mastery=qs=>percent(qs.filter(mastered).length,qs.length)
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
  t.tier=t.size?cuts.reduce((best,c,i)=>t.count>=Math.ceil(t.size*c)?i:best,0):0
  t.peak=Math.max(t.tier,peaks.get(t.name)||0)
 }
 const scored=rows.filter(t=>t.size)
 const size=Math.min(e.scored.length,Math.max(5,Math.min(10,scored.length)))
 return {count,rows,scored,recovered,size,goal:Math.ceil(size*.8)}
}
const score=s=>s.results.filter(r=>r.sure).length
const passed=s=>s.challenge&&s.total===s.items.length&&score(s)>=s.challenge
function unlock(d,s,labs){
 const record=entry(cert),peaks=new Map(record.peaks),news=[]
 for(const t of d.rows){
  if(t.tier>(peaks.get(t.name)||0)){
   peaks.set(t.name,t.tier)
   news.push(tiers[t.tier]+' · '+h(t.name))
  }
 }
 const win=(key,label,ok)=>{
  if(ok&&!record.won.includes(key)){record.won.push(key);news.push(label)}
 }
 win('launch','Decolagem',d.scored.some(t=>t.hits))
 win('orbit','Em órbita',d.scored.length&&d.scored.every(t=>t.hits))
 win('recovery','Volta por cima',d.recovered&&d.recovered>=Math.min(5,cert.scored.length))
 win('science','Cientista',labs?.goal&&labs.done>=labs.goal)
 win('challenge','Desafio '+h(cert.id),s&&passed(s))
 if(news.length){record.peaks=[...peaks];archive.set(id(cert),record);persist()}
 return news
}
function labStats(){
 const list=rocket.atlasUI.labList()
 return {goal:Math.min(3,list.length),done:list.filter(l=>labDone(l.original||l)).length}
}
function checkLabs(){unlock(stats(),null,labStats())}
const tr=(pt,en)=>language('ui')==='en-US'?en:pt
function afterAnswer(s){
 const d=stats(),t=d.rows.find(x=>x.name===s.q.tema)
 const awards=unlock(d,s)
 let msg=!s.ok||s.flag?tr('De volta à revisão','Back in review'):mastered(s.q)?tr('Questão consolidada','Question mastered'):
 tr('Acerto seguro. Confirme após 24 h','Confident answer. Confirm after 24 h')
 return '<div class="rnEarned">'+(awards.length?'<b>'+icon('trophy')+' '+awards.join(' · ')+'</b>':'')+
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

const shapes=['guard','storage','screen','network','pulse'],colors=['#70afff','#ab94ff','#68d1d1','#f8b762','#f88fbc']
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
 <span class="orb">${icon(shapes[i%5])}</span><span><span class="name">${h(t.name)}
 ${t.peak?`<span class="tier" style="--metal:${palette[t.peak][0]}">${tiers[t.peak]}</span>`:''}</span>
 <span class="track"><i style="width:${t.size?pct:0}"></i></span></span>
 <span><b>${pct}</b><span class="count">${t.count}/${t.size}</span></span></button>`
}
function nextAward(t){
 if(!t.size)return '<div class="box award"><h3>Discussão sem nota</h3><p class="helper">Este assunto fica fora do cálculo de domínio.</p></div>'
 const next=Math.min(4,t.peak+1),left=Math.ceil(t.size*cuts[next])-t.count
 const info=tr(`${left===1?'Falta 1 questão':'Faltam '+left+' questões'} para chegar a ${cuts[next]*100}%.`,
  `${left} more ${left===1?'question':'questions'} to reach ${cuts[next]*100}%.`)
 const waiting=t.qs.filter(q=>!mastered(q)&&secure(state(q)))
 const ready=waiting.filter(q=>Date.now()-secure(state(q))>=day).length
 const due=waiting.length&&!ready?new Date(Math.min(...waiting.map(q=>secure(state(q))))+day):null
 return `<div class="box award" style="--glow:${palette[next][0]}">
 <div class="eyebrow">${t.peak===4?'Medalha conquistada':'Próxima medalha'}</div>
 ${medal(next,shapes[sel%5],'next',true)}
 <h3>${tiers[next]} ${tr('em','in')} ${h(t.name)}</h3>
 <p class="muted">${left?info:'Todas as questões consolidadas'}</p>
 ${t.peak?`<div class="earnedTiers">${tiers.slice(1,t.peak+1).map((name,i)=>`<span title="${name} · ${cuts[i+1]*100}%">${medal(i+1,shapes[sel%5],'tier'+i)}${name}</span>`).join('')}</div>`:''}
 ${waiting.length?`<p class="muted">${ready?tr('Prontas para confirmar','Ready to confirm')+' · '+ready:
 tr('Próxima confirmação','Next confirmation')+' · '+due.toLocaleString(language('ui'),{dateStyle:'short',timeStyle:'short'})}</p>`:''}
 <button class="cta" data-click="achievement practice">Treinar assunto ${icon('right')}</button></div>`
}
function collection(d,labs){
 const won=entry(cert).won,limit=Math.min(5,cert.scored.length)
 const badges=[
  ['launch','Decolagem','rocket',5,'Primeiro acerto com nota.'],
  ['orbit','Em órbita','orbit',6,'Acerte uma questão em cada assunto.',d.scored.filter(t=>t.hits).length,d.scored.length],
  ['recovery','Volta por cima','return',7,'Acerte sem dúvida questões que você errou.',d.recovered,limit],
  ['science','Cientista','flask',1,'Conclua laboratórios desta prova.',labs.done,labs.goal],
  ['challenge','Desafio '+h(cert.id),'trophy',3,d.size?
   tr(`Acerte pelo menos ${d.goal} de ${d.size} sem marcar dúvida. A medalha reconhece seu desempenho no app. Pode tentar sem estudo prévio.`,
   `Get at least ${d.goal} of ${d.size} right without guessing. The medal recognizes in-app performance. No prior practice required.`):'Sem questões com nota.']
 ].filter(([key])=>key!=='science'||labs.goal||won.includes(key))
 const [key,name,,,hint,n,total]=badges.find(b=>b[0]===opened)||badges.at(-1)
 const done=won.includes(key)
 const button=key==='challenge'&&d.size?`<button class="cta" data-click="achievement challenge">${rocket.pendingChallenge()?'Continuar desafio':done?'Refazer desafio':'Fazer desafio'} ${icon('right')}</button>`:
 key==='science'&&labs.goal?'<button class="cta" data-click="go labs">Laboratórios</button>':''
 return `<div class="box"><div class="row between"><h3>Minha coleção</h3><span class="muted">${badges.filter(b=>won.includes(b[0])).length} / ${badges.length}</span></div>
 <div class="shelf" style="--cols:${badges.length}">${badges.map(([k,label,shape,i])=>`<button data-click="achievement badge ${k}" aria-pressed="${k===key}" aria-label="${label} · ${won.includes(k)?'Conquistada':'Bloqueada'}">
 <span class="${won.includes(k)?'':'locked'}">${medal(i,shape,k)}</span>${label}</button>`).join('')}</div>
 <div class="detail" aria-live="polite"><div class="fill"><b>${done?icon('check')+' ':''}${name} · ${done?'Conquistada':key==='challenge'?'Desafio opcional':'Bloqueada'}</b>
 <p>${hint}${total&&!done?' '+n+'/'+total:''}</p></div>${button}</div></div>`
}
let sel=0,opened='challenge',list=false,help=false
function dashboard(){
 const d=stats(),labs=labStats()
 unlock(d,null,labs)
 if(!d.rows[sel])sel=0
 const n=cert.scored.length,record=entry(cert)
 return `<div class="banner">
 ${orbit}${planet(cert)}</div>
 ${trophy(cert)?'<div id="rnEmblem" title="Desafio concluído">'+medal(3,'trophy','hero',true)+'</div>':''}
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
 <p class="helper">O domínio mede a parcela de questões com nota já consolidadas. Bronze aos 25%, prata aos 50%, ouro aos 80% e diamante aos 100%. Você mantém as medalhas mesmo se o domínio cair.</p>`:''}
 <div class="subjects">${d.rows.map(row).join('')}</div></div>
 ${nextAward(d.rows[sel])}</div>
 ${collection(d,labs)}`
}
function render(keep=false){
 const body=list?inventory():dashboard()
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
 <button class="tab" data-click="achievement list" aria-pressed="${list}">Minhas provas</button></div>
 <div class="page" id="rnPage">${body}</div></div>`,'achievements')
}
function home(){
 const d=stats()
 sel=Math.max(0,d.rows.indexOf(d.scored.slice().sort((a,b)=>remaining(a)-remaining(b))[0]))
 function remaining(t){return t.peak===4?Infinity:Math.ceil(t.size*cuts[t.peak+1])-t.count}
 list=help=false;opened='challenge';render()
}
function action(a,b){
 switch(a){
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
  case 'subject':sel=+b;break
  case 'offer':opened='challenge';break
  case 'practice':return practice(stats().rows[sel])
  case 'challenge':return challenge(stats())
 }
 render(true)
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
 ${medal(win?3:0,'trophy','result',win)}
 <h2>${win?'Desafio concluído':'Continue praticando'}</h2>
 <p class="helper">${score(s)} de ${s.items.length} acertos sem dúvida · ${tr('Meta','Goal')} ${s.challenge}</p>
 <button class="cta" data-click="go achievements">Ver conquistas ${icon('right')}</button>
 <button data-click="achievement challenge">Refazer desafio</button></div></div>`,'achievements')
}
return {home,refresh,action,mastery,entry,trophy,grade,readGrade,afterAnswer,finish,checkLabs,backup,merge,restore}
})()
