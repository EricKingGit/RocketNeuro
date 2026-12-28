'use strict';
const $=id=>document.getElementById(id), h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), key='rocketneuro.individual.v1', day=86400000;
const icons={home:'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',play:'M6 4l14 8-14 8z',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',rev:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',go:'M4 12h16m-7-7 7 7-7 7',cloud:'M5 3h11l5 5v13H3V3z M7 3v6h9V3 M7 21v-7h10v7',info:'M12 7h.01M11 11h1v6m-1 0h2M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20',check:'M4 12l5 5L20 6',out:'M6 18 19 5M8 5h11v11',idea:'M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9zM9 20h6m-5 3h4',pin:'M6 21V4h13l-3 5 3 5H6',chart:'M4 20V9m8 11V4m8 16v-7',star:'M12 3l3 6 6 1-4.5 4.5 1 6L12 18l-5.5 2.5 1-6L3 10l6-1z'};
const ic=name=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>';
const labels={single:'Escolha única',multi:'Múltipla escolha',area:'Área clicável',dropdown:'Lacunas',matrix:'Matriz',decision:'Sim ou não',hotspot:'Lacunas',order:'Ordenação',match:'Associação',code:'Código'};
const banks={R:'RocketNeuro · autoral',T:'AZ-104 Trainer',C:'Banco independente',B:'AI-103 Practice Exam',E:'Exam-Prep',P:'Questões autorais'};
const exams=DATA.exams.slice(),byCode=new Map(exams.map(e=>[e.id,e])),all=new Map();
function registerExam(e){byCode.set(e.id,e);e.qs.forEach(q=>{q.uid=(e.lessons?'@'+(e.catalogId||e.id):e.id)+'/'+q.id;all.set(q.uid,q)});e.scored=e.qs.filter(q=>!q.amb);e.topics=[...new Set(e.qs.map(q=>q.tema))]}
exams.forEach(registerExam);
let db={};let previous='';
try{db=JSON.parse(localStorage.getItem(key)||'{}');previous=localStorage.getItem('rocketneuro.last')}catch(e){warning()}
function warning(){$('error').textContent='O armazenamento local está indisponível. Exporte um backup antes de fechar.'}
function save(){try{localStorage.setItem(key,JSON.stringify(db));localStorage.setItem('rocketneuro.last',cert.id)}catch(e){warning()}}
let cert=byCode.get(previous)||exams[0],active='home',session,viewList=[],selected=[],filt={},round=[];
const state=q=>db[q.uid]||{},seen=q=>!!state(q).tries,weak=q=>!!state(q).weak,due=q=>seen(q)&&state(q).due<=Date.now(),pin=q=>!!state(q).pin;
const pct=(x,y)=>y?Math.round(x*100/y)+'%':'—',sum=(a,k)=>a.reduce((n,q)=>n+(state(q)[k]||0),0);
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function opt(a,val){return a.map(([v,n])=>'<option value="'+h(v)+'" '+(v==val?'selected':'')+'>'+h(n)+'</option>').join('')}
const chip=(s,cls='')=>'<span class="chip '+cls+'">'+h(s)+'</span>',bar=(x,y)=>'<div class="bar"><i style="width:'+(y?100*x/y:0)+'%"></i></div>';
function links(a){
 return '<div class="refs">'+a.map(([n,u])=>{
   let url;
   try{url=new URL(u)}catch{return h(n)}
   if(url.protocol!=='https:'||url.username||url.password)return h(n);
   return '<a target="_blank" rel="noopener noreferrer" href="'+h(url.href)+'">'+ic('out')+h(n)+'</a>'
 }).join('')+'</div>'
}
function show(text,selectedNav=active,quiz=false){
 if(docFlow)stopDoc();
 stopLabClock();
 simulado.onView(quiz);active=selectedNav;
 rocket.navigation(quiz);
 $('root').innerHTML=text;window.scrollTo(0,0)
}
function pickExam(i){cert=exams[i];save();go('home')}
function go(name){session=null;filt={};({home,setup,catalog,review,study,labs,manage,achievements:achievements.home,atlas:rocket.start})[name]()}
function title(n,tag=cert.id){return '<div class="spread top"><div><div class="cap">'+h(tag)+'</div><h1>'+h(n)+'</h1></div>'+chip('Estudo individual','gray')+'</div>'}
function stats(){
 let a=cert.scored,t=sum(a,'attempts');
 return '<section class="counts">'+[[a.filter(seen).length+' / '+a.length,'Questões pontuáveis vistas','book'],[pct(sum(a,'hits'),t),'Acertos em '+t+' tentativas','chart'],[a.filter(weak).length,'Erros ou dúvidas','rev']].map(([v,c,i])=>'<article>'+ic(i)+'<b>'+v+'</b><span>'+c+'</span></article>').join('')+'</section>'
}
function home(){show(rocket.home(),'home')}
function scoped(a,n=10){
 const priority=q=>due(q)?0:!seen(q)?1:weak(q)?2:3
 return grouped(shuffle(a).sort((x,y)=>priority(x)-priority(y))).slice(0,n)
}
function quick(){let d=cert.scored.filter(due);run(scoped(d.length?d:cert.scored))}
function topicRun(i){run(scoped(cert.scored.filter(q=>q.tema===cert.topics[i])))}
function filters(search=false){
 const a=cert.qs,bs=[...new Set(a.map(q=>q.bank))],forms=[...new Set(a.map(q=>q.form))];
 let status=[['scored','Todas com nota'],['new','Ainda não vistas'],['weak','Erros e dúvidas'],['due','Revisão vencida'],['pin','Marcadas'],['case','Estudos de caso'],['amb','Discussão sem nota'],['all','Todas, inclusive discussões']];
 if(search)status.unshift(status.pop());
 return (search?'<label class="label">Buscar enunciado ou código<input type="search" id="term" placeholder="Ex. '+(cert.id==='AB-100'?'E48, MCP, reembolso':'B40, 429, voz')+'" data-input="refresh"></label>':'')+'<div class="filters">'+[['status','Seleção',status],['source','Banco',[['','Todos os bancos'],...bs.map(k=>[k,banks[k]||k])]],['theme','Tema',[['','Todos os temas'],...cert.topics.map((t,i)=>[i,t])]],['format','Formato',[['','Todos os formatos'],...forms.map(k=>[k,labels[k]])]],...(!search?[['mode','Modo',[['recall','Pensar antes de ver as opções'],['quiz','Ver opções desde o início'],['flash','Cartões de memória'],['mock','Simulado']]],['size','Tamanho da rodada',[5,10,20,30,50,9999].map(i=>[i,i===9999?'Todas as disponíveis':'Até '+i+' questões'])]]:[])].map(([id,label,vals])=>'<label class="label">'+label+'<select id="'+id+'" data-change="refresh">'+opt(vals,filt[id]??(id==='size'?10:undefined))+'</select></label>').join('')+'</div>'
}
function comparisonSet(){
 // P e E recebem dez itens cada. O total por tema respeita as faixas do guia.
 const slots=[[4,4],[4,3],[2,3]],items=[];
 cert.grupos.forEach(([,topic],i)=>['P','E'].forEach((bank,j)=>{
   let pool=shuffle(cert.scored.filter(q=>q.tema===topic&&q.bank===bank));
   pool.sort((a,b)=>Number(seen(a))-Number(seen(b)));
   items.push(...pool.slice(0,slots[i][j]))
 }));
 return shuffle(items)
}
function compareRound(){
 let items=comparisonSet();run(items);session.comparison=true
}
function comparisonPanel(){
 if(cert.id!=='AB-100')return '';
 let fresh=comparisonSet().filter(q=>!seen(q)).length;
 return '<article><div class="cap">AB-100 · Rodada independente dos filtros</div><h2 class="mt">Compare os bancos P e E</h2><p>10 autorais e 10 do Exam-Prep com as opções inicialmente ocultas. A rodada segue as faixas do guia com 8 de planejamento, 7 de desenho e 5 de implantação. No fim, confira os acertos de cada fonte.</p><div class="spread"><button id="compareRound" data-click="compareRound">Comparar em 20 questões '+ic('go')+'</button><small>'+fresh+' inéditas · '+(20-fresh)+' já vistas</small></div></article>'
}
function comparisonScore(s){
 if(!s.comparison)return '';
 return '<h3>Acertos por banco nesta rodada</h3>'+['P','E'].map(k=>{
    const a=s.results.filter(r=>r.bank===k),newItems=a.filter(r=>r.fresh),sure=newItems.filter(r=>r.sure);
    return '<div class="line"><div class="spread"><b>'+h(banks[k])+'</b><span>'+a.filter(r=>r.ok).length+' de '+a.length+' corretas</span></div><small>'+(newItems.length?sure.length+' de '+newItems.length+' inéditas certas sem dúvida.':'Todas já tinham sido vistas.')+'</small></div>'
 }).join('')+'<p class="fine">São só dez questões por fonte. Confira quais requisitos mudaram a decisão nas que você errou ou acertou com dúvida.</p>'
}
function setup(){filt={};show(title('Configurar treino')+'<article><h2>Escolha a rodada</h2>'+filters()+simulado.config()+'<div class="spread"><button id="start" class="primary" data-click="runSelected">Iniciar rodada '+ic('go')+'</button><span id="available" class="fine"></span></div></article>'+comparisonPanel()+'<article><h3>Como funciona a revisão</h3><p>Erros e dúvidas voltam em 10 minutos. Acertos seguros avançam para 1, 3, 7, 14 e 30 dias. O treino intercala questões novas e revisões. Os cartões têm autoavaliação separada da taxa de acertos.</p></article>','setup');refresh()}
function catalog(){show(title('Banco de questões')+'<article>'+filters(true)+'<div class="spread"><b id="available"></b><button class="tiny" id="start" data-click="runList">Treinar seleção '+ic('go')+'</button></div></article><div class="mt" id="results"></div>','catalog');refresh()}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function refresh(){
 let terms=norm($('term')?.value.trim()||''),st=$('status').value,theme=$('theme').value,b=$('source').value,f=$('format').value;
 viewList=cert.qs.filter(q=>(!b||q.bank===b)&&(theme===''||q.tema===cert.topics[theme])&&(!f||q.form===f)&&({scored:!q.amb,all:true,weak:weak(q),case:(q.context||q.exhibitSet||q.exhibits)&&!q.amb,new:!q.amb&&!seen(q),amb:q.amb,due:due(q),pin:pin(q)})[st]&&(!terms||(/^[a-z]+\d+$/i.test(terms)?[q.id,...q.alias||[]].some(id=>norm(id)===terms):norm([q.id,q.cue,q.text,q.meaning,q.memo,q.result,q.exhibitSet,sharedReference(q)?.title].join(' ')).includes(terms))));
 $('available').textContent=viewList.length+' disponíveis';$('start').disabled=!viewList.length;
 if($('results'))renderList();else simulado.update()
}
function tags(q,inList=false){return '<div class="chips">'+chip(q.id)+chip(labels[q.form],'gray')+(inList&&q.exhibitSet?chip(sharedReference(q)?.title||q.exhibitSet,'gray'):'')+(q.amb?chip('Sem nota','flag'):'')+(q.fix?chip('Revisada'):'')+(weak(q)?chip('Rever','flag'):'')+(pin(q)?chip('Marcada'):'')+'</div>'}
function renderList(){ $('results').innerHTML=viewList.map((q,i)=>'<article class="qcard"><div class="spread">'+tags(q,true)+(q.series?'<button class="tiny" data-click="runSeries '+i+'">Treinar série</button>':'')+'<button class="plain" data-click="runVisible '+i+'">Abrir '+ic('go')+'</button></div><p>'+h(q.text.slice(0,210))+(q.text.length>210?'…':'')+'</p></article>').join('')||'<p>Nenhuma questão corresponde a esses filtros.</p>'}
function review(){
 let a=cert.scored,w=a.filter(weak),d=a.filter(due),p=cert.qs.filter(pin);viewList=[...new Set([...w,...d,...p])];
 show(title('Minha revisão')+stats()+simulado.recent()+'<article><h2>Voltar aos pontos de dúvida</h2><div class="flex mt"><button class="primary" data-click="runWeak" '+(!w.length?'disabled':'')+'>Erros e dúvidas · '+w.length+'</button><button data-click="runDue" '+(!d.length?'disabled':'')+'>Para hoje · '+d.length+'</button><button data-click="runFavorites" '+(!p.length?'disabled':'')+'>Marcadas · '+p.length+'</button></div></article>'+reviewTrailCard()+'<article><h2>Resultado por banco</h2>'+[...new Set(a.map(q=>q.bank))].map(k=>{let rows=a.filter(q=>q.bank===k),n=sum(rows,'attempts'),c=sum(rows,'hits'),first=rows.filter(q=>typeof state(q).first==='boolean'),sure=first.filter(q=>state(q).first).length;return '<div class="line"><div class="spread"><b>'+h(banks[k]||k)+'</b><span>'+c+' de '+n+' tentativas · '+pct(c,n)+'</span></div><div class="spread fine"><span>Acertos de primeira sem dúvida</span><b>'+sure+' de '+first.length+' · '+pct(sure,first.length)+'</b></div></div>'}).join('')+'<p class="fine">O segundo indicador conta a primeira resposta de cada questão inédita. Um acerto marcado como chute ou dúvida entra no total de tentativas e fica pendente para revisão. Questões vistas primeiro como cartão ficam fora desse indicador.</p><button class="plain" data-click="auditView">Avaliar os bancos '+ic('go')+'</button></article><div id="results" class="mt"></div>','review');
 if(viewList.length)renderList()
}

