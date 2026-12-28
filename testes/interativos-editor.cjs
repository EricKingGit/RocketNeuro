
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true}),errors=[]
 let p
 async function open(){
  p=await browser.newPage({offline:true,locale:'pt-BR'})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL('entregas/web/index.html').href)
  await p.evaluate(()=>window.rocketNeuroReady)
 }
 const pick=async(id='GH-900')=>p.evaluate(id=>{pickExam(exams.indexOf(byCode.get(id)));labs()},id)
 const last=()=>p.locator('[data-extra]').last().click()
 const act=id=>p.locator(`#labWorkspace [data-do="${id}"]`).first().click()
 const step=async n=>assert.equal((await p.innerText('#labWorkspace .count')).trim(),n+' de 6')
 const apply=async(i,value)=>{await p.fill('#entry'+i,value);await act('apply'+i)}
 const create=async code=>{
  await p.click('#makeLab')
  await p.click('[data-click=newWorkshop]')
  await p.selectOption('#wsModel',code)
 }
 const download=async()=>{
  const pending=p.waitForEvent('download')
  await p.click('#sendLabs')
  return JSON.parse(fs.readFileSync(await (await pending).path(),'utf8'))
 }
 const upload=async(pack,button)=>{
  await p.evaluate(()=>manage())
  await p.setInputFiles('#packFile',{name:'pacote.rocketneuro',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))})
  await p.click(button)
 }
 try{
  await open();await pick()
  await create('CUSTOM')
  await p.fill('#wsTitle','Minha central <b>local</b>')
  await p.fill('#wsEnv','Operações <img src=x>')
  await p.selectOption('#wsModel','SFPC');await p.selectOption('#wsModel','CUSTOM')
  assert.equal(await p.inputValue('#wsTitle'),'Minha central <b>local</b>')
  await p.click('#wsSave');await p.waitForSelector('#sendLabs');await last()
  await step(0)
  assert.equal(await p.locator('#labWorkspace h1 b,#labWorkspace #bar img').count(),0)
  await apply(0,'errado');await step(0)
  await apply(0,'inc-132');await act('mode1');await step(1)
  await act('help');await act('mode2');await step(0)
  await apply(0,'INC-132');await step(0)
  await apply(0,'INC-207');await step(1)
  await p.reload();await p.evaluate(()=>window.rocketNeuroReady)
  await pick();await last();await step(1)
  for(const [i,value] of ['Impressão','Pessoa','P2','Suporte','60'].entries())await apply(i+1,value)
  await step(6);await act('mode0');await step(1)
  for(const [i,value] of ['E-mail','Equipe','P1','Mensageria','15'].entries())await apply(i+1,value)
  await step(6);await act('back')
  const supplement=await download()
  assert.equal(supplement.version,2);assert.equal(supplement.format,'RocketNeuro.Labs')
  assert.equal(supplement.labs[0].actions.length,6)
  assert(!JSON.stringify(supplement).includes('projects'))
  const backup=await p.evaluate(()=>JSON.parse(JSON.stringify(labWork)))
  await open();await upload(supplement,'#acceptLabs');await last();await step(0);await act('back')
  await p.evaluate(data=>{labWork=readLabs(data);saveLabs()},backup)
  await last();await step(6);await act('back')
  await p.locator('[data-click^="labBuilder "]').last().click()
  await p.fill('#wsTitle','Nova versão');await p.click('#wsSave')
  await last();await step(0);await act('back')
  const bank=JSON.parse(fs.readFileSync('testes/exemplos/EX-100.rocketneuro','utf8'))
  bank.exam.labs=supplement.labs;bank.version=4
  await upload(bank,'#applyBank');await p.waitForFunction(()=>library.has('EX-100'))
  await pick('EX-100');await last();await step(0);await act('back')
  await create('SFPC');await p.fill('#wsTitle','Sprint especial')
  await p.locator('#wsInputs summary').first().click()
  await p.fill('#wsTip0','Releia a meta <img src=x>');await p.click('#wsSave')
  await p.waitForFunction(()=>exercises().length===2)
  await last();await step(0)
  assert.match(await p.innerText('#labWorkspace #guide'),/Releia a meta <img src=x>/)
  assert.equal(await p.locator('#labWorkspace #guide img').count(),0)
  await act('back')
  const v4=await download()
  assert.equal(v4.version,4);assert.equal(v4.exam.labs.length,2)
  assert(await p.evaluate(pack=>{
   const copy=readPack(JSON.stringify(pack))
   if(copy.labs.length!==2)return false
   for(const code of ['__proto__',['SFPC'],'NULO']){
    copy.labs[1].code=code
    try{cleanBank(copy);return false}catch{}
   }
   return true
  },v4))
  await upload(JSON.parse(fs.readFileSync('app/web/pratica/Central-de-servicos.rocketneuro','utf8')),'#applyBank')
  await p.waitForFunction(()=>library.has('SD-101'));await pick('SD-101');await last()
  await apply(0,'INC-132');await step(1)
  assert.deepEqual(errors,[])
  console.log('Editor, ambiente próprio, desafio, retomada, backup, suplemento v2 e prova pessoal v4 OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
