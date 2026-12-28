const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({offline:true,locale:'pt-BR',reducedMotion:'reduce',viewport:{width:360,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL('entregas/web/index.html').href)
  await p.evaluate(()=>window.rocketNeuroReady)
  const included=await p.evaluate(()=>exams.map(exam=>{
   cert=exam
   rocket.atlas(0)
   const root=document.querySelector('#atlasView').shadowRoot
   const skills=[...root.querySelectorAll('.skill')]
   return skills.length===Math.min(7,cert.topics.length)&&skills.every((button,i)=>
    button.querySelector('.starOrbit text').textContent===String(i+1)&&
    button.querySelector('.subject').textContent===cert.topics[i]&&
    button.querySelector('small').textContent===(cert.scored.some(q=>q.tema===cert.topics[i])?'0%':'—'))
  }))
  assert(included.length&&included.every(Boolean))
  const sample=fs.readFileSync('testes/exemplos/EX-100.rocketneuro','utf8')
  // Uma prova com duas páginas e histórico anterior à mudança de 80% para 75%.
  await p.evaluate(async text=>{
   const bank=readPack(text),q=bank.qs[0],now=Date.now()
   const counts=[0,0,1,2,3,4,74,75,79,100]
   bank.qs=counts.flatMap((count,i)=>Array.from({length:i<6?4:100},(_,j)=>{
    const id='C'+(100*i+j+1),tema='Competência '+(i+1)
    if(j<count||i===1&&j===0){
     const hits=i===1?1:2
     db[bank.id+'/'+id]={tries:hits,attempts:hits,hits,updated:now,last:now,secureSince:now-day*(hits-1)}
    }
    return {...q,id,tema,text:id+' '+q.text}
   }))
   await persistBank(bank.id,readPack(packText(bank)))
   cert=byCode.get(bank.id)
   save()
   localStorage.setItem('rocketneuro.achievements.v1',JSON.stringify([[bank.id,{
    approved:true,changed:now,won:[],peaks:[[cert.topics[4],2],[cert.topics[7],2],[cert.topics[8],2]]
   }]]))
  },sample)
  await p.reload()
  await p.evaluate(()=>window.rocketNeuroReady)
  assert.deepEqual(await p.evaluate(()=>{
   const entry=achievements.entry(cert),levels=new Map(entry.peaks)
   return [entry.approved,entry.won,cert.topics.map(name=>levels.get(name)||0)]
  }),[true,[],[0,0,1,2,3,4,2,3,3,4]])
  await p.evaluate(()=>rocket.atlas(4))
  const stars=selector=>p.locator(selector+' .starOrbit').evaluateAll(els=>els.map(el=>[+el.textContent,+el.dataset.rank]))
  const check=async(expected,percent)=>{
   await p.waitForSelector('.terrain.ready')
   assert.deepEqual(await stars('.pinpoint'),expected)
   assert.deepEqual(await stars('.skills'),expected)
   assert.deepEqual(await p.locator('.skill small').allTextContents(),percent)
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
  await check([[1,0],[2,1],[3,2],[4,3],[5,4],[6,5],[7,3]],['0%','0%','25%','50%','75%','100%','74%'])
  assert.equal(await p.innerText('.placetitle small'),'Ouro · 75%')
  const strip=p.locator('.strip .solo')
  assert.equal(await strip.locator('.planetFlag').count(),1)
  assert.equal(await strip.locator('small b').textContent(),'79%')
  assert.equal(await strip.locator('.planet').evaluate(el=>getComputedStyle(el).getPropertyValue('--fill')),'79%')
  assert.equal(await strip.locator('.target small').textContent(),'Treino livre')
  assert.equal(await strip.locator('.cruiser').evaluate(el=>el.getAnimations()[0].playState),'paused')
  assert(await p.locator('[data-act=spin] svg').isVisible())
  await p.click('[data-act="page:1"]')
  await check([[8,4],[9,4],[10,5]],['75%','79%','100%'])
  await p.click('.skill[data-act="skill:9"]')
  assert.equal(await p.innerText('.placetitle strong'),'10. Competência 10')
  // Depois de um erro o Atlas mostra prata, mas a medalha de ouro continua salva.
  await p.evaluate(()=>{
   run([cert.scored.find(q=>q.tema===cert.topics[7])],'quiz')
   record(false,false)
   rocket.atlas(7)
  })
  assert.equal(await p.innerText('.placetitle small'),'Prata · 74%')
  await p.reload()
  await p.evaluate(async()=>{await window.rocketNeuroReady;go('achievements')})
  const medal=p.locator('[data-click="achievement subject 7"]')
  assert.equal(await medal.locator('.tier').innerText(),'Ouro')
  assert.equal(await medal.locator('b').innerText(),'74%')
  assert.deepEqual(errors,[])
  console.log('Estrelas numeradas OK · seis estágios, 360 px, paginação, histórico e medalha permanente.')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
