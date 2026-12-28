
// Suplementos são declarativos. Apenas os modelos do aplicativo podem definir comportamento.
function clean(x,title){
 const base=x.code==='CUSTOM'
 requireBank(typeof x.code==='string'&&(base||Object.hasOwn(catalog,x.code)),'Modelo interativo desconhecido.')
 requireBank(Array.isArray(x.tips)&&x.tips.length===6,'Informe as seis orientações da missão.')
 const item={
  id:x.id,interactive:true,code:x.code,title,minutes:15,
  origin:'Interativo · '+(base?'Ambiente próprio':catalog[x.code][2]),
  intro:field(x.intro,'o objetivo',650),challenge:field(x.challenge,'o desafio',650,true),
  tips:x.tips.map(v=>field(v,'a orientação',520,!base))
 }
 if(x.tema)item.tema=field(x.tema,'a competência',120)
 if(base){
  item.environment=field(x.environment,'o ambiente',42)
  requireBank(item.challenge&&Array.isArray(x.actions)&&x.actions.length===6,'Preencha o desafio e as seis etapas.')
  item.actions=x.actions.map(a=>({
   name:field(a?.name,'o nome da etapa',48),goal:field(a.goal,'a tarefa',320),
   value:field(a.value,'o valor esperado',140),variant:field(a.variant,'o valor no desafio',140),
   reason:field(a.reason,'a justificativa',320)
  }))
  requireBank(item.actions.some(a=>a.value.replace(/\s+/g,' ').toLowerCase()!==a.variant.replace(/\s+/g,' ').toLowerCase()),'Varie ao menos uma resposta no desafio.')
 }
 return item
}
function editor(existing){
 const exam=cert,id=existing?.id||uniqueLessonId()
 const choices=[['CUSTOM','Ambiente próprio · roteiro configurável'],...Object.entries(catalog).map(([k,c])=>[k,c[2]+' · '+k])]
 const initial=existing?.code||find()?.code||'CUSTOM'
 show(`<div class="content laboratory manager composer">
 <button class="plain" data-click="labs">← Laboratórios</button><h1>${existing?'Editar':'Criar'} laboratório interativo</h1>
 <article class="mt"><div class="two"><label class="label">Ambiente<select id="wsModel" ${existing?'disabled':''}>${opt(choices,initial)}</select></label>
 <label class="label">Competência<select id="wsTopic">${opt([['','Geral · planeta inteiro'],...exam.topics.map(t=>[t,t])],existing?.tema||'')}</select></label></div>
 <div id="wsInputs"></div><p id="wsError" class="bad" role="alert"></p>
 <div class="flex mt"><button class="primary" id="wsSave">Salvar laboratório</button><button data-click="labs">Descartar</button></div></article></div>`,'labs')
 const demo=__WORKSHOP_SAMPLE__
 const sample=demo.actions
 const drafts=new Map()
 function render(){
  const code=$('wsModel').value,base=code==='CUSTOM',v=existing||{}
  $('wsInputs').innerHTML=`<p class="fine mt">${base?'Crie um roteiro com seis etapas e dois casos. O aluno opera um console por etapas. A validação compara o texto digitado sem diferenciar maiúsculas e minúsculas.':'Personalize a abertura, as orientações e o contexto do desafio. O ambiente, os recursos, as ações e os critérios de aprovação seguem o modelo escolhido.'}</p>`+
   labText('Título','wsTitle',v.title||(base?demo.title:catalog[code][0]),105)+
   (base?labText('Nome do ambiente','wsEnv',v.environment||demo.environment,42):'')+
   labText('Missão de prática','wsIntro',v.intro||(base?demo.intro:catalog[code][3]),650,true)+
   labText(base?'Missão do desafio':'Contexto adicional do desafio','wsChallenge',v.challenge??(base?demo.challenge:''),650,true)+
   sample.map((row,i)=>{
    const a=v.actions?.[i]||row
    return `<details class="mt"><summary>Etapa ${i+1} · ${base?'Tarefa e verificação':'Orientação adicional'}</summary>`+
     (base?labText('Nome da etapa','wsName'+i,a.name,48)+labText('Tarefa nos dois casos','wsGoal'+i,a.goal,320,true)+
      '<div class="two">'+labText('Resposta na prática','wsValue'+i,a.value,140)+labText('Resposta no desafio','wsVariant'+i,a.variant,140)+'</div>'+
      labText('Por que isso importa?','wsReason'+i,a.reason,320,true):'')+
     labText('Orientação no Guiado e dica no Assistido','wsTip'+i,v.tips?.[i]??(base?demo.tips[i]:''),520,true)+'</details>'
   }).join('')
  for(const [k,val] of drafts.get(code)||[])$(k).value=val
 }
 let displayed=initial
 $('wsModel').onchange=()=>{
  drafts.set(displayed,Array.from($('wsInputs').querySelectorAll('input,textarea'),el=>[el.id,el.value]))
  displayed=$('wsModel').value;render()
 }
 render()
 $('wsSave').onclick=async()=>{
  const val=id=>$(id).value.trim(),code=val('wsModel')
  const item={id,interactive:true,title:val('wsTitle'),code,intro:val('wsIntro'),challenge:val('wsChallenge'),tema:val('wsTopic'),tips:sample.map((_,i)=>val('wsTip'+i))}
  if(code==='CUSTOM'){
   item.environment=val('wsEnv')
   item.actions=sample.map((_,i)=>({name:val('wsName'+i),goal:val('wsGoal'+i),reason:val('wsReason'+i),value:val('wsValue'+i),variant:val('wsVariant'+i)}))
  }
  const rows=exercises(exam.id),save=$('wsSave')
  save.disabled=true
  try{
   await storeExercises(exam,existing?rows.map(x=>x.id===id?item:x):[...rows,item])
   if(save.isConnected){labs();document.querySelector('.moreLabs')?.scrollIntoView({block:'nearest'})}
  }catch(e){if(save.isConnected){$('wsError').textContent=e.message;save.disabled=false}}
 }
}
