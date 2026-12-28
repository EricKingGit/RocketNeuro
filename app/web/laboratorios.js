// Laboratórios locais. O cenário avalia o estado dos campos, não a sequência de cliques.
Object.assign(icons,{
 lab:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3m-7 12h10',
 identity:'M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM9 12l2 2 4-4',
 storage:'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
 compute:'M3 4h18v13H3zM8 21h8m-4 0v-4M7 9l2 2-2 2m5 0h4',
 network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
 metrics:'M2 12h5l3-7 4 14 3-7h5',
 clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2'
});
const labStore='rocketneuro.labs.az104.v1',caseLab=az104.final,allLabs=[...az104.lessons,caseLab];
const labIcon=i=>ic(['identity','storage','compute','network','metrics'][i]||'clock');
const labNumber=i=>String(i).padStart(2,'0');
const labDuration=caseLab.minutes*60000;
let labWork={},labPage=null,labClock=0;
function readLabs(data,lessons=allLabs){
 if(data===undefined)return {};
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error();
 const out={};
 for(const lesson of lessons){
  if(lesson.interactive)continue
  const r=data[lesson.id];if(!r)continue;
  if(lesson.custom&&r.layout!==labLayout(lesson))continue;
  const valid=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  if(!valid(r.updated,Date.now()+day)||!valid(r.start,r.updated)||!valid(r.end,r.updated)||
     !valid(r.pos,lesson.steps.length-1)||!valid(r.best,lesson.steps.length)||!Array.isArray(r.rows))throw Error();
  const rows=lesson.steps.map((task,i)=>{
   const row=r.rows[i];
   if(!Array.isArray(row?.v)||!valid(row.tries,1000000))throw Error();
   const v=task.fields.map((f,j)=>{
    const x=row.v[j];
    if(typeof x!=='string'||x.length>120||(x&&f.options&&!f.options.includes(x)))throw Error();
    return x
   });
   return {v,tries:row.tries,checked:row.checked===true,hint:row.hint===true}
  });
  out[lesson.id]={layout:r.layout,updated:r.updated,pos:r.pos,start:r.start,end:r.end,best:r.best,rows}
 }
 workshops.read(data,out)
 return out
}

