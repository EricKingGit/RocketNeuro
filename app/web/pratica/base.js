
const workshops=(()=>{
const catalog=__WORKSHOP_CATALOG__
const shell=__WORKSHOP_SHELL__
const lessons=Object.entries(catalog).map(([code,[title,domain]])=>({
 id:'!lab/'+code,code,title,domain,interactive:true,minutes:15
}))
const find=(exam=cert)=>!exam.custom&&lessons.find(l=>l.code===(exam.catalogId||exam.id))
function read(data,out){
 const valid=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 const string=x=>typeof x==='string'&&x.length<=4096
 const check=v=>{if(!v)throw Error('Progresso de laboratório inválido.')}
 for(const l of [...lessons,...allLabs.filter(l=>l.interactive)]){
  const r=data[l.id]
  if(!r||l.custom&&r.model!==l.code)continue
  if(l.code==='VISUAL'){
   const saved=visualLabs.progress(l,r)
   if(saved)out[l.id]=saved
   continue
  }
  check(valid(r.updated,Date.now()+day)&&valid(r.mode,2)&&valid(r.best,6)&&valid(r.step,6))
  const safe={model:l.code,updated:r.updated,mode:r.mode,best:r.best,step:r.step,projects:{}}
  for(const name of l.code==='AZ-400'?['portal-web','catalog-api']:['practice','challenge']){
   const st=r.projects?.[name]
   if(!st)continue
   check(typeof st==='object'&&!Array.isArray(st)&&valid(st.hints,100000)&&typeof st.complete==='boolean'&&JSON.stringify(st).length<200000)
   if(l.code==='AZ-400'){
    const p=st.policy,b=p?.build,build=name==='portal-web'?'portal-ci':'catalog-ci'
    check(p&&valid(p.n,4)&&p.n>0&&valid(st.votes,4)&&string(st.page)&&string(st.title)&&string(st.code)&&string(st.edit))
    check([p.enabled,p.self,p.linked,st.linked,st.viewed,st.source,st.pr].every(v=>typeof v==='boolean'))
    check(!b||[build,'docs-lint'].includes(b.name)&&typeof b.auto==='boolean'&&typeof b.required==='boolean')
    check(Array.isArray(st.runs)&&st.runs.length<=100&&st.runs.every(run=>valid(run?.id,1e7)&&
     [build,'docs-lint'].includes(run.name)&&['running','passed','failed'].includes(run.status)&&string(run.code)&&valid(run.at,r.updated+day)))
   }else{
    check(valid(st.page,12)&&valid(st.pos,6)&&valid(st.errors,100000)&&st.complete===(st.pos===6))
    check(Object.entries(st).every(([k,v])=>/^[a-z][a-zA-Z0-9]*$/.test(k)&&
     (string(v)||typeof v==='boolean'||Number.isFinite(v))))
   }
   safe.projects[name]=JSON.parse(JSON.stringify(st))
  }
  out[l.id]=safe
 }
}
function card(){
 const l=find()
 if(!l)return ''
 const r=labWork[l.id]
 return `<article class="rnWorkshop"><div><div class="cap">Laboratório interativo · ${l.code} · 15 min</div><h2>${h(l.title)}</h2><p>${h(catalog[l.code][3])}</p><small>Guiado · Assistido · Desafio${r?' · '+r.step+' de 6 etapas':''}${r?.projects?.practice?.complete||r?.projects?.['portal-web']?.complete?' · Prática concluída':''}${r?.projects?.challenge?.complete||r?.projects?.['catalog-api']?.complete?' · Desafio concluído':''}</small></div><button class="primary" data-click="workshop">${r?.step===6?'Ver resultado':r?'Continuar laboratório':'Abrir laboratório'} ${ic('go')}</button></article>`
}
function open(fromPlanet=false,l=find()){
 if(!l)return
 if(l.code==='VISUAL')return visualLabs.open(l,fromPlanet)
 session=null
 show('<div id="labWorkspace" translate="no"></div>','labs')
 const host=$('labWorkspace'),root=host.attachShadow({mode:'open'})
 root.innerHTML=shell
 const r=labWork[l.id]??={model:l.code,mode:0,best:0,step:0,projects:{},updated:Date.now()}
 function save(mode,step){
  if(!host.isConnected||labWork[l.id]!==r)return
  const completed=step===6&&r.best<6
  r.mode=mode;r.step=step;r.updated=Date.now()
  r.best=Math.max(step,r.best)
  saveLabs()
  if(completed&&achievements.checkLabs())root.getElementById('guide').insertAdjacentHTML('beforeend','<div class="tip">🏅 Conquista desbloqueada · Cientista</div>')
 }
 mount(root,l,r,save,()=>fromPlanet?rocket.atlas():labs(),fromPlanet)
}
function mount(document,lesson,record,save,leave,fromPlanet){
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

 const preset=catalog[lesson.code]
 const title=lesson.title,service=preset?.[2]||lesson.environment,intro=lesson.intro||preset?.[3],link=preset?.[4]
 const extra=(index,challenge)=>lesson.custom&&lesson.code!=='CUSTOM'?(challenge?lesson.challenge:lesson.tips[index]||''):''
 document.querySelector('.library').textContent=(fromPlanet?'Planeta ':'Laboratórios · ')+(lesson.custom?cert.id:lesson.code)
 document.querySelector('.brand').setAttribute('aria-label','Voltar para '+(fromPlanet?'o planeta':'os laboratórios'))
 document.querySelector('.kicker span').textContent=lesson.custom?cert.id:lesson.code
 document.querySelector('h1').innerHTML=esc(title).replace(/\bmain\b/,'<em>main</em>')
 if(link)document.querySelector('footer a').href=link
 else document.querySelector('footer a').remove()
 document.querySelector('.reset').innerHTML=icon('reset',18)
 document.querySelector('.time').innerHTML=icon('clock',14)+' 15 min'
 document.addEventListener('click',ev=>{
  if(ev.target.closest('[data-do="back"]')){ev.stopImmediatePropagation();leave()}
 })
 if(lesson.code==='AZ-400')return devops()
 immersive()
 function devops(){
 __AZ400__
 }
 function immersive(){
 __ENGINE__
 }
}
__EDITOR__
return {find,read,open,card,clean,editor}
})()
