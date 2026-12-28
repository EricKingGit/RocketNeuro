// Os índices sempre apontam para as opções originais, mesmo após o embaralhamento.
function grouped(items){
 const sets=new Map(),blocks=[];
 for(const q of items){
  if(!q.series){blocks.push([q]);continue}
  if(!sets.has(q.series)){sets.set(q.series,[]);blocks.push(sets.get(q.series))}
  sets.get(q.series).push(q)
 }
 if(!sets.size)return items.slice()
 const positions=new Map(cert.qs.map((q,i)=>[q,i]))
 return blocks.flatMap(group=>group.sort((a,b)=>positions.get(a)-positions.get(b)))
}
function isDecision(q){return q.form==='decision'&&session.mode!=='flash'}
function lockedPage(i){
 const s=session,prev=i-1
 return i!==s.index&&((isDecision(s.q)&&!s.done)||(isDecision(s.items[i])&&
  (s.pages[i]?.done||s.items[i].series&&s.items[prev]?.series===s.items[i].series&&!(prev===s.index?s:s.pages[prev])?.done)))
}
function seriesNotice(q){
 if(!isDecision(q)||session.mode==='mock')return ''
 const group=q.series?session.items.filter(x=>x.series===q.series):[q]
 return '<p class="fine">'+(group.length>1?chip((group.indexOf(q)+1)+' / '+group.length)+' ':'')+'Responda para avançar. Após sair, você não poderá voltar a esta afirmação nesta rodada.</p>'
}
function dropdowns(q){
 const s=session
 function control(i){
  const [label,options,keys]=q.rows[i],k=s.answers[i][0]
  if(s.done)return '<span class="rnFilled">'+h(options[keys[0]])+'</span>'
  return '<select aria-label="'+h(label||i+1)+'" data-change="fillBlank '+i+'">'+
    opt([['-',language('ui')==='en-US'?'Select…':'Selecione…'],...s.order[i].map(n=>[String(n),options[n]])],k===undefined?'-':String(k))+'</select>'
 }
 if(q.code){
  const slots=new Map(q.rows.map(([label],i)=>[label.split(' ')[0],i]))
  return '<pre translate="no" class="rnSnippet">'+q.code.split(/(\{\{[\w.-]+\}\})/g).map(t=>slots.has(t)?control(slots.get(t)):highlighted(q,'code',t)).join('')+'</pre>'
 }
 return '<div translate="no" class="rnBlanks">'+q.rows.map(([label],i)=>{
  const [left,right]=label.split('___')
  return '<label>'+h(left)+(right===undefined?' ':'')+control(i)+h(right)+'</label>'
 }).join('')+'</div>'
}
function fillBlank(i,value){
 if(session.done)return
 session.answers[i]=value==='-'?[]:[Number(value)]
 $('quantity').textContent=''
 if(session.mode==='mock')simulado.changed()
}
function sequence(q){
 const s=session,actions=q.rows[0][1],picked=s.answers.map(r=>r[0])
 const available=s.order[0].filter(k=>!picked.includes(k))
 const tiles=available.map(k=>'<button draggable="true" data-action-id="'+k+'" data-click="placeStep '+k+'" translate="no">'+h(actions[k])+'</button>').join('')
 const steps=picked.map((k,i)=>'<div class="rnSlot" data-slot="'+i+'"><b>'+(i+1)+'</b>'+
  (k===undefined?'<span class="fine">'+h(q.rows[i][0])+'</span>':'<button draggable="true" data-action-id="'+k+'" data-click="removeStep '+i+'" translate="no">'+h(actions[k])+' ×</button>')+'</div>').join('')
 return '<p class="fine">Arraste as ações para a sequência ou toque nelas na ordem desejada. Toque novamente para retirar.</p>'+
  '<div class="rnOrder"><section><h3>Ações disponíveis</h3>'+tiles+'</section><section><h3>Sequência</h3>'+steps+'</section></div>'
}
function placeStep(k,to){
 const s=session
 if(!s||s.done||s.q.form!=='order'||!s.order[0].includes(k))return
 const a=s.answers,from=a.findIndex(r=>r[0]===k)
 if(to===undefined)to=a.findIndex(r=>!r.length)
 if(to<0){$('quantity').textContent=ui.translate('Retire uma ação antes de escolher outra.');return}
 if(from>=0)a[from]=a[to]
 a[to]=[k]
 refreshSequence()
}
function refreshSequence(){
 const y=window.scrollY
 $('sequence').innerHTML=sequence(session.q)
 $('quantity').textContent=''
 if(session.mode==='mock')simulado.changed()
 window.scrollTo(0,y)
}
document.addEventListener('dragstart',event=>{
 const el=event.target.closest('[data-action-id]')
 if(el)event.dataTransfer.setData('application/x-rocket-step',el.dataset.actionId)
})
for(const type of ['dragover','drop','dragleave'])document.addEventListener(type,event=>{
 const slot=event.target.closest('[data-slot]')
 if(!slot||!event.dataTransfer.types.includes('application/x-rocket-step'))return
 event.preventDefault()
 slot.classList.toggle('over',type==='dragover')
 if(type==='drop')placeStep(Number(event.dataTransfer.getData('application/x-rocket-step')),Number(slot.dataset.slot))
})
function areas(q){
 const s=session,[,opts,keys]=q.rows[0],a=s.answers[0]
 const buttons=q.regions.map(([x,y,w,hgt],k)=>{
  const state=s.done?keys.includes(k)?'hit':a.includes(k)?'miss':'':''
  return '<button class="rnTarget '+state+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+hgt+'%" aria-label="'+h(opts[k])+'" aria-pressed="'+a.includes(k)+'" data-click="areaPick '+k+'" '+(s.done?'disabled':'')+'></button>'
 }).join('')
 return '<div class="spread"><p class="fine">Selecione na imagem · '+keys.length+'</p><button class="tiny" data-click="zoomArea">Ampliar / reduzir</button></div>'+
  '<div class="rnCanvas"><div><img alt="'+h(q.alt||q.tema)+'" src="'+h(q.image)+'">'+buttons+'</div></div>'+
  '<p class="fine" translate="no" aria-live="polite" id="areaSelection">'+h(a.map(i=>opts[i]).join(' · '))+'</p>'+
  (q.credit?'<small translate="no">'+h(q.credit)+'</small>':'')
}
function areaPick(k){
 const s=session,a=s.answers[0], [,opts,keys]=s.q.rows[0]
 if(s.done)return
 if(a.includes(k))a.splice(a.indexOf(k),1)
 else if(a.length<keys.length)a.push(k)
 else if(keys.length===1)a[0]=k
 else {$('quantity').textContent=ui.translate('Desmarque uma área para selecionar outra.');return}
 document.querySelectorAll('.rnTarget').forEach((el,i)=>el.setAttribute('aria-pressed',a.includes(i)))
 $('areaSelection').textContent=a.map(i=>opts[i]).join(' · ')
 $('quantity').textContent=''
 if(session.mode==='mock')simulado.changed()
}
function interactiveOptions(q){
 if(q.form==='area')return areas(q)
 if(q.form==='order')return '<div id="sequence">'+sequence(q)+'</div>'
 if(['code','hotspot','dropdown','match'].includes(q.form))return dropdowns(q)
 return options(q)
}
