const rocket=(()=>{
const icons=__ROCKET_ICONS__;
const ic=(n,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${icons[n]||icons.Circle}</svg>`
const mark='<img class="sinapse" width="38" height="38" alt="" src="__SINAPSE__">';
const logo=`<div class="logo">${mark}<span>Rocket<span>Neuro</span></span></div>`;

const themeButton=`<button class="rnRound switchMode" title="Alternar tema" aria-label="Alternar tema" data-click="toggleTheme"><span>${ic('Sun')}</span><span>${ic('Moon')}</span></button>`;
const colors=['#73aaff','#bd97f9','#5ad9c2','#ffad79','#94a9ff'];
const symbol=i=>['ShieldCheck','Database','Server','Network','Activity'][i%5];
const count=(n,one,many)=>n+' '+(n===1?one:many);
const pending=q=>weak(q)||due(q);
const saved=new WeakMap(),challenges=new WeakMap();
let topic=0;

function navigation(quiz){
 atlasUI.stop()
 document.body.dataset.v=quiz?'1':'2'
 document.body.classList.toggle('focused',!!(quiz&&session.focused))
 const nav=$('nav')
 const link=(a,icon,title,label='',cls='')=>`<button type="button" data-click="${a}" title="${title}" aria-label="${title}" class="navTool ${cls}">${ic(icon,18)}${label}</button>`
 nav.innerHTML=`<div class="rnHeader"><a class="rnBrand" href="#root" data-click="homeLink">${logo}</a>
 <div class="rnLinks">${link('go atlas','Orbit','Atlas','Atlas',active==='atlas'&&!quiz?'selected':'')}${link('go review','BookOpen','Revisão','Revisão',active==='review'?'selected':'')}${link('library','Library','Biblioteca','Biblioteca')}</div>
 ${link('searchAtlas','Search','Buscar prova','<span>Buscar prova</span><kbd>Ctrl K</kbd>','finder')}
 ${link('go achievements','Trophy','Conquistas','<span>Conquistas</span>','awardsLink'+(active==='achievements'?' selected':''))}
 ${link('atlasStars','Star','Estrelas conquistadas',atlasUI.total(),'starCount')}
 ${themeButton}${link('appMenu','Menu','Menu')}</div>`
}
function menu(library=false){
 const item=(a,i,name)=>`<button data-click="menuAction ${a}">${ic(i,18)}${name}</button>`
 const entries=library?
 [['planet','Globe','Abrir planeta'],['home','LayoutGrid','Visão geral'],['setup','Play','Personalizar treino'],['catalog','Library','Questões'],['labs','FlaskConical','Laboratórios'],['study','BookMarked','Material'],['favorites','Bookmark','Favoritos'],['manage','Settings2','Gerenciar provas']]:
 [['atlas','Galaxy','Atlas'],['achievements','Trophy','Conquistas'],['library','Library','Biblioteca'],['review','BookOpen','Revisão'],['manage','Settings2','Gerenciar provas'],['backup','BookMarked','Meu backup'],['languages','Globe','Idiomas'],['theme','Sun','Alternar tema'],['about','CircleHelp','Sobre e licenças']]
 modal(`<h2>${library?'Biblioteca':'Menu'}</h2><p>${h(cert.id)} · ${h(cert.titulo)}</p><div class="rnList menuOptions">${entries.map(x=>item(...x)).join('')}</div>`+(library?'':`<footer class="rnCommunity"><a target="_blank" rel="noopener noreferrer" href="https://github.com/EricKingGit/RocketNeuro">${ic('GitHub')} Contribuir</a><a href="https://github.com/sponsors/EricKingGit?frequency=one-time" target="_blank" rel="noopener noreferrer">${ic('Coffee')} Pagar um café</a></footer>`))
}
function menuAction(a){
 $('popup').close()
 if(a==='planet')return atlas()
 if(a==='library')return menu(true)
 if(a==='favorites')return favorites()
 if(a==='languages')return languageSettings()
 if(a==='backup')return backup()
 if(a==='theme')return setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark')
 if(a==='about')return about()
 go(a)
}

function meta(){return `<div class="rnMeta"><b>${h(cert.id)}</b>${h(cert.titulo)}</div>`}
function topics(){
 const groups=new Map(cert.topics.map((name,i)=>[name,{i,name,qs:[],scored:[]}]));
 for(const q of cert.qs){
  const t=groups.get(q.tema);t.qs.push(q);if(!q.amb)t.scored.push(q)
 }
 return Array.from(groups.values(),t=>{
  const a=t.scored, tries=sum(a,'attempts'),hits=sum(a,'hits');
  return {...t,tries,hits,accuracy:pct(hits,tries),done:a.filter(seen).length,review:a.filter(pending)}
 })
}
function practiceWeek(){
 const now=new Date(),days=[];
 for(let i=6;i>=0;i--){
  const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
  const end=new Date(date);end.setDate(date.getDate()+1);
  const questions=cert.scored.filter(q=>state(q).last>=date&&state(q).last<end);
  days.push({date,questions})
 }
 return days
}
function showDay(i){
 const {date,questions}=practiceWeek()[i];
 modal(`<h2>Última prática em ${date.toLocaleDateString('pt-BR')}</h2><p>Cada questão aparece apenas na data mais recente em que foi respondida ou estudada como cartão.</p>${questions.length?`<div class="chips">${questions.map(q=>chip(q.id)).join('')}</div><button class="primary mt" data-click="show.repeatDay ${i}">Treinar novamente</button>`:'<p>Nenhuma questão nesta data.</p>'}`)
}
function week(){
 const days=practiceWeek(),max=Math.max(1,...days.map(d=>d.questions.length)),total=days.reduce((a,d)=>a+d.questions.length,0);
 return `<article class="rnWeek"><div class="spread"><h2>Última prática</h2>${ic('CalendarDays')}</div>
 <small>${count(total,'questão distinta','questões distintas')} nos últimos 7 dias</small>
 <div class="rnChart">${days.map(({date,questions},i)=>`<button data-click="rocket.showDay ${i}" aria-label="${date.toLocaleDateString('pt-BR')} · ${count(questions.length,'questão','questões')}"><b>${questions.length}</b><i style="height:${Math.max(1,questions.length/max*72)}%"></i>${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][date.getDay()]}</button>`).join('')}</div></article>`
}
function favorites(){session=null;filt={status:'pin'};catalog()}
function resumeButton(){
 return saved.has(cert)?`<button class="primary" data-click="rocket.resume">Continuar sessão ${ic('ArrowRight')}</button>`:''
}
function home(){
 const a=cert.scored,t=sum(a,'attempts'),n=a.filter(pending).length,s=saved.get(cert),size=Math.min(10,n||a.length);
 const message=s?'Continue de onde parou':n?count(n,'questão para revisar','questões para revisar'):!size?'Explore as questões':a.some(seen)?'Continue seu treino':'Comece seu treino';
 const description=s?`Questão ${s.index+1} de ${s.items.length} · Sessão em andamento`:n?'Retome as dúvidas, os erros e as revisões de hoje.':!size?'Este banco ainda não tem questões com nota.':`Pratique com ${count(size,'questão','questões')} e confira a explicação após responder.`;
 const metrics=[['CheckCheck','Questões vistas',a.filter(seen).length,`de ${a.length}`],['Target','Taxa de acertos',pct(sum(a,'hits'),t),count(t,'tentativa','tentativas')],['Clock3','Revisão',n,n===1?'pendente':'pendentes']];
 return `<div class="orbit"><div class="spread rnHead"><h1>Visão geral</h1><div class="flex">
 <button class="plain" data-click="go achievements">${ic('Trophy',17)} Conquistas · ${achievements.mastery(a)} de domínio</button>
 ${themeButton}
 <button class="rnRound" title="Sobre e licenças" aria-label="Sobre e licenças" data-click="about">${ic('CircleHelp')}</button></div></div>
 <section class="hero"><div>${meta()}<h2>${message}</h2><p>${description}</p>
 <div class="flex"><button class="primary bright" data-click="${s?'rocket.resume':!size?'catalog':n?'rocket.reviewNow':'quick'}">${s?'Continuar sessão':!size?'Ver questões':n?'Revisar agora':'Iniciar treino'} ${ic('ArrowRight')}</button>${simulado.homeButton()}<button class="plain" data-click="setup">Personalizar</button></div></div></section>
 ${simulado.recent()}<article class="rnMetrics">${metrics.map(([icon,label,v,caption],i)=>`<div style="--c:${colors[[0,2,3][i]]}"><i>${ic(icon,21)}</i><div><small>${label}</small><strong>${v}</strong> <small>${caption}</small></div></div>`).join('')}</article>
 <div class="dashboard"><article><div class="spread"><h2>Desempenho por tema</h2><button class="plain" aria-label="Mapa de estudos" data-click="go atlas">${ic('ArrowUpRight')}</button></div>
 ${topics().map(({name,i,accuracy,hits,tries,done,scored})=>`<button class="rnArea" style="--c:${colors[i%5]}" data-click="rocket.atlas ${i}" title="${done} de ${scored.length} vistas · ${tries} tentativas"><i>${ic(symbol(i),17)}</i><span>${h(name)}</span>${bar(hits,tries)}<b>${accuracy}</b>${ic('ChevronRight',15)}</button>`).join('')}
 </article>${week()}</div>
 ${classCard()}<div class="spread rnExtras"><button class="plain" data-click="study">${cert.id==='AB-100'?'Plano de 7 dias':'Material de estudo'} ${ic('ArrowRight')}</button><button id="auditLink" class="plain" data-click="auditView">Avaliar os bancos ${ic('ArrowRight')}</button></div>
 <footer class="rnCommunity" aria-label="Apoie o RocketNeuro">
 <a href="https://github.com/EricKingGit/RocketNeuro" target="_blank" rel="noopener noreferrer">${ic('GitHub')} Contribuir no GitHub</a>
 <a href="https://github.com/sponsors/EricKingGit?frequency=one-time" target="_blank" rel="noopener noreferrer">${ic('Coffee')} Pagar um café</a>
 </footer></div>`
}

__ATLAS__
function atlas(index){atlasUI.mount(index)}
function topicList(){
 modal(`<h2>Temas de ${h(cert.id)}</h2><div class="rnList">${topics().map(t=>`<button data-click="show.atlas ${t.i}">${t.i+1}. ${h(t.name)} · ${achievements.mastery(t.scored)} ${ic('ChevronRight',16)}</button>`).join('')}</div>`)
}
function practice(){
 const t=topics()[topic];
 if(t.review.length)run(scoped(t.review));else if(t.scored.length)topicRun(topic);else run(t.qs.slice(0,10))
}
// Uma rodada por prova em memória. Voltar a uma resposta corrigida não a pontua outra vez.
function snapshot(s){
 const {q,answers,order,done,ok,flag,options,earned}=s;
 s.pages[s.index]={q,answers,order,done,ok,flag,options,earned}
}
function answered(page){return !!page?.done&&(page.q.amb||page.ok!==null)}
function last(s){return s.items.every((q,i)=>answered(i===s.index?s:s.pages[i]))}
function jump(i){
 const s=session;
 if(i<0||i>=s.items.length||lockedPage(i))return;
 snapshot(s);s.index=i;startQuestion()
}
function next(s){
 snapshot(s);
 const i=s.items.findIndex((q,j)=>j>s.index&&!answered(s.pages[j]));
 const dest=i<0?s.items.findIndex((q,j)=>!answered(s.pages[j])):i;
 if(dest<0)return false;
 jump(dest);return true
}
function questionTop(s){
 const q=s.q;
 return `<div class="pulsar"><div class="spread rnToolbar">${meta()}<div class="flex"><button class="plain" aria-pressed="${!!s.focused}" data-click="rocket.focus">${ic(s.focused?'Minimize':'Maximize',16)} ${s.focused?'Sair do foco':'Modo foco'}</button><button class="rnRound" aria-label="Pausar e voltar" title="Pausar e voltar" data-click="rocket.pause">${ic('X',18)}</button></div></div>
 <div class="rnGrid"><div class="quiz"><article>
 <div class="rnWave spread"><div>${s.mode==='mock'?simulado.caption(s):'<div class="cap">'+(s.challenge?'Desafio · ':'')+'Questão '+String(s.index+1).padStart(2,'0')+' de '+s.items.length+'</div>'}<h1>${h(q.tema)}</h1></div><button class="tiny" id="flag" data-click="${s.mode==='mock'?'sim mark':'toggleMark'}"></button></div>
 <div class="spread qhead">${tags(q)}</div>`
}
function rail(s){
 const pages=s.items.map((q,i)=>i===s.index?s:s.pages[i]);
 const done=pages.filter(answered).length;
 const cells=pages.map((p,i)=>{
  const kind=answered(p)?p.q.amb?'read':p.ok&&!p.flag?'right':'retry':'';
  const state={read:'Discussão',right:'Acerto',retry:'Revisar','':'Sem resposta'}[kind];
  return `<button class="${kind}" aria-label="Questão ${i+1} · ${state}" ${s.index===i?'aria-current="step"':''} ${lockedPage(i)?'disabled':''} data-click="rocket.jump ${i}">${String(i+1).padStart(2,'0')}${kind==='right'?' ✓':kind==='retry'?' ⚑':''}</button>`
 }).join('');
 return `<div class="rnRail"><article><div class="spread"><h2>${s.challenge?'Desafio · '+s.challenge+' / '+s.items.length:'Nesta sessão'}</h2>${ic('LayoutGrid',16)}</div>
 <small>${done} de ${pages.length} respondidas</small>${bar(done,pages.length)}
 <div class="rnTiles">${cells}</div><small>✓ Acerto &nbsp; ⚑ Revisar</small><button data-click="rocket.pause">${ic('Pause',16)} Pausar sessão</button></article>
 <p class="fine">${s.mode==='flash'?'Avalie se você se lembrou da resposta. Os cartões ficam fora da taxa de acertos.':'Use “Chutei ou tive dúvida” para rever a questão mesmo se acertar.'}</p></div>`
}
function resume(){if(saved.has(cert)){session=saved.get(cert);paint()}}
function pause(){if(session.mode==='mock')return simulado.pause();snapshot(session);session.focused=false;
 if(session.challenge)return go('achievements')
 if(session.from==='atlas'){const i=session.origin;session=null;atlas(i)}else go('home')}
function focus(){session.focused=!session.focused;paint();document.querySelector('.rnToolbar button').focus()}
return {mark,navigation,home,atlas,start:()=>atlasUI.mount(undefined,true),menu,menuAction,atlasUI,award:atlasUI.award,favorites,practice,topicList,showDay,repeatDay:i=>run(practiceWeek()[i].questions),
 reviewNow:()=>run(scoped(cert.scored.filter(pending))),questionTop,rail,jump,next,last,pause,resume,focus,
 pendingChallenge:()=>challenges.has(cert),resumeChallenge:()=>{session=challenges.get(cert);paint()},
 track:s=>{s.origin=topic;(s.challenge?challenges:saved).set(cert,s)},finish:()=>(session?.challenge?challenges:saved).delete(cert)}
})();
