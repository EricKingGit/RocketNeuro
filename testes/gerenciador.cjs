// node testes/gerenciador.cjs · Playwright + JSZip para a planilha de teste
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const output='output/playwright';
fs.mkdirSync(output,{recursive:true});
const data=(name,body)=>({name,mimeType:'application/octet-stream',buffer:Buffer.isBuffer(body)?body:Buffer.from(typeof body==='string'?body:JSON.stringify(body))});
async function sheet(){
 const zip=new (require('jszip'))();
 zip.file('xl/workbook.xml','<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet r:id="rId1" /></sheets></workbook>');
 zip.file('xl/_rels/workbook.xml.rels','<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>');
 zip.file('xl/sharedStrings.xml','<sst><si><t>Who gets notified?</t></si></sst>');
 const rows=[['Enunciado','A','B','Gabarito','Dica','Comparação','Exemplo'],['Notify','Owner','Buyer','A','Notificação → responsável.','Quem compra pode ser outra pessoa.','Avisa o dono do pedido.']];
 zip.file('xl/worksheets/sheet1.xml','<worksheet><sheetData>'+rows.map((r,n)=>'<row>'+r.map((v,i)=>'<c r="'+String.fromCharCode(65+i)+(n+1)+'" '+(n===1&&i===0?'t="s"><v>0</v>':'t="inlineStr"><is><t>'+v+'</t></is>')+'</c>').join('')+'</row>').join('')+'</sheetData></worksheet>');
 return zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'})
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true}),errors=[];
 let p;
 async function open(){
   p=await browser.newPage({locale:'pt-BR',viewport:{width:1280,height:900}});p.setDefaultTimeout(4800);
   p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
   await p.goto(pathToFileURL(path.resolve('entregas/web/index.html')).href);
   await p.evaluate(()=>window.rocketNeuroReady);
   assert.equal(await p.getAttribute('html','data-theme'),'dark')
 }
 const click=s=>p.locator(s).first().click(),fill=(s,v)=>p.locator(s).first().fill(v),manager=async()=>{await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]')},
   shot=async n=>p.screenshot({path:output+'/'+n+'.png',fullPage:true}),
   done=async()=>p.waitForSelector('#popup',{state:'hidden'}),
   pack=async d=>p.setInputFiles('#packFile',data('EX-100.rocketneuro',d)),
   apply=async()=>{await click('#applyBank');await done()},
   reload=async()=>{await p.reload();await p.evaluate(()=>window.rocketNeuroReady)},
   download=async s=>{let event=p.waitForEvent('download');await click(s);let d=await event;return [d.suggestedFilename(),fs.readFileSync(await d.path())]};
 try{
   await open();await manager();await click('#newBank');
   await fill('#bankCode','AI-103');await fill('#bankTitle','Duplicado');await click('#bankForm button');
   assert.match(await p.innerText('#dialogMsg'),/reservado/);
   await fill('#bankCode','ex-100');await fill('#bankTitle','Atendimento ao cliente');await click('#bankForm button');await done();
   assert.ok(await p.isDisabled('#exportBank'));await reload();await manager();await click('button:has-text("Editar")');
   await click('#addQuestion');await fill('#qTopic','Aprovações');await fill('#qText','Which role must sign off if every order requires manager approval?');
   for(const [i,a] of ['Analyst','Manager','Supplier','Customer'].entries())await p.locator('.answerRow textarea').nth(i).fill(a);
   await click('#questionForm button[type=submit]');assert.match(await p.innerText('#dialogMsg'),/correta/);
   await p.locator('.answerRow input').nth(1).check();
   await click('button:has-text("Ajuda com IA")');
   assert.match(await p.inputValue('#qPrompt'),/alternativa plausível/)
   assert.match(await p.inputValue('#qPrompt'),/Analyst/)
   const tip='Quem aprova é o gerente.\nPedir e aprovar são ações diferentes.';
   await fill('#qAnswer',JSON.stringify({trecho:'manager approval',significado:'O gerente deve aprovar o pedido.',dica:tip}));
   await click('#applyHints');await click('#questionForm button[type=submit]');await done();
   assert.equal(await p.evaluate(()=>editing.qs.length),1);
   const files=[
     data('amostra.csv','ID;Tema;Enunciado;A;B;C;D;Gabarito;Trecho;Significado;Dica\r\nC2;Auditoria;"Which two fields identify who and when?";Name;Time;Value;Status;A,B;who and when;Quem e quando;Pessoa e horário'),
     data('amostra.json',[{id:'C3',form:'single',tema:'Suporte',text:'What is the first step?',rows:[['',['Investigate','Close'],[0]]],clues:[['text','first step']]}]),
     data('amostra.html','<table><tr><th>Enunciado</th><th>A</th><th>B</th><th>Gabarito</th></tr><tr><td>Which channel?</td><td>Voice</td><td>Chat</td><td>B</td></tr></table><script>window.testLeak=1</script>'),
     data('amostra.xlsx',await sheet())
   ];
   for(let file of files){
     await p.setInputFiles('#rowFile',file);await apply()
   }
   assert.equal(await p.evaluate(()=>editing.qs.length),5);
   assert.equal(await p.evaluate(()=>editing.qs.at(-1).text),'Who gets notified?');
   assert.equal(await p.evaluate(()=>editing.qs.at(-1).memo),'Notificação → responsável.\nQuem compra pode ser outra pessoa.\nAvisa o dono do pedido.');
   assert.equal(await p.evaluate(()=>!!window.testLeak),false);
   await p.setInputFiles('#rowFile',files[0]);await p.waitForSelector('#bankMsg.bad');
   assert.equal(await p.evaluate(()=>editing.qs.length),5);
   await click('#editorList button');await fill('#qTake','O gerente é o responsável por aprovar os pedidos.');await click('#questionForm button[type=submit]');await done();
   await click('#nav .switchMode');await reload();assert.equal(await p.getAttribute('html','data-theme'),'light');
   await click('[data-click=searchAtlas]');await fill('#findAtlas','EX-100');await click('#atlasResults button');await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction catalog"]');await click('#results button');await click('#flag');await click('#reveal');await click('input[value="1"]');await click('#confirm');
   assert.match(await p.innerText('.bridge'),/manager approval/);assert.equal(await p.evaluate(()=>state(cert.qs[0]).hits),1);
   await manager();await shot('biblioteca-clara');
   const [fileName,content]=await download('.manager button:has-text("Exportar")');
   assert.equal(fileName,'EX-100.rocketneuro');
   const bank=JSON.parse(content);
   assert.equal(bank.exam.qs[0].memo,tip);
   assert.equal(bank.exam.qs.length,5);assert.deepEqual(bank.exam.qs[1].correct,[0,1]);
   for(const key of ['pin','tries','records','theme','uid','last','hits','attempts','due','AB-100','AI-103'])assert.ok(!content.toString().includes('"'+key+'"'));
   await open();await manager();await pack(bank);await shot('previa-importacao');await apply();
   await reload();await manager();await shot('gerenciador');
   assert.equal(await p.evaluate(()=>library.size),1);assert.equal(await p.evaluate(()=>Object.keys(db).length),0);
   await click('button:has-text("Estudar")');await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction catalog"]');await click('#results button');await click('#reveal');await click('input[value="0"]');await click('#confirm');await shot('correcao');
   assert.equal(await p.evaluate(()=>state(cert.qs[0]).hits),0);
   await manager();await pack(bank);await p.waitForSelector('#popup .tip');await click('.close');
   const revised=structuredClone(bank);revised.exam.titulo='Atendimento atualizado';revised.exam.revision++;
   revised.exam.qs[0].memo='Outra dica';await pack(revised);await p.waitForSelector('#applyBank');await click('.close');
   assert.notEqual(await p.evaluate(()=>cert.titulo),revised.exam.titulo);await pack(revised);await apply();await reload();
   assert.equal(await p.evaluate(()=>cert.titulo),revised.exam.titulo);
   assert.equal(await p.evaluate(()=>state(cert.qs[0]).tries),1);
   assert.ok(await p.evaluate(()=>weak(cert.qs[0])));
   for(const bad of ['{','{}',{...bank,version:3},{...bank,exam:{...bank.exam,id:'AB-100'}},{...bank,exam:{...bank.exam,qs:[{...bank.exam.qs[0],correct:[500]}]}}]){
     await manager();await pack(bad);await p.waitForSelector('#bankMsg.bad');assert.equal(await p.evaluate(()=>library.size),1)
   }
   await manager();await p.setViewportSize({width:375,height:825});await shot('gerenciador-celular');
   assert.ok(await p.evaluate(()=>document.body.scrollWidth<=375));
   await click('button:has-text("Editar")');
   await click('#addQuestion');await shot('formulario');await click('.close');
   await click('#editorList button.danger');await click('#removeNow');await done();
   assert.equal(await p.evaluate(()=>editing.qs.length),4);
   await click('button:has-text("Remover prova")');await click('#removeNow');await done();await reload();
   assert.deepEqual(await p.evaluate(()=>exams.map(e=>e.id)),['AB-100','AI-103','AZ-104','AZ-305','AZ-400','AZ-401','GH-900','SFPC']);
   await manager();await pack(bank);await apply();
   assert.equal(await p.evaluate(()=>state(byCode.get('EX-100').qs[0]).tries),1);
   const fresh=await browser.newPage({locale:'pt-BR'});await fresh.goto(pathToFileURL(path.resolve('entregas/web/index.html')).href);
   await fresh.evaluate(()=>window.rocketNeuroReady);
   await fresh.click('[data-click=appMenu]');await fresh.click('[data-click="menuAction manage"]');
   await fresh.setInputFiles('#packFile','testes/exemplos/EX-100.rocketneuro');await fresh.click('#applyBank');await fresh.waitForSelector('#popup',{state:'hidden'});
   assert.deepEqual(await fresh.evaluate(()=>byCode.get('EX-100').qs.map(q=>q.form)),['single','multi']);
   await fresh.locator('button:has-text("Editar")').first().click();
   await fresh.setInputFiles('#rowFile','testes/exemplos/Modelo-RocketNeuro.csv');await fresh.click('#applyBank');await fresh.waitForSelector('#popup',{state:'hidden'});
   assert.equal(await fresh.evaluate(()=>editing.qs.length),3);
   await fresh.close();
   assert.deepEqual(errors,[]);console.log('OK · troca entre perfis, tema, 4 formatos, dica, edição, proteção, atualização, remoção e histórico')
 }catch(e){
   if(p){console.log((await p.locator('body').innerText()).slice(-1000));await shot('falha')}
   throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
