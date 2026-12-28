// Exercita a separação dos históricos sem depender de uma instalação antiga.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({locale:'pt-BR'}),url='https://estudo.rocketneuro.invalid/RocketNeuro.html',file='entregas/web/index.html';
  p.setDefaultTimeout(8000);
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:path.resolve(file),contentType:'text/html'}):r.abort());
  await p.goto(url);await p.evaluate(()=>window.rocketNeuroReady);
  await p.click('[data-click=appMenu]');await p.click('[data-click="menuAction manage"]');await p.setInputFiles('#packFile','entregas/AZ-104.rocketneuro');
  await p.click('#applyBank');await p.waitForSelector('#popup',{state:'hidden'});
  assert.equal(await p.evaluate(()=>library.get('AZ-104-COMPACT').qs.length),178);
  // Pacote pessoal vindo de uma versão anterior à estreia da AZ-400.
  const pack=await p.evaluate(()=>packText({...library.get('AZ-104-COMPACT'),id:'AZ-400'}))
  await p.evaluate(()=>{const exam=byCode.get('AZ-400');pickExam(exams.indexOf(exam));run([exam.qs[0]],'quiz');session.answers=session.q.rows.map(r=>r[2]);confirmPick(false);manage()})
  const legacy={name:'AZ-400.rocketneuro',mimeType:'application/octet-stream',buffer:Buffer.from(pack)}
  await p.setInputFiles('#packFile',legacy)
  await p.locator('#popup [data-click="closeDialog"]').click()
  assert.equal(await p.evaluate(()=>byCode.get('AZ-400').qs.length),120)
  await p.setInputFiles('#packFile',legacy)
  await p.click('#applyBank');await p.waitForSelector('#popup',{state:'hidden'})
  for(let i=0;i<2;i++){
   assert.deepEqual(await p.evaluate(()=>{
    const own=byCode.get('AZ-400'),atlas=byCode.get('AZ-400-ROCKETNEURO')
    return [own.custom,own.qs.length,atlas.qs.length,state(atlas.qs[0]).hits,!!state(own.qs[0]).tries,allLabs.some(l=>l.id==='@AZ-400/atlas01')]
   }),[true,178,120,1,false,true])
   await p.reload();await p.evaluate(()=>window.rocketNeuroReady)
  }
  // Simula um perfil onde o código da prova particular foi reservado em uma atualização.
  await p.evaluate(()=>new Promise((resolve,reject)=>{
    const bank={...library.get('AZ-104-COMPACT'),id:'AZ-104'};
    const tx=libraryDB.transaction('exams','readwrite');
    tx.objectStore('exams').put({id:bank.id,bank});
    tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error)
  }));
  await p.reload();await p.evaluate(()=>window.rocketNeuroReady);
  await p.evaluate(()=>{studyBank('AZ-104');run([cert.qs[0]],'quiz');session.answers=session.q.rows.map(r=>r[2]);confirmPick(false)});
  await p.reload();await p.evaluate(()=>window.rocketNeuroReady);
  assert.deepEqual(await p.evaluate(()=>[library.get('AZ-104').qs.length,mainAZ.qs.length,cert.id,state(cert.qs[0]).hits,!!state(mainAZ.qs[0]).tries]),[178,315,'AZ-104',1,false]);
  await p.click('[data-click=appMenu]');await p.click('[data-click="menuAction library"]');await p.click('[data-click="menuAction labs"]');await p.selectOption('#courseExam','AZ-104-ROCKETNEURO');assert.equal(await p.locator('[data-lab]').count(),12);
  console.log('RocketNeuro importou as 178 questões e preservou os históricos separados em caso de colisão de códigos.')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
