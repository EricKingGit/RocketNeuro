const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const errors=[]
  const open=async()=>{
   const page=await browser.newPage({locale:'pt-BR',offline:true})
   page.on('pageerror',err=>errors.push(err.message))
   page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
   page.setDefaultTimeout(5000)
   await page.goto(pathToFileURL('entregas/web/index.html').href)
   await page.evaluate(()=>window.rocketNeuroReady)
   return page
  }
  const p=await open()
  const click=a=>p.locator('[data-click="achievement '+a+'"]').first().click()
  await p.click('#nav .awardsLink')
  await click('list')
  const count=await p.evaluate(()=>exams.length)
  assert.equal(await p.locator('.passport').count(),count)
  const index=await p.evaluate(()=>exams.indexOf(byCode.get('AZ-104')))
  await click('flag '+index)
  await click('open '+index)
  assert.equal(await p.innerText('.banner strong'),'0%')
  assert.equal(await p.locator('.shelf .locked').count(),5)
  await click('offer')
  await click('challenge')
  assert.deepEqual(await p.evaluate(()=>[session.challenge,session.items.length,new Set(session.items.map(q=>q.tema)).size]),[4,5,5])
  const answer=doubt=>p.evaluate(flag=>{
   session.answers=session.q.rows.map(r=>r[2].slice())
   confirmPick(flag);confirmPick(flag);advance()
  },doubt)
  await answer(false)
  await p.locator('.rnToolbar [data-click="rocket.pause"]').click()
  assert.match(await p.innerText('.detail'),/Continuar desafio/)
  await click('challenge')
  assert.equal(await p.evaluate(()=>session.total),1)
  for(let i=0;i<4;i++)await answer(i<2)
  assert.match(await p.innerText('#rn-acervo'),/Continue praticando/)
  assert.equal(await p.evaluate(()=>achievements.trophy(cert)),false)
  await click('challenge')
  for(let i=0;i<5;i++)await answer(i===1)
  assert.equal(await p.locator('.win .medal').count(),1)
  await p.click('#nav .awardsLink')
  await click('flag '+index)
  await p.reload();await p.evaluate(()=>window.rocketNeuroReady)
  assert.deepEqual(await p.evaluate(()=>[cert.id,achievements.entry(cert).approved,achievements.trophy(cert)]),['AZ-104',false,true])
  await p.click('#nav .awardsLink')
  await click('flag '+index)
  // Acertos repetidos na mesma questão recuperada valem uma única vez.
  const specials=await p.evaluate(()=>{
   const recover=q=>{run([q],'quiz');record(false,false);run([q],'quiz');record(true,false)}
   const pool=cert.scored.slice(0,5)
   for(let i=0;i<5;i++)recover(pool[0])
   const duplicate=achievements.entry(cert).won.includes('recovery')
   pool.slice(1).forEach(recover)
   for(const lesson of az104.lessons.slice(0,3)){
    const work=labWork[lesson.id]=newLab(lesson)
    work.rows.forEach((r,i)=>{
     r.v=lesson.steps[i].fields.map(f=>String(f.answer));r.checked=true;r.tries++
    })
   }
   go('achievements')
   return [duplicate,achievements.entry(cert).won.slice().sort()]
  })
  assert.deepEqual(specials,[false,['challenge','launch','orbit','recovery','science']])
  const sample=fs.readFileSync('entregas/Formatos.rocketneuro','utf8')
  const pools=await p.evaluate(text=>{
   const bank=readPack(text)
   installBank(bank)
   return exams.map(exam=>{
    cert=exam;go('achievements')
    const rows=document.querySelectorAll('.subject').length
    achievements.action('challenge')
    const {items,challenge}=session
    const size=Math.min(cert.scored.length,Math.min(10,Math.max(5,new Set(cert.scored.map(q=>q.tema)).size)))
    return rows===cert.topics.length&&items.length===size&&challenge===Math.ceil(size*.8)&&
     items.every(q=>cert.scored.includes(q))&&new Set(items).size===size&&achievements.trophy(cert)===(exam.id==='AZ-104')
   })
  },sample)
  assert.deepEqual(pools,Array(count+1).fill(true))
  // A questão antiga tem somente a data do último acerto. Um cartão não muda o seu intervalo.
  const elapsed=await p.evaluate(()=>{
   cert=byCode.get('AZ-305')
   const q=cert.scored[0],start=Date.now(),values=[]
   let clock=start
   Date.now=()=>clock
   mergeDb({version:1,records:{[q.uid]:{tries:1,attempts:1,hits:1,updated:start,last:start}}})
   const check=()=>values.push(achievements.mastery([q]))
   function attempt(ok,flag=false,mode='quiz'){
    run([q],mode);record(ok,flag);check()
   }
   check();clock+=day-1;attempt(true)
   clock++;attempt(true);attempt(false,false,'flash')
   attempt(true,true);clock+=day;attempt(true);clock+=day;attempt(true)
   attempt(false);clock+=day;attempt(true)
   clock+=day;attempt(true)
   return values
  })
  assert.deepEqual(elapsed,['0%','0%','100%','100%','0%','0%','100%','0%','0%','100%'])
  const tiers=await p.evaluate(()=>{
   const qs=cert.scored.filter(q=>q.tema===cert.scored[0].tema)
   const levels=[]
   for(const q of qs){
    run([q],'quiz');record(true,false)
    const before=Date.now();Date.now=()=>before+day
    run([q],'quiz');record(true,false)
    levels.push(new Map(achievements.entry(cert).peaks).get(q.tema))
   }
   run([qs[0]],'quiz');record(false,false)
   go('achievements')
   return [levels,new Map(achievements.entry(cert).peaks).get(qs[0].tema),achievements.mastery(qs)]
  })
  assert.equal(tiers[1],4);assert.notEqual(tiers[2],'100%')
  assert.deepEqual(tiers[0],tiers[0].map((_,i)=>[.25,.5,.8,1].filter(x=>i+1>=x*tiers[0].length).length||undefined))
  await click('help')
  assert.match(await p.innerText('.panels'),/24 horas/)
  await click('subject 0')
  await click('practice')
  assert.equal(await p.evaluate(()=>session.items.every(q=>q.tema===cert.topics[0])),true)
  const dl=p.waitForEvent('download')
  await p.evaluate(()=>exportDb())
  const copy=JSON.parse(fs.readFileSync(await (await dl).path(),'utf8'))
  const mobile=await open()
  await mobile.evaluate(data=>{
   mergeDb(data);cert=byCode.get('AZ-104');go('achievements')
  },copy)
  assert.equal(await mobile.locator('#rnEmblem').count(),1)
  assert.equal(await mobile.getAttribute('.banner .declared','aria-pressed'),'true')
  for(const width of [320,390,768,951,1024,1180,1280]){
   await mobile.setViewportSize({width,height:820})
   for(const tab of ['home','list']){
    await mobile.evaluate(a=>achievements.action(a),tab)
    assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
     [...document.querySelectorAll('.passport,.banner button,.shelf button,.subject')].every(x=>x.getBoundingClientRect().right<=innerWidth)),true,'layout '+tab+' '+width)
   }
  }
  await mobile.evaluate(()=>{languages.ui='en-US';cert=byCode.get('AZ-305');go('achievements')})
  assert.match(await mobile.innerText('#rn-acervo'),/Topic mastery/)
  assert.match(await mobile.innerText('.subjects'),/Diamond/)
  await assert.rejects(mobile.evaluate(()=>mergeDb({version:1,records:{},achievements:[['AZ-305',{won:['invalid']}]]})))
  assert.deepEqual(errors,[])
  console.log('Conquistas offline OK · '+count+' provas, importação, domínio em 24 h, medalhas, pausa, desafio, idiomas e backup.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
