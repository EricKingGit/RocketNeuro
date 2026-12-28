const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.RN_TEST_BROWSER||'msedge',headless:true})
 try{
  const page=await browser.newPage({locale:'pt-BR',offline:true,viewport:{width:1440,height:980}})
  page.setDefaultTimeout(6500)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,360))})
  await page.goto(pathToFileURL('entregas/web/index.html').href)
  await page.evaluate(()=>window.rocketNeuroReady)
  const atlas=a=>page.locator('[data-act="'+a+'"]:visible').first().click()
  const click=a=>page.locator('[data-click="'+a+'"]:visible').first().click()
  const answer=()=>page.evaluate(()=>{
   const s=session
   for(let i=0;i<s.items.length;i++){
    simulado.action('jump',i)
    const q=s.q
    if(document.querySelector('mark,.bridge,.yes,.no,.rnFilled'))throw Error('Gabarito antecipado '+q.uid)
    q.rows.forEach(([,opts,keys],j)=>keys.forEach(k=>{
     if(i===0&&j===0&&k===keys[0]&&q.form!=='order')k=opts.findIndex((_,x)=>!keys.includes(x))
     const sel=document.querySelector('[data-change="fillBlank '+j+'"]')
     if(sel){sel.value=k;sel.dispatchEvent(new Event('change',{bubbles:true}))}
     else if(q.form==='order')document.querySelector('[data-click="placeStep '+k+'"]').click()
     else if(q.form==='area')document.querySelector('[data-click="areaPick '+k+'"]').click()
     else document.querySelector('input[name=g'+j+'][value="'+k+'"]').click()
    }))
    if(i===1)$('unsure').click()
    if(i===2)$('flag').click()
    if($('refTab1')){$('refTab1').click();$('refTab0').click()}
    if(!document.querySelector('#simRail [aria-current].filled'))throw Error('Incompleta '+q.uid)
   }
   return {miss:s.items[0].form==='order'?0:1,ids:s.items.map(q=>q.uid)}
  })
  await atlas('galaxy:0');await atlas('path:2');await atlas('planet:1')
  await atlas('planetSetup')
  assert.notEqual(await page.inputValue('#theme'),'')
  assert(!await page.isVisible('#mockSettings'))
  await page.selectOption('#mode','mock')
  assert(await page.isDisabled('#balance'))
  await page.selectOption('#theme','')
  assert(await page.isChecked('#balance'))
  await page.selectOption('#size','50')
  assert.equal(await page.locator('.mixLabels b').allTextContents().then(x=>x.join(',')),'6,6,27,7,4')
  await page.evaluate(()=>rocket.atlas(2));await atlas('scope:all');await atlas('planetMock')
  await click('sim submit');await page.click('#popup [data-click="sim jump 0"]')
  await page.click('#flag');await page.click('#unsure')
  await click('sim pause');await atlas('planetMock')
  assert(await page.isChecked('#unsure'))
  assert.equal(await page.getAttribute('#flag','aria-pressed'),'true')
  await page.click('#unsure')
  const first=await answer()
  assert.equal(first.ids.length,50)
  assert.equal(await page.evaluate(()=>Object.keys(db).length),0)
  await click('sim submit');await click('sim end')
  assert.deepEqual(await page.evaluate(()=>[Object.keys(db).length,cert.scored.filter(weak).length,cert.scored.filter(pin).length]),[50,2,0])
  await click('sim detail 0');await click('sim report')
  await click('sim achievements');await click('go review');await click('sim report')
  await click('sim home');await click('sim quick')
  assert.equal(await page.evaluate(()=>session.items.filter(seen).length),0)
  await page.reload();await page.evaluate(()=>window.rocketNeuroReady)
  assert.equal(await page.evaluate(()=>byCode.get('AZ-400').scored.filter(seen).length),50)
  const counts=await page.evaluate(()=>exams.map(e=>[e.id,e.scored.length]))
  for(const [id,n] of counts){
   await page.evaluate(id=>pickExam(exams.indexOf(byCode.get(id))),id)
   await click('sim quick')
   assert.deepEqual(await page.evaluate(()=>[session.items.length,new Set(session.items).size,session.items.some(q=>q.amb)]),[Math.min(50,n),Math.min(50,n),false])
   await click('sim pause');await click('setup')
   await page.selectOption('#mode','mock');await page.selectOption('#size','9999')
   await page.click('#timed')
   await page.click('#start');await click('sim replace')
   assert.equal(await page.locator('#simClock').count(),0)
   const before=await page.evaluate(()=>sum(cert.scored,'attempts'))
   const r=await answer()
   assert.equal(r.ids.length,n)
   assert.equal(await page.evaluate(()=>sum(cert.scored,'attempts')),before)
   await click('sim submit');await click('sim end')
   assert.equal(await page.evaluate(()=>sum(cert.scored,'attempts')),before+n)
   assert.equal(await page.evaluate(()=>cert.scored.filter(weak).length),r.miss+1)
   assert.equal(await page.locator('.simReport .hero h2').innerText().then(t=>parseInt(t)),n-r.miss)
   await click('sim detail 1');await click('sim report')
   await click('sim retry');assert.equal(await page.evaluate(()=>session.items.length),r.miss+1)
   console.log(id,n,'questões com nota')
  }
  await page.setViewportSize({width:375,height:812})
  await page.evaluate(()=>{pickExam(exams.indexOf(byCode.get('AZ-400')));rocket.atlas(2)})
  await atlas('scope:all');await atlas('planetSetup')
  await page.selectOption('#mode','mock');await page.selectOption('#size','5')
  await page.selectOption('#status','case');await page.click('#start')
  assert.equal(await page.evaluate(()=>session.items.length),5)
  for(const t of [1,2,0]){
   await page.click('#refTab'+t)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  }
  await page.evaluate(()=>{
   const pt=cert.qs.slice(20).map(q=>q.text)
   languages.ui=languages.questions=languages.help='en-US'
   localizeCatalog();ui.refresh();paint()
   for(const [i,q] of cert.qs.slice(20).entries()){
    if(q.text===pt[i]||!q.text.includes(q.clues[0][1]))throw Error('Translation '+q.id)
   }
  })
  assert.equal(await page.innerText('#refTab1'),'Scenario')
  assert.match(await page.innerText('#simRail'),/Mock exam/i)
  await click('sim pause')
  for(const [id,n] of counts){
   await page.evaluate(id=>{pickExam(exams.indexOf(byCode.get(id)));rocket.atlas(0)},id)
   await atlas('scope:all')
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id)
   const target=page.locator('[data-act=planetMock]')
   if(id!=='AZ-400')assert((await target.innerText()).includes(String(Math.min(n,50))),id)
   if(id==='AZ-400')await page.locator('.practice').screenshot({path:'work/az400-mobile-en.png'})
  }
  await page.setViewportSize({width:1440,height:1040})
  await page.evaluate(()=>{
   languages.ui=languages.questions=languages.help='pt-BR'
   localizeCatalog();ui.refresh()
   pickExam(exams.indexOf(byCode.get('AZ-400')));rocket.atlas(0)
  })
  await atlas('scope:all')
  await page.locator('.practice').screenshot({path:'work/az400-painel.png'})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
