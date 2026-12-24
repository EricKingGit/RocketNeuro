// Testes com a interface nativa simulada. Nenhum provedor externo é contatado.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url='https://estudo.rocketneuro.invalid/RocketNeuro.html',base=process.argv[2]||'entregas',out='output/playwright';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true}),errors=[],network=[];
 const p=await browser.newPage({locale:'pt-BR',viewport:{width:1370,height:975}});
 p.setDefaultTimeout(5500);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const ev=(fn,data)=>p.evaluate(fn,data),click=s=>p.locator(s).first().click(),wait=s=>p.waitForSelector(s);
 const shot=(s,fullPage=false)=>p.screenshot({path:out+'/revisao-'+s+'.png',animations:'disabled',fullPage});
 const small=async s=>{
  await p.setViewportSize({width:375,height:812});
  assert(await ev(()=>document.documentElement.scrollWidth<=innerWidth),'Largura '+s);
  await shot(s);await p.setViewportSize({width:1370,height:975})
 };
 await p.route('**/*',r=>{
  if(r.request().url()===url)return r.fulfill({path:path.resolve(base+'/web/index.html'),contentType:'text/html'});
  network.push(r.request().url());return r.abort()
 });
 await p.addInitScript(()=>{
  if(localStorage.getItem('noHost'))return;
  window.calls=[];window.k=0;let receive;
  window.chrome.webview={addEventListener:(n,fn)=>receive=fn,postMessage:m=>{
   calls.push(m);let value='ok',error;
   if(m.action==='end')return;
   if(m.action==='connect')window.k=0;
   if(m.action==='ask'){
    const rows=JSON.parse(m.source);window.k++;
    if(window.hangAt===k)return;
    if(window.failAt===k)error='Interrupção do provedor';
    const steps=[0,1].map(i=>({
      name:i?'Validar a regra':'Criar a regra',path:'Rede',goal:i?'Conferir as conexões permitidas.':'Liberar a aplicação pela porta 443.',
      fields:[{name:'Ação',options:['Negar','Permitir'],answer:'Permitir'},{name:'Protocolo',options:['TCP','UDP'],answer:'TCP'}],
      clue:(rows[i]||rows[0]).question.slice(0,25),meaning:'Liberação da aplicação',memo:'Confira a direção e a porta.',practice:'Confira a regra e teste o acesso.'
    }));
    if(window.invalidAt===k)steps[1].clue='Inexistente no material';
    value=JSON.stringify({title:'Regra de tráfego '+rows[0].id,intro:'Conexão segura pela porta 443.',steps});
   }
   queueMicrotask(()=>receive({data:{task:m.task,value,error}}))
  }};
 });
 try{
  await p.goto(url);await ev(()=>window.rocketNeuroReady);
  await ev(()=>{
   pickExam(exams.indexOf(mainAZ));review();
   window.grade=(q,ok,flag=false,mode='quiz')=>{
    run([q],mode);
    if(mode==='flash')record(ok,flag);
    else {session.answers=q.rows.map(r=>r[2].map(j=>ok?j:(j+1)%r[1].length));confirmPick(flag)}
   }
  });
  assert.equal(await p.locator('#planTrail').count(),0);
  const result=await ev(()=>{
   const a=cert.scored,one=a[0],two=a.find(q=>q!==one&&q.tema===one.tema),three=a.find(q=>q.tema!==one.tema);
   const [sure,flash,later,pinned]=a.filter(q=>![one,two,three].includes(q));
   grade(one,false);grade(one,false,true);grade(one,true,false,'flash');
   grade(sure,true);grade(flash,false,true,'flash');grade(later,true,true);grade(later,true);
   run([pinned],'quiz');toggleMark();
   grade(two,true,true);grade(three,false);advance();
   return [reviewPool().length,reviewPool(true).length,reviewPool()[0].q===one,gradedState(state(two)).outcome,state(later).guesses,reviewPool().some(r=>r.q===flash)]
  });
  assert.deepEqual(result,[3,4,true,'guess',1,false]);
  await click('#roundTrail');assert.equal(await ev(()=>docFlow.batches.length),1);
  await ev(()=>go('review'));await shot('painel');await click('#planTrail');await shot('plano');await small('plano-375');
  assert.deepEqual(await ev(()=>docFlow.batches.map(b=>b.rows.length)),[2,1]);
  assert.equal(await ev(()=>calls.filter(m=>m.action!=='end').length),0);
  await p.selectOption('#trailProvider','ollama');await click('#generateTrail');await wait('#saveTrail');
  assert.deepEqual(await ev(()=>calls.filter(m=>m.action==='connect').map(m=>[m.provider,m.count])),[['ollama','2']]);
  assert(await ev(()=>calls.filter(m=>m.action==='ask').every(m=>m.instructions.length<=4800&&m.source.length<=30000&&JSON.parse(m.source).every(r=>r.answers.length&&!Object.keys(r).some(k=>/miss|flag|guess|attempt|weak|score|outcome|hits|at$/i.test(k))))));
  assert.equal(await p.locator('.trailKeep').count(),2);await small('rascunhos-375');
  await click('#saveTrail');await wait('#nextPersonal');await ev(()=>scrollTo(0,0));await shot('trilha');await small('trilha-375');
  assert.deepEqual(await ev(()=>[myLessons().length,exercises().length,trailQuestions().length,localCourses().length]),[2,0,3,0]);
  await click('#nextPersonal');
  for(let i=0;i<4;i++){
   for(const [j,value] of (await ev(()=>labPage.task.fields.map(f=>f.answer))).entries())await p.selectOption('#labF'+j,value);
   await click('#checkLab');await click('#labNext')
  }
  await wait('#retryPersonal');assert.equal(await ev(()=>myLessons().filter(labDone).length),2);
  await click('#retryPersonal');assert.deepEqual(await ev(()=>[session.items.length,session.mode,reviewPool().length]),[3,'quiz',3]);
  await ev(()=>{session.answers=session.q.rows.map(r=>r[2]);confirmPick(false);go('labs')});
  assert.equal(await ev(()=>reviewPool().length),2);
  await click('#planTrail');assert.equal(await ev(()=>docFlow.batches.length),0);
  await p.selectOption('#trailScope','history');assert.equal(await ev(()=>docFlow.batches.length),1);
  await ev(()=>window.invalidAt=1);await click('#generateTrail');await wait('#trailProgress .bad');
  assert.equal(await p.locator('#saveTrail').count(),0);
  const backupPromise=p.waitForEvent('download');await ev(()=>exportDb());
  const backup=JSON.parse(fs.readFileSync(await (await backupPromise).path(),'utf8'));
  assert.equal(backup.reviewPaths['AZ-104'].items.length,2);
  await ev(()=>{localStorage.clear();localStorage.setItem('noHost','1')});await p.reload();await ev(()=>window.rocketNeuroReady);
  await ev(b=>{mergeDb(b);pickExam(exams.indexOf(mainAZ));go('review')},backup);
  assert.deepEqual(await ev(()=>[reviewPool().length,reviewPool(true).length,myLessons().filter(labDone).length]),[2,4,2]);
  await click('#myTrail');await click('#retryPending');
  assert.equal(await ev(()=>session.items.length),2);
  await ev(()=>{go('review');personalTrail()});await click('.openPrivate');await click('#backLabs');await wait('#retryPersonal');
  await ev(()=>go('review'));await click('#planTrail');await p.selectOption('#trailScope','history');
  assert(await p.isDisabled('#generateTrail'));
  await ev(()=>localStorage.removeItem('noHost'));await p.reload();await ev(()=>window.rocketNeuroReady);
  assert.equal(await ev(()=>myLessons().filter(labDone).length),2);
  await ev(async()=>{
    const qs=Array.from({length:9},(_,i)=>({id:'C'+(i+1),tema:'Rede '+i,text:'Configuração '+i+' do tráfego HTTPS para o aplicativo '+i+'?',options:['TCP','UDP'],correct:[0]}));
    await persistBank('TEST-15',{id:'TEST-15',titulo:'Teste local',revision:1,qs});
    studyBank('TEST-15');
    for(const q of cert.scored){run([q],'quiz');record(false,false)}
    go('review')
  });
  await click('#planTrail');await p.selectOption('#trailLimit','3');
  assert.equal(await ev(()=>docFlow.batches.length),3);
  await ev(()=>{window.invalidAt=2;window.failAt=3});await click('#generateTrail');await wait('#saveTrail');
  assert.equal(await p.locator('.trailKeep').count(),1);assert.equal(await p.locator('#trailProgress .bad').count(),2);
  await click('#saveTrail');await ev(()=>go('review'));await click('#planTrail');
  assert.equal(await ev(()=>docFlow.batches.length),8);
  await ev(()=>{window.invalidAt=0;window.failAt=0;window.hangAt=3});await click('#generateTrail');await click('#stopTrail');
  await wait('#saveTrail');assert.equal(await p.locator('.trailKeep').count(),2);
  await click('.trailKeep input');await click('#saveTrail');
  assert.deepEqual(await ev(()=>[myLessons().length,exercises().length,packText(library.get(cert.id)).includes('Regra de tráfego')]),[2,0,false]);
  await ev(()=>{go('labs');personalTrail()});p.once('dialog',d=>d.accept());await click('#clearTrail');
  assert.deepEqual(await ev(()=>[myLessons().length,reviewPool().length,reviewPaths['AZ-104'].items.length]),[0,9,2]);
  assert.deepEqual(await ev(()=>{
   const r={attempts:2,hits:1,weak:true,tries:2,first:false};
   return [gradedState(r).outcome,gradedState({...r,tries:3}).outcome,gradedState({...r,hits:2}).outcome,gradedState({...r,hits:0}).outcome,gradedState({...r,hits:2,weak:false}).guesses]
  }),['old','','guess','miss',1]);
  assert.deepEqual(await ev(()=>{
   const rows=['Firewall outbound','Entra tenant','Firewall inbound'].map((s,i)=>({q:{id:String(i),tema:'Configuração',text:'Exemplo',rows:[['',[s],[0]]]}}));
   return buildReviewPlan(rows,new Set(),3).batches.map(b=>b.rows.map(r=>r.q.id))
  }),[['0','2'],['1']]);
  if(process.argv[3]){
   const old=await browser.newPage({locale:'pt-BR'});let file=process.argv[3];
   await old.route('**/*',r=>r.request().url()===url?r.fulfill({path:path.resolve(file),contentType:'text/html'}):r.abort());
   await old.goto(url);await old.evaluate(()=>window.rocketNeuroReady);
   await old.evaluate(()=>{
    pickExam(exams.indexOf(mainAZ));
    const grade=(i,ok,doubt,mode='quiz')=>{run([cert.scored[i]],mode);record(ok,doubt)};
    grade(0,false,false);grade(1,true,true);grade(2,true,false);grade(3,false,true,'flash');
    grade(4,true,false);grade(4,false,true,'flash');grade(5,true,false);grade(5,false,false);
    grade(6,false,false);grade(6,true,false,'flash');grade(7,false,false);grade(7,true,false)
   });
   file=base+'/web/index.html';await old.reload();await old.evaluate(()=>window.rocketNeuroReady);
   assert.deepEqual(await old.evaluate(()=>[reviewPool().map(r=>r.outcome).sort(),reviewPool(true).length]),[['guess','miss','miss','old'],5]);
   await old.evaluate(()=>{go('review');planReview()});
   assert.equal(await old.evaluate(()=>docFlow.batches.reduce((n,b)=>n+b.rows.length,0)),4);
   await old.close();console.log('Migração de 1.4 com erros, dúvidas e cartões OK.')
  }
  const totals=await ev(()=>exams.map(e=>{
   cert=e;
   const rows=cert.scored.map(q=>({q})),{batches,oversize}=buildReviewPlan(rows,new Set(),10000);
   return [e.id,rows.length,batches.reduce((n,b)=>n+b.rows.length,0),oversize.length,batches.every(b=>b.rows.length<=2&&b.rows.every(r=>r.q.tema===b.topic)&&b.source.length<=30000)]
  }));
  for(const [,n,used,skipped,valid] of totals){assert.equal(used+skipped,n);assert(valid)}
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  console.log('Trilha pessoal OK. Perfis, rodadas, revisão, cartões, lote, pistas, interrupção, backup, privacidade e retorno ao teste.',totals)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
