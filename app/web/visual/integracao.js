
// O banco de rascunhos não ocupa a cota do localStorage usada pelo histórico.
let database
async function init(){
 try{
  database=await new Promise((resolve,reject)=>{
   const r=indexedDB.open('rocketneuro.studio',1)
   r.onupgradeneeded=()=>{r.result.createObjectStore('drafts');r.result.createObjectStore('courses')}
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
  })
  for(const e of DATA.exams){
   const key=trackKey(e),items=await transaction('courses',s=>s.get(key))
   if(items)userTracks[key]=cleanExercises(items)
  }
 }catch{warning()}
}
function transaction(name,op,write=false){
 return new Promise((resolve,reject)=>{
  check(database,'O armazenamento do editor está indisponível. Exporte o projeto para preservar o trabalho.')
  const tx=database.transaction(name,write?'readwrite':'readonly'),request=op(tx.objectStore(name))
  tx.oncomplete=()=>resolve(request.result)
  tx.onabort=()=>reject(Error('Não foi possível gravar. Confira o espaço local disponível.'))
 })
}
async function storeCourse(id,labs){
 const previous=userTracks[id]||[]
 const hasVisual=a=>a.some(l=>l.code==='VISUAL')
 if(!hasVisual(labs)&&!hasVisual(previous)&&(!database||!await transaction('courses',s=>s.get(id))))return false
 check(new Blob([JSON.stringify(labs)]).size<limit-200,'O pacote ultrapassa 8 MB. Reduza as capturas ou o número de laboratórios.')
 await transaction('courses',s=>{
  const r=s.get(id)
  r.onsuccess=()=>{
   if(r.result&&JSON.stringify(r.result)!==JSON.stringify(previous)){s.transaction.abort();return}
   s.put(labs,id)
  }
  return r
 },true)
 return true
}
function attach(){
 session=null
 show('<div id="labWorkspace" translate="no"></div>','labs')
 const root=$('labWorkspace').attachShadow({mode:'open'})
 root.innerHTML=shell
 return root
}
function open(l,fromPlanet){
 const root=attach()
 const r=labWork[l.id]??={model:'VISUAL',revision:l.revision,best:0,step:0,mode:'guided'}
 mount(root,{
  player:true,project:l.project,exam:cert,record:r,back:fromPlanet?'Voltar ao planeta':'Laboratórios',
  leave:()=>fromPlanet?rocket.atlas():labs(),
  progress({mode,practice,challenge}){
   if(!root.host.isConnected)return
   const run=mode==='challenge'?challenge:practice,n=l.project.pages.length
   const completed=r.best<n&&run.done
   const step=run.done?n:l.project.pages.findIndex(p=>p.id===run.pid)
   Object.assign(r,{mode,practice,challenge,step,best:Math.max(step,r.best),updated:Date.now()})
   saveLabs()
   if(completed&&achievements.checkLabs())root.getElementById('toast').textContent='Conquista desbloqueada · Cientista'
  }
 })
}
async function editor(existing,ask=false){
 const exam=cert,key=trackKey(exam)+'/'+(existing?.id||'new'),root=attach()
 let draft
 try{draft=await transaction('drafts',s=>s.get(key))}catch{}
 if(!root.host.isConnected)return
 const fresh={title:'Novo laboratório · '+exam.id,intro:'Configure o ambiente conforme os requisitos da missão.',pages:[{id:'first',skin:'blank',title:'Configuração',items:[]}]}
 const initial=existing?.project||fresh
 const itemId=existing?.id||uniqueLessonId()
 const bridge={exam,existing,saved:!!existing,project:structuredClone(initial),ask,leave:()=>labs(),
  draft(project){
   transaction('drafts',s=>s.put({project,revision:existing?.revision},key),true).catch(()=>{
    if(root.host.isConnected)root.querySelector('.status')?.replaceChildren('Exporte o rascunho')
   })
  },
  async commit(project,tema){
   const rows=exercises(exam.id),unchanged=JSON.stringify(existing?.project)===JSON.stringify(project)
   const item={interactive:true,id:itemId,title:project.title,code:'VISUAL',project,tema,revision:unchanged?existing.revision:uniqueLessonId()}
   const next=existing?rows.map(l=>l.id===itemId?item:l):[...rows,item]
   await storeExercises(exam,next)
   await transaction('drafts',s=>s.delete(key),true).catch(()=>{})
   if(root.host.isConnected){
    labs()
    const n=allLabs.findIndex(l=>l.exam===cert.id&&l.extraId===itemId)
    document.querySelector('[data-extra="'+n+'"]')?.scrollIntoView({block:'center'})
   }
  }
 }
 if(draft?.revision===existing?.revision&&draft?.project){
  try{bridge.restore=validate(draft.project,false)}catch{}
 }
 mount(root,bridge)
}
