const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url='https://estudo.rocketneuro.invalid/RocketNeuro.html',out='output/playwright',base=process.argv[2]||'entregas';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true}),errors=[],online=[];
 let p;
 const ev=fn=>p.evaluate(fn),click=s=>p.locator(s).first().click(),shot=(key,full=false)=>p.screenshot({path:out+'/'+key+'.png',animations:'disabled',fullPage:full}),fill=(s,v)=>p.fill(s,v);
 const wait=s=>p.waitForSelector(s,{state:'visible'}),fit=async()=>assert(await ev(()=>document.documentElement.scrollWidth<=innerWidth),'Excesso de largura');
 const data=(name,src)=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(src))});
 async function open(host){
  p=await browser.newPage({locale:'pt-BR',viewport:{width:1360,height:950}});
  p.setDefaultTimeout(6500);p.on('pageerror',e=>{errors.push(String(e));console.error(String(e).slice(0,160))});
  await p.route('**/*',r=>{
    if(r.request().url()===url)return r.fulfill({path:path.resolve(base+'/web/index.html'),contentType:'text/html'});
    online.push(r.request().url());return r.abort()
  });
  if(host)await p.addInitScript(()=>{
   window.calls=[];let receive;
   window.chrome.webview={addEventListener:(n,fn)=>receive=fn,postMessage:m=>{
    calls.push(m);let value='ok';
    if(m.action==='end')return;
    if(m.action==='ask'){
     const q=JSON.parse(m.source)[0];
     const task={name:'Controle',path:'Aprovações',goal:'Aguarde a aprovação de um responsável antes de executar.',fields:[{name:'Aprovador',options:['Gerente','Visitante'],answer:'Gerente'},{name:'Prazo',options:['Hoje','Amanhã'],answer:'Hoje'}],clue:q.question.slice(0,18),meaning:'Aprovação',memo:'Aguarde a decisão.',practice:'Confira o estado.'};
     value=JSON.stringify({title:'Aprovar um pedido',intro:'Entrega no mesmo dia.',steps:[task,{...task,goal:'Verifique quem aprovou o pedido e quando.'}]});
     if(window.invalid)value=value.replace(task.clue,'Trecho inexistente')
    }
    queueMicrotask(()=>receive({data:{task:m.task,value}}))
   }};
  });
  await p.goto(url);await ev(()=>window.rocketNeuroReady)
 }
 async function download(button){
  const d=p.waitForEvent('download');await click(button);
  return JSON.parse(fs.readFileSync(await (await d).path(),'utf8'))
 }
 async function solve(){
  for(const i of [0,1]){
   await click('[data-task="'+i+'"]');
   const values=await ev(()=>labPage.task.fields.map(f=>f.answer));
   for(const [k,v] of values.entries())await p.selectOption('#labF'+k,v);
   await click('#checkLab');assert(await ev(()=>labPass(labPage.lesson,labPage.i)))
  }
  await fit();await click('#backLabs')
 }
 try{
  await open(true);await ev(()=>{languages.questions='en-US';localizeCatalog()});await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction labs"]');await shot('ab100-laboratorios');
  for(const id of ['AB-100','AI-103']){
   await p.selectOption('#courseExam',id);
   assert.equal(await p.locator('[data-extra]').count(),2);
   for(const i of [0,1]){await p.locator('[data-extra]').nth(i).click();await solve()}
   assert.equal(await p.locator('.passed').count(),2)
  }
  await p.selectOption('#courseExam','AZ-104');await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction home"]');await shot('az104-questoes');
  await ev(()=>{run([cert.qs[206]],'quiz');session.answers=session.q.rows.map(r=>r[2]);confirmPick(false)});
  assert.match(await p.innerText('.bridge'),/App VMs must reach SQL VMs/);
  await ev(()=>{run([cert.qs[61]]);showOptions()});
  assert.match(await p.innerText('.bridge'),/não é garantido/);
  await ev(()=>{run([cert.qs[94]],'quiz');session.answers=session.q.rows.map(r=>r[2]);confirmPick(false)});
  await click('#practiceFromQuestion');await click('#practiceBuild');await click('#aiLab');
  assert.equal(await ev(()=>JSON.parse($('labSource').value)[0].id),'T95');
  await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]');
  await p.setInputFiles('#packFile','testes/exemplos/EX-100.rocketneuro');await wait('#withPractice');
  await p.check('#withPractice');await click('#applyBank');await wait('#aiLab');await click('#aiLab');
  assert.equal(await ev(()=>calls.filter(c=>['ask','connect'].includes(c.action)).length),0);
  await shot('laboratorio-ia',true);
  await ev(()=>window.invalid=true);await click('#labGenerate');await p.waitForFunction(()=>!building.busy);
  assert.match(await p.innerText('#labStatus'),/pista/);assert.equal(await ev(()=>library.get('EX-100').qs.length),2);
  await ev(()=>window.invalid=false);await click('#labGenerate');await wait('#confirmLab');
  assert.equal(await ev(()=>exercises().length),0);
  await fill('#labTitle','Conferir a aprovação');await click('#confirmLab');await wait('#sendLabs');
  await click('[data-extra]');await solve();
  const pack=await download('#sendLabs');
  assert.equal(pack.exam.labs.length,1);assert.equal(pack.exam.qs.length,2);
  assert.ok(!/labWork|checked|tries|labSource/.test(JSON.stringify(pack.exam.labs)));
  await p.reload();await ev(()=>window.rocketNeuroReady);await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction labs"]');
  assert.equal(await p.locator('.passed').count(),1);
  await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]');await click('button:has-text("Editar")');
  await p.setInputFiles('#rowFile',data('exemplo.json',[{question:'Which department owns the review?',options:['A','B'],correctIndex:0}]));
  await p.check('#withPractice');await click('#applyBank');await wait('#aiLab');await click('#aiLab');
  assert.equal(await ev(()=>JSON.parse($('labSource').value).length),1);
  assert.equal(await ev(()=>exercises().length),1);
  await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]');await click('#startDocument');await click('#pasteArea summary');
  await fill('#docPaste','1. Which group reviews the quote?\nA. Manager\nB. Customer\nAnswer: A');
  await click('#readMaterial');await fill('#docCode','EX-200');await fill('#docTitle','Documentos');await click('#convertNow');
  await p.check('#withPractice');await click('#saveDoc');await wait('#aiLab');
  assert.equal(await ev(()=>cert.id),'EX-200');
  await click('#aiLab');await p.selectOption('#labProvider','ollama');await click('#labGenerate');await wait('#confirmLab');
  assert.equal(await ev(()=>calls.findLast(x=>x.action==='connect').provider),'ollama');
  await click('#confirmLab');await wait('#sendLabs');
  console.log('AB-100 e AI-103, caso e ressalva AZ, IA opcional em pacote/JSON/documento, revisão, falha e retomada OK');
  await open(false);await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]');
  const bad=structuredClone(pack);bad.exam.labs[0].steps[0].fields[0].answer='Ausente';
  await p.setInputFiles('#packFile',data('EX-100.rocketneuro',bad));await p.waitForFunction(()=>$('bankMsg').textContent.includes('opções'));
  assert.equal(await ev(()=>library.size),0);
  await p.setInputFiles('#packFile',data('EX-100.rocketneuro',pack));await click('#applyBank');await wait('button:has-text("Editar")');await click('button:has-text("Editar")');await click('#editLabs');
  assert.equal(await p.locator('.passed').count(),0);await click('[data-extra]');await solve();
  await p.selectOption('#courseExam','AB-100');await click('#makeLab');assert(await p.isDisabled('#aiLab'));await click('#manualLab');
  const l=pack.exam.labs[0];
  await fill('#labTitle','Prática local');await fill('#labIntro',l.intro);
  for(let [i,t] of l.steps.entries()){
    for(const [name,v] of Object.entries(t))if(name!=='fields')await fill('#draft'+i+name,v);
    for(const [j,f] of t.fields.entries())for(const [name,v] of Object.entries(f))await fill('#draft'+i+'F'+j+name,Array.isArray(v)?v.join('\n'):v)
  }
  await p.setViewportSize({width:375,height:815});await fit();await click('#confirmLab');await wait('#sendLabs');await fit();
  const supplement=await download('#sendLabs');assert.equal(supplement.format,'RocketNeuro.Labs');
  await open(false);await click('[data-click=appMenu]');await click('[data-click="menuAction manage"]');
  await p.setInputFiles('#packFile',data('AB-100.rocketneuro',supplement));await click('#acceptLabs');await wait('#sendLabs');
  assert.equal(await p.locator('[data-extra]').count(),3);
  await click('.courseLine button:has-text("Editar")');await fill('#labTitle','Edição local');await click('#confirmLab');await wait('#sendLabs');
  await click('.courseLine button:has-text("Remover")');await click('#removeExtra');await p.waitForFunction(()=>!exercises().length);
  assert.deepEqual(errors,[]);assert.deepEqual(online,[]);
  console.log('Compartilhamento entre perfis sem histórico, offline manual, suplemento, edição, exclusão e rejeição de conteúdo inválido OK')
 }catch(e){console.log((await p.innerText('body')).slice(-550));await shot('erro-trilhas');throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
