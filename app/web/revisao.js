// A avaliação de um cartão não substitui uma resposta com gabarito.
function gradedState(r){
 if(!r.attempts)return {outcome:'',guesses:0,at:0};
 if(r.reviewOutcome&&r.gradedAttempts===r.attempts)
  return {outcome:r.reviewOutcome,guesses:r.guesses,at:r.answerAt};
 // Antes da 1.5, weak podia vir de um cartão. Nessa situação, só usamos provas independentes de weak.
 const known=r.tries===r.attempts;
 const outcome=!r.hits?'miss':r.attempts===1&&r.first===false?'guess':
  !known?'':!r.weak?'sure':r.hits===r.attempts?'guess':'old';
 const guesses=Math.max(r.guesses||0,Number(outcome==='guess'||(r.first===false&&r.attempts===r.hits)));
 return {outcome,guesses,at:known?r.last||0:0}
}
function rememberGrade(r,mode,ok,flag,now){
 const g=gradedState(r);
 if(mode==='flash'){
  if(!g.outcome)return;
  Object.assign(r,{reviewOutcome:g.outcome,guesses:g.guesses,answerAt:g.at,gradedAttempts:r.attempts});
 }else{
  Object.assign(r,{reviewOutcome:!ok?'miss':flag?'guess':'sure',guesses:g.guesses+Number(!!ok&&!!flag),answerAt:now,gradedAttempts:(r.attempts||0)+1})
 }
}
function restoreGrade(r,v){
 if(r.reviewOutcome===undefined)return;
 if(!v.attempts||!['miss','guess','sure','old'].includes(r.reviewOutcome)||
    !Number.isSafeInteger(r.guesses)||r.guesses<0||r.guesses>v.hits||
    !Number.isSafeInteger(r.answerAt)||r.answerAt<0||r.answerAt>v.updated||
    !Number.isSafeInteger(r.gradedAttempts)||r.gradedAttempts<1||r.gradedAttempts>v.attempts||
    (r.reviewOutcome==='guess'&&!r.guesses)||(r.reviewOutcome==='sure'&&v.hits<=r.guesses)||
    (['old','miss'].includes(r.reviewOutcome)&&v.hits===v.attempts))throw Error();
 Object.assign(v,{reviewOutcome:r.reviewOutcome,guesses:r.guesses,answerAt:r.answerAt,gradedAttempts:r.gradedAttempts})
}
const reviewPathKey='rocketneuro.review.paths.v1';
let reviewPaths={};
function mergeReviewPaths(data){
 if(data===undefined)return reviewPaths;
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error();
 let paths=reviewPaths;
 for(const [id,p] of Object.entries(data)){
  if(!/^[A-Z0-9][A-Z0-9_-]{1,23}$/.test(id)||!Number.isSafeInteger(p?.updated)||p.updated<1||p.updated>Date.now()+day||
     !Array.isArray(p.items)||p.items.length>1000)throw Error();
  if((paths[id]?.updated||0)>=p.updated)continue;
  const ids=new Set(),items=p.items.map(item=>{
   const [lab]=cleanExercises([item.lab],false);
   if(ids.has(lab.id)||!Array.isArray(item.refs)||item.refs.length<1||item.refs.length>2)throw Error();
   ids.add(lab.id);
   return {lab,refs:item.refs.map(ref=>field(ref,'o código da questão',60)),topic:field(item.topic,'o tema',180)}
  });
  if(paths===reviewPaths)paths={...paths};
  paths[id]={updated:p.updated,items}
 }
 return paths
}
function privateLessons(paths){
 const rows=[];
 for(const [exam,p] of Object.entries(paths)){
  for(const {lab,refs,topic} of p.items)rows.push({...lab,refs,topic,exam,personal:true,domain:-1,id:exam+'/review/'+lab.id})
 }
 return rows
}
function storeReviewPaths(paths){
 const changed=Object.keys(paths).filter(k=>paths[k]!==reviewPaths[k]).length;
 localStorage.setItem(reviewPathKey,JSON.stringify(paths));
 reviewPaths=paths;rebuildTracks();
 const keep=new Set(allLabs.map(l=>l.id));
 for(const k of Object.keys(labWork))if(k.includes('/review/')&&!keep.has(k))delete labWork[k];
 saveLabs();return changed
}
function updateMyPath(items){
 const updated=Math.max(Date.now(),(reviewPaths[cert.id]?.updated||0)+1);
 const next=mergeReviewPaths({[cert.id]:{updated,items}});
 storeReviewPaths(next)
}
function myLessons(){return allLabs.filter(l=>l.personal&&l.exam===cert.id)}
function lessonQuestions(l){
 return l.refs.map((id,i)=>all.get(l.exam+'/'+id)).filter((q,i)=>q&&!q.amb&&q.tema===l.topic&&q.text.includes(l.steps[i].clue))
}
function trailQuestions(){return [...new Set(myLessons().flatMap(lessonQuestions))]}
function pendingQuestions(){return reviewPool(false,trailQuestions()).map(r=>r.q)}
function reviewPool(history=false,roundItems=null){
 const list=[];
 for(const q of new Set(roundItems||cert.scored)){
  if(q.amb||all.get(cert.id+'/'+q.id)!==q)continue;
  const r=state(q),{outcome,guesses,at}=gradedState(r);
  const misses=(r.attempts||0)-(r.hits||0);
  const pending=['miss','guess','old'].includes(outcome);
  if(!pending&&!(history&&(misses||guesses)))continue;
  list.push({q,misses,guesses,outcome,at,pending})
 }
 return list.sort((a,b)=>Number(b.pending)-Number(a.pending)||b.misses-a.misses||b.guesses-a.guesses||b.at-a.at)
}
function reviewTrailCard(compact=false){
 const rows=reviewPool(),labs=myLessons(),historical=reviewPool(true).length;
 if(compact&&!labs.length&&!historical)return '';
 const count=key=>rows.filter(r=>r.outcome===key).length,old=count('old');
 const labels=['Erros · '+count('miss'),'Acertos com dúvida · '+count('guess')];
 if(old)labels.push('Erro ou dúvida anterior · '+old);
 return '<article class="trailCard"><div class="spread"><h2>'+ic('lab')+' Minha trilha de revisão</h2>'+chip('Pessoal','gray')+'</div>'+
 (rows.length?'<div class="chips">'+labels.map(t=>chip(t)).join('')+'</div>':'')+
 '<p>'+(historical?'Pratique as questões que errou ou acertou com dúvida. Aqui só contam respostas do treino, mesmo se você já reviu os cartões.':'Responda no treino. Se acertar por chute, use “Chutei ou tive dúvida”. Cartões e favoritos ficam de fora.')+'</p>'+
 '<div class="flex">'+(labs.length?'<button class="primary" id="myTrail" data-click="personalTrail">Ver trilha · '+labs.filter(labDone).length+' de '+labs.length+' concluídos</button>':'')+
 (historical?'<button id="planTrail" class="'+(labs.length?'':'primary')+'" data-click="planReview">'+(labs.length?'Ampliar':'Criar')+' trilha com IA</button>':'')+'</div></article>'
}
function personalTrail(){
 const labs=myLessons(),next=labs.find(l=>!labDone(l)),qs=trailQuestions(),pending=pendingQuestions(),done=labs.filter(labDone).length;
 if(!labs.length){review();return}
 session=null;
 show('<div class="laboratory personalTrail">'+title('Minha trilha de revisão')+
 '<article><div class="spread"><h2>'+done+' de '+labs.length+' laboratórios concluídos</h2><button class="plain" data-click="review">Voltar à revisão</button></div>'+bar(done,labs.length)+
 '<p><b>'+pending.length+' de '+qs.length+' questões pendentes.</b> Depois da prática, responda sem consultar as pistas. O acerto sem dúvida encerra a pendência e mantém o laboratório disponível.</p><div class="flex">'+
 (next?'<button id="nextPersonal" class="primary" data-click="openLab '+allLabs.indexOf(next)+'">'+(labWork[next.id]?'Retomar':'Começar')+ic('go')+'</button>':'')+
 (pending.length&&pending.length<qs.length?'<button id="retryPending" class="'+(next?'':'primary')+'" data-click="runPending">Só pendentes · '+pending.length+'</button>':'')+
 (qs.length?'<button id="retryPersonal" class="'+(next||pending.length&&pending.length<qs.length?'':'primary')+'" data-click="runTrail">Refazer questões · '+qs.length+'</button>':'')+
 '<button data-click="planReview">Ampliar com IA</button></div></article>'+
 labs.map((l,i)=>{
   const linked=lessonQuestions(l);
   return '<article class="spread"><div class="grow"><div class="cap">'+labNumber(i+1)+' · '+h(l.topic)+'</div><h2>'+h(l.title)+'</h2><p>'+h(l.intro)+'</p><small>'+h(l.origin)+' · '+labScore(l)+'/2 tarefas'+(linked.some(q=>pending.includes(q))?' · Rever '+h(linked.filter(q=>pending.includes(q)).map(q=>q.id).join(', ')):'')+(linked.length<l.refs.length?' · Questão alterada ou indisponível':'')+'</small></div>'+
   '<button class="openPrivate" data-click="openLab '+allLabs.indexOf(l)+'">'+(labDone(l)?'Rever':labWork[l.id]?'Continuar':'Abrir')+ic('go')+'</button></article>'
 }).join('')+
 '<p class="fine">Simulações geradas por IA. Confira os procedimentos antes de usá-los em um ambiente real. Esta trilha só acompanha o backup pessoal.</p><button class="plain" id="clearTrail" data-click="clearPersonal">Apagar minha trilha desta prova</button></div>','review')
}
function clearPersonal(){
 if(!confirm('Apagar os laboratórios pessoais de '+cert.id+' e o progresso deles? As respostas das questões e os laboratórios compartilháveis serão mantidos.'))return;
 try{updateMyPath([]);review()}catch{warning()}
}

