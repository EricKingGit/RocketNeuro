// node testes/referencias.cjs após python app/gerar.py --html
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 const errors=[],shot='output/playwright/'
 fs.mkdirSync(shot,{recursive:true})
 async function open(){
  const p=await browser.newPage({locale:'pt-BR',offline:true,viewport:{width:1260,height:870}})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('entregas/web/index.html').href)
  await p.evaluate(()=>window.rocketNeuroReady)
  return p
 }
 try{
  let p=await open()
  const click=s=>p.click(s),fill=(s,v)=>p.fill(s,v)
  const save=async()=>{
   await click('#questionForm button[type=submit]')
   await p.waitForSelector('#popup',{state:'hidden'})
  }
  const enter=async()=>p.evaluate(()=>manage())
  await p.evaluate(()=>{cert=byCode.get('AZ-104');run([cert.qs.find(q=>q.id==='T207')],'quiz')})
  assert.equal(await p.locator('#refTabs button').count(),4)
  await p.focus('#refTab0');await p.keyboard.press('End')
  assert(await p.isVisible('#refPane3 .case'))
  await p.keyboard.press('Home')
  assert(await p.isVisible('.stem'))
  if(fs.existsSync('entregas/Referencias.rocketneuro')){
   const sample=fs.readFileSync('entregas/Referencias.rocketneuro','utf8')
   await p.evaluate(text=>{
    const bank=readPack(text)
    installBank(bank);cert=byCode.get(bank.id);run(cert.qs,'quiz')
   },sample)
   for(const i of [1,2]){
    await click('#refTab'+i)
    await p.waitForFunction(()=>document.querySelector('.refPanel:not([hidden]) img')?.naturalWidth>0)
   }
   await click('#refTab0');await click('input[name=g0][value="1"]');await click('#confirm')
   assert(await p.evaluate(()=>session.ok))
  }
  await enter();await click('#newBank')
  await fill('#bankCode','REF-01');await fill('#bankTitle','Azure · Controle de acesso')
  await click('#bankForm button')
  await click('#addQuestion')
  await fill('#qText','Em qual grupo de recursos você verificaria as permissões da equipe?')
  await fill('#qTopic','Permissões do Azure')
  await p.locator('#answers textarea').first().fill('Equipe de operações')
  await p.locator('#answers textarea').nth(1).fill('Equipe de desenvolvimento')
  await p.locator('#answers input').first().check()
  await click('#qReferences summary');await click('.refAdd')
  await fill('.refLabel','Controle de acesso')
  await p.setInputFiles('#qReferences input[type=file]','certificacoes/AZ-104/fontes/rg-access-control.png')
  await fill('.refAlt','Portal do Azure')
  await fill('.refCredit','Microsoft Learn · CC BY 4.0')
  await click('.refAdd')
  const last=p.locator('.refEntry').last()
  await last.locator('.refLabel').fill('Recursos')
  await last.locator('.refDescription').fill('Região de produção')
  await last.locator('.refExtra summary').click()
  await last.locator('.refTable').fill('Grupo\tRegião\nrg01\tBrasil')
  await last.locator('.refCode').fill('az group list')
  await last.locator('.refUp').click()
  await click('.refAdd');await p.locator('.refRemove').last().click()
  await fill('.refName','Ambiente Azure')
  await save()
  await click('#addQuestion')
  await fill('#qText','É possível verificar as permissões do grupo?')
  await p.selectOption('#qFormat','decision')
  await click('#qReferences summary');await p.selectOption('#refSet','Ambiente Azure')
  await save()
  await click('[data-click="questionForm 1"]')
  await p.check('#qReferences input[type=checkbox]')
  await p.locator('.refEntry summary').first().click()
  await p.locator('.refLabel').first().fill('Grupos')
  await save()
  const event=p.waitForEvent('download');await click('#exportBank')
  const buffer=fs.readFileSync(await (await event).path()),data=JSON.parse(buffer)
  assert.equal(data.version,3)
  assert.deepEqual(data.exam.qs.map(q=>q.exhibitSet),['Ambiente Azure','Ambiente Azure'])
  assert.equal(data.exam.exhibitSets.length,1)
  assert.deepEqual(data.exam.exhibitSets[0].tabs.map(t=>t.label),['Grupos','Controle de acesso'])
  await p.close();p=await open();await enter()
  await p.setInputFiles('#packFile',{name:'REF-01.rocketneuro',mimeType:'application/octet-stream',buffer})
  await click('#applyBank')
  await p.waitForSelector('[data-click="openEditor REF-01"]')
  await p.reload();await p.evaluate(()=>window.rocketNeuroReady)
  assert.deepEqual(await p.evaluate(()=>JSON.parse(packText(library.get('REF-01')))),data)
  await p.evaluate(()=>{cert=byCode.get('REF-01');run(cert.qs,'quiz')})
  await click('input[name=g0][value="0"]')
  await click('#refTab1')
  assert.equal(await p.innerText('#refPane1 td'),'rg01')
  assert.equal(await p.innerText('#refPane1 code'),'az group list')
  await click('#refTab2')
  await p.waitForFunction(()=>document.querySelector('.refImage')?.naturalWidth>0)
  await p.screenshot({path:shot+'referencias.png'})
  await click('.refZoom');await click('.refFull');await click('dialog.refViewer button')
  assert(await p.isVisible('.refViewer .refLarge img'));await p.keyboard.press('Escape')
  await click('#refTab0')
  assert(await p.isChecked('input[name=g0][value="0"]'))
  await click('#confirm');assert(await p.evaluate(()=>session.ok))
  await click('#refTab2');await click('#refPane2 .refBack')
  await click('#next')
  assert.equal(await p.innerText('#refTab1'),'Grupos')
  await p.setViewportSize({width:375,height:740})
  await click('#refTab2')
  await p.screenshot({path:shot+'referencias-celular.png'})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const count=await p.evaluate(async()=>{
   const common={id:'C1',text:'Teste',options:['A','B'],correct:[0]}
   const bank={id:'RN-TEST',titulo:'Teste',revision:1,qs:[]}
   const exhibits=[{label:'Dados',text:'<img src=x onerror=alert(1)>'}]
   const rows=[['Qual ___?',common.options,[0]]]
   const image=cert.exhibitSets[0].tabs[1].image
   const variants=[{}, {options:['X','Y','Z'],correct:[0,1]}, {form:'order',correct:[0,1]},
    {form:'decision',options:['Sim','Não']},{form:'area',image,regions:[[0,0,20,20],[30,30,10,10]]},
    {form:'code',code:'{{x}}',rows:[['{{x}}',common.options,[0]]]},
    ...['matrix','match','dropdown','hotspot'].map(form=>({form,rows}))]
   const raw=variants.map((v,i)=>({...common,id:'C'+i,text:'Test '+i,...v,exhibits}))
   const packed=await readQuestionFile(new File([JSON.stringify(raw)],'tabs.json'),bank)
   const shared=await readQuestionFile(new File([JSON.stringify({qs:[{...common,exhibitSet:'A'}],
    exhibitSets:[{name:'A',tabs:exhibits}]})],'shared.json'),bank)
   if(shared.exhibitSets[0].tabs[0].label!=='Dados')throw Error('conjunto JSON')
   const csv=importRows([['Enunciado','A','B','Gabarito','Estrutura'],['Teste','A','B','A',JSON.stringify({exhibits})]])
   if(!cleanQuestion({...csv[0],id:'C1'}).exhibits)throw Error('estrutura')
   for(const bad of [{exhibitSet:'ausente'},{exhibits:[{label:'X',image:'https://example.com'}]},
    {exhibits:[{label:'X',table:[['A'],['B','C']]}]},{exhibits:[{label:'X'}]},{exhibits:[...exhibits,...exhibits]}]){
    let rejected=false
    try{cleanBank({...bank,qs:[{...common,...bad}]})}catch{rejected=true}
    if(!rejected)throw Error('entrada inválida aceita')
   }
   installBank(readPack(packText(packed)));cert=byCode.get(bank.id)
   for(const q of cert.qs){
    run([q],'quiz')
    q.rows.forEach((row,i)=>row[2].forEach(k=>{
     const sel=document.querySelector('[data-change="fillBlank '+i+'"]')
     if(sel){sel.value=k;sel.dispatchEvent(new Event('change',{bubbles:true}))}
     else if(q.form==='order')placeStep(k)
     else if(q.form==='area')areaPick(k)
     else document.querySelector('input[name=g'+i+'][value="'+k+'"]').click()
    }))
    $('refTab1').click()
    if(!$('refPane0').hidden||$('refPane1').querySelector('img'))throw Error('painel '+q.form)
    $('refTab0').click();$('confirm').click()
    if(!session.ok)throw Error(q.form)
    run([q],'flash');$('refTab1').click();$('refTab0').click();$('reveal').click()
    if(!session.done||!$('refTab1'))throw Error('cartão '+q.form)
   }
   languages.ui='en-US';ui.refresh();run([cert.qs[0]],'quiz')
   return cert.qs.length
  })
  assert.equal(count,10);assert.deepEqual(errors,[])
  assert.equal(await p.innerText('#refTab0'),'Question')
  assert.equal(await p.innerText('#refTab1'),'Dados')
  console.log('OK · abas em 10 formatos, cartões, estudos de caso, editor compartilhado, v3 offline, celular e validações')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
