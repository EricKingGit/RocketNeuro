
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process')
const local=process.argv.includes('--local'),replay=process.argv.includes('--replay')
const dir='output/playwright/visao',url='https://estudo.rocketneuro.invalid/RocketNeuro.html'
const task='Crie um bucket S3 privado chamado rn-backup-dados em São Paulo (sa-east-1). Mantenha o bloqueio público e habilite o versionamento. No desafio use rn-auditoria-logs em Oregon (us-west-2).'
const mock=[
 {title:'Serviços',fields:[],action:{label:'Amazon S3',box:[65,354,478,460]}},
 {title:'Lista',fields:[{type:'input',label:'Bucket name',box:[50,315,500,367]}],action:{label:'Create bucket',box:[787,221,963,278]}},
 {title:'Formulário',fields:[
 {type:'input',label:'Bucket name',box:[514,356,929,413],expected:'rn-backup-dados',challenge:'rn-auditoria-logs'},
 {type:'select',label:'AWS Region',box:[65,356,479,413],initial:'US East',expected:'São Paulo',challenge:'Oregon'},
 {type:'toggle',label:'Block all public access',box:[65,588,88,618],initial:'Sim',expected:'Sim',challenge:'Não'},
 {type:'radio',label:'Bucket Versioning',box:[65,795,300,825],initial:'Disable',options:['Disable','Enable'],expected:'Enable',challenge:'Disable'}
 ],action:{label:'Create bucket',box:[780,901,960,960]}},
 {title:'Resultado',fields:[],action:{label:'Concluir laboratório',box:[698,839,961,902]}}
]
function ask(m){
 return new Promise((resolve,reject)=>{
  const child=spawn('work/VisaoLocal.exe',[],{windowsHide:true})
  let result='',err=''
  child.stdout.setEncoding('utf8');child.stdout.on('data',d=>result+=d);child.stderr.on('data',d=>err+=d)
  child.on('error',reject);child.on('close',n=>n?reject(Error(err)):resolve(result))
  child.stdin.end(['qwen3-vl:8b-instruct',m.instructions,m.source].map(t=>Buffer.from(t).toString('base64')).join('\n')+'\n'+m.image+'\n')
 })
}
;(async()=>{
 fs.mkdirSync(dir,{recursive:true})
 const browser=await chromium.launch({channel:'msedge',headless:true})
 const p=await browser.newPage({viewport:{width:1440,height:900},locale:'pt-BR'}),errors=[],calls=[]
 p.setDefaultTimeout(5200)
 p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,350));errors.push(e.message)})
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({path:path.resolve('entregas/web/index.html'),contentType:'text/html'}):r.abort())
 await p.exposeFunction('handleVision',async m=>{
  calls.push(m.action)
  if(m.action==='connect'){
   assert.equal(m.provider,'ollama');assert.equal(m.purpose,'screenshots');assert.equal(m.model,'qwen3-vl:8b-instruct');assert.equal(m.count,'4');return 'ok'
  }
  if(m.action==='end')return ''
  assert.equal(m.action,'vision')
  const {screen:n,task:goal}=JSON.parse(m.source)
  assert.equal(goal,task);assert.equal(m.instructions.length<4800,true)
  assert(m.image.startsWith('iVBOR'))
  const file=dir+'/detected-'+n+'.json'
  const result=local?await ask(m):replay?fs.readFileSync(file,'utf8'):JSON.stringify(mock[n-1])
  if(local)fs.writeFileSync(file,result)
  const r=JSON.parse(result)
  console.log(n,r.title,r.action?.label,r.action?.box,r.fields?.map(f=>f.label))
  return result
 })
 await p.addInitScript(()=>{
  let receive
  window.chrome.webview={addEventListener:(key,fn)=>receive=fn,postMessage:async m=>{
   try{const value=await window.handleVision(m);if(m.action!=='end')receive({data:{task:m.task,value}})}
   catch(e){receive({data:{task:m.task,error:e.message}})}
  }}
 })
 const cmd=id=>p.locator('#studio [data-cmd="'+id+'"]').first().click()
 const shot=name=>p.screenshot({path:dir+'/'+name+'.png'})
 const action=id=>p.click('#scene [data-action="'+id+'"]')
 const create=async method=>{await p.click('#makeLab');await p.click('[data-click="'+method+'"]')}
 const pick=async()=>p.evaluate(()=>{pickExam(exams.indexOf(byCode.get('SFPC')));labs()})
 try{
  await p.goto(url);await p.evaluate(()=>window.rocketNeuroReady);await pick()
  await create('studio')
  await cmd('file');await cmd('restore');await cmd('confirm');await cmd('test')
  const files=[]
  async function capture(n){
   const filename=dir+'/screen-'+n+'.png'
   await p.locator('#scene').screenshot({path:filename});files.push(filename)
  }
  await capture(1);await action('service');await capture(2);await action('new');await capture(3)
  await p.selectOption('#scene select',{index:2});await p.fill('#scene input[type=text]','rn-backup-dados')
  await p.check('#scene [value=Enable]');await action('save');await capture(4)
  await cmd('return');await cmd('leave');await create('studio prints')
  await p.fill('#shotTitle','S3 · Backup privado por capturas')
  await p.fill('#shotGoal',task);await p.setInputFiles('#addShots',files)
  await p.waitForSelector('#shotList .shotRow:nth-child(4)')
  await cmd('raise:1');await cmd('lower:0')
  assert.match(await p.innerText('.shotRow:first-child'),/screen-1/)
  assert(!calls.includes('vision'));await shot('preparar')
  await p.click('#shotNext')
  await p.waitForSelector('#inspectShots:not([hidden]),#visionStatus.danger',{timeout:local?600000:10000})
  assert.equal(await p.innerText('#visionStatus'),'')
  assert.deepEqual(calls.filter(k=>k!=='end'),['connect','vision','vision','vision','vision'])
  await cmd('inspect:2');await shot('revisao')
  await p.click('#shotNext')
  const event=p.waitForEvent('download')
  await cmd('file');await cmd('export')
  const file=await event
  const data=JSON.parse(fs.readFileSync(await file.path(),'utf8'))
  const pages=data.project.pages
  assert.equal(pages.length,4)
  assert.equal(pages[1].items.length,1)
  assert.equal(pages[2].items.length,5)
  const form=pages[2].items
  console.log(form.map(i=>[i.label,i.initial,i.want,i.alt]))
  await cmd('saveLab');await cmd('confirm');await p.waitForSelector('#sendLabs')
  await p.reload();await p.evaluate(()=>window.rocketNeuroReady);await pick()
  await p.locator('[data-extra]').last().click()
  for(const challenge of [false,true]){
   if(challenge)await cmd('mode:challenge')
   await action('shot0action');await action('shot1action')
   await action('shot2action');await p.waitForSelector('#studio .warn')
   await p.fill('#scene input[type=text]',challenge?'rn-auditoria-logs':'rn-backup-dados')
   const list=await p.locator('#scene select option').allTextContents()
   const region=list.find(x=>challenge?/oregon|us-west-2/i.test(x):/paulo|sa-east-1/i.test(x))
   assert(region)
   await p.selectOption('#scene select',region)
   await p.check('#scene input[type=checkbox]')
   await p.check('#scene [value=Enable]')
   if(!challenge)await shot('pratica')
   await action('shot2action');await action('shot3action');await p.waitForSelector('#studio .won')
  }
  if(local||replay)await file.saveAs('entregas/S3-por-prints.rnlab.json')
  await cmd('return');await create('studio')
  await cmd('prints')
  await p.selectOption('#shotProvider','manual')
  await p.fill('#shotGoal','Criar o recurso de teste')
  await p.setInputFiles('#addShots',files.slice(0,2))
  await p.waitForSelector('#shotList .shotRow:nth-child(2)')
  await p.fill('#shotResponse',JSON.stringify([mock[0]]));await p.click('#shotNext')
  assert.match(await p.innerText('#visionStatus'),/uma análise por print/)
  await p.fill('#shotResponse',JSON.stringify([mock[0],{title:'Fim',fields:[],action:null,review:'<img src=x>'}]))
  await p.click('#shotNext');await cmd('inspect:1')
  assert.equal(await p.locator('.reviewNotes img').count(),0)
  await p.click('#shotNext');await p.waitForSelector('#scene .photo')
  await cmd('test');await action('shot0action');await action('shot1action')
  await p.waitForSelector('#studio .won')
  assert.equal(calls.filter(k=>k==='vision').length,4)
  assert.deepEqual(errors,[])
  console.log('Capturas, revisão, exportação, reabertura, recusa e conclusão da prática e do desafio OK.')
 }catch(e){
  await shot('erro');console.error(await p.locator('#studio #visionStatus,#studio #toast,#studio .warn').allTextContents());throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
