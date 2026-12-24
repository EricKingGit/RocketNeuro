// Verifica o HTML distribuído em uma origem HTTPS simulada, sem depender de DNS.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({locale:'pt-BR',bypassCSP:false}),url='https://rocketneuro.invalid/';
  const extra=[],errors=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   if(route.request().url()===url)return route.fulfill({path:'entregas/web/index.html',contentType:'text/html'});
   extra.push(route.request().url());return route.abort()
  });
  await page.goto(url);
  await page.evaluate(()=>window.rocketNeuroReady);
  await page.click('[data-click="go atlas"]');
  await page.locator('[data-act=current]').first().click();await page.click('[data-act=runQ]');
  await page.waitForSelector('.pulsar');
  const sample=JSON.parse(fs.readFileSync('testes/exemplos/EX-100.rocketneuro','utf8'));
  const text='<b id="marca-teste">Questão de exemplo</b>';
  sample.exam.qs[0].text=text;sample.exam.qs[0].clues=[];
  const result=await page.evaluate(pack=>{
   const bank=readPack(JSON.stringify(pack));
   installBank(bank);studyBank(bank.id);run([cert.qs[0]],'quiz');
   const refs=document.createElement('div');
   refs.innerHTML=links([['ok','https://example.org/'],['sem protocolo','/local'],['arquivo','file:///teste'],['credencial','https://nome@example.org/']]);
   return [!!document.getElementById('marca-teste'),$('root').textContent.includes(pack.exam.qs[0].text),
    [...refs.querySelectorAll('a')].map(a=>a.href)]
  },sample);
  assert.deepEqual(result,[false,true,['https://example.org/']]);
  await page.evaluate(()=>{
   window.violations=[];
   document.addEventListener('securitypolicyviolation',e=>window.violations.push(e.effectiveDirective));
   const script=document.createElement('script');
   script.textContent='window.unauthorizedScript=true';document.head.append(script);
   const btn=document.createElement('button');
   btn.setAttribute('onclick','window.unauthorizedScript=true');document.body.append(btn);btn.click();
   fetch('https://example.invalid/teste').catch(()=>{});
  });
  await page.waitForFunction(()=>['script-src-elem','script-src-attr','connect-src'].every(d=>window.violations.includes(d)));
  assert.equal(await page.evaluate(()=>!!window.unauthorizedScript),false);
  assert.deepEqual(extra,[]);assert.deepEqual(errors,[]);
  console.log('HTTPS simulado OK. Marcação importada como texto, referências HTTPS filtradas, scripts extras e conexão bloqueados.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
