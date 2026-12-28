// Abas de consulta. O gabarito e a interação da questão ficam no painel inicial.
const maxExhibits=12
function referenceImage(value){
 const image=field(value,'a captura incorporada',maxBankBytes)
 const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image)
 const error='Use uma imagem PNG, JPEG ou WebP incorporada.'
 requireBank(match&&match[2].length%4===0,error)
 let bytes
 try{bytes=atob(match[2])}catch{throw Error(error)}
 const valid=match[1]==='png'?bytes.startsWith('\x89PNG\r\n\x1a\n'):
   match[1]==='jpeg'?bytes.startsWith('\xff\xd8\xff'):bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP'
 requireBank(valid,error)
 return image
}
function referenceTable(rows){
 const error='Use uma tabela retangular com cabeçalho, até 100 linhas e 16 colunas.'
 requireBank(Array.isArray(rows)&&rows.length>0&&rows.length<=100,error)
 return rows.map(row=>{
  requireBank(Array.isArray(row)&&row.length>0&&row.length<=16&&row.length===rows[0].length,error)
  return row.map(cell=>{
   const s=field(cell,'a célula',1000,true)
   requireBank(!/[\t\r\n]/.test(s),'Use uma linha de texto por célula.')
   return s
  })
 })
}
function cleanExhibits(raw){
 requireBank(Array.isArray(raw)&&raw.length>0&&raw.length<=maxExhibits,'Use de 1 a 12 abas de referência.')
 const labels=new Set(['questão','question'])
 return raw.map(t=>{
  const label=field(t?.label,'o título da aba',64)
  requireBank(!labels.has(label.toLowerCase()),'Use títulos diferentes para cada aba.')
  labels.add(label.toLowerCase())
  const tab={label}
  if(t.text)tab.text=field(t.text,'o texto da aba',12000)
  if(t.code){
   field(t.code,'o código da aba',12000)
   tab.code=t.code
  }
  if(t.table!==undefined)tab.table=referenceTable(t.table)
  if(t.image){
   tab.image=referenceImage(t.image)
   tab.alt=field(t.alt||label,'a descrição da imagem',400)
  }
  if(t.credit)tab.credit=field(t.credit,'a fonte',500)
  requireBank(tab.text||tab.code||tab.table||tab.image,'Inclua texto, tabela, código ou imagem em cada aba.')
  return tab
 })
}
function referenceFields(raw){
 const fields={}
 if(raw.exhibitSet!==undefined)fields.exhibitSet=field(raw.exhibitSet,'o nome do conjunto',80)
 if(raw.exhibits!==undefined)fields.exhibits=cleanExhibits(raw.exhibits)
 return fields
}
function referenceSets(raw=[]){
 requireBank(Array.isArray(raw)&&raw.length<=maxQuestions,'Confira os conjuntos de abas.')
 const sets=new Map()
 for(const set of raw){
  const name=field(set?.name,'o nome do conjunto',80)
  requireBank(!sets.has(name),'Defina cada conjunto de abas uma única vez.')
  sets.set(name,cleanExhibits(set.tabs))
 }
 return sets
}