function saveLabs(){try{localStorage.setItem(labStore,JSON.stringify(labWork))}catch{warning()}}
function mergeLabs(entries){
 let n=0;
 for(const [id,r] of Object.entries(entries)){
  if(!labWork[id]||r.updated>labWork[id].updated){labWork[id]=r;n++}
 }
 if(n)saveLabs();return n
}
function labLayout(lesson){
 return JSON.stringify(lesson.steps.map(t=>t.fields.map(f=>[f.name,f.options])))
}
function newLab(lesson){
 const t=Date.now();
 return {layout:lesson.custom?labLayout(lesson):undefined,updated:t,pos:0,start:t,end:0,best:labWork[lesson.id]?.best||0,
  rows:lesson.steps.map(task=>({v:task.fields.map(()=>''),checked:false,hint:false,tries:0}))}
}
function markLab(r){r.updated=Date.now();saveLabs()}
function labChecks(task,row){
 return task.fields.map((f,k)=>{
  const x=row.v[k].trim();
  return !!x&&(f.test?!!f.test(x):f.number?/^\d+$/.test(x)&&Number(x)===Number(f.answer):x===f.answer)
 })
}
function labPass(lesson,i){
 const r=labWork[lesson.id],row=r?.rows[i];
 return !!row&&(lesson===caseLab?!!r.end:row.checked)&&labChecks(lesson.steps[i],row).every(Boolean)
}
function labScore(lesson){return lesson.interactive?labWork[lesson.id]?.step||0:lesson.steps.filter((_,i)=>labPass(lesson,i)).length}
function labDone(lesson){return lesson.interactive?labWork[lesson.id]?.best===(lesson.project?.pages.length||6):labScore(lesson)===lesson.steps.length}
function stopLabClock(){clearInterval(labClock);labClock=0;labPage=null}
function finishCase(){
 const r=labWork[caseLab.id];if(!r||r.end)return;
 r.end=Math.min(Date.now(),r.start+labDuration);
 r.best=Math.max(r.best,labScore(caseLab));markLab(r)
 achievements.checkLabs()
}
function expireCase(){
 const r=labWork[caseLab.id];
 if(!r||r.end||Date.now()<r.start+labDuration)return false;
 finishCase();return true
}
function labTime(ms){const sec=Math.max(0,Math.ceil(ms/1000));return labNumber(Math.floor(sec/60))+':'+labNumber(sec%60)}
function startLabClock(){
 const tick=()=>{
  if(expireCase()){
   if($('popup').open&&$('caseSubmit'))$('popup').close();
   if(labPage?.lesson===caseLab)labReport();else labs();
   return
  }
  const el=$('caseTime');if(el)el.textContent=labTime(labWork[caseLab.id].start+labDuration-Date.now())
 };
 labClock=setInterval(tick,1000);tick()
}
function labs(){
 expireCase();
 if(!isAZ())return showClass();
 const lessons=az104.lessons,total=lessons.reduce((s,l)=>s+l.steps.length,0);
 const count=lessons.reduce((s,l)=>s+labScore(l),0),completed=lessons.filter(labDone).length;
 const next=lessons.filter(l=>!labDone(l)).sort((a,b)=>(labWork[b.id]?.updated||0)-(labWork[a.id]?.updated||0))[0];
 const test=labWork[caseLab.id],running=test&&!test.end;
 const group=az104.domains.map(([name,weight,summary,extra],i)=>{
  const rows=lessons.filter(l=>l.domain===i);
  return '<article class="domain"><div class="labHeading"><span class="labSymbol">'+labIcon(i)+'</span><div><h2>'+h(name)+'</h2><small>'+h(summary)+'</small></div>'+chip(weight,'gray')+'</div>'+
    rows.map(l=>{
     const done=labDone(l),num=lessons.indexOf(l),s=labScore(l),r=labWork[l.id];
     return '<button class="lessonLink '+(done?'passed':'')+'" data-lab="'+l.id+'" data-click="openLab '+num+'"><span class="ordinal">'+(done?ic('check'):labNumber(num+1))+'</span><span>'+h(l.title)+'</span><small>'+(done?'Concluído':r?s+' de '+l.steps.length+' validadas':l.minutes+' min')+'</small>'+ic('go')+'</button>'
    }).join('')+
   '<details><summary>O que mais estudar</summary><p class="fine">'+h(extra)+'</p></details></article>'
 }).join('');
 const action=next?'<button class="primary bright" id="labContinue" data-click="openLab '+lessons.indexOf(next)+'">'+(labWork[next.id]?'Continuar':'Começar')+' laboratório '+labNumber(lessons.indexOf(next)+1)+ic('go')+'</button>':'<button class="primary bright" data-click="prepareCase">Abrir desafio '+ic('go')+'</button>';
 show('<div class="laboratory">'+
  '<div class="spread top"><div><div class="cap">Laboratórios &nbsp; / &nbsp; AZ-104</div><h1>Azure Administrator</h1></div>'+chip('Simulação local','gray')+'</div>'+trackChooser()+workshops.card()+classroom()+
  '<section class="labHero"><div><div class="cap">Trilha prática</div><h2>'+completed+' de '+lessons.length+' laboratórios concluídos</h2><p>Configure recursos, valide cada tarefa e depois tente o desafio sem dicas. Tudo acontece neste computador, sem assinatura do Azure.</p>'+action+'</div>'+
  '<div class="labGauge" style="--angle:'+Math.round(360*count/total)+'deg"><div><b>'+count+' / '+total+'</b><span>tarefas</span></div></div></section>'+
  '<div class="labColumns"><div class="labTrack"><div class="spread"><h2>Roteiro de estudo</h2><small>Peso no guia da prova</small></div>'+group+'</div>'+
  '<div class="labExtra"><article class="labChallenge"><div class="cap">'+ic('clock')+' Desafio final</div><h2>'+h(caseLab.title)+'</h2>'+
  '<p class="fine">8 tarefas em 25 minutos. A correção aparece ao finalizar.</p>'+
  (test?'<p><b>'+(running?'Tempo restante · <span id="caseTime"></span>':'Última tentativa · '+labScore(caseLab)+'/8')+'</b><br><small>Melhor resultado · '+test.best+'/8</small></p>':'')+
  '<button class="primary" id="startCase" data-click="prepareCase">'+(running?'Continuar desafio':test?'Ver resultado':'Conhecer desafio')+ic('go')+'</button></article>'+
  '<article><h3>Como praticar</h3><p class="fine">Na primeira rodada, use as pistas. Depois, refaça sem ajuda. Compare o que você configurou com o efeito esperado.</p><p class="fine">O tempo é uma sugestão do RocketNeuro. O treino cobre uma seleção de habilidades do guia.</p>'+
  links([['Guia da AZ-104',az104.guide],['Labs da Microsoft',az104.labs]])+
  '<p class="fine">Os roteiros externos podem usar uma assinatura real e gerar custos.</p></article></div></div></div>','labs');
 if(running)startLabClock()
}
function prepareCase(){
 expireCase();
 const r=labWork[caseLab.id];
 if(!r)caseIntro();else if(r.end)labReport();else openLab(allLabs.indexOf(caseLab))
}
function caseIntro(){
 modal('<h2>Desafio da loja</h2><p>'+h(caseLab.intro)+'</p><p>Você tem 25 minutos para as oito tarefas. O relógio continua mesmo que você saia ou feche o RocketNeuro. Pode voltar a qualquer tarefa antes de entregar.</p><p>Os campos são salvos conforme você digita. Ao esgotar o tempo, vale a última configuração. A correção e as pistas aparecem no final.</p>'+
 (labWork[caseLab.id]?'<p>A nova tentativa substitui as respostas anteriores e preserva a melhor nota.</p>':'')+
 '<button class="primary" id="beginCase" data-click="resetLab '+(allLabs.indexOf(caseLab))+'">Iniciar desafio de 25 min</button>')
}
function resetLab(n){
 $('popup').close();
 const l=allLabs[n];labWork[l.id]=newLab(l);saveLabs();openLab(n,0)
}
function restartLab(n){
 modal('<h2>Refazer este laboratório?</h2><p>As duas tarefas voltarão ao início, incluindo as respostas e pistas consultadas. Os outros laboratórios ficarão como estão.</p><button class="primary" id="resetLab" data-click="resetLab '+n+'">Refazer do início</button>')
}
function requestSubmit(){
 if(expireCase()){labReport();return}
 const n=labWork[caseLab.id].rows.filter(row=>row.v.every(x=>x.trim())).length;
 modal('<h2>Entregar o desafio?</h2><p>Você preencheu todos os campos de '+n+' das 8 tarefas. Depois da entrega, a tentativa ficará disponível apenas para consulta.</p><div class="flex"><button class="primary" id="caseSubmit" data-click="finishAndReport">Entregar e corrigir</button><button data-click="closeDialog">Continuar</button></div>')
}
function labInput(f,i,v){
 const attr='id="labF'+i+'" data-index="'+i+'" autocomplete="off" data-input="labChanged"';
 const control=f.options?'<select '+attr+'>'+opt([['','Selecione…'],...shuffle(f.options).map(o=>[o,o])],v)+'</select>':
 '<input '+attr+' type="text" maxlength="120" spellcheck="false" '+(f.number?'inputmode="numeric" placeholder="Número"':'placeholder="Digite o valor"')+' value="'+h(v)+'">';
 return '<label class="labField"><span>'+h(f.name)+'</span>'+control+'<small id="checkF'+i+'"></small></label>'
}
function labHint(t){
 return '<div class="labHint"><span lang="en">'+h(t.clue)+'</span><p>'+h(t.meaning)+'</p><b>'+h(t.memo)+'</b>'+(t.url?links([['Conferir no Microsoft Learn',t.url]]):'')+'</div>'
}
function labWalkthrough(t){
 if(!t.related)return '<details class="labWalk"><summary>Como executar e conferir</summary><p>'+h(t.practice)+'</p></details>';
 return '<details class="labWalk"><summary>Como fazer e conferir no Azure</summary><p>'+h(t.practice)+'</p>'+
 links([['Roteiro relacionado da Microsoft',t.related]])+
 '<small>O roteiro externo tem valores próprios. Usar recursos reais pode gerar custos.</small></details>'
}
function labExpected(t,values){
 return '<dl class="labExpected">'+t.fields.map((f,j)=>{
  const ok=values&&labChecks(t,{v:values})[j];
  return '<div><dt>'+h(f.name)+'</dt><dd>'+(values&&!ok?'<span class="labWrong">'+h(values[j]||'Em branco')+'</span> → ':'')+h(ok?values[j]:f.answer)+(f.test?' (exemplo válido)':'')+'</dd></div>'
 }).join('')+'</dl>'
}
function labRowText(lesson,row,i){
 if(lesson===caseLab)return row.v.every(x=>x.trim())?'Preenchida':row.v.some(Boolean)?'Parcial':'Pendente';
 if(labPass(lesson,i))return 'Validada';
 return row.checked?'Rever':row.v.some(Boolean)?'Em edição':'Pendente'
}
function openLab(n,pos){
 const lesson=allLabs[n],timed=lesson===caseLab;
 if(lesson.interactive)return workshops.open(false,lesson)
 if(timed&&(expireCase()||labWork[lesson.id]?.end)){labReport();return}
 const r=labWork[lesson.id]??=newLab(lesson);
 const i=pos??r.pos,task=lesson.steps[i],row=r.rows[i];
 r.pos=i;markLab(r);
 const steps=lesson.steps.map((t,j)=>'<button class="labStep" data-task="'+j+'" aria-current="'+(i===j?'step':'false')+'" data-click="openLab '+n+' '+j+'"><span>'+labNumber(j+1)+'</span><div>'+h(t.name)+'<small id="stepState'+j+'">'+labRowText(lesson,r.rows[j],j)+'</small></div></button>').join('');
 show('<div class="laboratory workbench"><div class="spread"><button id="backLabs" class="plain" data-click="'+(rocket.atlasUI.fromPlanet(lesson)?'returnPlanet':lesson.personal?'personalTrail':'labs')+'">← '+(rocket.atlasUI.fromPlanet(lesson)?'Planeta ':lesson.personal?'Minha trilha ':'Trilha ')+h(cert.id)+'</button>'+
  (timed?'<b class="labTimer">'+ic('clock')+' <span id="caseTime"></span></b>':'<button class="tiny" id="restartLab" data-click="restartLab '+n+'">'+ic('rev')+' Refazer</button>')+'</div>'+
  '<div class="cap mt">'+(timed?'Desafio final · Sem consulta':lesson.exam?h(lesson.exam)+' · '+h(lesson.origin):'Laboratório '+labNumber(n+1)+' &nbsp; / &nbsp; '+h(az104.domains[lesson.domain][0]))+'</div><h1>'+h(lesson.title)+'</h1>'+
  '<p class="muted">'+h(lesson.intro)+'</p><div class="labDesk"><div class="labTasks"><div class="cap">Tarefas · '+(i+1)+' de '+r.rows.length+'</div>'+steps+
  (timed?'<button id="finishCase" data-click="requestSubmit">Finalizar desafio</button>':'<p class="fine">Você pode refazer cada configuração. Os rascunhos ficam no seu perfil.</p>')+'</div>'+
  '<article id="labPanel"><div class="labHeading"><span class="labSymbol">'+labIcon(lesson.domain)+'</span><div><small>'+h(task.path)+'</small><h2>'+h(task.name)+'</h2></div></div>'+
  '<p class="labGoal">'+h(task.goal)+'</p><div class="labFields">'+task.fields.map((f,j)=>labInput(f,j,row.v[j])).join('')+'</div>'+
  (!timed&&task.simulate?'<div class="labLive"><div class="cap">Prévia da configuração</div><pre id="labPreview"></pre></div>':'')+
  '<div id="labFeedback" role="status"></div><div class="spread mt labBtns">'+
  (timed?'<small>Rascunho local · correção ao finalizar</small><button class="primary" id="caseNext" data-click="'+(i<r.rows.length-1?'openLab '+n+' '+(i+1):'requestSubmit')+'">'+(i<r.rows.length-1?'Próxima tarefa':'Revisar entrega')+ic('go')+'</button>':
  '<button class="plain" id="showLabHint" data-click="revealLab">'+ic('idea')+' Consultar pista</button><button class="primary" id="checkLab" data-click="checkLab">Aplicar e verificar '+ic('check')+'</button>')+'</div>'+
  (!timed?'<div id="labHelp" hidden>'+labHint(task)+'<details id="labExample"><summary>Ver um exemplo de configuração</summary>'+labExpected(task)+'</details>'+labWalkthrough(task)+'</div>':'')+
  '</article></div></div>','labs');
 labPage={n,lesson,r,i,row,task,timed};
 if(timed)startLabClock();
 else{
  labPreview();
  if(row.hint)revealLab(false);
  if(row.checked)labFeedback()
 }
 if(innerWidth<=900){
   document.querySelector('.labStep[aria-current=step]').scrollIntoView({block:'nearest',inline:'center'});
   $('labPanel').scrollIntoView({block:'nearest'})
 }
}
function labPreview(){
 const {task,row}=labPage;
 if(task.simulate)$('labPreview').textContent=task.simulate(row.v.map(s=>s.trim()))
}
function labChanged(el){
 const {lesson,r,i,row,timed}=labPage;
 if(timed&&expireCase()){labReport();return}
 row.v[Number(el.dataset.index)]=el.value;row.checked=false;markLab(r);
 $('stepState'+i).textContent=labRowText(lesson,row,i);
 if(timed)return;
 $('labFeedback').innerHTML='';
 document.querySelectorAll('.labField').forEach(f=>{f.querySelector('small').textContent='';f.removeAttribute('data-ok')});
 $('checkLab').hidden=false;$('showLabHint').hidden=row.hint;$('labHelp').hidden=!row.hint;
 labPreview()
}
function revealLab(save=true){
 const {row,r}=labPage;row.hint=true;if(save)markLab(r);
 $('labHelp').hidden=false;$('showLabHint').hidden=true;
 if(save)$('labHelp').scrollIntoView({block:'nearest'})
}
function checkLab(){
 const {row,r}=labPage;
 row.tries++;row.checked=true;markLab(r);
 const earned=labDone(labPage.lesson)&&achievements.checkLabs()
 labFeedback()
 if(earned)$('labFeedback').insertAdjacentHTML('afterbegin',achievements.labAward())
 $('labFeedback').scrollIntoView({block:'nearest'})
}
function labFeedback(){
 const {task,row,r,n,lesson,i}=labPage,results=labChecks(task,row),ok=results.every(Boolean);
 results.forEach((right,j)=>{
   $('checkF'+j).textContent=right?'✓ Correto':row.v[j].trim()?'Revise este valor':'Preencha o campo';
   $('checkF'+j).parentElement.dataset.ok=right
 });
 $('stepState'+i).textContent=labRowText(lesson,row,i);
 $('checkLab').hidden=ok;
 const el=$('labFeedback');
 if(!ok){
  el.innerHTML='<p class="labWrong">Confira os campos indicados. '+results.filter(Boolean).length+' de '+results.length+' corretos.</p>';return
 }
 const next=lesson.steps.findIndex((_,j)=>!labPass(lesson,j));
 const others=allLabs.findIndex((l,k)=>k>n&&l!==caseLab&&l.exam===lesson.exam&&!!l.personal===!!lesson.personal&&!labDone(l));
 const to=next>=0?'openLab '+n+' '+next:others>=0?'openLab '+others:lesson.personal?'personalTrail':'labs';
 const label=next>=0?'Próxima tarefa':others>=0?'Próximo laboratório':'Ver trilha';
 const assisted=r.rows.some(t=>t.hint);
 el.innerHTML='<div class="labSuccess"><b>'+ic('check')+(next<0?' Laboratório concluído'+(assisted?' com pista':' sem pistas'):' Configuração validada')+'</b>'+
  '<p>'+row.tries+(row.tries===1?' tentativa':' tentativas')+' nesta tarefa. Revise a pista e o procedimento abaixo.</p><button class="primary" id="labNext" data-click="'+to+'">'+label+ic('go')+'</button></div>';
 $('showLabHint').hidden=true;$('labHelp').hidden=false
}
function labReport(){
 const l=caseLab,r=labWork[l.id],score=labScore(l);
 const review=l.steps.map((task,i)=>{
  const ok=labPass(l,i),lesson=az104.lessons.find(x=>x.steps.some(t=>t.name===task.name));
  return '<details class="panel labResult" '+(!ok?'open':'')+'><summary><span class="'+(ok?'labCorrect':'labWrong')+'">'+(ok?'✓ Correta':'Rever')+'</span> · '+labNumber(i+1)+' '+h(task.name)+'</summary><p>'+h(task.goal)+'</p>'+labExpected(task,r.rows[i].v)+labHint(task)+
   '<button class="tiny mt" data-click="openLab '+az104.lessons.indexOf(lesson)+' '+lesson.steps.findIndex(t=>t.name===task.name)+'">Praticar com orientação '+ic('go')+'</button></details>'
 }).join('');
 show('<div class="laboratory content"><button class="plain" data-click="labs">← Trilha '+h(cert.id)+'</button><div class="cap mt">Desafio final · '+labTime(r.end-r.start)+' usados</div>'+
 '<h1>'+score+' de 8 tarefas corretas</h1><p class="muted">'+(r.end>=r.start+labDuration?'Tempo encerrado. ':'')+'Cada tarefa exige todos os campos corretos. A nota vale somente para este caso de estudo.</p>'+
 '<div class="flex"><button class="primary" id="retryCase" data-click="caseIntro">Refazer desafio</button><button data-click="labs">Voltar à trilha</button></div>'+review+'</div>','labs')
}
