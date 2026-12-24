const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const Zip=require('jszip'),{PDFDocument}=require('pdf-lib');
const out='output/playwright',base=process.argv[2]||'entregas';
const sample=['Question 1','Which role approves an order?','A. Vendor','B. Manager','C. Buyer','Answer: B'];
async function fixture(ext){
 let zip=new Zip(),body;
 if(ext==='pdf'){
   const pdf=await PDFDocument.create(),page=pdf.addPage([510,330]);sample.forEach((v,i)=>page.drawText(v,{x:18,y:292-32*i,size:16}));body=Buffer.from(await pdf.save())
 }else if(ext==='docx'||ext==='pptx'){
   const prefix=ext==='docx'?'w':'a',xml='<body xmlns:'+prefix+'="urn:fixture">'+sample.map(s=>'<'+prefix+':p><'+prefix+':r><'+prefix+':t>'+s+'</'+prefix+':t></'+prefix+':r></'+prefix+':p>').join('')+'</body>';
   zip.file(ext==='docx'?'word/document.xml':'ppt/slides/slide1.xml',xml);body=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'})
 }else body=Buffer.from(ext==='html'?sample.map(s=>'<p>'+s+'</p>').join('')+'<script>window.executado=true</script>':sample.join('\n'));
 return {name:'Exemplo.'+ext,mimeType:'application/octet-stream',buffer:body}
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 let b=await chromium.launch({channel:'msedge',headless:true}),p;
 let issues=[],requests=[];
 const click=s=>p.locator(s).first().click(),shot=name=>p.screenshot({path:out+'/'+name+'.png',fullPage:true}),visible=sel=>p.locator(sel).first().waitFor({state:'visible'}),fill=(s,v)=>p.fill(s,v);
 async function open(host){
    p=await b.newPage({locale:'pt-BR',viewport:{width:1280,height:920}});
    p.on('pageerror',e=>{console.log(e.message);issues.push(e.message)});
    p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,220))});
    p.setDefaultTimeout(8500);
    const file=path.resolve(base+'/web/index.html');
    const url=host?'https://estudo.rocketneuro.invalid/RocketNeuro.html':pathToFileURL(file).href;
    await p.route('**/*',r=>{
      if(r.request().url()===url)return r.fulfill({path:file,contentType:'text/html'});
      if(r.request().url().startsWith('blob:'))return r.continue();
      requests.push(r.request().url());return r.abort()
    });
    if(host)await p.addInitScript(()=>{
      window.calls=[];let receive;
      window.chrome.webview={
        addEventListener:(name,fn)=>{receive=fn},
        postMessage:msg=>{
          window.calls.push(msg);
          let value='ok';
          if(msg.action==='end')return;
          if(msg.action==='ocr')value='Question 1\nWhich role approves an order?\nA. Vendor\nB. Manager\nC. Buyer\nAnswer: B';
          if(msg.action==='ask'){
            let q={text:'Which role approves an order?',options:['Vendor','Manager','Buyer'],answer:'B',topic:'Aprovação',clue:'approves an order',meaning:'Aprovar um pedido',tip:'O gerente aprova.',explanation:'O gerente decide.',evidence:'Answer: B'};
            if(msg.instructions.includes('Crie '))q.evidence='Managers approve orders';
            value=JSON.stringify({questions:[{...q,evidence:'evidência inventada'},q,q]});
          }
          queueMicrotask(()=>receive({data:{task:msg.task,value}}));
        }
      }
    });
    await p.goto(url);await p.evaluate(()=>window.rocketNeuroReady);
    await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]');
 }
 async function load(file){
   await p.setInputFiles('#docFile',file);await p.waitForFunction(()=>docFlow?.file&&!docFlow.busy);
   await click('#readMaterial');await visible('#docSource');
 }
 try{
   await open(false);await shot('gerenciador-12');await click('#startDocument');
   assert.equal(await p.isEnabled('#enableDocAI'),false);
   for(let ext of ['txt','md','html','docx','pptx','pdf']){
     await load(await fixture(ext));
     assert.match(await p.inputValue('#docSource'),/Manager/);
     await fill('#docCode','DEMO-12');await click('#convertNow');await visible('#saveDoc');
     assert.deepEqual(await p.evaluate(()=>docFlow.found[0].item.correct),[1]);assert.equal(await p.evaluate(()=>!!window.executado),false);
     console.log('Leitura e gabarito OK',ext);
     if(ext!=='pdf')await click('#clearDoc')
   }
   await fill('#firstPage','2');assert.equal(await p.isVisible('#docOptions'),false);
   assert.equal(await p.isVisible('#saveDoc'),false);
   await fill('#firstPage','1');await click('#readMaterial');await visible('#docSource');
   await click('#convertNow');await visible('#saveDoc');
   await click('#saveDoc');await visible('#exportBank');assert.equal(await p.evaluate(()=>editing.qs.length),1);
   await p.setInputFiles('#rowFile',{name:'itens.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([{question:'Item offline?',options:['Sim','Não'],correctIndex:0}]))});
   await click('#applyBank');await p.waitForFunction(()=>editing?.qs.length===2);
   console.log('JSON offline OK');
   await open(true);await click('#startDocument');await load(await fixture('pdf'));await fill('#docCode','TEST-101');
   assert.deepEqual(await p.evaluate(()=>calls),[]);await shot('converter-local');
   await p.check('#enableDocAI');await shot('converter-ia');
   for(const provider of ['anthropic','ollama','m365','openai']){
     await p.selectOption('#docProvider',provider);
     await click('#convertNow');await visible('#saveDoc');assert.equal(await p.evaluate(()=>calls.findLast(m=>m.action==='connect').provider),provider);
     assert.deepEqual(await p.evaluate(()=>[docFlow.found.length,docFlow.duplicates,docFlow.skipped]),[1,1,1])
   }
   await shot('revisar-conversao');
   const checked=await p.evaluate(()=>{
      const stem='Which role approves an order?';
      const q={text:stem,options:['Vendor','Manager','Buyer'],answer:'B',topic:'Aprovação',clue:'approves an order',meaning:'Aprovar',tip:'Gerente',explanation:'Correto',evidence:'Answer: B'};
      return ['A','B,C','B'].map(key=>{
        try{aiQuestion(q,{source:stem+' A. Vendor B. Manager C. Buyer Answer: '+key+' Question 2. A. X B. Y Answer: B',i:0},'extract','openai');return true}catch{return false}
      })
   });
   assert.deepEqual(checked,[false,false,true]);
   await click('#clearDoc');await click('#pasteArea summary');
   await fill('#docPaste','Managers approve orders. The purchase order must be submitted by the clerk.');
   await click('#readMaterial');await fill('#docCode','TEST-102');await fill('#docTitle','Pedidos');await p.check('#enableDocAI');await p.selectOption('#docMode','generate');await fill('#quantityDoc','1');
   await p.setViewportSize({width:375,height:810});await click('#convertNow');await visible('#saveDoc');
   assert(await p.evaluate(()=>document.body.scrollWidth<=375));await click('#saveDoc');await visible('#exportBank');
   assert.match(await p.evaluate(()=>editing.qs[0].take),/Managers approve orders/);
   const event=p.waitForEvent('download');await click('#exportBank');let dl=await event;
   const exported=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
   assert.equal(exported.exam.id,'TEST-102');assert.equal(exported.exam.qs.length,1);assert.ok(!JSON.stringify(exported).includes('submitted by the clerk'));
   console.log('IA simulada, deduplicação, evidência, exportação e tela estreita OK');
   if(process.argv[3]){
     const legacy=await b.newPage({locale:'pt-BR'});legacy.setDefaultTimeout(8000);
     await legacy.goto(pathToFileURL(path.resolve(process.argv[3])).href);
     await legacy.evaluate(()=>window.rocketNeuroReady);
     await legacy.click('[data-click=appMenu]');await legacy.click('[data-click="menuAction manage"]');
     await legacy.setInputFiles('#packFile',{name:'TEST-102.rocketneuro',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});
     await legacy.click('#applyBank');await legacy.waitForSelector('#popup',{state:'hidden'});
     await legacy.reload();await legacy.evaluate(()=>window.rocketNeuroReady);
     assert.equal(await legacy.evaluate(()=>library.get('TEST-102').qs[0].memo),'O gerente aprova.');
     console.log('Versão anterior importou o pacote novo e preservou a dica ao reabrir.')
   }
   assert.deepEqual(issues,[]);assert.deepEqual(requests,[]);
 }catch(e){
   console.log((await p.locator('body').innerText()).slice(-650));await shot('falha-conversao');throw e
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