function referenceBody(tab){
 let out=''
 if(tab.text)out+='<p class="refText">'+h(tab.text)+'</p>'
 if(tab.table)out+='<div class="refScroll" tabindex="0"><table>'+tab.table.map((row,i)=>{
  const tag=i?'td':'th'
  return '<tr>'+row.map(cell=>'<'+tag+'>'+h(cell)+'</'+tag+'>').join('')+'</tr>'
 }).join('')+'</table></div>'
 if(tab.code)out+='<pre><code>'+h(tab.code)+'</code></pre>'
 if(tab.image)out+='<img class="refImage" loading="lazy" alt="'+h(tab.alt)+'" src="'+h(tab.image)+'">'
 if(tab.credit)out+='<p class="fine">'+h(tab.credit)+'</p>'
 return out
}
function sharedReference(q){
 return q.exhibitSet&&cert.exhibitSets?.find(set=>set.name===q.exhibitSet)
}
// As variações autorais dependem de tabelas. Não inclua capturas ou abas de bancos pessoais.
function studyScenario(q){
 if(q.bank!=='R'||cert.custom)return
 return sharedReference(q)?.tabs.map(({label,text,table,code,credit})=>({label,text,table,code,credit}))
}
function referenceView(q,body){
 const doc=cert.cases[q.section]
 const shared=sharedReference(q)
 const refs=q.exhibits||shared?.tabs||[]
 const tabs=[...(doc?.tabs||[]),...refs]
 if(!tabs.length)return body
 const title=doc?.title||shared?.title||q.exhibitSet
 const caption=title?'<div class="fine refCaption"><span>Estudo de caso</span> · <b translate="no">'+h(title)+'</b></div>':''
 const nav=[null,...tabs].map((t,i)=>
  '<button type="button" role="tab" id="refTab'+i+'" aria-controls="refPane'+i+'" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'">'+
  (i?'<span translate="no">'+h(t.label)+'</span>':'Questão')+'</button>').join('')
 const panels=tabs.map((t,i)=>{
  const content=(t.content||[]).map((p,j)=>'<p>'+highlighted(q,'cas'+i+'_'+j,p)+'</p>').join('')
  return '<section role="tabpanel" tabindex="0" id="refPane'+(i+1)+'" aria-labelledby="refTab'+(i+1)+'" class="refPanel" hidden>'+
   (t.image?'<div class="flex"><button class="tiny refZoom" aria-pressed="false">Ampliar / reduzir</button><button class="tiny refFull">Tela cheia</button></div>':'')+
   '<div translate="no" lang="'+language('questions')+'">'+(content?'<div class="case">'+content+'</div>':'')+referenceBody(t)+'</div>'+
   '<button class="plain refBack">Voltar à questão</button></section>'
 }).join('')
 return caption+'<div id="refTabs" role="tablist" aria-label="Questão e referências">'+nav+'</div>'+
  '<div role="tabpanel" id="refPane0" aria-labelledby="refTab0" tabindex="0">'+body+'</div>'+panels
}
function bindReferenceView(){
 const nav=$('refTabs')
 if(!nav)return
 const tabs=Array.from(nav.children)
 function select(index){
  tabs.forEach((tab,i)=>{
   tab.tabIndex=i===index?0:-1
   tab.setAttribute('aria-selected',i===index)
   $('refPane'+i).hidden=i!==index
  })
  tabs[index].focus({preventScroll:true})
  tabs[index].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 tabs.forEach((button,i)=>{
  button.onclick=()=>select(i)
  button.onkeydown=e=>{
   const to={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
   if(Number.isInteger(to)){e.preventDefault();select(to)}
  }
  if(!i)return
  const panel=$('refPane'+i)
  panel.querySelector('.refBack').onclick=()=>select(0)
  const image=panel.querySelector('.refImage')
  if(image)bindReferenceImage(panel,image)
 })
}
function bindReferenceImage(panel,image){
 const frame=document.createElement('div')
 frame.className='refScroll';frame.tabIndex=0
 image.replaceWith(frame);frame.append(image)
 const zoom=panel.querySelector('.refZoom')
 zoom.onclick=()=>zoom.setAttribute('aria-pressed',frame.classList.toggle('refLarge'))
 panel.querySelector('.refFull').onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.className='refViewer'
  dialog.setAttribute('aria-label',image.alt)
  dialog.innerHTML='<div class="flex"><button class="tiny" aria-pressed="false">Ampliar / reduzir</button><button class="tiny">Fechar</button></div><div class="refScroll" tabindex="0"></div>'
  const canvas=dialog.lastElementChild,[scale,close]=dialog.querySelectorAll('button')
  canvas.append(image.cloneNode())
  scale.onclick=()=>scale.setAttribute('aria-pressed',canvas.classList.toggle('refLarge'))
  close.onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);dialog.showModal()
 }
}

