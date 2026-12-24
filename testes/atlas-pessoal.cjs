
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({locale:'pt-BR',offline:true,viewport:{width:360,height:844}})
 const errors=[]
 p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message))
 const act=a=>p.locator(`[data-act="${a}"]:visible`).first().click()
 await p.goto(pathToFileURL('entregas/web/index.html').href)
 await p.evaluate(()=>window.rocketNeuroReady)
 const sample=fs.readFileSync('testes/exemplos/EX-100.rocketneuro','utf8')
 await p.evaluate(async text=>{
  const b=readPack(text)
  await persistBank(b.id,b)
  const v=readPack(text)
  v.id='EX-101';v.atlasGalaxy='CertiProf';v.atlasGoal='Teste <img id=unsafe> & produto'
  v.labs=[{id:'L123456789ABCDEF0',title:'Laboratório exclusivo',tema:v.qs[0].tema,intro:'Exemplo de teste',steps:[1,2].map(i=>({
   name:'Tarefa '+i,path:'Projeto',goal:'Configurar item '+i,clue:'Trecho',meaning:'Significado',memo:'Lembrete',practice:'Prática',fields:['Campo A','Campo B'].map(name=>({name,answer:'1',options:['1','2']}))
  }))}]
  await persistBank(v.id,readPack(packText(v)))
 },sample)
 await p.reload();await p.evaluate(()=>window.rocketNeuroReady)
 assert.equal(await p.locator('.gal').count(),4)
 await act('galaxy:3');await act('path:0');await act('planet:0')
 assert.equal(await p.evaluate(()=>cert.id),'EX-100')
 await act('galaxies');await act('galaxy:1')
 assert.equal(await p.locator('#unsafe').count(),0)
 await act('path:1');await act('planet:0');await act('skill:0');await act('activity:labs')
 assert.equal(await p.evaluate(()=>cert.id),'EX-101')
 assert.equal(await p.locator('.labPick').count(),1)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await act('launchLab')
 await p.click('#backLabs')
 await p.waitForSelector('.labPick')
 assert.deepEqual(errors,[])
 console.log('Importação v1, galáxia personalizada, objetivo, laboratório vinculado, tela de 360 px e retorno ao planeta OK')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,510));process.exitCode=1})