// O plano e a priorização são locais. A IA recebe apenas o material de estudo de um laboratório por vez.
function trailSource(rows){
 return JSON.stringify(rows.map(({q})=>({
  id:q.id,topic:q.tema,question:q.text,intro:q.intro||undefined,code:q.code||undefined,
  scenario:cert.cases[q.section]?.tabs||studyScenario(q),
  answers:q.rows.map(([label,options,indices])=>[label,indices.map(j=>options[j])]),
  explanation:q.exhibitSet&&q.bank==='R'?q.meaning:q.take||q.memo||undefined
 })))
}
// Prioridade vem da lista de pendências. Dentro do tema, aproximamos conceitos do gabarito e das pistas.
const trailNoise=new Set('azure microsoft use that will should which what with from this need must have only your into using each para como uma mais'.split(' '));
function trailTerms(q){
 const correct=q.rows.flatMap(([,opts,keys])=>keys.map(i=>opts[i]));
 const text=[...correct,...(q.clues||[]).map(([,s])=>s)].join(' ').toLowerCase();
 return new Set((text.match(/[\p{L}\d-]{3,}/gu)||[]).filter(t=>!trailNoise.has(t)))
}
function buildReviewPlan(rows,covered,limit){
 const groups=new Map(),batches=[],oversize=[];
 let existing=0;
 for(const row of rows){
  const {q}=row;
  if(covered.has(q)){existing++;continue}
  if(trailSource([row]).length>30000){oversize.push(q.id);continue}
  if(!groups.has(q.tema))groups.set(q.tema,[]);
  groups.get(q.tema).push({row,terms:trailTerms(q)})
 }
 const priority=new Map(rows.map((r,i)=>[r,i]));
 for(const [topic,group] of groups){
  while(group.length){
   const first=group.shift(),pair=[first.row];
   let best=-1,score=-1;
   for(let i=0;i<group.length;i++){
    const candidate=group[i];
    let weight=0;
    for(const t of first.terms)if(candidate.terms.has(t))weight++;
    if(first.row.q.context&&first.row.q.section===candidate.row.q.section)weight+=3;
    if(first.row.q.exhibitSet&&first.row.q.exhibitSet===candidate.row.q.exhibitSet)weight+=3;
    if(weight<=score||trailSource([first.row,candidate.row]).length>30000)continue;
    best=i;score=weight
   }
   if(best>=0)pair.push(group.splice(best,1)[0].row);
   batches.push({topic,rows:pair,source:trailSource(pair)})
  }
 }
 batches.sort((a,b)=>priority.get(a.rows[0])-priority.get(b.rows[0]));
 return {batches:batches.slice(0,limit),remaining:Math.max(0,batches.length-limit),existing,oversize}
}
function planReview(roundItems=null){
 session=null;
 const scopes=roundItems?[['round','Só esta rodada']]:[];
 scopes.push(['pending','Pendências atuais'],['history','Todo o histórico, inclusive questões recuperadas']);
 const scope=roundItems?'round':reviewPool().length?'pending':'history';
 show('<div class="laboratory trailPlan">'+title('Criar trilha com IA')+
 '<div class="spread"><button class="plain" data-click="review">← Revisão</button>'+(myLessons().length?'<button class="tiny" data-click="personalTrail">Ver minha trilha</button>':'')+'</div>'+
 '<article><div class="spread"><h2>1. Escolha o que praticar</h2>'+chip('Plano local','gray')+'</div>'+
 '<div class="trailInputs"><label>Questões<select id="trailScope" data-change="drawReviewPlan">'+opt(scopes,scope)+'</select></label>'+
 '<label>Limite por rodada<select id="trailLimit" data-change="drawReviewPlan">'+opt([3,6,12,25,50].map(n=>[n,'Até '+n+' laboratórios']),50)+'</select></label></div>'+
 '<p class="fine">Primeiro as pendências, com prioridade para erros repetidos. Cada laboratório traz duas tarefas para uma ou duas questões do mesmo tema. O RocketNeuro procura termos em comum nas pistas e nos gabaritos. Questões da sua trilha atual ficam de fora.</p>'+
 '<div id="trailSummary"></div><details class="trailData"><summary>Conferir questões e texto de cada envio</summary><div id="trailSources"></div></details>'+
 '<small>Em históricos anteriores à versão 1.5, erros e dúvidas podem aparecer juntos. Quando há cartões misturados, só entram no histórico os erros ou chutes comprováveis.</small></article>'+
 '<article id="trailConnect"><h2>2. Gere os laboratórios</h2>'+
 '<div class="trailInputs"><label>Provedor<select id="trailProvider" data-change="trailProviderChange">'+opt(Object.entries(docProviders).map(([k,v])=>[k,v[0]]),'openai')+'</select></label>'+
 '<label id="trailModelLabel">Modelo<input id="trailModel" maxlength="90"></label></div><p id="trailHint" class="fine"></p>'+
 '<p>Ao confirmar no Windows, o RocketNeuro envia os textos selecionados e o gabarito ao provedor. Suas respostas, notas e marcações ficam neste perfil. Verifique se pode compartilhar o material.</p>'+
 '<div class="flex"><button class="primary" id="generateTrail" data-click="generateReviewTrail"></button><button hidden id="stopTrail" data-click="stopTrailGeneration">Interromper</button></div>'+
 '<div id="trailProgress" role="status"></div></article><div id="trailDrafts"></div></div>','review');
 docFlow={urls:[],roundItems,drafts:[],batches:[],busy:false};
 trailProviderChange();drawReviewPlan()
}
function trailProviderChange(){
 const p=$('trailProvider').value,[,model,description]=docProviders[p];
 $('trailModelLabel').hidden=p==='m365';$('trailModel').value=model;
 $('trailHint').textContent=docHost?description:'Para gerar com IA, abra o RocketNeuro.exe no Windows. Você pode continuar os exercícios salvos neste perfil sem conexão.'
}
function trailReason(r){
 const label={miss:'Erro',guess:'Acerto com dúvida',old:'Erro ou dúvida anterior',sure:'Recuperada'}[r.outcome]||'Histórico';
 return r.q.id+' · '+label+' · Erros registrados · '+r.misses+' · Acertos com dúvida registrados · '+r.guesses
}
function drawReviewPlan(){
 const d=docFlow,scope=$('trailScope').value,limit=Math.min(Number($('trailLimit').value),1000-myLessons().length);
 const rows=reviewPool(scope==='history',scope==='round'?d.roundItems:null);
 const {batches,existing,remaining,oversize}=buildReviewPlan(rows,new Set(trailQuestions()),limit);
 d.batches=batches;
 const n=batches.length,total=batches.reduce((v,b)=>v+b.rows.length,0);
 const topics=new Map();
 for(const b of batches)topics.set(b.topic,(topics.get(b.topic)||0)+1);
 $('trailSummary').innerHTML='<div class="trailStats">'+[[total,'Questões'],[topics.size,'Temas'],[n,'Laboratórios'],[n*2,'Tarefas']].map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div>'+
 '<div class="chips">'+[...topics].map(([k,v])=>chip(k+' · '+v,'gray')).join('')+'</div>'+
 (existing?'<p>Questões já incluídas na trilha pessoal · '+existing+'</p>':'')+
 (oversize.length?'<p>Acima do limite de texto do conector, sem envio · '+h(oversize.join(', '))+'</p>':'')+
 (remaining?'<p>Laboratórios que ficam para depois · '+remaining+'. Após salvar, use “Ampliar com IA”.</p>':'')+
 (!n?'<p>Nenhuma questão nova neste recorte. Confira o histórico ou pratique os laboratórios salvos.</p>':'');
 $('trailSources').innerHTML=batches.map((b,i)=>'<details><summary>'+labNumber(i+1)+' · '+h(b.topic)+'</summary><p>'+b.rows.map(row=>h(trailReason(row))).join('<br>')+'</p><pre>'+h(b.source)+'</pre></details>').join('');
 $('trailSources').parentElement.hidden=!n;
 $('generateTrail').disabled=!n||!docHost;
 $('generateTrail').textContent=n===1?'Gerar 1 laboratório · 1 chamada':'Gerar trilha · '+n+' chamadas';
 $('trailConnect').hidden=!n
}
const trailInstructions=labPrompt+' Quando receber duas questões, a tarefa 1 deve aplicar a primeira e a tarefa 2 deve aplicar a segunda, cada qual com uma pista literal de no mínimo 4 caracteres do respectivo campo question. Com uma questão, use duas decisões complementares sobre ela. Comece pela configuração e aumente a dificuldade com validação ou diagnóstico. Varie a posição da resposta sem revelar o gabarito no objetivo.';
function decodeTrailLab(response,b,provider){
 const raw=JSON.parse(response.trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,''));
 const refs=b.rows.map(r=>r.q.id);
 const origin='IA · '+docProviders[provider][0]+' · '+refs.join(', ');
 const [lab]=cleanExercises([{...raw,id:uniqueLessonId(),origin}],false);
 lab.steps.forEach((t,i)=>{
  const q=(b.rows[i]||b.rows[0]).q;
  requireBank(t.clue.length>=4&&q.text.includes(t.clue),'A pista da tarefa '+(i+1)+' não corresponde à questão '+q.id+'.')
 });
 return {lab,refs,topic:b.topic}
}
function stopTrailGeneration(){
 const d=docFlow;
 if(!d?.busy||d.stopping)return;
 d.stopping=true;
 if(docWait){docWait.reject(Error('Geração interrompida.'));docWait=null}
 docHost.postMessage({task:'doc'+(++docSeq),action:'end'})
}
async function generateReviewTrail(){
 const d=docFlow;
 if(!docHost||!d?.batches?.length||d.busy||d.drafts.length)return;
 const p=$('trailProvider').value,model=$('trailModel').value.trim(),n=d.batches.length;
 const progress=$('trailProgress'),controls=document.querySelectorAll('.trailInputs :is(select,input),#generateTrail');
 d.busy=true;d.stopping=false;d.errors=[];
 controls.forEach(el=>el.disabled=true);$('stopTrail').hidden=false;
 progress.textContent='Confirme o envio na janela do Windows. Mantenha esta tela aberta para preservar os rascunhos.';
 try{
  await docCall('connect',{provider:p,model,count:String(n)});ensureFlow(d);
  for(const [i,b] of d.batches.entries()){
   if(d.stopping)break;
   progress.innerHTML=bar(i,n)+'<p>Gerando '+(i+1)+' de '+n+' · '+h(b.topic)+' · '+d.drafts.length+' concluídos</p>';
   const response=await docCall('ask',{instructions:trailInstructions,source:b.source,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'});
   ensureFlow(d);if(d.stopping)break;
   try{d.drafts.push(decodeTrailLab(response,b,p))}
   catch(e){d.errors.push(b.rows.map(r=>r.q.id).join(', ')+' · '+(e instanceof SyntaxError?'A IA devolveu um JSON inválido.':e.message))}
  }
 }catch(e){d.errors.push(e.message)}
 finally{
  if(d===docFlow){
   if(!d.stopping)docHost.postMessage({task:'doc'+(++docSeq),action:'end'});
   d.busy=false;$('stopTrail').hidden=true;
   progress.innerHTML='<p>'+'Laboratórios gerados · '+d.drafts.length+' de '+n+'.'+(d.drafts.length<n?' Os que faltaram continuam disponíveis para outra rodada.':'')+'</p>'+d.errors.map(msg=>'<p class="bad">'+h(msg)+'</p>').join('');
   if(d.drafts.length){
    $('generateTrail').hidden=true;showReviewDrafts(d)
   }else controls.forEach(el=>el.disabled=false)
  }
 }
}
function showReviewDrafts(d){
 const el=$('trailDrafts');
 el.innerHTML='<article><h2>3. Confira e salve</h2><p>Confira o gabarito e os procedimentos sugeridos pela IA. Desmarque o que não quiser salvar. Ao sair, você perde os rascunhos.</p>'+
 d.drafts.map(({lab,topic,refs},i)=>'<div class="line"><label class="trailKeep"><input type="checkbox" checked data-change="countDrafts" value="'+i+'">'+h(lab.title)+'</label><small>'+h(topic)+' · '+h(refs.join(', '))+'</small>'+
 '<details><summary>Conferir tarefas e respostas</summary><p>'+h(lab.intro)+'</p>'+lab.steps.map(t=>'<h3>'+h(t.name)+'</h3><small>'+h(t.path)+'</small><p>'+h(t.goal)+'</p>'+labExpected(t)+labHint(t)+'<p>'+h(t.practice)+'</p>').join('')+'</details></div>').join('')+
 '<div class="flex mt"><button id="saveTrail" class="primary" data-click="saveReviewDrafts"></button><button data-click="reviewDocument">Descartar e replanejar</button></div><p id="trailError" role="alert"></p></article>';
 countDrafts();el.scrollIntoView({block:'start'})
}
function selectedDrafts(){return Array.from(document.querySelectorAll('.trailKeep input:checked'),el=>docFlow.drafts[Number(el.value)])}
function countDrafts(){
 const n=selectedDrafts().length;
 $('saveTrail').disabled=!n;$('saveTrail').textContent='Salvar na minha trilha · '+n
}
function saveReviewDrafts(){
 const items=selectedDrafts();if(!items.length)return;
 try{updateMyPath([...(reviewPaths[cert.id]?.items||[]),...items])}
 catch(e){$('trailError').textContent='Não foi possível gravar. Confira o espaço local e tente salvar menos exercícios. '+e.message;return}
 personalTrail()
}
