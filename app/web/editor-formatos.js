function formatEditor(q){
 const types=[['','Alternativas'],['dropdown','Lacunas'],['code','Código'],['order','Ordenação'],['area','Área clicável'],['decision','Sim ou não'],['matrix','Matriz'],['match','Associação']]
 const form=q?.form==='hotspot'?(q.code?'code':'dropdown'):q?.form
 return '<label class="label">Formato<select id="qFormat">'+opt(types,form||'')+'</select></label>'+
  '<section id="qStructured"><label class="label">Cenário (opcional)<textarea id="qIntro" rows="2">'+h(q?.intro)+'</textarea></label>'+
  '<div data-form="decision"><label class="label">Série (mesmo código para agrupar afirmações)<input id="qSeries" value="'+h(q?.series)+'"></label>'+
  '<label class="label">Gabarito<select id="qBinary" translate="no">'+opt((form==='decision'?q.rows[0][1]:['Sim','Não']).map((v,i)=>[i,v]),form==='decision'?q.rows[0][2][0]:0)+'</select></label></div>'+
  '<div data-form="order"><label class="label">Ações, uma por linha<textarea rows="5" id="qActions">'+h(form==='order'?q.rows[0][1].join('\n'):'')+'</textarea></label>'+
  '<label class="label">Ordem correta pelos números das linhas, a partir de 1<input id="qSteps" placeholder="3, 1, 2" value="'+h(form==='order'?q.rows.map(r=>r[2][0]+1).join(', '):'')+'"></label></div>'+
  '<label class="label" data-form="code">Código com marcadores como {{nome}}<textarea rows="5" id="qSnippet">'+h(q?.code)+'</textarea></label>'+
  '<div data-form="code dropdown matrix match"><p class="fine">Cada linha contém rótulo, opções e índice correto (a partir de zero). Use ___ no texto de uma lacuna ou {{nome}} para cada marcador de código.</p>'+
  '<label class="label">Linhas em JSON<textarea id="qRows" rows="6" placeholder=\'[["{{nome}}", ["Alex", "Ana"], [0]]]\'>'
  +h(q?.rows&&!['area','decision','order'].includes(form)?JSON.stringify(q.rows,null,1):'')+'</textarea></label></div>'+
  '<div data-form="area"><label class="label">Captura de tela<input id="qFile" type="file" accept="image/png,image/jpeg,image/webp"></label>'+
  '<label class="label">Descrição da tela<input id="qAlt" value="'+h(q?.alt)+'"></label>'+
  '<label class="label">Crédito da imagem<input id="qCredit" value="'+h(q?.credit)+'"></label>'+
  '<p class="fine">Arraste sobre a imagem para delimitar cada região. Nomeie todas as áreas e marque as corretas.</p>'+
  '<div id="qMap"></div><div id="qRegions"></div></div></section>'
}
function bindEditor(q){
 const update=()=>{
  const type=$('qFormat').value
  $('qSimple').hidden=!!type
  $('qStructured').hidden=!type
  for(const el of $('qStructured').querySelectorAll('[data-form]'))el.hidden=!el.dataset.form.split(' ').includes(type)
 }
 $('qFormat').onchange=update;update()
 const map=$('qMap'),list=$('qRegions')
 function addBox(coords,name='',checked=false){
  const box=document.createElement('span'),line=document.createElement('div')
  const [x,y,w,height]=coords
  box.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+height+'%'
  line.className='answerRow'
  line.dataset.coords=JSON.stringify(coords)
  line.innerHTML='<label><input type="checkbox" aria-label="Correta" '+(checked?'checked':'')+'><b></b></label><input aria-label="Nome da região" value="'+h(name)+'"><button class="tiny" type="button" aria-label="Excluir">×</button>'
  line.querySelector('button').onclick=()=>{line.remove();box.remove();number()}
  map.append(box);list.append(line);number()
 }
 function number(){
  Array.from(map.querySelectorAll('span')).forEach((b,i)=>{b.textContent=list.children[i].querySelector('b').textContent=i+1})
 }
 function setImage(url){
  map.innerHTML='<img alt="" draggable="false" src="'+h(url)+'">'
  list.replaceChildren()
 }
 if(q?.image){setImage(q.image);q.regions.forEach((r,i)=>addBox(r,q.rows[0][1][i],q.rows[0][2].includes(i)))}
 $('qFile').onchange=async event=>{
  const file=event.target.files[0]
  if(!file)return
  if(file.size>maxBankBytes)return bankStatus('A imagem excede 8 MB.',true)
  const reader=new FileReader()
  reader.onload=()=>setImage(reader.result)
  reader.readAsDataURL(file)
 }
 let start
 function point(e){
  const r=map.getBoundingClientRect()
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height].map(n=>Math.max(0,Math.min(10000,Math.round(n*10000))))
 }
 map.onpointerdown=e=>{
  if(!e.isPrimary||!map.firstChild)return
  map.setPointerCapture(e.pointerId);start=point(e)
 }
 map.onpointercancel=()=>{start=null}
 map.onpointerup=e=>{
  if(!start||!e.isPrimary)return
  const [x,y]=start,[a,b]=point(e);start=null
  if(x!==a&&y!==b)addBox([Math.min(x,a),Math.min(y,b),Math.abs(a-x),Math.abs(b-y)].map(n=>n/100))
 }
}
function formStructure(){
 const form=$('qFormat').value,info={form,intro:$('qIntro').value}
 if(form==='decision')return {...info,series:$('qSeries').value,options:Array.from($('qBinary').options,o=>o.text),correct:[Number($('qBinary').value)]}
 if(form==='order')return {...info,options:$('qActions').value.trim().split('\n'),correct:$('qSteps').value.trim().split(/[,\s]+/).map(x=>Number(x)-1)}
 if(form==='area'){
  const lines=Array.from($('qRegions').children)
  return {...info,image:$('qMap').firstChild?.src,alt:$('qAlt').value,credit:$('qCredit').value,
   regions:lines.map(el=>JSON.parse(el.dataset.coords)),options:lines.map(el=>el.querySelector('input:not([type])').value),
   correct:lines.flatMap((el,i)=>el.querySelector('input').checked?[i]:[])}
 }
 try{return {...info,rows:JSON.parse($('qRows').value),code:form==='code'?$('qSnippet').value:undefined}}
 catch{throw Error('Confira o JSON das linhas da questão.')}
}
