// O pacote só contém dados do banco, nunca o estado de estudo.
const builtInCodes=new Set(DATA.exams.map(e=>e.id)), library=new Map();
const mainAZ=byCode.get('AZ-104');
const maxBankBytes=8*1024*1024, maxQuestions=3000;
let libraryDB,libraryIssue='';
function requireBank(test,msg){if(!test)throw new Error(msg)}
function field(v,name,max=8000,optional=false){
 requireBank(typeof v==='string'&&v.length<=max&&!v.includes('\0')&&(optional||v.trim()),'Confira '+name+' (até '+max+' caracteres).');
 return v.trim()
}
// As cinco novas provas têm histórico próprio. Um pacote pessoal anterior
// pode conservar o código original sem substituir a prova do catálogo.
function canRecover(id){
 const e=byCode.get(id)
 return !!e?.lessons&&!e.catalogId
}
function reservePersonalCode(old,reserved){
 const included=byCode.get(old)
 if(!included||!(included===mainAZ||canRecover(old)))return
 const base=old+'-ROCKETNEURO'
 let id=base,k=1
 while(reserved.has(id)||builtInCodes.has(id))id=base+'-'+k++
 byCode.delete(old);builtInCodes.delete(old)
 for(const q of included.qs)all.delete(q.uid)
 included.catalogId=old;included.id=id;builtInCodes.add(id);registerExam(included)
}
const atlasGroups=['Meu universo','Microsoft','CertiProf','GitHub']
function atlasFields(exam={}){
 return '<div class="two mt"><label class="label">Galáxia<select id="atlasGalaxy">'+opt(atlasGroups.map(n=>[n,n]),exam.atlasGalaxy||atlasGroups[0])+'</select></label><label class="label">Objetivo de estudo<input id="atlasGoal" maxlength="100" placeholder="Opcional · usa o título da prova" value="'+h(exam.atlasGoal)+'"></label></div><p class="fine">Cada tema das questões vira um continente. A prova permanece identificada como pessoal.</p>'
}
function atlasInfo(){return {atlasGalaxy:$('atlasGalaxy').value,atlasGoal:$('atlasGoal').value}}
function bankInfo(raw,recover=false){
 requireBank(raw&&typeof raw==='object','Faltam os dados da prova.');
 const id=field(raw.id,'o código',24).toUpperCase();
 requireBank(/^[A-Z0-9][A-Z0-9_-]{1,23}$/.test(id)&&!/^(CON|AUX|PRN|NUL|COM\d|LPT\d)$/.test(id),'Use de 2 a 24 letras, números, hífen ou sublinhado no código.');
 requireBank(!builtInCodes.has(id)||(recover&&canRecover(id)),'O código '+id+' é reservado para uma prova incluída no aplicativo.');
 const placement={}
 if(raw.atlasGalaxy&&raw.atlasGalaxy!==atlasGroups[0]){
  requireBank(atlasGroups.includes(raw.atlasGalaxy),'Galáxia desconhecida.')
  placement.atlasGalaxy=raw.atlasGalaxy
 }
 if(raw.atlasGoal)placement.atlasGoal=field(raw.atlasGoal,'o objetivo',100)
 return {id,...placement,titulo:field(raw.titulo,'o título',160),sobre:field(raw.sobre??'','a descrição',3000,true),license:field(raw.license??'','a fonte ou licença',4000,true)}
}
function cleanQuestion(raw){
 requireBank(raw&&typeof raw==='object','Questão inválida.');
 const id=field(raw.id,'o identificador',32).toUpperCase();
 requireBank(/^[A-Z]+[0-9]+$/.test(id),'Use um identificador como C1.');
 const text=field(raw.text,'o enunciado',12000);
 const structure=cleanStructure(raw);
 const clues=raw.clues??[];
 requireBank(Array.isArray(clues)&&clues.length<=8,'Use até oito trechos por questão.');
 const fragments=clues.map(v=>field(v,'o trecho destacado',1000));
 requireBank(fragments.every(v=>text.includes(v)),'Copie o trecho exatamente como aparece no enunciado.');
 requireBank(new Set(fragments).size===fragments.length,'Remova os trechos repetidos.');
 return {id,tema:field(raw.tema||'Geral','o tema',120),text,...structure,...referenceFields(raw),clues:fragments,
   meaning:field(raw.meaning??'','o significado',1800,true),memo:field(raw.memo??'','a dica',1000,true),
   take:field(raw.take??'','a explicação',5000,true),result:field(raw.result??'','a resposta resumida',3000,true)}
}
function cleanBank(raw,draft=false,recover=false){
 const info=bankInfo(raw,recover);
 requireBank(Number.isSafeInteger(raw.revision)&&raw.revision>0&&raw.revision<1000000000,'Revisão de prova inválida.');
 requireBank(Array.isArray(raw.qs)&&(draft||raw.qs.length)&&raw.qs.length<=maxQuestions,'Use de 1 a '+maxQuestions+' questões por prova.');
 const ids=new Set(),texts=new Set(),sets=referenceSets(raw.exhibitSets);
 const qs=raw.qs.map((q,i)=>{
   try{
     let item=cleanQuestion(q),stem=((item.intro||'')+' '+item.text).trim().toLowerCase().replace(/\s+/g,' ');
     if(item.exhibitSet&&item.exhibits){
       requireBank(!sets.has(item.exhibitSet),'Defina cada conjunto de abas uma única vez.');
       sets.set(item.exhibitSet,item.exhibits);delete item.exhibits
     }
     if(item.exhibitSet||item.exhibits)stem=JSON.stringify([stem,item.exhibitSet||item.exhibits])
     requireBank(!ids.has(item.id),'Código repetido. Use um ID distinto por questão.');
     requireBank(!texts.has(stem),'Enunciado repetido.');
     ids.add(item.id);texts.add(stem);return item
   }catch(err){throw new Error('Questão '+(i+1)+' · '+err.message)}
 });
 const sequence=qs.map(q=>/^C[0-9]{1,9}$/.test(q.id)?Number(q.id.slice(1))+1:1);
 const nextId=Math.max(1,...sequence,Number.isInteger(raw.nextId)&&raw.nextId<=1000000000?raw.nextId:1);
 const result={...info,revision:raw.revision,nextId,qs};
 const used=new Set(qs.map(q=>q.exhibitSet).filter(Boolean));
 if(used.size)result.exhibitSets=Array.from(used,name=>{
   requireBank(sets.has(name),'Conjunto de abas ausente: '+name);
   return {name,tabs:sets.get(name)}
 })
 if(raw.labs!==undefined){const labs=cleanExercises(raw.labs);if(labs.length)result.labs=labs}
 requireBank(new Blob([packText(result)]).size<=maxBankBytes,'O banco excede 8 MB.');
 return result
}
function packText(bank){
 const version=bank.labs?.some(l=>l.code==='VISUAL')?5:bank.labs?.some(l=>l.interactive)?4:bank.qs.some(q=>q.exhibits||q.exhibitSet)?3:bank.qs.some(q=>q.form)?2:1
 return JSON.stringify({format:'RocketNeuro',version,exam:bank})
}
function readPack(text){
 let data;try{data=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('O arquivo não contém um pacote RocketNeuro válido.')}
 requireBank(data?.format==='RocketNeuro'&&[1,2,3,4,5].includes(data.version),'Use um arquivo .rocketneuro compatível (v1 a v5).');
 const exam=cleanBank(data.exam,false,true)
 if(exam.labs?.some(l=>l.code==='VISUAL'))requireBank(data.version===5,'Laboratórios visuais exigem pacote v5.')
 return exam
}
function bankMetrics(qs){
 const m={n:0,long:[0,0],short:[0,0],echo:[0,0]};
 const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g)||[]);
 for(let q of qs){
   if(q.form||q.options.length!==4||q.correct.length!==1)continue;
   m.n++;
   const stem=words(q.text),len=q.options.map(s=>Array.from(s).length);
   const eco=q.options.map(s=>[...words(s)].filter(w=>stem.has(w)).length);
   for(const [name,values] of [['long',len],['short',len.map(v=>-v)],['echo',eco]]){
     const top=Math.max(...values),i=values.indexOf(top);
     if(i!==values.lastIndexOf(top))continue;
     m[name][1]++;if(i===q.correct[0])m[name][0]++
   }
 }
 return m.n?{C:m}:{}
}
function installBank(bank){
 const old=byCode.get(bank.id);
 if(old?.custom){
   for(const q of old.qs)all.delete(q.uid);
   exams.splice(exams.indexOf(old),1);byCode.delete(bank.id)
 }
 library.set(bank.id,bank);
 if(!bank.qs.length){if(cert===old)cert=exams[0];return}
 const metrics=bankMetrics(bank.qs);
 const e={...bank,custom:true,meta:bank.license,links:[],cases:{},dias:[],metrics,metricsScored:metrics,
   qs:bank.qs.map(customItem)};
 exams.push(e);registerExam(e);if(cert===old)cert=e
}
async function loadLibrary(){
 try{
   libraryDB=await new Promise((resolve,reject)=>{
     const req=indexedDB.open('rocketneuro.library',1);
     req.onupgradeneeded=()=>req.result.createObjectStore('exams',{keyPath:'id'});
     req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
     req.onblocked=()=>reject(Error('Feche as outras janelas do RocketNeuro.'))
   });
   const entries=await new Promise((resolve,reject)=>{
     const req=libraryDB.transaction('exams').objectStore('exams').getAll();
     req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
   });
   const reserved=new Set(entries.map(r=>r.id))
   for(const included of DATA.exams)if(reserved.has(included.id))reservePersonalCode(included.id,reserved)
   for(const row of entries){
     try{const b=cleanBank(row.bank,true);if(row.id===b.id)installBank(b)}
     catch{libraryIssue='Uma prova local está incompatível. Confira seus pacotes de origem.'}
   }
 }catch{libraryIssue='O armazenamento de provas está indisponível. Abra o aplicativo em um perfil com armazenamento local habilitado.'}
 cert=byCode.get(previous)||exams[0];await initialTracks();achievements.syncPeaks();rocket.start();
 if(libraryIssue)$('error').textContent=libraryIssue;
 return true
}
// A troca só fica visível após a conclusão da transação. Uma segunda janela
// não pode sobrescrever uma edição que ainda não carregou.
async function persistBank(id,raw,expected=library.get(id),recover=false){
 requireBank(libraryDB,'Não há armazenamento disponível neste perfil.');
 const b=raw?cleanBank(raw,true,recover):null;
 const alias=b&&recover&&canRecover(id);
 requireBank((alias||!builtInCodes.has(id))&&(!b||b.id===id),'Código de prova inválido.');
 await new Promise((resolve,reject)=>{
    const tx=libraryDB.transaction('exams','readwrite'),store=tx.objectStore('exams'),req=store.get(id);
    let reason='Falha ao gravar a prova. Verifique o espaço local disponível.';
    req.onsuccess=()=>{
      if(JSON.stringify(req.result?.bank)!==JSON.stringify(expected)){
        reason='A prova mudou em outra janela. Abra o RocketNeuro novamente antes de editar.';tx.abort();return
      }
      if(b)store.put({id,bank:b});else store.delete(id)
    };
    tx.oncomplete=resolve;tx.onabort=()=>reject(Error(reason))
 });
 if(alias)reservePersonalCode(id,library);
 if(b){
  installBank(b)
  if(b.qs.length)achievements.syncPeaks([byCode.get(id)])
 }
 else{installBank({id,qs:[]});library.delete(id);if(cert.id!==previous)save()}
 rebuildTracks()
 return b
}
function saveDownload(name,content,type='application/octet-stream'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function exportBank(id){
 const bank=library.get(id);
 if(bank?.qs.length)saveDownload(bank.id+'.rocketneuro',packText(cleanBank(bank)))
}

// Somente as colunas de dados da primeira planilha são lidas.
async function officeZip(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer);
 const u16=n=>v.getUint16(n,true),u32=n=>v.getUint32(n,true),decoder=new TextDecoder();
 let end=bytes.length-22;
 while(end>=0&&end>bytes.length-65560&&u32(end)!==0x06054b50)end--;
 requireBank(end>=0&&u32(end)===0x06054b50&&u16(end+10)<2048,'Arquivo do Office inválido ou muito complexo.');
 const entries=new Map();
 for(let n=0,p=u32(end+16);n<u16(end+10);n++){
   requireBank(u32(p)===0x02014b50,'Índice do arquivo inválido.');
   entries.set(decoder.decode(bytes.subarray(p+46,p+46+u16(p+28))),p);
   p+=46+u16(p+28)+u16(p+30)+u16(p+32)
 }
 let left=24000000;
 async function xml(path){
   let p=entries.get(path);requireBank(p!==undefined,'Falta uma parte da planilha. Exporte a aba como CSV.');
   let off=u32(p+42),start=off+30+u16(off+26)+u16(off+28),len=u32(p+20),method=u16(p+10);
   requireBank(u32(off)===0x04034b50&&start+len<=bytes.length&&[0,8].includes(method)&&u32(p+24)<=left,'Formato ou tamanho de planilha incompatível.');
   let stream=new Blob([bytes.subarray(start,start+len)]).stream();
   if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
   const reader=stream.getReader(),chunks=[];
   for(;;){
     let {done,value}=await reader.read();if(done)break;
     left-=value.length;if(left<0){await reader.cancel();throw Error('O texto expandido do arquivo é grande demais.')}
     chunks.push(value)
   }
   let s=await new Blob(chunks).text();
   requireBank(!/<!DOCTYPE|<!ENTITY/i.test(s),'Conteúdo XML incompatível.');
   let doc=new DOMParser().parseFromString(s,'application/xml');
   requireBank(!doc.querySelector('parsererror'),'XML de planilha inválido.');return doc
 }
 return {xml,entries}
}
async function excelTable(file){
 const {xml,entries}=await officeZip(file);
 const tags=(node,tag)=>Array.from(node.getElementsByTagNameNS('*',tag));
 const book=await xml('xl/workbook.xml'),rel=await xml('xl/_rels/workbook.xml.rels');
 const sheet=tags(book,'sheet')[0],rid=sheet?.getAttribute('r:id')||sheet?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
 const target=tags(rel,'Relationship').find(x=>x.getAttribute('Id')===rid)?.getAttribute('Target')||'';
 requireBank(/^(?:\/?xl\/)?worksheets\/[a-z0-9_-]+\.xml$/i.test(target),'Use a primeira aba para a tabela de questões.');
 const strings=entries.has('xl/sharedStrings.xml')?tags(await xml('xl/sharedStrings.xml'),'si').map(x=>x.textContent):[];
 const rows=tags(await xml('xl/'+target.replace(/^\/?xl\//,'')),'row');
 requireBank(rows.length<=maxQuestions+1,'A primeira aba excede o limite de linhas.');
 return rows.map(row=>{
   const out=[];
   for(let cell of tags(row,'c')){
     const letter=cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0];
     if(!letter||letter.length!==1)continue;
     const value=tags(cell,'v')[0]?.textContent||'',kind=cell.getAttribute('t');
     requireBank(!tags(cell,'f').length,'Substitua as fórmulas da planilha por valores antes de importar.');
     out[letter.charCodeAt(0)-65]=kind==='s'?strings[+value]||'':kind==='inlineStr'?cell.textContent:value
   }
   return out
 })
}
function csvRows(s){
 const header=s.split(/\r?\n/)[0],sep=header.includes(';')?';':header.includes('\t')?'\t':',';
 let quoted=false,cell='',row=[],rows=[];
 for(let i=0;i<s.length;i++){
   const ch=s[i];
   if(ch==='"'){
      if(quoted&&s[i+1]==='"'){cell+='"';i++}else quoted=!quoted
   }else if(!quoted&&(ch===sep||ch==='\n'||ch==='\r')){
      if(ch==='\r'&&s[i+1]==='\n')i++;
      row.push(cell);cell='';requireBank(row.length<=64,'Confira o separador ou as aspas do CSV.');
      if(ch!==sep){rows.push(row);row=[];requireBank(rows.length<=maxQuestions+2,'O CSV tem linhas demais.')}
   }else cell+=ch
 }
 requireBank(!quoted,'Há aspas abertas no CSV.');row.push(cell);rows.push(row);return rows
}
function htmlRows(s){
 const temp=document.createElement('template');temp.innerHTML=s;
 const table=temp.content.querySelector('table');
 requireBank(table,'Use uma tabela HTML com os cabeçalhos do modelo.');
 for(const br of table.querySelectorAll('br'))br.replaceWith('\n')
 return Array.from(table.rows,row=>Array.from(row.cells,cell=>cell.textContent.trim()))
}
const csvTemplate='ID;Tema;Enunciado;A;B;C;D;Gabarito;Trecho;Significado;Dica;Explicação;Estrutura;Comparação;Exemplo\r\n;Pedidos;Which role must sign off if every order requires manager approval?;Analyst;Manager;Supplier;Customer;B;manager approval;O gerente deve aprovar o pedido.;Sign off → autorizar. Procure quem tem a palavra final.;A regra exige a aprovação do gerente.;;Solicitar e aprovar são ações diferentes.;O cliente solicita e o gerente aprova.\r\n';
function importedMemo(memo,comparison,example){
 return [memo,comparison,example].map(s=>field(s??'','a dica',1000,true)).filter(Boolean).join('\n')
}
function importRows(rows){
 const table=rows.filter(row=>row.some(x=>x?.trim()));
 const headers=table.shift()?.map(v=>norm(v.trim()));
 requireBank(headers?.includes('enunciado')&&(headers.includes('estrutura')||['a','b','gabarito'].every(k=>headers.includes(k))),'Inclua as colunas Enunciado, A, B e Gabarito. Confira o modelo CSV.');
 return table.map((row,n)=>{
   const get=k=>(row[headers.indexOf(k)]||'').trim();
   let options=Array.from('abcdefgh',get);
   while(options.length&&!options.at(-1))options.pop();
   let correct=get('gabarito').toUpperCase().split(/[,; +|]+/).filter(Boolean).map(l=>/^[A-H]$/.test(l)?l.charCodeAt(0)-65:-1);
   let structure={}
   if(get('estrutura')){
    try{structure=JSON.parse(get('estrutura'))}catch{throw Error('JSON inválido em Estrutura na linha '+(n+2))}
    requireBank(structure?.form||structure?.exhibits||structure?.exhibitSet,'Informe form ou referências na coluna Estrutura.')
   }
   return {...structure,id:get('id'),tema:get('tema'),text:get('enunciado'),options:structure.options??(options.length?options:undefined),correct:structure.correct??correct,
    clues:get('trecho').split('|').map(x=>x.trim()).filter(Boolean),meaning:get('significado'),
    memo:importedMemo(get('dica')||get('para lembrar')||get('memo')||get('associacao'),get('comparacao'),get('exemplo')),take:get('explicacao')}
 })
}
function readRowsJSON(text,sets=[]){
 const data=JSON.parse(text);
 const rows=Array.isArray(data)?data:data?.questoes??data?.qs;
 requireBank(Array.isArray(rows),'Use uma lista de questões em JSON. Arquivos .rocketneuro são importados em Gerenciar provas.');
 if(data.exhibitSets!==undefined){
   requireBank(Array.isArray(data.exhibitSets)&&data.exhibitSets.length<=maxQuestions,'Confira os conjuntos de abas.')
   sets.push(...data.exhibitSets)
 }
 return rows.map(item=>{
   requireBank(item&&typeof item==='object','Há um registro JSON vazio.');

   return {...item,id:item.id,tema:item.tema||item.topic,text:item.text??item.question,options:item.options??item.rows?.[0]?.[1],
    correct:item.correct??item.rows?.[0]?.[2]??[item.correctIndex],clues:(item.clues||[]).map(x=>Array.isArray(x)?x[1]:x),
    meaning:item.meaning,memo:importedMemo(item.memo??item.dica??item.tip??item.associacao,item.comparison??item.comparacao,item.example??item.exemplo),take:item.take??item.explanation,result:item.result}
 })
}
async function readQuestionFile(file,bank){
 requireBank(file.size>0&&file.size<=maxBankBytes,'Escolha um arquivo de até 8 MB.');
 const ext=file.name.toLowerCase().split('.').at(-1);
 requireBank(['xlsx','csv','json','html','htm'].includes(ext),'Use XLSX, CSV, JSON ou tabela HTML.');
 let rows;
 const exhibitSets=[...(bank.exhibitSets||[])]
 if(ext==='xlsx')rows=importRows(await excelTable(file));
 else{
   const text=(await file.text()).replace(/^\uFEFF/,'');
   rows=ext==='json'?readRowsJSON(text,exhibitSets):importRows(ext==='csv'?csvRows(text):htmlRows(text))
 }
 requireBank(rows.length&&rows.length+bank.qs.length<=maxQuestions,'Confira a quantidade de questões. O limite é de 3.000 por prova.');
 const used=new Set([...bank.qs,...rows].map(q=>q.id?.toString().toUpperCase()).filter(Boolean));
 let next=bank.nextId||1;
 for(let q of rows)if(!q.id){while(used.has('C'+next)||db[bank.id+'/C'+next])next++;q.id='C'+next++}
 return cleanBank({...bank,exhibitSets,revision:bank.revision+1,qs:[...bank.qs,...rows]})
}
