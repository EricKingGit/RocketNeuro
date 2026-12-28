
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({offline:true,locale:'pt-BR',viewport:{width:1366,height:960}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,480))})
 p.setDefaultTimeout(4500)
 await p.goto(pathToFileURL('entregas/web/index.html').href)
 await p.evaluate(()=>window.rocketNeuroReady)
 const open=async id=>{
  await p.evaluate(id=>{pickExam(exams.indexOf(byCode.get(id)));labs()},id)
  await p.click('[data-click=workshop]')
  await p.waitForSelector('#labWorkspace .modes button')
 }
 const click=async id=>p.locator('#labWorkspace').locator(`[data-do="${id}"],#${id}`).first().click()
 const step=async n=>assert.equal((await p.innerText('#labWorkspace .count')).trim(),n+' de 6',await p.innerText('#labWorkspace #view').then(s=>s.slice(-250)))
 const set=async (name,value)=>p.evaluate(([id,v])=>{
  const a=$('labWorkspace').shadowRoot.getElementById(id)
  if(!a)throw Error('Campo ausente '+id)
  a.value=v
  if(a.value!==v)throw Error('Valor inválido '+v)
  a.dispatchEvent(new Event('input',{bubbles:true}))
  a.dispatchEvent(new Event('change',{bubbles:true}))
 },[name,value])
 const run=async (...events)=>{for(const e of events){
  if(typeof e==='number')await step(e)
  else if(typeof e==='string')await click(e)
  else for(const [key,value] of Object.entries(e))await set(key,value)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'largura '+JSON.stringify(e))
 }}
 const suites={
 'AZ-104':v=>run('tab1','probe',1,'tab0',v?'resource3':'resource1',2,'add',3,'assign','probe',4,'manage','add',{role:v?'Storage Blob Data Reader':'Reader',member:v?'Financeiro':'Auditoria'},'assign','probe',5,'tab4','finish',6),
 'AZ-305':v=>run('tab1',v?'vm1':'vm0','drill','run',2,{net:'vnet-dr-test',point:v?'Latest':'Latest processed'},'run',3,'health',{loss:v?'2':'8',delay:v?'22':'14'},'report','cleanup',6),
 'AB-100':v=>run('flow',{to:v?'Diretoria':'Supervisão'},'block','save',2,'test',3,'tab1',{operator:v?'>=':'>'},'save',4,'tab3','replay',4,{key:'Solicitação'},'replay',5,'enable',6),
 'AI-103':v=>run('tab1','ask','tab2','trace','tab3',v?'index1':'index0','search',3,{query:JSON.stringify({search:'teste',vectorQueries:[{kind:'text',text:'teste',fields:'contentVector'}],filter:`tenant eq '${v?'Sol':'Mar'}' and status eq 'live'`,top:2})},'search',4,'tab5','evaluate','publish',6),
 'AZ-401':v=>run('newFile',{filename:'.github/copilot-instructions.md',instructions:v?'src/limit.ts npm run test:limits':'src/cart.ts npm test'},'save',{prompt:v?'Teste src/limit.ts com 8':'Teste src/cart.ts com 100'},'send','approve',3,{comment:v?'README 8':'README 100'},'reject',{command:v?'npm run test:limits':'npm test'},'run','tab3','approve',6),
 'GH-900':v=>run('tab1','newIssue',{body:v?'13 30':'13 7',label:'bug',owner:'Assign yourself'},'createIssue',{branchName:v?'fix/total':'fix/subtracao'},'createBranch',{patch:v?'return a * b;':'return a - b;'},'commit',{base:'main',close:v?'Fixes #82':'Closes #47'},'openPR','merge',6),
 'SFPC':v=>run('plan','pick0','pick1','startSprint','daily',{replace:v?'34':'13'},'adapt','done',4,'integrate','accept','done',{demo:v?'35,37':'12,15'},'present',{action:'Rever o contrato da API',responsible:'Time',deadline:'sexta'},'finish',6),
 'AZ-400':async v=>{
   await run('branches','menu0','policy','enabled',{n:v?'1':'2'},'linked','build','saveBuild',3,'pulls','new','link',{ticket:v?'971':'842'},'saveLink','create',4)
   await p.waitForSelector('#labWorkspace .status .red, #labWorkspace .warn')
   await p.getByText('Build obrigatório com falha.',{exact:false}).waitFor()
   await run('log','edit',{code:v?'return pedido > 0 && estoque >= pedido;':'return subtotal >= 150 ? 0 : 15;'},'commit')
   await p.getByText('Succeeded',{exact:false}).first().waitFor()
   await run(5,'review','complete','merge',6)
 }}
 for(const [id,solve] of Object.entries(suites)){
  await p.setViewportSize({width:1366,height:945})
  await p.evaluate(id=>{pickExam(exams.indexOf(byCode.get(id)));rocket.atlas(0)},id)
  await p.click('[data-act="activity:labs"]')
  assert.match(await p.locator('.labPick').first().innerText(),/Interativo/)
  await p.click('[data-act="launchLab"]')
  await step(0)
  if(id==='AZ-104'||id==='AI-103'||id==='AZ-400')await p.screenshot({path:'work/lab-'+id+'.png',fullPage:true})
  await run('mode1',id==='AZ-400'?'hint':'help','spot','mode0')
  await solve(false)
  await click('back')
  await p.waitForSelector('.labPick')
  assert(await p.evaluate(()=>labDone(workshops.find())))
  await open(id);await step(6)
  await p.setViewportSize({width:375,height:812})
  await run('mode2',0)
  assert.equal(await p.locator('#labWorkspace [data-do=spot]').count(),0)
  await solve(true)
  await run('mode0',6,'mode2',6,'back')
  assert(await p.evaluate(()=>JSON.stringify(readLabs(labWork)[workshops.find().id].projects)===JSON.stringify(labWork[workshops.find().id].projects)))
  console.log(id,'Atlas, guia, falha, desafio e backup OK')
 }
 await p.reload();await p.evaluate(()=>window.rocketNeuroReady)
 assert.equal(await p.evaluate(()=>Object.values(labWork).filter(r=>r.step===6).length),8)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
