const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')

;(async()=>{
 const b=await chromium.launch({channel:process.env.RN_TEST_BROWSER||'msedge',headless:true})
 try{
  const p=await b.newPage({offline:true,locale:'pt-BR',viewport:{width:360,height:800}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('entregas/web/index.html').href)
  await p.evaluate(()=>window.rocketNeuroReady)
  const counts=await p.evaluate(()=>{
   const counts=[]
   for(const lang of ['pt-BR','en-US']){
    languages.help=lang
    localizeCatalog()
    const seen=new Set()
    for(const e of exams){
     const exercises=new Set(e.lessons?.map(l=>l[2]))
     for(const q of e.qs){
      const memo=q.memo
      if(!memo?.trim()||memo.includes('\\n')||seen.has(memo)||memo.length>350||
         exercises.has(memo)||[q.meaning,q.result,q.take].includes(memo))throw Error(q.uid)
      seen.add(memo)
      const box=document.createElement('div')
      box.innerHTML=memoryBox(q)
      if(box.querySelector('.memoText')?.textContent!==memo.replaceAll('`',''))throw Error('render '+q.uid)
     }
    }
    counts.push(seen.size)
   }
   languages.help='pt-BR'
   languages.questions='en-US'
   localizeCatalog()
   return counts
  })
  assert.deepEqual(counts,[822,822])
  for(const [id,term] of [['D11','needs: [build, test]'],['D17','Key Vault'],['B40','<break time="500ms"/>'],['T48','user.department']]){
   await p.evaluate(id=>{
    cert=exams.find(e=>e.qs.some(q=>q.id===id))
    run([cert.qs.find(q=>q.id===id)],'flash')
   },id)
   assert.equal(await p.locator('.memoText').count(),0)
   await p.click('#reveal')
   const box=p.locator('.memory')
   assert.ok((await box.innerText()).includes(term),id)
   assert.equal(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,id)
   if(id==='D11'||id==='D17')await box.screenshot({path:'work/memo-'+id+'.png'})
  }
  const report=await p.evaluate(()=>{
   const simple={id:'C1',text:'Quem aprova?',options:['Analista','Gestor'],correct:[1],clues:['aprova']}
   const check=q=>cleanQuestion({id:'C1',...q})
   const imp=fields=>check(readRowsJSON(JSON.stringify([{...simple,...fields}]))[0])
   const formatted=imp({memo:'aprova → gestor',comparison:'O analista solicita.',example:'`<teste>`'})
   const bank={id:'MEMO-01',titulo:'Amostra',revision:1,nextId:2,qs:[formatted]}
   const csv=importRows(csvRows(csvTemplate))[0]
   const html=importRows(htmlRows('<table><tr><th>Enunciado</th><th>A</th><th>B</th><th>Gabarito</th><th>Para lembrar</th><th>Comparação</th></tr><tr><td>Pergunta</td><td>A</td><td>B</td><td>A</td><td>Linha 1<br>Linha 2</td><td>Linha 3</td></tr></table>'))[0]
   const code=check({text:'Complete',form:'code',code:'itens | {{filtro}} valor',rows:[['{{filtro}}',['where','project'],[0]]]})
   const order=check({text:'Em ordem',form:'order',options:['Salvar','Abrir','Excluir'],correct:[1,0]})
   const decision=check({text:'Pode gravar?',intro:'Acesso de leitura.',form:'decision',correct:[1]})
   const matrix=check({text:'Cores',form:'matrix',rows:[['A',['Verde','Azul'],[1]],['B',['Verde','Azul'],[0]]]})
   const gap=check({text:'Complete',form:'dropdown',rows:[['O céu é ___.',['azul','verde'],[0]]]})
   let rejected=false
   try{imp({memo:'a'.repeat(990),example:'b'.repeat(10)})}catch{rejected=true}
   const local=localQuestions('Question 1\nQuem aprova?\nA. Analista\nB. Gestor\nAnswer: B').found[0].item
   const block=document.createElement('div')
   block.innerHTML=memoryBox(imp({tip:'`<img src=x>` <script>abc</script>'}))
   return {csv:csv.memo,html:html.memo,round:readPack(packText(bank)).qs[0].memo,untouched:check(simple).memo,
    computed:[simple,code,order,decision,matrix,gap,local].map(q=>localMemo(customItem(check(q)))),
    escaped:!block.querySelector('img,script')&&block.querySelector('code').innerText==='<img src=x>',
    rejected,prompts:['extract','create'].every(mode=>aiBrief(mode,1,'pt-BR','').includes('alternativa plausível'))}
  })
  assert.match(report.csv,/Sign off.*\nSolicitar.*\nO cliente/)
  assert.equal(report.html,'Linha 1\nLinha 2\nLinha 3')
  assert.equal(report.round,'aprova → gestor\nO analista solicita.\n`<teste>`')
  assert.equal(report.untouched,'')
  assert.deepEqual(report.computed,['aprova → Gestor','`itens | where valor`','Abrir → Salvar','Acesso de leitura.\nPode gravar? → Não','A → Azul\nB → Verde','O céu é azul.','Quem aprova? → Gestor'])
  assert.ok(report.escaped&&report.rejected&&report.prompts)
  assert.deepEqual(errors,[])
  console.log('OK · 822 lembretes em dois idiomas, flashcards no celular, campos opcionais, importação local, instruções de IA e conteúdo seguro')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