function run(items,mode='recall',challenge=0){
 if(!items.length)return;session={challenge,pages:[],items:grouped(items),mode,index:0,total:0,hits:0,redo:[],results:[],from:active};rocket.track(session);startQuestion()
}
function leave(){let b=session.from,origin=session.origin;rocket.finish();session=null;if(b==='atlas')return rocket.atlas(origin);if(b==='catalog'||b==='review'||b==='achievements')go(b);else if(b==='study')study();else home()}
function startQuestion(){
 const s=session,q=s.items[s.index];
 if(s.pages[s.index]){Object.assign(s,s.pages[s.index]);paint();return}
 s.earned='';s.q=q;s.done=false;s.options=s.mode==='quiz'&&(!q.amb||q.form==='order');s.ok=null;s.flag=false;
 Object.assign(s,questionInputs(q));paint()
}
function questionInputs(q){
 const answers=q.rows.map(()=>[]),order=q.rows.map(([l,opts])=>{
   let ids=opts.map((v,j)=>j);
   if(['decision','matrix'].includes(q.form)||['decision','yesno','matrix'].includes(q.kind))return ids;
   return shuffle(ids)
 });
 return {answers,order}
}
function highlighted(q,k,txt,open=session?.done){
 if(!open)return h(txt);
 let spans=[];for(let [field,frag] of q.clues){if(field!==k)continue;let i=txt.indexOf(frag);if(i>=0)spans.push([i,i+frag.length])}
 let out='',n=0;for(let [a,b] of spans.sort((x,y)=>x[0]-y[0])){if(a<n)continue;out+=h(txt.slice(n,a))+'<mark>'+h(txt.slice(a,b))+'</mark>';n=b}return out+h(txt.slice(n))
}
function toggleMark(){
 let q=session.q;db[q.uid]={...state(q),pin:!pin(q),updated:Date.now()};save();updateMark()
}
function updateMark(){let q=session.q;let e=$('flag');e.innerHTML=ic('star')+(pin(q)?'Desmarcar':'Marcar');e.setAttribute('aria-pressed',String(pin(q)))}
function checkAnswer(i,k,checked){
 let s=session;if(s.done)return;
 let a=s.answers[i];
 if(s.q.rows[i][2].length===1)s.answers[i]=[k];
 else if(checked&&!a.includes(k))a.push(k);else if(!checked)s.answers[i]=a.filter(x=>x!==k);
 if($('quantity'))$('quantity').textContent='';
 if(s.mode==='mock')simulado.changed()
}
function options(q){
 let s=session;
 return q.rows.map(([l,o,idx],i)=>'<fieldset class="'+(['decision','matrix'].includes(q.form)&&o.length===2?'rnBinary':'')+'"><legend>'+highlighted(q,'row'+i,l|| (idx.length>1?'Marque '+idx.length+' alternativas':'Escolha uma alternativa'))+'</legend>'+s.order[i].map((k,j)=>{
 let chose=s.answers[i].includes(k),correct=idx.includes(k);
 return '<label class="pick '+(s.done&&correct?'yes':s.done&&chose?'no':'')+'"><input '+(s.done?'disabled ':'')+(chose?'checked ':'')+'type="'+(idx.length===1?'radio':'checkbox')+'" name="g'+i+'" value="'+k+'" data-change="checkAnswer '+i+' '+k+'"><span class="letter" aria-hidden="true">'+(j<26?String.fromCharCode(65+j):j+1)+'</span><span class="grow" translate="no" lang="'+language("questions")+'">'+(s.done&&correct?'✓ ':s.done&&chose?'✕ ':'')+h(o[k])+(s.done&&chose?' <b lang="pt-BR">· Sua escolha</b>':'')+'</span></label>'
 }).join('')+'</fieldset>').join('')
}
function answerList(q){return '<div class="result"><b>'+(q.amb?'Gabarito do banco para discussão':'Respostas por item')+'</b><ul>'+q.rows.map(([l,o,idx],i)=>'<li>'+(l?'<b>'+highlighted(q,'row'+i,l)+'</b> → ':'')+idx.map(k=>h(o[k])).join(' + ')+'</li>').join('')+'</ul></div>'}
function studyHelp(text){return '<span translate="no" lang="'+language('help')+'">'+h(text)+'</span>'}
function memoryBox(q){
 const text=q.memo||localMemo(q)
 if(!text)return ''
 const body=text.split(/`([^`\n]+)`/).map((s,i)=>i%2?'<code>'+h(s)+'</code>':h(s)).join('')
 return '<div class="memory">'+ic('idea')+'<div><b>Para lembrar</b><div class="memoText" translate="no" lang="'+language('help')+'">'+body+'</div></div></div>'
}
function bridge(q){
 if(cert.custom&&(!q.clues.length||!q.meaning)){
   return '<div class="bridge"><div class="summaryAnswer">'+q.clues.map(([,v])=>'<mark>'+h(v)+'</mark>').join(' ')+(q.meaning?'<p>'+studyHelp(q.meaning)+'</p>':'')+'<div class="cap">Resposta correta</div><b>'+studyHelp(q.result)+'</b></div>'+memoryBox(q)+'</div>'
 }
 const clues=q.clues.map(([key,x])=>'<p><mark translate="no" lang="'+language('questions')+'">'+h(x)+'</mark></p>').join('');
 return '<div class="bridge"><div class="steps"><div class="step"><span class="cap">1 · '+'Trecho do enunciado'+'</span>'+clues+'</div><div class="step"><span class="cap">2 · O que significa</span>'+studyHelp(q.meaning)+'</div><div class="step"><span class="cap">'+(q.amb?(q.warning?'3 · Ressalva':'3 · Ponto-chave'):'3 · Resposta')+'</span>'+studyHelp(q.result)+'</div></div>'+memoryBox(q)+'</div>'
}
function paint(){
 let s=session,q=s.q,flash=s.mode==='flash',showOpts=s.options&&(!q.amb||q.form==='order')&&!flash;
 let top=rocket.questionTop(s);
 let prompt=seriesNotice(q)+(q.intro?'<p translate="no" lang="'+language("questions")+'" class="tip">'+highlighted(q,'intro',q.intro)+'</p>':'')+'<p class="stem" translate="no" lang="'+language("questions")+'">'+highlighted(q,'text',q.text)+'</p>';
 if(q.amb&&q.form!=='order'&&q.rows.length>1)prompt+='<ol class="prompts" translate="no" lang="'+language("questions")+'">'+q.rows.map(([label],i)=>'<li>'+highlighted(q,'row'+i,label)+'</li>').join('')+'</ol>';
 const source=sources.get(q)
 if(source&&source.text!==q.text){
  const choices=showOpts||s.done?source.rows.map(([name,options],i)=>'<p>'+h(name)+'</p><ol type="A">'+s.order[i].map(index=>'<li>'+h(options[index])+'</li>').join('')+'</ol>').join(''):''
  prompt+='<details class="fine"><summary>Consultar enunciado original</summary><div translate="no" lang="'+(cert.lessons||q.bank==='R'?'pt-BR':'en-US')+'">'+(source.intro?'<p>'+h(source.intro)+'</p>':'')+'<p>'+h(source.text)+'</p>'+choices+'</div></details>'
 }
 if(s.mode==='mock')return simulado.draw(top,prompt);
 let code=q.code&&!showOpts?'<pre>'+highlighted(q,'code',q.code)+'</pre>':'';
 let body='';
 if(!s.done){
   body=prompt+code;
   if(q.amb&&q.form==='order')body+='<p class="tip">Sem nota. Compare sua sequência com a proposta da fonte.</p>';
   if(!s.options&&q.rows.length>1&&!q.amb&&!q.code&&q.form!=='order')body+='<ol class="fine">'+q.rows.map(r=>'<li>'+h(r[0])+'</li>').join('')+'</ol>';
   body+=showOpts?interactiveOptions(q)+'<p id="quantity" role="alert" class="fine"></p><div class="flex topline"><button class="primary" id="confirm" data-click="confirmAnswer">Confirmar resposta</button><button data-click="confirmDoubt">Chutei ou tive dúvida</button></div>':'<div class="tip">'+(q.amb?'Questão com ressalva. Pense nas alternativas possíveis. Esta discussão fica fora da nota.':'Tente dizer a resposta e o motivo antes de revelar.')+'</div><button id="reveal" class="primary" data-click="showOptions">'+(flash||q.amb&&q.form!=='order'?'Revelar resposta':'Mostrar alternativas')+ic('go')+'</button>'
 }else{
   let msg=q.amb?'Discussão sem nota':s.ok===null?'Confira o cartão':s.ok?(s.flag?'Acertou com dúvida':'Você acertou'):(flash?'Rever depois':'Vamos corrigir');
   let verdict='<div role="status" class="'+(q.amb||s.ok===null?'notice':s.ok?'ok':'bad')+'"><b>'+msg+'</b>'+(q.amb||s.ok===null?'':s.flag||!s.ok?' · Revisar em 10 minutos':' · Próxima revisão em '+new Date(state(q).due).toLocaleDateString(language('ui')))+'</div>';
   let next=flash&&!q.amb&&s.ok===null?'<div class="flex"><button id="remember" class="primary" data-click="recordHit">Lembrei</button><button data-click="recordMiss">Rever depois</button></div>':'<button class="primary" id="next" data-click="advance">'+(rocket.last(s)?'Concluir rodada':'Próxima questão')+ic('go')+'</button>';
   let expand='<details class="topline"><summary>'+(q.amb?'Ver gabarito original e contexto':'Ver explicação completa e fontes')+'</summary>'+(q.amb?answerList(q):'')+'<p>'+studyHelp(q.take)+'</p>'+(q.filled?'<pre>'+h(q.filled)+'</pre>':'')+(q.note&&!q.amb?'<p class="fine">'+h(q.note)+'</p>':'')+links(q.src)+'</details>';
   if(cert.custom&&!q.take)expand='';
   if(!q.amb&&s.ok!==null&&!q.context&&q.text.length<3500)expand+='<div class="flex mt"><button class="tiny" id="practiceFromQuestion" data-click="practicePrompt">'+ic('lab')+' Praticar com laboratório</button></div>';
   body=verdict+(s.earned||'')+prompt+bridge(q)+(q.amb&&q.note?'<p class="fine">'+h(q.note)+'</p>':'')+((q.rows.length>1&&!q.amb&&q.form!=='order'||flash&&!q.amb&&q.bank!=='E')?answerList(q):'')+next+expand+code;
   if(q.form==='area')body+=areas(q)
   if(showOpts&&['code','dropdown','hotspot'].includes(q.form))body+=dropdowns(q)
   if(showOpts&&q.form==='order')body+=answerList(q)+'<h3>Sua sequência</h3><ol translate="no">'+s.answers.map(([k],i)=>'<li class="'+(q.amb?'':q.rows[i][2].includes(k)?'rnFilled':'rnWrong')+'">'+h(q.rows[i][1][k])+'</li>').join('')+'</ol>'
   else if(showOpts)body+='<div class="topline"><h3>Alternativas corrigidas</h3>'+options(q)+'</div><button class="plain mt" data-click="advance">Continuar '+ic('go')+'</button>';
   else if(q.amb)body+='<details><summary>Consultar alternativas</summary>'+q.rows.map(([l,o])=>'<p><b>'+h(l)+'</b></p><ul>'+o.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul>').join('')+'</details>';
 }
 show(top+referenceView(q,body)+'</article><div class="fine">'+h(banks[q.bank]||q.bank)+'</div></div>'+rocket.rail(s)+'</div></div>','setup',true);updateMark();
 bindReferenceView()
 const tiles=document.querySelector('.rnTiles'),current=tiles.querySelector('[aria-current]');
 tiles.scrollTop=current.getBoundingClientRect().top-tiles.getBoundingClientRect().top-tiles.clientHeight/2+current.offsetHeight/2
}
function showOptions(){let s=session;
 if(s.q.amb&&s.q.form!=='order'||s.mode==='flash')s.done=true;else s.options=true;paint();
 if(s.options){let fs=document.querySelector('fieldset,.rnOrder,.rnBlanks,.rnSnippet,.rnCanvas');if(fs&&fs.getBoundingClientRect().top>innerHeight*.78)fs.scrollIntoView({block:'center'})}
}
function confirmPick(doubt){let s=session;if(s.done)return;
 if(s.q.rows.some(([l,o,idx],i)=>s.answers[i].length!==idx.length)){$('quantity').innerHTML='<span class="chip flag">Confira a quantidade de alternativas e responda a todas as partes.</span>';return}
 if(s.q.amb){s.done=true;paint();return}
 record(s.q.rows.every(([l,o,idx],i)=>s.answers[i].every(k=>idx.includes(k))),doubt)
}
function record(ok,flag){
 let s=session,q=s.q;if(q.amb||s.ok!==null)return;
 const gained=s.mode!=='flash'&&ok&&!cert.scored.some(x=>x.tema===q.tema&&state(x).hits>0);
 s.ok=ok;s.done=true;s.flag=flag;s.total++;s.hits+=Number(ok);
 const w=!ok||flag;
 s.results.push({bank:q.bank,ok,sure:ok&&!flag,fresh:!seen(q)});
 if(w)s.redo.push(q);
 applyGrade(q,s.mode,ok,flag);save();
 if(s.mode!=='flash')s.earned=achievements.afterAnswer(s);
 paint();if(gained)rocket.award(q)
}
function applyGrade(q,mode,ok,flag,now=Date.now()){
 const r=state(q),w=!ok||flag,level=w?0:Math.min(5,Math.max(1,(r.level||0)+(r.last&&now-r.last<day&&r.level?0:1)));
 if(mode!=='flash')achievements.grade(r,!w,now);
 rememberGrade(r,mode,ok,flag,now);
 if(mode!=='flash'){if(!r.tries)r.first=!!ok&&!flag;r.attempts=(r.attempts||0)+1;r.hits=(r.hits||0)+Number(ok)}
 Object.assign(r,{tries:(r.tries||0)+1,weak:w,updated:now,last:now,due:now+(w?600000:day*[0,1,3,7,14,30][level]),level});
 db[q.uid]=r;
}
function advance(){
 let s=session;if(!s.done)return;
 if(rocket.next(s))return;rocket.finish();
 if(s.challenge)return achievements.finish(s);
 show('<div class="content">'+title('Rodada concluída')+'<article><h2>'+(s.total?s.hits+' de '+s.total+(s.mode==='flash'?' lembradas':' corretas'):'Discussão encerrada')+'</h2><p>'+s.redo.length+' para rever · '+(s.items.length-s.total)+' sem nota</p>'+comparisonScore(s)+'<div class="chips">'+s.redo.map(q=>chip(q.id,'flag')).join('')+'</div><div class="flex mt">'+(s.redo.length?'<button class="primary" data-click="runAgain">Repetir erros e dúvidas</button>':'')+''+(s.redo.length&&s.mode!=='flash'?'<button id="roundTrail" data-click="reviewSession">'+ic('lab')+' Criar trilha desta rodada</button>':'')+'<button data-click="leave">Voltar</button><button data-click="review">Ver revisão</button><button data-click="go achievements">Ver conquistas</button></div></article></div>','review')
}
function auditView(){study();$('auditBlock').scrollIntoView({block:'start'})}
function compareSources(){
 if(cert.custom&&!Object.keys(cert.metrics).length)return '<article id="auditBlock"><h2>Avaliação do banco</h2><p>O cálculo de viés requer questões de escolha única com quatro opções.</p></article>';
 const result=([x,n])=>n?x+' de '+n+' ('+(100*x/n).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%)':'Sem casos';
 const sections=Object.entries(cert.metrics).map(([k,m])=>{
   let scored=cert.metricsScored[k];
   let content=[['Mais caracteres',m.long],['Menos caracteres',m.short],['Mais palavras em comum',m.echo]].map(([name,pair])=>'<div class="spread fine"><span>'+name+'</span><b>'+result(pair)+'</b></div>').join('');
   let caveat=k==='R'?'Nos cenários com abas, identifique qual requisito muda a decisão. Confira o raciocínio na justificativa.':k==='T'?'A opção mais longa acerta com frequência. Explique qual requisito elimina as demais antes de mostrar as alternativas. Confira a ressalva das discussões sem nota.':k==='C'?(m.n<20?'Poucos itens para tirar conclusões. Compare os enunciados e revise os distratores.':'Confira se é possível adivinhar a resposta pelo tamanho ou pela repetição de termos.') : k==='E'?'A opção longa entrega a resposta em mais de quatro de cada cinco casos. Tente justificar a escolha antes de abrir as opções.':k==='P'?'A escolha pela extensão ficou perto dos 25% esperados ao acaso. A amostra é pequena.':k==='B'?'Tanto opções longas quanto curtas acertam acima de 25% neste recorte. Procure a condição técnica que elimina as outras.':'Aqui a repetição de palavras acerta menos da metade. Confira a função que o enunciado exige.';
   return '<div class="line"><h3>'+h(banks[k]||k)+'</h3><p class="fine">'+m.n+' questões de escolha única com quatro alternativas.</p>'+content+(scored&&scored.n!==m.n?'<p class="fine">Considerando só as '+scored.n+' com nota, escolher a mais longa rende '+result(scored.long)+'.</p>':'')+'<p>'+caveat+'</p></div>'
 }).join('');
 return '<article id="auditBlock" style="scroll-margin-top:20px"><h2>Avaliação dos bancos</h2><p>Quantas vezes um atalho acerta sem exigir conhecimento do tema? Com quatro alternativas, um palpite aleatório tem 25% de chance. Quanto mais um atalho supera esse valor, mais cuidado a nota exige.</p>'+sections+'<details><summary>Como ler a comparação</summary><p>Os números comparam cada regra com o gabarito registrado. Cada linha exclui seus próprios empates. A contagem de palavras em comum usa termos distintos, incluindo artigos e números. A análise inclui as discussões, sem atribuir nota a elas. O aplicativo embaralha as alternativas de escolha única.</p><p>Esses testes medem pistas de redação. Para testar o conteúdo, justifique a decisão e explique por que a segunda melhor opção falha. Compare em Revisão os acertos de primeira sem dúvida com o total das tentativas.</p></details></article>'
}
function study(){
 let ab=cert.id==='AB-100',days=cert.dias||[];
 let lead='<article><h2>'+h(cert.titulo)+'</h2><p>'+h(cert.sobre)+'</p><p>'+h(cert.meta)+'</p>'+links(cert.links)+'</article>';
 if(cert.lessons)lead+=classCard()+cert.lessons.map(([tema,lesson,exercise],i)=>'<article class="mt"><h2>'+h(tema)+'</h2><p>'+h(lesson)+'</p><p class="tip">'+h(exercise)+'</p><button data-click="rocket.atlas '+i+'">Explorar no Atlas</button></article>').join('');
 let quality=ab?'<article><h2>Revisão do Exam-Prep</h2><p><b>Útil para praticar conceitos. A nota isolada é um indicador fraco de preparo.</b></p><p>No arquivo de origem, B é a resposta em 146 de 239 questões e D nunca é a correta. O aplicativo embaralha as opções. O tamanho das respostas ainda entrega pistas.</p><p>Os 239 enunciados são distintos, mas podem cobrar o mesmo conceito. Há 81 de planejamento, 88 de desenho e 70 de implantação. Isso corresponde a 33,9%, 36,8% e 29,3%. Use o guia da prova para ajustar a ênfase.</p><p>Examinei 16 itens por amostragem dirigida, incluindo um recálculo. Há 30 itens separados para discussão na triagem geral. Os 209 restantes usam os gabaritos de origem, sem validação independente integral.</p><div class="flex"><button class="tiny" data-click="runDiscussion">Ver as 30 ressalvas</button><button class="tiny" data-click="runChecked">Conferir amostra</button></div><details class="mt"><summary>Exemplo de cálculo · E48</summary><p>Quatro pessoas a €60 mil geram €240 mil anuais de benefício bruto. Depois de €50 mil de operação, sobram €190 mil por ano. O investimento de €200 mil volta em cerca de 12,6 meses. A explicação da fonte chega a 12,6 e marca 10 por ser a alternativa mais próxima. Vale memorizar o cálculo.</p></details></article>':'';
 if(isAZ())lead+=classCard()+'<article class="mt"><h2>Como usar este banco</h2><p>As questões T1 a T206 são independentes. T207 a T215 usam dois estudos de caso. Consulte o contexto antes de responder.</p><p>O RocketNeuro atualizou T95 sobre delegação de usuário, consolidou alternativas idênticas em T191 e deixou 20 itens com ressalva fora da nota. Confira erros e acertos por dúvida na revisão.</p></article>';
 let plan=days.map(([start,end,topic,lesson,task,ref],i)=>'<article><div class="spread"><div class="cap">Dia '+(i+1)+' · P'+start+' a P'+end+'</div><button class="tiny" data-click="trainDay '+i+'">Treinar este dia '+ic('go')+'</button></div><h2 class="mt">'+h(topic)+'</h2><p>'+h(lesson)+'</p><p class="tip">'+h(task)+'</p></article>').join('');
 show('<div class="content">'+title('Material de estudo')+lead+(days.length?'<details class="panel mt" open><summary>Plano de 7 dias · 60 questões autorais</summary>'+plan+'</details>':'')+compareSources()+quality+'<article><h2>Como ler as pistas</h2><p>Primeiro, diga a resposta de memória. Depois de confirmar, releia somente o trecho em amarelo, confira o sentido em português e compare com a solução. Em questões com várias escolhas, verifique cada linha do gabarito.</p><p>Antes de seguir, complete em voz alta “Eu escolhi essa resposta porque o pedido exige ___”.</p></article></div>','study')
}
function trainDay(i){let [a,b]=cert.dias[i];run(cert.qs.filter(q=>q.bank==='P'&&+q.id.slice(1)>=a&&+q.id.slice(1)<=b))}
function modal(html){$('modal').innerHTML=html;$('popup').showModal()}
function about(){modal('<h2 class="aboutBrand">'+rocket.mark+'RocketNeuro</h2><p>Material independente para estudo. As questões de treino são independentes das entidades certificadoras. Estrelas e acertos não conferem certificação. O treino funciona sem internet. Os links externos abrem o navegador.</p>'+exams.map(e=>'<details><summary>'+h(e.id)+' · Fonte e licença</summary>'+links(e.links)+'<pre class="sourcebox">'+h(e.license)+'</pre></details>').join(''))}
function backup(){
 modal('<h2>Meu backup</h2><p>O progresso fica neste dispositivo. Para estudar em outro, baixe o JSON e importe o arquivo no Windows ou na web. Não há sincronização automática.</p><p>Se tiver provas pessoais ou laboratórios adicionais, transfira primeiro os arquivos <b>.rocketneuro</b> em Gerenciar provas. Para as provas incluídas, basta o JSON.</p><p>Vale o registro mais recente de cada questão, laboratório e trilha. O backup inclui conquistas, aprovações informadas, favoritos, rascunhos, prazo do desafio e trilhas com gabaritos. A rodada em andamento fica de fora. Guarde o arquivo em local privado.</p><button class="primary" data-click="exportDb">Exportar progresso</button><div class="topline"><label class="label">Importar progresso do RocketNeuro<input type="file" accept=".json,application/json" data-change="importDb" style="display:block;margin:10px 0"></label></div><p id="backupStatus" class="fine" role="status"></p>')
}
function exportDb(){let blob=new Blob([JSON.stringify({version:1,records:db,labs104:labWork,reviewPaths,achievements:achievements.backup()})],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='RocketNeuro-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function mergeDb(input,report={}){
 if(input?.version!==1||!input.records||Array.isArray(input.records)||typeof input.records!=='object')throw Error();
 const medals=achievements.merge(input.achievements);
 const paths=mergeReviewPaths(input.reviewPaths);
 const incomingLabs=readLabs(input.labs104,[...allLabs.filter(l=>!l.personal),...privateLessons(paths)]);
 let copy={...db},changed=0;
 for(let [k,r] of Object.entries(input.records)){
   if(!all.has(k))continue;
   if(!r||typeof r!=='object')throw Error();
   let v={};for(let field of ['attempts','hits','tries','level','due','last','updated']){let n=r[field]??0;if(!Number.isSafeInteger(n)||n<0||n>8640000000000000)throw Error();v[field]=n}
   if(v.hits>v.attempts||v.attempts>v.tries||v.level>5)throw Error();v.pin=r.pin===true;v.weak=r.weak===true;
   if(typeof r.first==='boolean'&&v.attempts)v.first=r.first;
   restoreGrade(r,v);achievements.readGrade(r,v);
   if(all.get(k).amb)v={pin:v.pin,updated:v.updated};
   if(!db[k]||(v.updated||v.last)>(db[k].updated||db[k].last||0)){copy[k]=v;changed++}
 }
 if(paths!==reviewPaths)changed+=storeReviewPaths(paths);
 db=copy;save();report.achievements=achievements.restore(medals);
 return changed+mergeLabs(incomingLabs)
}
async function importDb(input){
 const f=input.files[0],status=$('backupStatus');
 if(!f)return;
 input.value='';
 if(f.size>8*1024*1024){status.textContent='O backup excede o limite de 8 MB.';return}
 try{
  const data=JSON.parse(await f.text()),report={},count=mergeDb(data,report);
  const skipped=Object.keys(data.records).filter(id=>!all.has(id)).length;
  status.textContent=(count===1?'1 registro atualizado.':count+' registros atualizados.')+
    (report.achievements?' Conquistas atualizadas.':'')+
    (skipped?' Registros sem questão correspondente neste dispositivo: '+skipped+'. Importe as provas e repita a restauração.':'');
  if(!session)go(active)
 }catch(e){status.textContent='Não foi possível restaurar. Confira o arquivo JSON e o espaço disponível neste dispositivo.'}
}
