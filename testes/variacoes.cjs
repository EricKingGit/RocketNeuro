// Testa os três lotes autorais no mesmo perfil, inclusive IDs iguais em provas diferentes.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({locale:'pt-BR',offline:true,viewport:{width:375,height:812}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('entregas/web/index.html').href)
  await p.evaluate(()=>window.rocketNeuroReady)
  for(const code of ['AZ-104','AI-103','AB-100']){
   if(code==='AZ-104'){
    await p.evaluate(()=>{pickExam(exams.indexOf(byCode.get('AZ-104')));catalog()})
    await p.fill('#term','Malha Sul')
    assert.deepEqual(await p.evaluate(()=>viewList.map(q=>q.id)),['R1','R2','R3','R4','R5'])
   }
   await p.evaluate(code=>{pickExam(exams.indexOf(byCode.get(code)));setup()},code)
   await p.selectOption('#source','R')
   await p.selectOption('#status','case')
   assert.equal(await p.innerText('#available'),'100 disponíveis')
   await p.selectOption('#mode','mock')
   await p.selectOption('#size','50')
   await p.click('#start')
   assert(await p.evaluate(()=>session.items.length===50&&session.items.every(q=>q.bank==='R'&&q.exhibitSet)))
   const checked=await p.evaluate(()=>{
    const items=cert.qs.filter(q=>q.bank==='R')
    const keys=()=>JSON.stringify(items.map(q=>[q.uid,q.rows.map(r=>r[2])]))
    const before=keys(),pt=items.map(q=>[q.text,q.meaning])
    for(const lang of ['en-US','pt-BR']){
     languages.questions=languages.help=lang
     localizeCatalog()
     if(keys()!==before)throw Error('Gabarito alterado')
     for(const [i,q] of items.entries()){
      if((q.text===pt[i][0])!==(lang==='pt-BR')||(q.meaning===pt[i][1])!==(lang==='pt-BR'))throw Error('Idioma '+q.uid)
      if(!q.text.includes(q.clues[0][1])||!JSON.parse(trailSource([{q}]))[0].scenario?.length)throw Error('Referência '+q.uid)
      run([q],'quiz')
      if(!document.querySelector('#refTab2')||document.querySelector('.bridge'))throw Error('Abas '+q.uid)
      for(const tab of document.querySelectorAll('#refTabs button')){
       tab.click()
       const panel=$(tab.getAttribute('aria-controls'))
       if(panel.hidden||!panel.textContent.trim()||document.body.scrollWidth>innerWidth+1)throw Error(q.uid+' '+tab.id)
      }
     }
    }
    run([items[0]],'quiz')
    if(seen(items[0]))throw Error('Colisão de histórico '+items[0].uid)
    session.answers=items[0].rows.map(r=>[...r[2]])
    confirmPick(false)
    return session.ok&&items[0].uid
   })
   assert.equal(checked,code+'/R1')
   console.log(code,'100 questões com abas nos dois idiomas e simulado filtrado')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
