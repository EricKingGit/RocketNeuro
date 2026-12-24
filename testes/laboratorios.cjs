const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const base=process.argv[2]||'entregas',out='output/playwright';
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const p=await browser.newPage({locale:'pt-BR',viewport:{width:1380,height:960}});
 const errors=[],network=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
 await p.context().setOffline(true);
 p.setDefaultTimeout(6000);
 const ev=fn=>p.evaluate(fn),click=s=>p.locator(s).first().click(),shot=async(name,fullPage=false)=>p.screenshot({path:out+'/'+name+'.png',fullPage,animations:'disabled'});
 const fit=async()=>assert(await ev(()=>document.documentElement.scrollWidth<=innerWidth),'Página excede largura');
 async function load(){
   await p.goto(pathToFileURL(path.resolve(base+'/web/index.html')).href);
   await ev(()=>window.rocketNeuroReady);
 }
 async function closeAndReopen(){
   await p.reload();await ev(()=>window.rocketNeuroReady);await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction labs"]')
 }
 async function complete(overrides={}){
   const fields=await ev(()=>labPage.task.fields.map(f=>[f.answer,!!f.options]));
   for(const [i,[answer,isSelect]] of fields.entries()){
     const value=overrides[i]??answer;
     if(isSelect)await p.selectOption('#labF'+i,value);else await p.fill('#labF'+i,value)
   }
 }
 try{
  await load();await ev(()=>pickExam(2));await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction labs"]');await shot('az104-trilha');
  assert.deepEqual(await ev(()=>[az104.lessons.length,az104.domains.length,az104.lessons.reduce((n,s)=>n+s.steps.length,0),caseLab.steps.length]),[12,5,24,8]);
  assert(await ev(()=>allLabs.every(l=>l.steps.every(t=>t.fields.every(f=>!f.options||f.options.includes(f.answer))))));
  assert.equal(await ev(()=>Object.keys(db).length),0);
  await click('#labContinue');await click('#checkLab');assert.equal(await p.locator('.labField[data-ok=false]').count(),4);
  await click('#showLabHint');await p.fill('#labF0','Leitores-Vendas');
  await closeAndReopen();await click('#labContinue');
  assert.equal(await p.inputValue('#labF0'),'Leitores-Vendas');assert(await p.isVisible('#labHelp'));
  await complete();await click('#checkLab');await click('#labNext');
  await complete({1:'Owner'});await click('#checkLab');
  assert.equal(await p.locator('.labField[data-ok=false]').count(),1);
  assert.equal(await ev(()=>labScore(az104.lessons[0])),1);
  await click('#showLabHint');await shot('az104-correcao',true);await click('#backLabs');
  for(let n=0;n<12;n++){
   await p.locator('[data-lab]').nth(n).click();
   for(let i=0;i<2;i++){
    await click('[data-task="'+i+'"]');
    if(n===7&&i===1){
     for(const x of ['10.24.0.0/26','10.24.0.64/27','10.24.0.65/26','10.24.1.64/26','10.24.0.128/25']){
      await complete({1:x});await click('#checkLab');assert.equal(await ev(()=>labPass(labPage.lesson,labPage.i)),false)
     }
     await complete({1:'10.24.0.192/26'});await shot('az104-rede')
    }else if(n===8&&i===0){
     await complete({4:'221'});await click('#checkLab');assert.equal(await ev(()=>labPass(labPage.lesson,0)),false);
     await complete({4:'101'})
    }else await complete();
    if(await p.isVisible('#checkLab'))await click('#checkLab');
    assert(await ev(()=>labPass(labPage.lesson,labPage.i)),n+' '+i);
    await fit()
   }
   await click('#backLabs')
  }
  assert.equal(await p.locator('.passed').count(),12);
  await closeAndReopen();assert.equal(await p.locator('.passed').count(),12);
  console.log('24 tarefas, papéis, CIDR, prioridade e retomada verificados.');
  await click('#startCase');await click('#beginCase');assert(!await p.isVisible('#labHelp'));
  await complete();await click('#caseNext');await closeAndReopen();await click('#startCase');
  assert.equal(await ev(()=>labPage.i),1);assert(!await p.isVisible('#checkLab'));
  await shot('az104-desafio',true);await click('#finishCase');await click('#caseSubmit');
  assert.equal(await p.locator('.labResult[open]').count(),7);
  assert.equal(await ev(()=>labScore(caseLab)),1);await click('#retryCase');await click('#beginCase');
  for(let i=0;i<8;i++){
    await complete();await click('#caseNext')
  }
  await click('#caseSubmit');assert.equal(await ev(()=>labScore(caseLab)),8);
  await click('#retryCase');await click('#beginCase');await ev(()=>{labWork.caso.start=Date.now()-labDuration-5;markLab(labWork.caso)});
  await p.waitForSelector('#retryCase');assert.equal(await ev(()=>labWork.caso.best),8);
  await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction labs"]');await click('[data-lab="iam"]');await click('#restartLab');await click('#resetLab');
  assert.equal(await ev(()=>labScore(az104.lessons[0])),0);
  assert.equal(await ev(()=>Object.keys(db).length),0);
  const dl=p.waitForEvent('download');await click('[data-click=appMenu]');await click('[data-click="menuAction backup"]');await click('button[data-click="exportDb"]');const backup=JSON.parse(fs.readFileSync(await (await dl).path(),'utf8'));
  assert.equal(Object.keys(backup.labs104).length,13);
  await ev(()=>{labWork={};saveLabs();mergeDb({version:1,records:{}})});
  await p.setInputFiles('#popup input[type=file]',{name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await p.waitForFunction(()=>labWork.caso?.best===8);await click('.close');
  assert.equal(await p.locator('.passed').count(),11);
  await click('#nav .switchMode');await shot('az104-claro');
  await p.setViewportSize({width:375,height:812});await fit();await shot('az104-celular',true);
  await click('[data-lab="rules"]');await fit();await complete();await click('#checkLab');await fit();
  await click('#backLabs');await click('#startCase');await fit();
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('Desafio 1/8, 8/8, término por tempo, melhor nota, edição, backup v1, temas, 375 px e offline OK.')
 }catch(e){console.log((await p.innerText('body')).slice(-450));await shot('erro-az104',true);throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
