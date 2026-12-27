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
  // A entrada segue o Pioneiro por dois segundos. Inspecione o relógio
  // local do componente sem depender da taxa de quadros do computador.
  const animation=await p.evaluate(()=>{
   const el=document.querySelector('#rn-next')
   const frames=[0,1,1.5,1.9,2,3].map(seconds=>{
    el.elapsed=seconds
    el.paint(true)
    return [el.p,el.lights.getAttribute('opacity')!=='0',el.ship.getAttribute('transform'),el.waves[0].getAttribute('d')]
   })
   return frames
  })
  assert.deepEqual(animation.map(f=>f.slice(0,2)),[[0,false],[.5,false],[.75,false],[.95,true],[1,true],[1,true]])
  assert.notEqual(animation[0][2],animation[1][2])
  assert.notEqual(animation[4][2],animation[5][2])
  assert.notEqual(animation[4][3],animation[5][3])
  // Em coordenadas SVG, o produto vetorial positivo indica sentido horário.
  const flight=await p.locator('#rn-next').evaluate(el=>{
   const ship=el.querySelector('.pioneiro'),points=[]
   for(let i=0;i<=100;i++){
    el.elapsed=2+i/10
    el.paint(true)
    const transforms=ship.transform.baseVal
    const {e:x,f:y}=transforms.getItem(0).matrix
    const {a:dx,b:dy}=transforms.getItem(1).matrix
    points.push({x,y,dx,dy,front:el.dots[1].contains(ship)})
   }
   return points
  })
  assert.ok(flight.some(pt=>pt.front)&&flight.some(pt=>!pt.front))
  for(let i=1;i<flight.length;i++){
   const a=flight[i-1],b=flight[i]
   assert.ok(a.x*b.y-a.y*b.x>0)
   assert.equal(b.front,b.y>=0)
   assert.ok(a.dx*b.dx+a.dy*b.dy>.98)
   assert.ok(a.dx*(b.x-a.x)+a.dy*(b.y-a.y)>0)
  }
  const rocketColor=el=>{
   const color=(id,i)=>el.querySelectorAll('[id$="-'+id+'"] stop')[i].getAttribute('stop-color')
   const metal=color('metal',3)
   return color('hull',0)===metal&&color('fuel',2)===metal?metal:null
  }
  await click('motion')
  assert.equal(await p.locator('rn-medal:not([data-still])').count(),0)
  await click('motion')
  await click('replay next')
  assert.equal(await p.locator('#rn-next').evaluate(e=>e.p<1),true)
  for(const badge of ['launch','orbit','recovery','science','challenge']){
   await click('badge '+badge)
   assert.equal(await p.getAttribute('#rn-detail','data-symbol'),await p.getAttribute('#rn-'+badge,'data-symbol'))
   assert.equal(await p.locator('#rn-detail[data-intro] .wave').count(),12)
   const color=await p.locator('#rn-detail').evaluate(rocketColor)
   assert.ok(color)
   assert.equal(await p.locator('#rn-'+badge).evaluate(rocketColor),color)
  }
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
  assert.equal(await p.locator('.win #rn-result[data-intro] .wave').count(),12)
  assert.equal(await p.locator('.win #rn-result .pioneiro').count(),1)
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
    const icons=new Set([...document.querySelectorAll('.subject .orb')].map(el=>el.innerHTML))
    const art=document.querySelector('#rn-next')
    const valid=art?.querySelectorAll('.wave').length===12&&art.querySelector('.crest')?.childElementCount>0&&
     (cert.lessons||icons.size===rows)&&[...document.querySelectorAll('rn-medal')].every(m=>m.querySelectorAll('.pioneiro .burn').length===1)
    achievements.action('challenge')
    const {items,challenge}=session
    const size=Math.min(cert.scored.length,Math.min(10,Math.max(5,new Set(cert.scored.map(q=>q.tema)).size)))
    return valid&&rows===cert.topics.length&&items.length===size&&challenge===Math.ceil(size*.8)&&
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
  const colors=new Set()
  for(const level of [1,2,3,4]){
   await click('tier '+level)
   assert.equal(await p.locator('#rn-next[data-intro] .pioneiro').count(),1)
   const color=await p.locator('#rn-next').evaluate(rocketColor)
   assert.ok(color)
   colors.add(color)
   assert.equal(await p.locator('#rn-tier'+(level-1)).evaluate(rocketColor),color)
   assert.equal(await p.locator('#rn-next .wave').count(),12)
  }
  assert.equal(colors.size,4)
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
  await mobile.emulateMedia({reducedMotion:'reduce'})
  await mobile.waitForSelector('.rnMotion[aria-pressed=true]')
  await mobile.setViewportSize({width:320,height:820})
  await mobile.evaluate(()=>{languages.ui='en-US';cert=byCode.get('AZ-305');go('achievements');achievements.action('subject','0')})
  await mobile.waitForSelector('#rn-next[data-still]')
  assert.equal(await mobile.locator('#rn-next').evaluate(e=>e.p),1)
  assert.equal(await mobile.locator('.earnedTiers button').count(),4)
  assert.equal(await mobile.evaluate(()=>[...document.querySelectorAll('.earnedTiers .medal')].every(el=>
   el.getBoundingClientRect().bottom<=el.closest('button').getBoundingClientRect().bottom)),true)
  assert.equal(await mobile.locator('.rnReplay').first().getAttribute('aria-label'),'Replay achievement')
  assert.match(await mobile.innerText('#rn-acervo'),/Topic mastery/)
  assert.match(await mobile.innerText('.subjects'),/Diamond/)
  await assert.rejects(mobile.evaluate(()=>mergeDb({version:1,records:{},achievements:[['AZ-305',{won:['invalid']}]]})))
  assert.deepEqual(errors,[])
  console.log('Conquistas offline OK · '+count+' provas, importação, domínio em 24 h, medalhas, pausa, desafio, idiomas e backup.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
