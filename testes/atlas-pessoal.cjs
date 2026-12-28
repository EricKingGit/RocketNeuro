
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({locale:'pt-BR',offline:true,reducedMotion:'reduce',viewport:{width:360,height:844}})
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
 // Amostra o céu já desenhado, sem os botões. Aguarda a textura mesmo com o movimento pausado.
 for(const [id,theme] of ['azul','laranja','roxo','turquesa'].entries()){
  await act('galaxy:'+id)
  for(const map of ['systems','tests']){
   if(map==='tests')await act('map:tests')
   const sky=p.locator('.sector > canvas.nursery')
   await p.waitForFunction(([canvas,theme])=>{
    const thumb=document.createElement('canvas')
    thumb.width=36;thumb.height=24
    const ctx=thumb.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(canvas,0,0,36,24)
    const pixels=ctx.getImageData(0,0,36,24).data
    let r=0,g=0,b=0,n=0
    for(let i=0;i<pixels.length;i+=4){
     if(Math.max(pixels[i],pixels[i+1],pixels[i+2])<90)continue
     r+=pixels[i];g+=pixels[i+1];b+=pixels[i+2];n++
    }
    return n>80&&({
     azul:b>g*1.2&&g>r,
     laranja:r>g&&g>b,
     roxo:b>r&&r>g,
     turquesa:g>r*2&&Math.abs(b-g)<g*.2
    })[theme]
   },[await sky.elementHandle(),theme])
  }
  await act('galaxies')
 }
 await act('motion')
 for(const [action,kind] of [['galaxy:3','sector'],['path:0','system'],['planet:0','surface']]){
  await act(action)
  if(kind==='sector')assert.equal(await p.locator('.sector > canvas.nursery').count(),1)
  const canvas=p.locator('.'+kind+' > canvas.flybys')
  assert(await canvas.evaluate(c=>c.clientWidth===c.parentElement.clientWidth))
 }
 assert.equal(await p.evaluate(()=>cert.id),'EX-100')
 await act('galaxies');await act('galaxy:1')
 assert.equal(await p.locator('.sector .node').count(),2)
 assert.equal(await p.locator('.sector > canvas.nursery').count(),1)
 assert.equal(await p.locator('#unsafe').count(),0)
 await act('path:1');await act('planet:0');await act('skill:0');await act('activity:labs')
 assert.equal(await p.evaluate(()=>cert.id),'EX-101')
 assert.equal(await p.locator('.labPick').count(),1)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await act('launchLab')
 await p.click('#backLabs')
 await p.waitForSelector('.labPick')
 assert.deepEqual(errors,[])
 console.log('4 nebulosas em Sistemas e Provas, importação v1, galáxia personalizada, laboratório vinculado, tela de 360 px e retorno ao planeta OK')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,510));process.exitCode=1})
