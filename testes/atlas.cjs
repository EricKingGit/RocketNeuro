const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const page=await browser.newPage({locale:'pt-BR',viewport:{width:1280,height:900},offline:true})
  const errors=[]
  page.setDefaultTimeout(7000)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
  const act=a=>page.locator(`[data-act="${a}"]`).first().click()
  const checkSky=async kind=>{
   const layer=page.locator('.'+kind+' > canvas.flybys')
   assert.equal(await layer.count(),1)
   assert.equal(await page.locator('.comet').count(),0)
   assert(await layer.evaluate(c=>c.clientWidth===c.parentElement.clientWidth&&
    c.clientHeight>c.parentElement.clientHeight*.6&&getComputedStyle(c).pointerEvents==='none'))
   if(kind==='system'||kind==='surface'){
    const ship=page.locator('.strip .cruiser img')
    await ship.evaluate(el=>el.decode())
    assert.equal(await ship.evaluate(el=>el.naturalWidth),420)
   }
   const original=await layer.elementHandle()
   const nursery=page.locator('.sector > canvas.nursery')
   assert.equal(await nursery.count(),kind==='sector'?1:0)
   if(kind==='sector'){
    await nursery.evaluate(c=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    assert(await nursery.evaluate(c=>c.width===c.clientWidth&&c.height===c.clientHeight&&
     getComputedStyle(c).pointerEvents==='none'&&!c.parentElement.querySelector('.arm')))
   }
   const motion=()=>layer.evaluate(c=>c.getRootNode().host.dataset.motion)
   const initial=await motion()
   await act('motion')
   assert.notEqual(await motion(),initial)
   if(kind==='system'||kind==='surface'){
    const flight=await page.locator('.cruiser').evaluate(async ship=>{
     const anim=ship.getAnimations()[0]
     await anim.ready
     const t=anim.currentTime
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     return [anim.effect.getTiming().duration,anim.playState,anim.currentTime===t]
    })
    assert.deepEqual(flight,[16000,initial==='on'?'paused':'running',initial==='on'])
   }
   if(kind==='sector'&&initial==='on'){
    // A pausa também congela as rotas e o fundo, inclusive ao mover o ponteiro.
    const pixels=()=>nursery.evaluate(c=>c.toDataURL())
    const paused=await pixels()
    await nursery.evaluate(c=>c.parentElement.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:100,clientY:150})))
    await page.waitForTimeout(120)
    assert.ok(await pixels()===paused)
   }
   await act('motion')
   assert.equal(await motion(),initial)
   if(kind==='surface'){
    await act('spin')
    assert.equal(await motion(),'on')
    await act('spin')
   }
   assert(await original.evaluate(c=>c.isConnected))
   await original.dispose()
  }
  await page.goto(pathToFileURL('entregas/web/index.html').href)
  await page.evaluate(()=>window.rocketNeuroReady)
  await page.evaluate(()=>{pickExam(2);rocket.atlas(3)})
  await page.waitForSelector('.terrain.ready')
  await act('galaxies')
  assert.equal(await page.locator('.galaxies .gal').count(),3)
  await checkSky('galaxies')
  await act('galaxy:0')
  await checkSky('sector')
  await act('newer')
  assert.equal(await page.locator('.sector .node').count(),3)
  await act('older')
  await act('map:tests')
  await checkSky('sector')
  await act('map:systems')
  await act('path:0')
  await checkSky('system')
  await act('planet:1')
  await page.waitForSelector('.terrain.ready')
  await checkSky('surface')
  assert.equal(await page.evaluate(()=>cert.id),'AZ-305')
  await act('skill:0')
  await act('runQ')
  await page.evaluate(()=>{
   if(!session.options)showOptions()
   session.answers=session.q.rows.map(r=>r[2])
   confirmPick(false)
  })
  await page.waitForSelector('.rnPrize')
  await page.locator('.rnToolbar .rnRound').click()
  assert.equal(await page.locator('.skill.won').count(),1)
  await page.reload()
  await page.evaluate(async()=>{await window.rocketNeuroReady;rocket.atlas()})
  await page.waitForSelector('.terrain.ready')
  assert.equal(await page.locator('.skill.won').count(),1)
  await page.setViewportSize({width:375,height:812})
  for(const id of [1,2]){
   await act('galaxies')
   await act('galaxy:'+id)
   await checkSky('sector')
   assert(await page.locator('.sector .node:only-child').evaluate(n=>Math.abs(n.offsetLeft-n.offsetParent.clientWidth/2)<1))
  }
  for(const id of ['AZ-305','AZ-400','AZ-401','SFPC','GH-900']){
   await page.click('#nav [data-click=searchAtlas]')
   await page.fill('#findAtlas',id)
   const result=page.locator('#modal .rnList button:visible')
   assert.equal(await result.count(),1)
   await result.click()
   await page.waitForSelector('.terrain.ready')
   assert.equal(await page.evaluate(()=>cert.id),id)
   const [count,link]=await page.evaluate(()=>[cert.topics.length,cert.links[0][1]])
   assert.equal(await page.locator('.skill').count(),count)
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
   await act('material')
   assert(await page.locator(`a[href="${link}"]`).count())
   assert.deepEqual(await page.evaluate(()=>{
    labs()
    const exercises=localCourses()
    return [exercises.length,exercises[0].steps.length]
   }),[1,2])
   await page.evaluate(()=>rocket.atlas())
  }
  // Todas as rotas, incluindo as provas compartilhadas entre dois objetivos.
  const paths=[['AZ-104','AZ-305'],['AI-103','AB-100'],['AZ-104','AZ-400'],['AZ-401'],['AZ-104'],['AI-103'],['SFPC'],['GH-900']]
  for(const [i,ids] of paths.entries()){
   await page.evaluate(i=>rocket.atlasUI.openRoute(i<6?0:i-5,i<6?i:0),i)
   const strip=page.locator('.strip')
   assert.deepEqual(await strip.locator('[data-act^="leg:"] strong').allTextContents(),ids)
   assert.deepEqual(await strip.locator('small b').allTextContents(),await page.evaluate(ids=>
    ids.map(id=>achievements.mastery(byCode.get(id).scored)),ids))
   assert(await strip.evaluate(el=>{
    const area=el.getBoundingClientRect()
    let left=area.left
    return [...el.querySelectorAll('button')].every(btn=>{
     const box=btn.getBoundingClientRect(),ok=box.left>=left&&box.right<=area.right&&box.top-area.top>33
     left=box.right
     return ok
    })
   }))
   await act('leg:'+(ids.length-1))
   await page.waitForSelector('.terrain.ready')
   assert.equal(await strip.locator('[aria-pressed=true] strong').textContent(),ids.at(-1))
   assert.equal(await page.evaluate(()=>cert.id),ids.at(-1))
  }
  await page.locator('.strip .target').click()
  assert.match(await page.innerText('#modal'),/GitHub Foundations/)
  assert.deepEqual(errors,[])
  console.log('Atlas offline OK · 3 galáxias, rota AZ-305, conquista, busca, 5 mapas, material e laboratórios.')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
