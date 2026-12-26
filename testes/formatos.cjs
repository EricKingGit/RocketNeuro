const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({locale:'pt-BR',offline:true,viewport:{width:1280,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL('entregas/web/index.html').href)
  await p.evaluate(()=>window.rocketNeuroReady)
  const sample=require('fs').readFileSync('entregas/Formatos.rocketneuro','utf8')
  assert.deepEqual(await p.evaluate(text=>readPack(text).qs.map(q=>q.form),sample),['hotspot','order','area','area','decision','decision'])
  const start=(...ids)=>p.evaluate(ids=>{
   cert=byCode.get(ids[0][0]==='B'?'AI-103':'AZ-104')
   run(ids.map(id=>cert.qs.find(q=>q.id===id)),'quiz')
  },ids)
  const correct=async()=>{await p.click('#confirm');assert.equal(await p.evaluate(()=>session.ok),true)}
  await start('T105')
  await p.click('#confirm')
  assert(await p.locator('#quantity').innerText())
  for(const el of await p.locator('.rnBlanks select').all())await el.selectOption('0')
  await p.screenshot({path:'work/lacunas.png'})
  await correct()
  await start('B99')
  assert.equal(await p.locator('.rnSnippet select').count(),2)
  await start('T201','T181')
  await p.locator('[data-action-id="4"]').dragTo(p.locator('[data-slot="1"]'))
  assert.deepEqual(await p.evaluate(()=>session.answers[1]),[4])
  await p.locator('[data-action-id="4"]').dragTo(p.locator('[data-slot="0"]'))
  await p.screenshot({path:'work/ordem.png'})
  for(const k of [1,0,2,3])await p.click('[data-click="placeStep '+k+'"]')
  await p.click('[data-click="rocket.jump 1"]')
  await p.click('[data-click="rocket.jump 0"]')
  await correct()
  await p.click('#next')
  await p.waitForFunction(()=>document.querySelector('.rnCanvas img')?.naturalWidth>0)
  await p.screenshot({path:'work/portal.png'})
  const box=await p.locator('.rnCanvas img').boundingBox()
  await p.mouse.click(box.x+box.width*.08,box.y+box.height*.365)
  await correct()
  await start('B220','B218','B219')
  assert.equal(await p.evaluate(()=>session.q.id),'B218')
  assert(await p.locator('[data-click="rocket.jump 1"]').isDisabled())
  await p.click('input[value="0"]');await correct();await p.click('#next')
  assert(await p.locator('[data-click="rocket.jump 0"]').isDisabled())
  assert.equal(await p.evaluate(()=>session.q.id),'B219')
  await p.click('input[value="1"]');await correct()
  await p.evaluate(async()=>{
   const raw=[
    {text:'Trecho',form:'code',code:'x = {{arg}}',rows:[['{{arg}}',['a','b'],[0]]]},
    {text:'Processo',form:'order',options:['Um','Dois','Ignorar'],correct:[1,0]},
    {text:'Proposta',form:'decision',intro:'Caso',series:'XYZ',correct:[1]},
    {text:'Tela',form:'area',image:byCode.get('AZ-104').qs[16].image,regions:[[10,10,10,10],[10,30,10,10],[10,60,10,10]],options:['X','Y','Z'],correct:[0,2]},
    {text:'Matriz',form:'matrix',rows:[['I',['Sim','Não'],[0]],['II',['Sim','Não'],[1]]]},
    {text:'Menu',form:'dropdown',rows:[['Selecionar ___',['Sim','Não'],[1]]]}
   ]
   const bank=await readQuestionFile(new File([JSON.stringify(raw)],'formatos.json'),{id:'EX-FMT',titulo:'Teste',revision:1,qs:[]})
   const copy=readPack(packText(bank))
   if(JSON.stringify(copy)!==JSON.stringify(bank))throw Error('round trip')
   const csv='Enunciado;Estrutura\nTeste;"{""form"":""decision"",""correct"":[1]}"'
   const more=await readQuestionFile(new File([csv],'a.csv'),bank)
   if(more.qs.at(-1).rows[0][2][0]!==1)throw Error('CSV')
   for(const invalid of [{...raw[0],code:'{{x}}'},{...raw[1],correct:[0,0]},{...raw[3],image:'https://invalid'},{...raw[3],regions:[[0,0,101,1]]},{...raw[2],correct:[2]}]){
    let rejected=false
    try{cleanQuestion({...invalid,id:'C1'})}catch{rejected=true}
    if(!rejected)throw Error('accepted malformed '+invalid.form)
   }
   await persistBank(copy.id,copy)
   openEditor(copy.id)
  })
  for(let i=0;i<6;i++){
   await p.evaluate(i=>questionForm(i),i)
   await p.click('#questionForm button[type=submit]')
   await p.waitForSelector('#popup',{state:'hidden'})
  }
  await p.reload()
  await p.evaluate(()=>window.rocketNeuroReady)
  await p.evaluate(()=>{cert=byCode.get('EX-FMT');run([cert.qs[3],cert.qs[1]],'quiz')})
  await p.click('[data-click="areaPick 0"]');await p.click('[data-click="areaPick 2"]');await correct()
  await p.click('#next');await p.click('[data-click="placeStep 0"]');await p.click('[data-click="placeStep 1"]');await p.click('#confirm')
  assert.equal(await p.evaluate(()=>session.ok),false)
  await p.setViewportSize({width:375,height:820})
  for(const id of ['B99','T105','T201','T17','T47','B218']){
   await start(id)
   assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true,id)
  }
  assert.deepEqual(errors,[])
  console.log('OK · interação, ordem, regiões, séries, importação, edição, exportação e celular')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
