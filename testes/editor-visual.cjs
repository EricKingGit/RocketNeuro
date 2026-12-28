
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const url='https://estudo.rocketneuro.invalid/RocketNeuro.html'
const spec={title:'Proteção do acervo',intro:'Configure o acervo para o time de suporte.',screens:[
 {title:'Acesso',context:'Selecione o tipo de acesso.',button:'Aplicar',fields:[{type:'select',label:'Acesso',options:['Público','Interno','Bloqueado'],expected:'Interno',challenge:'Bloqueado',hint:'Defina {valor}.',why:'Restringe o público.'}]},
 {title:'Registro',context:'Defina a fila.',button:'Salvar',fields:[{type:'input',label:'Fila',expected:'Equipe',challenge:'Suporte',hint:'Informe {valor}.',why:'Determina o responsável.'},{type:'toggle',label:'Auditar',expected:'Sim',challenge:'Sim',hint:'Marque.',why:'Mantém o histórico.'}]}]}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 const errors=[]
 let p
 const ev=fn=>p.evaluate(fn)
 async function open(host=false){
  p=await browser.newPage({viewport:{width:1366,height:820},locale:'pt-BR'})
  p.setDefaultTimeout(4600)
  p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,340));errors.push(e.message)})
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:path.resolve('entregas/web/index.html'),contentType:'text/html'}):r.abort())
  if(host)await p.addInitScript(data=>{
   let recv
   window.actions=[];window.sample=data
   window.chrome.webview={addEventListener:(name,fn)=>{recv=fn},postMessage:m=>{
    window.actions.push(m)
    if(m.action!=='end')queueMicrotask(()=>recv({data:{task:m.task,value:m.action==='ask'?JSON.stringify(window.sample):'ok'}}))
   }}
  },spec)
  await p.goto(url);await ev(()=>window.rocketNeuroReady)
 }
 const cmd=id=>p.locator('#labWorkspace [data-cmd="'+id+'"]').first().click()
 const pick=id=>p.evaluate(code=>{pickExam(exams.indexOf(byCode.get(code)));labs()},id)
 const enter=async(ai=false)=>{await p.click('#makeLab');await p.click(ai?'[data-click="studio ai"]':'[data-click=studio]');await p.waitForSelector('#studio [data-cmd=saveLab]')}
 const submit=async()=>{await cmd('saveLab');await cmd('confirm');await p.waitForSelector('#sendLabs')}
 const launch=()=>p.locator('[data-extra]').last().click()
 const step=async txt=>assert.match(await p.innerText('#labWorkspace #right'),new RegExp(txt,'i'))
 const act=id=>p.click('#scene [data-action="'+id+'"]')
 const loadFile=(sel,obj,name='t.rocketneuro')=>p.setInputFiles(sel,{name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
 async function download(fn){
  const event=p.waitForEvent('download')
  await fn()
  return JSON.parse(fs.readFileSync(await (await event).path(),'utf8'))
 }
 const shot=name=>p.screenshot({path:'output/playwright/studio-'+name+'.png'})
 try{
  await open(true);await pick('GH-900');await enter(true)
  await p.fill('#request','Crie um lab para proteger o acervo.')
  await p.selectOption('#provider','ollama');await shot('ia')
  await ev(()=>window.actions=[]);await p.click('#makeAI');await p.waitForSelector('#scene .formBanner')
  const calls=await ev(()=>window.actions)
  assert.deepEqual(calls.map(a=>a.action),['connect','ask','end'])
  assert.equal(calls[0].provider,'ollama')
  assert(calls[1].instructions.length<4800)
  assert.deepEqual(JSON.parse(calls[1].source),{certificacao:'GH-900',pedido:'Crie um lab para proteger o acervo.'})
  await shot('draft')
  assert.equal(await ev(()=>exercises().length),0)
  await cmd('leave');await enter()
  await p.waitForSelector('#scene .formBanner')
  await cmd('file');const project=await download(()=>cmd('export'))
  assert.equal(project.format,'RocketNeuro.Visual')
  await cmd('test');await act('next0');await step('Revise o requisito')
  await cmd('return');await submit()
  const supplement=await download(()=>p.click('#sendLabs'))
  assert.equal(supplement.version,3);assert.equal(supplement.labs.length,1)
  await ev(()=>rocket.atlas(0));await p.click('[data-act="activity:labs"]')
  await p.locator('.labPick').filter({hasText:spec.title}).click();await p.click('[data-act="launchLab"]')
  await p.selectOption('#scene select','Interno');await act('next0')
  await p.fill('#scene input[type=text]','Equipe')
  await cmd('mode:challenge');await p.selectOption('#scene select','Bloqueado')
  await cmd('return');await p.waitForSelector('.labPick')
  await p.reload();await ev(()=>window.rocketNeuroReady);await pick('GH-900');await launch()
  assert.equal(await p.inputValue('#scene select'),'Bloqueado')
  await cmd('mode:assisted');assert.equal(await p.inputValue('#scene input[type=text]'),'Equipe')
  await cmd('help');await p.check('#scene input[type=checkbox]');await act('next1');await step('concluído')
  await cmd('return')
  assert(await ev(()=>labDone(localCourses().at(-1))))
  const backup=await ev(()=>JSON.parse(JSON.stringify(labWork)))
  await open();await ev(()=>manage());await loadFile('#packFile',supplement);await p.click('#acceptLabs')
  await p.waitForSelector('#sendLabs');await launch();await step('Tela 1')
  await cmd('return');await p.evaluate(data=>{labWork=readLabs(data);saveLabs()},backup)
  await launch();await step('concluído');await cmd('return')
  await p.locator('[data-click^="labBuilder "]').last().click()
  await cmd('renameLab');await p.fill('#name','Revisão do acervo');await cmd('confirm');await submit()
  assert.equal(await ev(()=>labDone(localCourses().at(-1))),false)
  await pick('SFPC');await enter(true)
  await p.fill('#response','{}');await p.click('#makeAI');assert.match(await p.innerText('#dialog #err'),/screens/)
  await p.fill('#response',JSON.stringify(spec));await p.click('#makeAI');await p.waitForSelector('.formBanner')
  await submit();await pick('AZ-104');await enter()
  await cmd('saveLab');await cmd('confirm');assert.match(await p.innerText('#dialog #err'),/Concluir/)
  await cmd('close')
  await loadFile('#file',{...project,format:'RocketNeuro.Visual.Preview'},'preview.rnlab.json');await cmd('confirm')
  await cmd('file');await cmd('restore');await cmd('confirm')
  await shot('aws')
  await submit();await launch();await act('service');await act('new')
  await p.selectOption('#scene select',{index:2});await p.fill('#scene input[type=text]','rn-backup-dados')
  await p.check('#scene [value=Enable]');await act('save');await act('done');await step('concluído');await cmd('return')
  await ev(()=>manage());await p.setInputFiles('#packFile','testes/exemplos/EX-100.rocketneuro')
  await p.click('#applyBank');await p.waitForFunction(()=>library.has('EX-100'))
  await pick('EX-100');await enter();await loadFile('#file',supplement);await cmd('confirm')
  await submit();const personal=await download(()=>p.click('#sendLabs'))
  assert.equal(personal.version,5)
  await open();await ev(()=>manage());await loadFile('#packFile',personal);await p.click('#applyBank')
  await p.waitForFunction(()=>library.has('EX-100'));await pick('EX-100');await launch();await step('Tela 1')
  assert(await p.evaluate(data=>{
   const first=data.exam.labs[0].project.pages[0]
   for(const mutate of [p=>p.items[0].id='constructor',p=>p.items[0].type='script',p=>p.photo='javascript:foo',p=>p.items.at(-1).to='absent']){
    const page=structuredClone(first);mutate(page);data.exam.labs[0].project.pages[0]=page
    try{readPack(JSON.stringify(data));return false}catch{}
   }
   return true
  },personal))
  if(process.argv[2]){
   await open();await pick('SFPC');await enter(true)
   const source=fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,'')
   const data=JSON.parse(source)
   await p.fill('#response',source);await p.click('#makeAI');await p.waitForSelector('#scene .formBanner')
   await cmd('file')
   const file=await download(()=>cmd('export'))
   await submit();await launch()
   for(const [i,s] of data.screens.entries()){
    for(const [j,f] of s.fields.entries()){
     const locator=p.locator('#scene [data-field=field'+i+'x'+j+']')
     if(f.type==='toggle')await locator.setChecked(f.expected==='Sim')
     else if(f.type==='select')await locator.selectOption(f.expected)
     else await locator.fill(f.expected)
    }
    await act('next'+i)
   }
   await step('concluído')
   fs.writeFileSync('output/playwright/Incidente-IA.rnlab.json',JSON.stringify(file,null,2))
   console.log('Resposta externa montada e concluída.',data.screens.length,'telas')
  }
  assert.deepEqual(errors,[])
  console.log('Editor visual OK · conector simulado, JSON manual, rascunho, Atlas, retomada, desafio, AWS, backup e pacotes v3/v5.')
 }catch(e){if(p){console.error(await p.locator('#labWorkspace #toast').allTextContents());await shot('error')};throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
