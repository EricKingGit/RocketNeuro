// --windows também testa o WebView2 real, com o executável e perfis temporários.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
function nativeRoundTrip(json){
 const tmp=fs.mkdtempSync(path.resolve('work/rn-cross-'));
 const dir=path.join(tmp,'app');
 fs.cpSync(path.resolve('entregas/Equipe'),dir,{recursive:true});
 assert.ok(!fs.existsSync(path.join(dir,'web','RocketNeuro.html')));
 fs.writeFileSync(path.join(dir,'amostra-backup.json'),json);
 execFileSync(path.join(dir,'RocketNeuro.exe'),['--verificar'],{
  cwd:dir,windowsHide:true,timeout:90000,env:{...process.env,TEMP:tmp,TMP:tmp}
 });
 const root=path.join(tmp,'RocketNeuroQA'),folders=fs.readdirSync(root);
 assert.equal(folders.length,1);
 const result=path.join(root,folders[0]);
 const log=fs.readFileSync(path.join(result,'teste.log'),'utf8');
 assert.match(log,/Backup web restaurado/);
 assert.ok(log.split('Interface embutida carregada.').length>=3,'A página deve vir do executável na abertura e na recarga');
 assert.ok(!fs.existsSync(path.join(dir,'web','RocketNeuro.html')));
 return path.join(result,'Teste.json')
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
  const web=path.resolve('entregas/web/index.html');
  const pc=await b.newPage({locale:'pt-BR'}),phone=await b.newPage({locale:'pt-BR',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  for(const p of [pc,phone]){
   p.setDefaultTimeout(4500);
   p.on('pageerror',e=>errors.push(String(e)));
   const url=p===pc?pathToFileURL(web).href:'https://rocketneuro.invalid/';
   if(p===phone)await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:web,contentType:'text/html'}):r.abort());
   await p.goto(url);await p.evaluate(()=>window.rocketNeuroReady)
  }
  async function menu(p,selector){
   await p.click('[data-click=appMenu]');
   if(selector==='nav button:last-child')return p.click('[data-click="menuAction manage"]')
   if(selector==='.base button')return p.click('[data-click="menuAction backup"]')
   await p.locator(selector).first().click()
  }
  async function install(p,f){
   await menu(p,'nav button:last-child');await p.setInputFiles('#packFile',f);
   await p.click('#applyBank');await p.waitForSelector('#popup',{state:'hidden'})
  }
  async function download(p,selector){
   const event=p.waitForEvent('download');await p.locator(selector).first().click();
   const d=await event;
   return {name:d.suggestedFilename(),mimeType:'application/octet-stream',buffer:require('node:fs').readFileSync(await d.path())}
  }
  await install(pc,'testes/exemplos/EX-100.rocketneuro');
  const pack=await download(pc,'.manager button:has-text("Exportar")');
  assert.equal(pack.name,'EX-100.rocketneuro');
  await pc.evaluate(()=>{studyBank('EX-100');run([cert.qs[0]],'quiz');toggleMark();session.answers=session.q.rows.map(r=>r[2]);confirmPick(true)});
  await menu(pc,'.base button');
  const progress=await download(pc,'button[data-click="exportDb"]');
  assert.match(progress.name,/^RocketNeuro-\d{4}-\d{2}-\d{2}\.json$/);
  assert.equal(await phone.evaluate(()=>library.size),0);
  await install(phone,pack);
  assert.equal(await phone.evaluate(()=>Object.keys(db).length),0);
  await menu(phone,'.base button');
  await phone.setInputFiles('#modal input[type=file]',progress);
  await phone.waitForFunction(()=>document.getElementById('backupStatus').textContent.includes('1 registro atualizado'));
  await phone.reload();await phone.evaluate(()=>window.rocketNeuroReady);
  assert.deepEqual(await phone.evaluate(()=>{const q=byCode.get('EX-100').qs[0];return [pin(q),weak(q),state(q).hits,state(q).tries]}),[true,true,1,1]);
  console.log('PC para perfil móvel simulado: prova particular, favorito, acerto e dúvida restaurados após recarregar.');
  await phone.evaluate(()=>{
   studyBank('EX-100');run([cert.qs[0]],'quiz');toggleMark();
   session.answers=session.q.rows.map(r=>r[2]);confirmPick(false);
   pickExam(1);run([cert.scored[0]],'quiz');toggleMark();
   session.answers=session.q.rows.map(r=>r[2]);confirmPick(true)
  });
  await menu(phone,'.base button');
  const newer=await download(phone,'button[data-click="exportDb"]');
  async function restore(p,backup){
   await p.evaluate(()=>document.getElementById('backupStatus').textContent='');
   await p.setInputFiles('#modal input[type=file]',backup);
   await p.waitForFunction(()=>document.getElementById('backupStatus').textContent.length>0);
   assert.match(await p.innerText('#backupStatus'),/registro/)
  }
  await restore(pc,newer);await restore(pc,progress);
  assert.deepEqual(await pc.evaluate(()=>{const q=byCode.get('EX-100').qs[0];return [pin(q),weak(q),state(q).hits,state(q).tries]}),[false,false,2,2]);
  assert.match(await pc.innerText('#backupStatus'),/0 registros/);
  console.log('Web para PC: a cópia antiga não substitui o registro mais novo.');
  if(process.argv.includes('--windows')){
   const fromWindows=nativeRoundTrip(newer.buffer);
   const native=JSON.parse(fs.readFileSync(fromWindows,'utf8'));
   assert.equal(Object.keys(native.records).some(k=>k.startsWith('AI-103/')),true);
   await restore(phone,fromWindows);await phone.reload();await phone.evaluate(()=>window.rocketNeuroReady);
   assert.deepEqual(await phone.evaluate(()=>[
    state(exams[0].scored[0]).hits,labPass(az104.lessons[7],1),pin(exams[1].scored[0]),state(byCode.get('EX-100').qs[0]).tries
   ]),[1,true,true,2]);
   console.log('Web → RocketNeuro.exe → web: favoritos, dúvida, respostas e laboratório do Windows OK.')
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
