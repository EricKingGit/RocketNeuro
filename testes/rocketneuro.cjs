const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await b.newPage({locale:'pt-BR',offline:true}),errors=[];
  p.setDefaultTimeout(4200);
  p.on('pageerror',err=>errors.push(String(err)));
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  await p.goto(pathToFileURL(path.resolve('entregas/web/index.html')).href);
  await p.evaluate(()=>window.rocketNeuroReady);
  await p.evaluate(()=>document.fonts.ready);
  const click=sel=>p.locator(sel).first().click();
  const ev=fn=>p.evaluate(fn);
  const nav=async name=>{
   await click('[data-click=appMenu]')
   if(!['manage','review','atlas'].includes(name))await click('[data-click="menuAction library"]')
   await click('[data-click="menuAction '+name+'"]')
  }
  await nav('home')
  assert.equal(await p.title(),'RocketNeuro · Estudo individual');
  const symbol='data:image/svg+xml;base64,'+require('node:fs').readFileSync('app/web/rocket/sinapse.svg').toString('base64');
  assert.deepEqual(await ev(()=>Promise.all([...document.querySelectorAll('link[rel$="icon"]')].map(async link=>{
   const image=new Image();image.src=link.href;await image.decode();return image.naturalWidth
  }))),[16,32,256]);
  await click('.rnHead button[data-click="about"]');
  assert.equal(await p.getAttribute('#modal .sinapse','src'),symbol);
  await click('.close');
  await ev(()=>{pickExam(2);run(cert.scored.filter(q=>q.form==='single').slice(0,3),'quiz')});
  await click('.pick');await click('#flag');await click('.rnTiles button:nth-child(3)');
  await click('.pick');await click('[data-click="confirmDoubt"]');
  await click('#next');assert.equal(await ev(()=>session.index),0);
  assert.equal(await p.locator('input:checked').count(),1);
  assert.equal(await p.getAttribute('#flag','aria-pressed'),'true');
  await click('.rnToolbar .plain');assert.equal(await p.locator('#nav').isVisible(),false);
  await click('.rnToolbar .plain');await click('.rnRail article>button');
  await click('.hero .bright');assert.equal(await p.locator('input:checked').count(),1);
  await nav('atlas');
  assert.equal(await p.locator('#nav .switchMode svg:visible').count(),1);
  await click('#nav .switchMode');
  assert.equal(await p.getAttribute('html','data-theme'),'light');
  await click('[data-act=resume]');await click('#nav .switchMode');
  assert.equal(await p.getAttribute('html','data-theme'),'dark');
  await click('#confirm');
  await click('.rnTiles button:nth-child(3)');await click('#next');
  assert.equal(await ev(()=>session.index),1);
  await click('.pick');await click('#confirm');await click('#next');
  assert.equal(await ev(()=>sum(cert.qs,'attempts')),3);
  assert.match(await p.innerText('#root'),/Rodada concluída/);
  await nav('home');await click('.rnChart button:last-child');
  assert.equal(await p.locator('#modal .chip').count(),3);await click('.close');
  await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction favorites"]');
  assert.equal(await p.locator('#results .qcard').count(),1);
  await ev(()=>pickExam(1));await nav('planet');
  await click('.skill:nth-child(6)');
  assert.equal(await ev(()=>document.querySelector('#atlasView').shadowRoot.querySelector('.placetitle strong').textContent===cert.topics[5]),true);
  await click('.detail .primary');assert.equal(await ev(()=>session.items.every(q=>q.tema===cert.topics[5])),true);
  await ev(()=>pickExam(0));await nav('planet');assert.equal(await p.locator('.pinpoint').count(),3);
  await ev(()=>pickExam(2));
  // A navegação altera a composição, mas a paleta de cada tema permanece constante.
  const palette=()=>ev(()=>{
   const body=getComputedStyle(document.body);
   return [body.backgroundColor,getComputedStyle(document.querySelector('#nav')).backgroundColor,
    ...['--card','--field','--main','--sea','--glint','--tint'].map(key=>body.getPropertyValue(key).trim())]
  });
  for(const width of [1440,1024,951,768,390,320]){
   await p.setViewportSize({width,height:width<700?844:950});
   for(const theme of ['dark','light']){
    await p.evaluate(t=>setTheme(t),theme);
    const expected=theme==='dark'
     ?['rgb(9, 15, 29)','rgb(13, 22, 39)','#111b2e','#16243b','#3165e7','#8abaff','#7ae6ff','#1c345a']
     :['rgb(242, 245, 251)','rgb(249, 251, 255)','#fff','#f5f8fe','#3165e7','#204fba','#2396ec','#e4edff'];
    const check=async name=>{
     await ev(()=>document.fonts.ready);
     const logo=p.locator('#nav .rnBrand .sinapse');
     assert.equal(await logo.getAttribute('src'),symbol);
     assert.ok(await logo.evaluate(async img=>{
      await img.decode();return img.clientWidth>=32&&img.clientWidth===img.clientHeight;
     }));
     assert.deepEqual(await palette(),expected,name+' '+theme);
     const w=await ev(()=>document.documentElement.scrollWidth);
     assert.ok(w<=width,`${name} ${width} / ${w}`);
     if([1440,390].includes(width))await p.screenshot({path:`work/rn-${name}-${width}-${theme}.png`,fullPage:true})
    };
    await nav('home');await check('orbita');
    await click('[data-click=appMenu]');for(const [name,dest] of [['Contribuir','EricKingGit/RocketNeuro'],['Pagar um café','sponsors/EricKingGit?frequency=one-time']]){
     const link=p.locator('#modal').getByRole('link',{name,exact:true});
     assert.ok(await link.isVisible());
     assert.equal(await link.getAttribute('href'),'https://github.com/'+dest);
     assert.equal(await link.getAttribute('target'),'_blank');
     assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
    }
    await click('.close');if(width===1440||width===390){
     for(const section of ['setup','catalog','review','study','labs','manage']){
      await nav(section);assert.deepEqual(await palette(),expected,section+' '+theme);
      if(section==='labs'){
       assert.match(await p.locator('.labHero').first().evaluate(el=>getComputedStyle(el).backgroundImage),/rgb\(16, 36, 86\)/);
      }
     }
    }
    await nav('atlas');await check('atlas');
    await nav('planet');await click('.skill');await check('planeta');
    await ev(()=>run(cert.scored.filter(q=>q.form==='single'&&q.text.length<290).slice(0,12),'quiz'));
    await check('pulsar');
    assert.match(await p.locator('.rnWave').evaluate(el=>getComputedStyle(el).backgroundImage),/rgb\(18, 54, 117\)/);
    await click('.rnToolbar .rnRound')
   }
   console.log(width,'OK')
  }
  assert.deepEqual(errors,[]);
  console.log('Órbita, Atlas e Pulsar offline, navegação fora de ordem, sem dupla contagem, pausa, foco e retomada OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
