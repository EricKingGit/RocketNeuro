
const value=(x,n=480,optional=false)=>field(x,'o texto da tela',n,optional)
const limit=8*1024*1024
const check=requireBank
const cleanId=id=>{
 check(typeof id==='string'&&/^[a-zA-Z][a-zA-Z0-9]{0,50}$/.test(id)&&!(id in Object.prototype),'Identificador inválido na tela.')
 return id
}
function validate(raw,ready=true){
 const ids=new Set()
 const identifier=id=>{check(!ids.has(id),'Identificadores repetidos no laboratório.');ids.add(cleanId(id));return id}
 const choice=(v,list)=>{check(list.includes(v),'O laboratório contém uma opção incompatível.');return v}
 const int=(v,min,max)=>{check(Number.isInteger(v)&&v>=min&&v<=max,'Um componente está fora da área da tela.');return v}
 const norm=(v,max=100)=>value(v??'',max,true)
 check(Array.isArray(raw?.pages)&&raw.pages.length&&raw.pages.length<=16,'Use de 1 a 16 telas.')
 const project={title:value(raw.title,105),intro:norm(raw.intro,650)}
 project.pages=raw.pages.map(p=>{
  const page={id:identifier(p?.id),title:value(p.title,100),skin:choice(p.skin,['blank','home','list','create','result','form'])}
  if(p.photo){
   check(typeof p.photo==='string'&&p.photo.length<2400100&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(p.photo),'Use uma captura PNG, JPG ou WebP de até 1,8 MB.')
   page.photo=p.photo
   if(p.fit===true)page.fit=true
  }
  check(Array.isArray(p.items)&&p.items.length<=60,'Use até 60 componentes por tela.')
  page.items=p.items.map(a=>{
   const id=identifier(a?.id),type=choice(a.type,['text','input','select','toggle','spot','button'])
   const x=int(a.x,0,884),y=int(a.y,0,676)
   const i={id,type,label:value(a.label,type==='text'?480:100),x,y,w:int(a.w,36,920-x),h:int(a.h,24,700-y)}
   if(type==='text')return i
   if(a.overlay===true)i.overlay=true
   i.tip=norm(a.tip,480);i.why=norm(a.why,480)
   if(type==='button'||type==='spot'){
    i.action=choice(a.action,['go','check','finish'])
    if(type==='button')i.style=choice(a.style??'',['','link','service'])
    if(i.action!=='finish'||a.to)i.to=cleanId(a.to)
    return i
   }
   i.rule=choice(a.rule??'none',type==='input'?['none','required','equal','prefix']:['none','equal'])
   if(type==='select'){
    check(Array.isArray(a.values)&&a.values.length>=1&&a.values.length<=25,'Revise as opções da lista.')
    i.values=[...new Set(a.values.map(o=>value(o,100)))]
    i.style=choice(a.style??'',['','radio'])
   }
   if(type==='input')i.placeholder=norm(a.placeholder)
   const options=i.values||(type==='toggle'?['Sim','Não']:null)
   for(const k of ['initial','want','alt']){
    const fallback=k==='initial'?options?.[0]:a.want??options?.[0]
    const v=norm(a[k]??fallback)
    i[k]=options?choice(v,options):v
   }
   if(ready&&['equal','prefix'].includes(i.rule))check(i.want&&i.alt,'Defina os valores esperados de '+i.label+'.')
   i.message=norm(a.message,480)
   return i
  })
  return page
 })
 if(ready)checkFlow(project)
 check(new Blob([JSON.stringify(project)]).size<limit,'O laboratório excede 8 MB. Reduza as capturas.')
 return project
}
function checkFlow({pages}){
 const map=new Map(pages.map(p=>[p.id,p])),reachable=new Set([pages[0].id]),canEnd=new Set()
 for(const p of pages)for(const i of p.items){
  if(i.action==='finish')canEnd.add(p.id)
  else if(i.action)check(map.has(i.to),'Selecione um destino válido para '+i.label+'.')
 }
 check(canEnd.size,'Inclua um botão ou área clicável com a ação “Concluir laboratório”.')
 for(const id of reachable)for(const i of map.get(id).items)if(i.action&&i.action!=='finish')reachable.add(i.to)
 for(const p of pages)check(reachable.has(p.id),'A tela “'+p.title+'” não tem um caminho a partir da primeira tela.')
 for(const id of canEnd)for(const p of pages)if(p.items.some(i=>i.action&&i.to===id))canEnd.add(p.id)
 for(const p of pages)check(canEnd.has(p.id),'A tela “'+p.title+'” não leva à conclusão.')
}
function clean(x,title){
 const project=validate(x.project)
 check(title===project.title,'O título do laboratório diverge do projeto.')
 return {id:x.id,title,interactive:true,code:'VISUAL',origin:'Editor visual',intro:project.intro,project,
  revision:cleanId(x.revision),...(x.tema?{tema:value(x.tema,120)}:{})}
}
function progress(l,r){
 if(r.revision!==l.revision)return
 const ids=new Set(l.project.pages.map(p=>p.id)),n=ids.size
 const inputs=new Map(l.project.pages.flatMap(p=>p.items).filter(i=>i.rule).map(i=>[i.id,i]))
 const valid=x=>Number.isSafeInteger(x)&&x>=0
 const check=x=>requireBank(x,'Progresso visual inválido.')
 check(valid(r.updated)&&r.updated<=Date.now()+day&&['guided','assisted','challenge'].includes(r.mode))
 const out={model:'VISUAL',revision:l.revision,mode:r.mode,best:r.best,updated:r.updated}
 check(valid(out.best)&&out.best<=n)
 for(const k of ['practice','challenge']){
  const s=r[k];if(!s)continue
  check(ids.has(s.pid)&&typeof s.done==='boolean'&&valid(s.errors)&&s.data&&typeof s.data==='object')
  const data={}
  for(const [id,v] of Object.entries(s.data)){
   const i=inputs.get(id)
   check(i&&typeof v==='string'&&v.length<=100)
   if(i.values)check(i.values.includes(v))
   if(i.type==='toggle')check(['Sim','Não'].includes(v))
   data[id]=v
  }
  out[k]={pid:s.pid,data,done:s.done,errors:s.errors,help:s.help===true}
 }
 const active=out[r.mode==='challenge'?'challenge':'practice']
 check(active)
 out.step=active.done?n:l.project.pages.findIndex(p=>p.id===active.pid)
 return out
}
