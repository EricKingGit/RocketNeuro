const { chromium }=require("playwright"),assert=require("node:assert/strict"),{pathToFileURL}=require("node:url"),path=require("node:path");
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
try{
const ed='Equipe';
const p=await b.newPage({locale:'pt-BR',viewport:{width:1366,height:900}}),errs=[];
p.on('pageerror',e=>{errs.push(String(e)); console.log('ERROR',String(e))});
await p.goto(pathToFileURL(path.resolve('entregas/web/index.html')).href);
await p.evaluate(()=>window.rocketNeuroReady);
const ev=(f,...a)=>p.evaluate(f,...a), click=async s=>p.locator(s).first().click({timeout:3000}),shot=async n=>{await p.screenshot({path:'work/'+n+'.png'})};
await ev(()=>{languages.questions='en-US';localizeCatalog();home()});await shot('home');await click('#auditLink');assert.match(await p.locator('#auditBlock').innerText(),/193 de 234/);await shot('audit');await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction home"]');await click('.hero .bright');await click('#reveal');await click('#confirm');assert(await p.locator('#quantity .chip').count());
await click('input');await click('#flag');await click('button[data-click="confirmDoubt"]');
if(!(await p.locator('#next').count())){await p.locator('input').nth(1).click();await click('button[data-click="confirmDoubt"]')}
await click('#next');assert.equal(await p.locator('.bridge').count(),0);
await p.reload();await p.evaluate(()=>window.rocketNeuroReady);assert.equal(await ev(()=>cert.qs.filter(weak).length),1);assert.equal(await ev(()=>cert.qs.filter(q=>state(q).first===false).length),1);
await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction setup"]');await p.selectOption('#source','P');assert.equal(await p.locator('#available').innerText(),'60 disponíveis');await p.selectOption('#format','multi');assert.equal(await p.locator('#available').innerText(),'12 disponíveis');await click('#start');await click('#reveal');await click('input');await click('#confirm');assert.equal(await p.locator('.bridge').count(),0);
await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction catalog"]');await p.fill('#term','E48');assert.equal(await p.locator('.qcard').count(),1);await click('#results button');await click('#reveal');assert.match(await p.locator('.bridge').innerText(),/12,63/);await shot('e48');
await click('#next');await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction study"]');assert.equal(await p.locator('a[href*="aiskillsnavigator"]').count(),1);await click('button[data-click="trainDay 0"]');await click('#reveal');await click('.pick');await click('#confirm');await shot('p1');
const download=p.waitForEvent('download',{timeout:4000});await click('[data-click=appMenu]');await click('[data-click="menuAction backup"]');await click('button[data-click="exportDb"]');const dl=await download;await dl.saveAs('work/qa-backup.json');await ev(()=>{db={}});await p.setInputFiles('input[type=file]','work/qa-backup.json');await p.waitForFunction(()=>document.getElementById('backupStatus').textContent.length>0);assert.ok(await ev(()=>Object.keys(db).length>0));await click('.close');
assert.ok(await ev(()=>cert.qs.some(q=>state(q).first===false)));
assert.ok(await ev(()=>{let [q,r]=cert.scored.filter(q=>!seen(q));run([q]);showOptions();session.answers=q.rows.map(r=>r[2]);confirmPick(false);if(!state(q).first)return false;run([q]);showOptions();record(false,true);if(!state(q).first)return false;run([r],'flash');showOptions();record(true,false);run([r]);showOptions();record(true,false);return state(r).first===undefined}));
await click('[data-click=appMenu]');await click('[data-click="menuAction review"]');assert.match(await p.locator('#root').innerText(),/Acertos de primeira/);
await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction home"]');
await click('[data-click=appMenu]');await click('[data-click="menuAction library"]');await click('[data-click="menuAction setup"]');await click('#compareRound');
assert.deepEqual(await ev(()=>[session.items.length,new Set(session.items).size,session.items.filter(q=>q.bank==='E').length,session.items.filter(q=>q.amb).length,...cert.grupos.map(g=>session.items.filter(q=>q.tema===g[1]).length)]),[20,20,10,0,8,7,5]);
await ev(()=>{for(let i=0;i<20;i++){showOptions();session.answers=session.q.rows.map(r=>r[2]);confirmPick(i%3===0);advance()}});
assert.match(await p.locator('#root').innerText(),/Acertos por banco nesta rodada/);
assert.equal(await p.getByText('10 de 10 corretas',{exact:true}).count(),2);await shot('comparacao');
let s=await ev(()=>{
 let err=[],total=0,flash=0,counts={},marked=0,ids=[];
 function check(q){
  if(document.querySelectorAll('.bridge').length!==1||!document.querySelector('.memory')||document.querySelectorAll('.bridge mark').length!==q.clues.length)throw Error('study card');
  if(document.querySelector('.stem').textContent!==q.text)throw Error('text');
  if(document.querySelector('.bridge').innerText.includes('undefined'))throw Error('missing');
 }
 for(let ix=0;ix<exams.length;ix++){
  pickExam(ix);counts[cert.id]=cert.qs.length;
  for (let q of cert.qs){
    try{
     run([q]);if(document.querySelector('mark,.memory'))throw Error('leak');showOptions();
     if(!q.amb){
      confirmPick(false);if(session.done||document.querySelector('mark,.memory'))throw Error('leak on empty');
      q.rows.forEach((row,i)=>row[2].forEach(k=>{
        const select=document.querySelector('[data-change="fillBlank '+i+'"]')
        if(select){select.value=k;select.dispatchEvent(new Event('change',{bubbles:true}))}
        else if(q.form==='order')document.querySelector('[data-click="placeStep '+k+'"]').click()
        else if(q.form==='area')document.querySelector('[data-click="areaPick '+k+'"]').click()
        else document.querySelector('input[name=g'+i+'][value="'+k+'"]').click()
      }));
      confirmPick(false);if(!session.ok||weak(q))throw Error('grade');
      if(document.querySelectorAll(q.form==='order'?'ol .rnFilled':'.pick.yes').length!==q.rows.map(r=>r[2].length).reduce((x,y)=>x+y,0))throw Error('marking')
     }else{
       if(q.form==='order'){q.rows.forEach(r=>placeStep(r[2][0]));confirmPick(false)}
       if(seen(q))throw Error('graded')
     }
     check(q);
     if(!document.querySelector('.stem mark,.case mark,.quiz pre mark,.quiz legend mark,.quiz .tip mark,.quiz .prompts mark'))ids.push(q.id);
     if(!q.amb){run([q],'flash');showOptions();check(q);record(false,true);if(!weak(q))throw Error('flash');flash++}
     advance();total++
    }catch(e){err.push([q.id,String(e)])}
  }
 }
 return {err,total,counts,flash,ids}
});console.log(ed,JSON.stringify(s).slice(0,1400));assert.equal(s.err.length,0);assert.equal(s.ids.length,0);assert.equal(s.total,1222);assert.equal(s.flash,1172);
assert.deepEqual(s.counts,{'AB-100':399,'AI-103':326,'AZ-104':315,'AZ-305':16,'AZ-400':120,'AZ-401':20,'GH-900':14,SFPC:12});
await ev(()=>{pickExam(1);let q=cert.qs.find(q=>q.id==='B40');run([q],'quiz');session.answers=q.rows.map(r=>r[2]);confirmPick(false)});await shot('b40');
await p.setViewportSize({width:375,height:830});await shot('m40');
let wide=await ev(()=>{let a=[];for(let i=0;i<exams.length;i++){
 pickExam(i);for(let fn of [home,study,review,catalog,setup]){fn();if(document.body.scrollWidth>375)a.push([i,fn.name,document.body.scrollWidth])}
 for(let q of cert.qs){
 run([q],'quiz');if(q.amb)showOptions();else{session.answers=q.rows.map(r=>r[2]);confirmPick(false)}
 if(document.body.scrollWidth>375)a.push([q.id,document.body.scrollWidth])
 }
}return a});console.log('widths',wide.slice(0,20));assert.equal(wide.length,0);assert.equal(errs.length,0);
await p.close()
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