function bindReferences(bank,q){
 const host=$('qReferences'),sets=bank.exhibitSets||[]
 host.innerHTML='<details '+(q?.exhibits||q?.exhibitSet?'open':'')+'><summary>Abas de referência</summary>'+
  '<p class="fine">A primeira aba contém a questão. Adicione configurações, capturas ou outros dados para consulta.</p>'+
  '<label class="label" '+(sets.length?'':'hidden')+'>Conjunto de abas<select translate="no" id="refSet">'+
  '<option value="">'+h(ui.translate('Somente nesta questão'))+'</option>'+opt(sets.map(s=>[s.name,s.name]),q?.exhibitSet)+'</select></label>'+
  '<div id="refDraft"></div></details>'
 const select=$('refSet'),slot=$('refDraft'),drafts=new Map()
 function change(){
  const name=select.value,set=sets.find(s=>s.name===name)
  if(!drafts.has(name))drafts.set(name,referenceDraft(set?.tabs||q?.exhibits||[],set))
  slot.replaceChildren(drafts.get(name).node)
 }
 select.onchange=change;change()
 return ()=>{
  const name=select.value,draft=drafts.get(name)
  if(name&&!draft.editing())return {fields:{exhibitSet:name},exhibitSets:sets}
  const tabs=draft.read()
  if(name){
   requireBank(tabs.length,'Mantenha ao menos uma aba no conjunto compartilhado.')
   return {fields:{exhibitSet:name},exhibitSets:sets.map(s=>s.name===name?{name,tabs}:s)}
  }
  const create=draft.name.value.trim()
  requireBank(!create||tabs.length,'Adicione uma aba antes de criar o conjunto.')
  requireBank(!sets.some(s=>s.name===create),'Já existe um conjunto com este nome.')
  return {fields:tabs.length?{exhibits:tabs,...(create?{exhibitSet:create}:{})}:{},exhibitSets:sets}
 }
}
function referenceDraft(tabs,set){
 const node=document.createElement('div')
 node.innerHTML=(set?'<p translate="no" class="fine">'+h(tabs.map(t=>t.label).join(' · '))+'</p>'+
  '<label><input type="checkbox"> Editar estas abas em todas as questões do conjunto</label>':'')+
  '<div class="refFields" '+(set?'hidden':'')+'><div class="refList"></div>'+
  '<button type="button" class="tiny refAdd">'+ic('add')+'Adicionar aba</button>'+
  (set?'':'<label class="label">Nome do conjunto para reutilizar em outras questões (opcional)<input class="refName" maxlength="80"></label>')+'</div>'
 const edit=node.querySelector('input[type=checkbox]'),fields=node.querySelector('.refFields')
 const list=node.querySelector('.refList'),add=node.querySelector('.refAdd')
 if(edit)edit.onchange=()=>{fields.hidden=!edit.checked}
 function update(){
  add.disabled=list.children.length>=maxExhibits
  for(const item of list.children){
   item.querySelector('.refUp').disabled=item===list.firstChild
   item.querySelector('.refDown').disabled=item===list.lastChild
  }
 }
 function insert(tab={}){
  const item=document.createElement('details')
  item.className='refEntry'
  item.innerHTML='<summary translate="no"></summary>'+
   '<div class="flex"><button type="button" class="tiny refUp">Subir aba</button><button type="button" class="tiny refDown">Descer aba</button>'+
   '<button type="button" class="tiny danger refRemove">Excluir aba</button></div>'+
   '<label class="label">Título da aba<input class="refLabel" maxlength="64"></label>'+
   '<label class="label">Texto de referência<textarea rows="2" maxlength="12000" class="refDescription"></textarea></label>'+
   '<label class="label">Captura de tela<input type="file" accept="image/png,image/jpeg,image/webp"></label>'+
   '<div class="refPreview"><img alt=""><button type="button" class="tiny">Remover imagem</button>'+
   '<label class="label">Descrição da imagem<input class="refAlt" maxlength="400"></label></div>'+
   '<details class="refExtra"><summary>Tabela ou código</summary>'+
   '<label class="label">Tabela (cole da planilha, com cabeçalho)<textarea class="refTable" rows="4"></textarea></label>'+
   '<label class="label">Código de referência<textarea class="refCode" rows="4" maxlength="12000"></textarea></label></details>'+
   '<label class="label">Fonte ou crédito<input class="refCredit" maxlength="500"></label>'
  const find=s=>item.querySelector(s),label=find('.refLabel'),file=find('input[type=file]'),preview=find('.refPreview')
  label.value=tab.label||''
  label.oninput=()=>{find('summary').textContent=label.value.trim()||ui.translate('Nova aba')}
  label.oninput()
  find('.refDescription').value=tab.text||''
  find('.refCode').value=tab.code||''
  find('.refTable').value=tab.table?.map(row=>row.join('\t')).join('\n')||''
  find('.refExtra').open=!!(tab.table||tab.code)
  find('.refAlt').value=tab.alt||''
  find('.refCredit').value=tab.credit||''
  let image,loading=false
  function display(value){
   image=value;preview.hidden=!image
   if(image)find('img').src=image
   else find('img').removeAttribute('src')
  }
  display(tab.image)
  find('.refPreview button').onclick=()=>{file.value='';display();find('.refAlt').value=''}
  file.onchange=async()=>{
   const selected=file.files[0]
   if(!selected)return
   loading=true;file.disabled=true;find('.refPreview button').disabled=true
   try{
    requireBank(selected.size<=maxBankBytes,'Escolha um arquivo de até 8 MB.')
    const reader=new FileReader()
    const url=await new Promise((resolve,reject)=>{
     reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(selected)
    })
    const img=new Image();img.src=referenceImage(url)
    await img.decode()
    display(url)
   }catch(err){if(item.isConnected)bankStatus(err.message,true)}
   finally{loading=false;file.disabled=false;file.value='';find('.refPreview button').disabled=false}
  }
  find('.refUp').onclick=()=>{item.previousElementSibling.before(item);update()}
  find('.refDown').onclick=()=>{item.nextElementSibling.after(item);update()}
  find('.refRemove').onclick=()=>{item.remove();update()}
  item.readTab=()=>{
   requireBank(!loading,'Aguarde o carregamento da imagem.')
   const table=find('.refTable').value.replace(/\n+$/,'')
   return {label:label.value,text:find('.refDescription').value.trim(),code:find('.refCode').value,
    table:table.trim()?table.split('\n').map(row=>row.split('\t')):undefined,
    image,alt:find('.refAlt').value.trim(),credit:find('.refCredit').value.trim()}
  }
  list.append(item);update()
  if(!tab.label){item.open=true;label.focus()}
 }
 tabs.forEach(insert)
 add.onclick=()=>insert()
 return {node,name:node.querySelector('.refName'),editing:()=>edit?.checked,read:()=>Array.from(list.children,item=>item.readTab())}
}
