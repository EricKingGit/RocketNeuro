
// Cada projeto guarda somente entradas, resultados locais e o último marco validado.
let mode=record.mode,s,model,advanced=false,help=false,error='',message='',challenge
const builders={}
const primary=(id,label)=>btn(id,label,'tool primary')
const choose=(id,name,detail='',selected=false)=>btn(id,icon(selected?'check':'right',16)+esc(name)+`<small>${esc(detail)}</small>`,'choice'+(selected?' chosen':''))
const note=(t,cls='')=>`<div class="note ${cls}">${t}</div>`
const line=(a,b)=>`<div class="between line"><strong>${esc(a)}</strong>${esc(b)}</div>`
const field=(key,label,values=null,placeholder='')=>{
 const value=String(s[key]??'')
 const control=values?`<select id="${key}" data-var="${key}">${values.map(o=>`<option ${value===String(o)?'selected':''}>${esc(o)}</option>`).join('')}</select>`:
 `<input id="${key}" data-var="${key}" placeholder="${esc(placeholder)}" maxlength="160" autocomplete="off" value="${esc(value)}">`
 return `<label class="field">${label}${control}</label>`
}
const code=(key,label)=>`<label class="field">${label}<textarea spellcheck="false" id="${key}" class="control" maxlength="1800" data-var="${key}">${esc(s[key]||'')}</textarea></label>`
const toggle=(key,label)=>`<label class="check major"><input id="${key}" data-var="${key}" type="checkbox" ${s[key]?'checked':''}>${label}</label>`
const table=(cols,rows)=>`<div class="scroll"><table><thead><tr>${cols.map(col=>`<th>${esc(col)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(val=>`<td>${esc(val)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const pre=t=>`<pre>${esc(t)}</pre>`
const actions=(...buttons)=>`<div class="actions">${buttons.join('')}</div>`
const step=(tab,target,name,goal,how,why)=>({tab,target,name,goal,how,why})
const fail=reason=>{error=reason;s.errors++}
function advance(pos,page,info=''){
 if(pos>s.pos+1)return fail('Ainda há uma etapa pendente. Confira as verificações deste projeto.')
 s.pos=pos;s.complete=pos===6;help=false;s.page=page;message=info;advanced=true
}
function openPage(page){s.page=page}
function store(){
 save(mode,s.pos)
 $('saved').innerHTML=icon('save',16)+'Progresso local · simulação'
}
__SCENARIOS__
function start(){
 challenge=mode===2
 help=false;error=message=''
 const key=challenge?'challenge':'practice'
 s=record.projects[key]??={pos:0,page:0,errors:0,hints:0,complete:false}
 model=builders[lesson.code]()
 if(!model.pages[s.page])s.page=0
 render()
}
function guidance(){
 const step=model.guide?.()||model.steps[s.pos]
 if(!step)return {target:'',text:''}
 if(step.tab!==s.page){
  const tab=model.pages[step.tab][0]
  return {target:'tab'+step.tab,text:`Abra <b>${tab}</b> no menu de ${esc(service)}.`}
 }
 return {target:step.target,text:step.how}
}
function renderGuide(){
 const i=s.pos,show=mode===0||help,g=guidance()
 const summary=s.complete?`<div class="note pass">${esc(model.success)}</div>
 <p>${challenge?'Desafio concluído sem orientação.':'Prática concluída.'} ${s.errors} verificações para rever · ${s.hints} ajudas solicitadas.</p>
 <div class="tip"><h4>O que você demonstrou</h4>${model.lesson}</div>
 ${btn(challenge?'reset':'mode2',challenge?'Refazer desafio':'Abrir desafio independente '+icon('arrow'),'guideBtn')}`:
 challenge?`<p>${model.challenge}</p><p>${esc(extra(i,true))}</p><div class="tip"><h4>Critérios de entrega</h4>${model.criteria}</div><div class="tip">Este é um projeto separado, sem dicas. Sua prática está salva.</div>`:
 model.steps.map((st,j)=>`<div class="step ${j<i?'done':j===i?'active':''}"><div class="num">${j<i?icon('check',15):j+1}</div><div><h3>${st.name}</h3>${j!==i?'':`<div class="instruction">${show?g.text:st.goal}${show&&extra(i,false)?'<p>'+esc(extra(i,false))+'</p>':''}</div>`+(show?btn('spot',icon('cursor',15)+'Mostrar onde clicar','hint'):btn('help',icon('bulb',16)+'Pedir uma dica','hint'))}</div></div>`).join('')+
 `<div class="tip"><h4>${icon('bulb')}Por que isso importa?</h4>${model.steps[i].why}</div>`
 $('guide').innerHTML=`<div class="between"><h2 class="row">${icon(s.complete?'shield':challenge?'target':'book',20,'#8cbfff')}${s.complete?'Missão concluída':challenge?'Desafio independente':'Guia da missão'}</h2><span class="count">${i} de 6</span></div><div class="progress"><span style="width:${i/6*100}%"></span></div>${summary}`
}
function render(){
 document.querySelector('.modes').innerHTML=guideModes.map((name,j)=>btn('mode'+j,icon(['book','help','target'][j],16)+name,'',`aria-pressed="${mode===j}"`)).join('')
 $('brief').textContent=challenge?model.brief:intro
 $('bar').innerHTML=`<div class="dev">${icon(model.icon,20)}${esc(service)}</div><div class="crumb">Fabrikam <i>/</i> ${esc(model.name)}</div><span class="sim">Simulação local</span><span class="avatar">EU</span>`
 document.querySelector('nav').innerHTML=`<div class="project"><b>${esc(model.name[0])}</b>${esc(model.name)}</div>`+model.pages.map(([name,,glyph],i)=>btn('tab'+i,icon(glyph||['overview','boards','branch','pipe','shield','file'][i],17,['#365fbe','#1580ac','#be522d','#316aaf','#238268','#7445a2'][i])+name,'menuitem'+(s.page===i?' on':''),s.page===i?'aria-current="page"':'')).join('')
 $('view').innerHTML=model.pages[s.page][1]()+`<div id="result" role="status">${error?note(esc(error),'warn'):message?note(esc(message),'pass'):''}</div>`
 if(s.complete){
  $('view').querySelectorAll('button,input,textarea,select').forEach(el=>el.disabled=true)
  $('view').insertAdjacentHTML('afterbegin',note(icon('check')+' '+esc(model.success),'pass'))
 }
 renderGuide();store()
 if(error)$('result').scrollIntoView({block:'nearest'})
 else if(advanced||message)document.querySelector(innerWidth<961?'#guide':'.bar').scrollIntoView({block:'nearest'})
 advanced=false
}
function handle(id){
 if(id==='close')return dialog.close()
 if(id==='reset'){
  dialog.innerHTML=heading('<span id="dialog-title">Reiniciar projeto?</span>')+
   `<p>Apagar a tentativa atual de ${esc(model.name)}? ${challenge?'A prática':'O desafio'} e as conquistas serão preservados.</p>`+actions(btn('close','Cancelar'),primary('restart','Reiniciar'))
  return dialog.showModal()
 }
 if(id==='restart'){dialog.close();delete record.projects[challenge?'challenge':'practice'];return start()}
 if(id.startsWith('mode')){mode=Number(id.slice(4));return start()}
 if(id==='help'&&!challenge){help=true;s.hints++;renderGuide();return store()}
 if(id==='spot'&&!challenge){
  const {target}=guidance(),el=$(target)||document.querySelector(`[data-do="${target}"]`)
  if(el){el.scrollIntoView({block:'center'});el.classList.add('beacon','flash');setTimeout(()=>el.classList.remove('beacon','flash'),3600);s.hints++;store()}
  return
 }
 error=message=''
 if(/^tab\d$/.test(id))openPage(Number(id.slice(3)))
 else if(!s.complete)model.act(id)
 render()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(el)handle(el.dataset.do)
})
document.addEventListener('input',e=>{
 const el=e.target,key=el.dataset.var
 if(!key||s.complete)return
 s[key]=el.type==='checkbox'?el.checked:el.value
 const limit=model.invalidate?.[key]
 if(limit!==undefined&&s.pos>limit){
  s.pos=limit;help=false;model.invalidateState?.(key);renderGuide()
 }
 $('result').textContent=''
 store()
})
start()
