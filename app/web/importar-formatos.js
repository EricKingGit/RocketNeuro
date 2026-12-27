// No armazenamento e nos pacotes, itens estruturados usam as mesmas linhas do treino.
function validRow(row,max=16){
 requireBank(Array.isArray(row)&&row.length===3,'Use [rótulo, alternativas, índices corretos] em cada linha.')
 const [label,values,keys]=row
 requireBank(Array.isArray(values)&&values.length>=2&&values.length<=max,'Cada linha precisa de 2 a '+max+' alternativas.')
 const options=values.map(v=>field(v,'a alternativa',3000))
 requireBank(new Set(options.map(x=>x.toLowerCase())).size===options.length,'Há alternativas repetidas.')
 requireBank(Array.isArray(keys)&&keys.length>0&&keys.length<options.length&&new Set(keys).size===keys.length&&keys.every(i=>Number.isInteger(i)&&i>=0&&i<options.length),'Marque pelo menos uma resposta correta e mantenha uma incorreta.')
 return [field(label,'o rótulo',2000,true),options,keys.slice().sort((a,b)=>a-b)]
}
function cleanStructure(raw){
 const {form}=raw
 if(!form||['single','multi'].includes(form)){
  requireBank(raw.rows===undefined||Array.isArray(raw.rows)&&raw.rows.length===1,'Confira o formato da questão com várias partes.')
  const [,options,correct]=validRow(raw.rows?.[0]??['',raw.options,raw.correct],8)
  return {options,correct}
 }
 requireBank(['dropdown','code','hotspot','match','order','decision','matrix','area'].includes(form),'Formato de questão desconhecido.')
 let parts=raw.rows
 if(!parts&&form==='order'&&Array.isArray(raw.correct))parts=raw.correct.map((k,i)=>['Etapa '+(i+1),raw.options,[k]])
 if(!parts&&['area','decision'].includes(form))parts=[['',raw.options??(form==='decision'?['Sim','Não']:null),raw.correct]]
 requireBank(Array.isArray(parts)&&parts.length>=1&&parts.length<=16,'Informe de 1 a 16 linhas em rows.')
 const rows=parts.map(row=>validRow(row,form==='area'?32:16))
 const result={form,rows}
 if(raw.intro)result.intro=field(raw.intro,'o cenário',8000)
 if(form!=='area')requireBank(rows.every(r=>r[2].length===1),'Informe uma resposta por linha.')
 if(form==='decision'){
  requireBank(rows.length===1&&/^(sim|yes)$/i.test(rows[0][1][0])&&/^(não|nao|no)$/i.test(rows[0][1][1])&&rows[0][1].length===2,'Use Sim e Não, nessa ordem.')
  if(raw.series)result.series=field(raw.series,'a série',100)
 }else if(form==='order'){
  requireBank(rows.length>=2&&rows.every(r=>JSON.stringify(r[1])===JSON.stringify(rows[0][1]))&&new Set(rows.map(r=>r[2][0])).size===rows.length,'Use a mesma lista de ações em cada etapa e pelo menos duas etapas sem repetição.')
 }else if(form==='area'){
  requireBank(rows.length===1&&Array.isArray(raw.regions)&&raw.regions.length===rows[0][1].length,'Defina uma região para cada opção da imagem.')
  result.image=field(raw.image,'a captura incorporada',maxBankBytes)
  requireBank(/^data:image\/(png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/|webp;base64,UklGR)[a-zA-Z0-9+/]+=*$/.test(result.image),'Incorpore uma imagem PNG, JPEG ou WebP em base64.')
  result.alt=field(raw.alt??'','a descrição da imagem',400,true)
  result.credit=field(raw.credit??'','o crédito da imagem',500,true)
  result.regions=raw.regions.map((r,i)=>{
   requireBank(Array.isArray(r)&&r.length===4&&r.every(Number.isFinite),'Cada região requer [x, y, largura, altura] em porcentagem.')
   const [x,y,w,h]=r
   requireBank(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,'Região fora da imagem.')
   requireBank(!raw.regions.slice(0,i).some(([a,b,c,d])=>x<a+c&&a<x+w&&y<b+d&&b<y+h),'As regiões da imagem não podem se sobrepor.')
   return r.slice()
  })
 }else if(form==='code'||raw.code){
  requireBank(['code','dropdown','hotspot'].includes(form),'Confira o formato do código.')
  result.code=field(raw.code,'o código',12000)
  const tokens=result.code.match(/\{\{[\w.-]+\}\}/g)||[],names=rows.map(r=>r[0].split(' ')[0])
  requireBank(tokens.length===rows.length&&new Set(names).size===rows.length&&names.every(t=>tokens.includes(t)),'Use cada marcador {{nome}} uma vez no código e no início do rótulo correspondente.')
 }else requireBank(rows.every(([l])=>l&&l.split('___').length<=2),'Preencha o rótulo de cada linha com no máximo uma lacuna ___.')
 return result
}
function questionRows(q){return q.rows||[['',q.options,q.correct]]}
// A associação local usa só o gabarito validado. Não grava texto derivado em pacotes antigos.
function localMemo(q){
 const rows=questionRows(q)
 const answer=([,options,keys])=>keys.map(i=>options[i]).join(' + ')
 const clue=(q.clues||[]).map(c=>Array.isArray(c)?c[1]:c).join(' + ')
 const short=s=>s&&s.length<=230?s:''
 const pair=(a,b)=>a&&a!==b?a+' → '+b:b
 let text=''
 if(q.form==='order')text=rows.map(answer).join(' → ')
 else if(q.code){
  const parts=new Map(rows.map(r=>[r[0].split(' ')[0],answer(r)]))
  text=q.code.split('\n').filter(line=>/{{[\w.-]+}}/.test(line))
   .map(line=>'`'+line.trim().replace(/{{[\w.-]+}}/g,key=>parts.get(key))+'`').join('\n')
 }else if(rows.length>1||rows[0][0]){
  text=rows.map(r=>r[0].includes('___')?r[0].replace('___',()=>answer(r)):pair(r[0],answer(r))).join('\n')
 }else{
  const key=answer(rows[0])
  const cue=q.form==='decision'?short(q.text)||short(clue):short(clue)||short(q.meaning)||short(q.text)
  const detail=short(q.take?.split('\n\n')[0])
  const reason=detail&&!detail.startsWith('Extração local ·')&&![key,cue,q.meaning].includes(detail)?detail:''
  if(cue)text=pair(cue,key)
  if(reason)text=[text,reason].filter(Boolean).join('\n')
  if(q.form==='decision'&&cue&&short(q.intro)&&q.intro!==cue&&!reason)text=q.intro+'\n'+text
 }
 return text.length<=1000&&text!==answer(rows[0])?text:''
}
function memoryInstructions(name){
 return ' Em '+name+', escreva um lembrete específico desta questão em até 350 caracteres. Associe a pista decisiva ao conceito e explique como reconhecê-lo em outro cenário. Quando útil, diferencie uma alternativa plausível ou inclua um exemplo curto com código entre crases. Para ordem, explique a dependência. Para Sim ou Não, indique a condição decisiva. Não repita a explicação ou o gabarito, não use letras de alternativas, não proponha exercícios genéricos e não invente fatos. Use apenas os dados fornecidos. '
}
function keyText(q){return questionRows(q).map(([l,o,keys])=>(l?l+' → ':'')+keys.map(i=>o[i]).join(' + ')).join('\n')}
function customItem(q){
 return {...q,bank:'C',form:q.form||(q.correct.length===1?'single':'multi'),rows:questionRows(q),
  clues:q.clues.map(s=>['text',s]),result:q.result||keyText(q),src:[]}
}
