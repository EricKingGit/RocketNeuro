const rocket=(()=>{
const icons=__ROCKET_ICONS__;
const ic=(n,size=19)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${icons[n]||icons.Circle}</svg>`
const mark='<img class="sinapse" width="38" height="38" alt="" src="__SINAPSE__">';
const logo=`<div class="logo">${mark}<span>Rocket<span>Neuro</span></span></div>`;

const themeButton=`<button class="rnRound switchMode" title="Alternar tema" aria-label="Alternar tema" data-click="toggleTheme"><span>${ic('Sun')}</span><span>${ic('Moon')}</span></button>`;
const list=[
 ['home','Visão geral','LayoutGrid'],['setup','Treinar','Play'],['catalog','Questões','Library'],
 ['review','Revisão','BookOpen'],['study','Material','BookMarked'],['labs','Laboratórios','FlaskConical'],
 ['atlas','Mapa de estudos','Orbit'],['manage','Gerenciar provas','Settings2']
];
const colors=['#73aaff','#bd97f9','#5ad9c2','#ffad79','#94a9ff'];
const symbol=i=>['ShieldCheck','Database','Server','Network','Activity'][i%5];
const count=(n,one,many)=>n+' '+(n===1?one:many);
const pending=q=>weak(q)||due(q);
const saved=new WeakMap();
let topic=0;
function navigation(quiz){
 document.body.dataset.v=quiz?'1':active==='atlas'?'2':'0';
 document.body.classList.toggle('focused',!!(quiz&&session.focused));
 const nav=$('nav');
 nav.classList.remove('unfold');
 nav.innerHTML=`<a class="rnBrand" href="#root" data-click="homeLink">${logo}</a>
 <button class="rnMenu" aria-expanded="false" data-click="toggleMenu">${ic('Menu')} Menu</button>
 <nav aria-label="Área de estudo">${list.map(([id,name,icon])=>`<button class="nav ${active===id?'on':''}" ${active===id?'aria-current="page"':''} data-click="go ${id}">${ic(icon,17)}${name}</button>`).join('')}</nav>
 <button class="nav favorites" data-click="rocket.favorites">${ic('Bookmark',17)} Favoritos</button>
 <div class="cap">Certificações</div><div class="exams">${exams.map((e,i)=>`<button class="exam ${e===cert?'sel':''}" data-click="pickExam ${i}"><i></i>${h(e.id)}<small>${e.qs.length}</small></button>`).join('')}</div>
 <div class="base"><button class="nav" data-click="backup" aria-label="Meu backup" title="Meu backup">${ic('BookMarked')}<span>Meu backup</span></button>
 <button class="nav" data-click="about" aria-label="Sobre e licenças" title="Sobre e licenças">${ic('CircleHelp')}<span>Sobre e licenças</span></button>${themeControl()}${themeButton}<small>RocketNeuro 1.5</small></div>`;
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
 ${themeButton}
 <button class="rnRound" title="Sobre e licenças" aria-label="Sobre e licenças" data-click="about">${ic('CircleHelp')}</button></div></div>
 <section class="hero"><div>${meta()}<h2>${message}</h2><p>${description}</p>
 <div class="flex"><button class="primary bright" data-click="${s?'rocket.resume':!size?'catalog':n?'rocket.reviewNow':'quick'}">${s?'Continuar sessão':!size?'Ver questões':n?'Revisar agora':'Iniciar treino'} ${ic('ArrowRight')}</button><button class="plain" data-click="setup">Personalizar</button></div></div></section>
 <article class="rnMetrics">${metrics.map(([icon,label,v,caption],i)=>`<div style="--c:${colors[[0,2,3][i]]}"><i>${ic(icon,21)}</i><div><small>${label}</small><strong>${v}</strong> <small>${caption}</small></div></div>`).join('')}</article>
 <div class="dashboard"><article><div class="spread"><h2>Desempenho por tema</h2><button class="plain" aria-label="Mapa de estudos" data-click="go atlas">${ic('ArrowUpRight')}</button></div>
 ${topics().map(({name,i,accuracy,hits,tries,done,scored})=>`<button class="rnArea" style="--c:${colors[i%5]}" data-click="rocket.atlas ${i}" title="${done} de ${scored.length} vistas · ${tries} tentativas"><i>${ic(symbol(i),17)}</i><span>${h(name)}</span>${bar(hits,tries)}<b>${accuracy}</b>${ic('ChevronRight',15)}</button>`).join('')}
 </article>${week()}</div>
 ${classCard()}<div class="spread rnExtras"><button class="plain" data-click="study">${cert.id==='AB-100'?'Plano de 7 dias':'Material de estudo'} ${ic('ArrowRight')}</button><button id="auditLink" class="plain" data-click="auditView">Avaliar os bancos ${ic('ArrowRight')}</button></div>
 <footer class="rnCommunity" aria-label="Apoie o RocketNeuro">
 <a href="https://github.com/EricKingGit/RocketNeuro" target="_blank" rel="noopener noreferrer">${ic('GitHub')} Contribuir no GitHub</a>
 <a href="https://github.com/sponsors/EricKingGit?frequency=one-time" target="_blank" rel="noopener noreferrer">${ic('Coffee')} Pagar um café</a>
 </footer></div>`
}

// Até cinco temas por órbita. Evita uma página com um único planeta em bancos de seis temas.
function atlas(index=0){
 const groups=topics();
 topic=groups[index]?index:0;
 const t=groups[topic];
 if(!t){show(title('Mapa de estudos')+'<p>Adicione questões para visualizar o mapa.</p>','atlas');return}
 const pages=Math.ceil(groups.length/5),size=Math.ceil(groups.length/pages),page=Math.floor(topic/size);
 const visible=groups.slice(page*size,(page+1)*size);
 const points=[[],[[50,42]],[[26,32],[73,55]],[[18,48],[50,20],[82,48]],[[18,30],[67,21],[82,63],[33,68]],[[16,34],[44,21],[80,33],[68,68],[29,69]]][visible.length];
 const orbit=points.map(([x,y],j)=>{
  const g=visible[j],n=g.review.length;
  return `<button class="rnPlanet" aria-pressed="${g===t}" style="--x:${x}%;--y:${y}%;--planet:var(--p${j});--c:${colors[j]}" data-click="rocket.select ${g.i}" title="${h(g.name)}"><i></i><span>${h(g.name)}</span><small>${n?count(n,'pendente','pendentes'):g.done?'Em dia':'Sem prática'}</small></button>`
 }).join('');
 const trail=points.map(([x,y],j)=>{
  if(!j)return 'M'+x+' '+y;
  const [a,b]=points[j-1];return `Q${(a+x)/2+(y-b)*.18} ${(b+y)/2-(x-a)*.18} ${x} ${y}`
 }).join(' ');
 const qs=t.review.length?t.review:t.qs;
 const more=pages>1?`<div class="spread rnPages"><button class="tiny" ${page?'':'disabled'} data-click="rocket.atlas ${(page-1)*size}">Anterior</button>${page+1} / ${pages}<button class="tiny" ${page+1<pages?'':'disabled'} data-click="rocket.atlas ${(page+1)*size}">Próxima</button></div>`:'';
 const panel=`<article class="rnDetail" style="--c:${colors[topic%size]}">
 <div class="spread"><i>${ic(symbol(topic))}</i><div class="cap">Tema ${topic+1} / ${groups.length}</div></div>
 <h2>${h(t.name)}</h2>
 <div class="flex"><b class="rnRate" style="--rate:${t.tries?t.accuracy:'0%'}">${t.accuracy}</b><div><b>Taxa de acertos</b><br><small>${t.hits} de ${t.tries} respostas</small></div></div>
 <small>${t.done} de ${t.scored.length} vistas com nota${cert.grupos?.[topic]?.[2]?' · Peso no guia '+h(cert.grupos[topic][2]):''}</small>
 <div class="rnList"><h3>${t.review.length?'Questões da revisão':'Questões do tema'}</h3>${qs.slice(0,3).map(q=>`<button data-click="runQuestion ${cert.qs.indexOf(q)}" title="${h(q.text.slice(0,180))}">${ic(weak(q)?'Flag':'BookOpen',15)}${h(q.id)} · ${h(labels[q.form])} ${ic('ChevronRight',14)}</button>`).join('')}</div>
 <button class="primary" data-click="rocket.practice">${t.review.length?'Revisar tema':t.scored.length?'Treinar tema':'Abrir discussão'} ${ic('ArrowRight')}</button>
 <button class="plain" data-click="rocket.topicList">Ver temas em lista</button></article>`;
 show(`<div class="atlas"><div class="spread rnHead"><div>${meta()}<h1>Mapa de estudos</h1></div>${resumeButton()||'<button data-click="go review">Minha revisão →</button>'}</div>
 <div class="rnMap"><div class="rnSky"><div class="rnLegend">${ic('Orbit')} ${count(cert.scored.filter(pending).length,'pendente','pendentes')} · ${count(groups.length,'tema','temas')}</div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${trail}" fill="none" stroke="#b0caff" stroke-dasharray="5 8" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${orbit}
 <div class="rnHint">${ic('Crosshair',15)} Selecione um planeta para explorar o tema</div></div>${panel}</div>${more}</div>`,'atlas')
}
function select(i){
 const y=window.scrollY;atlas(i);
 document.querySelector('.rnPlanet[aria-pressed=true]').focus({preventScroll:true});
 window.scrollTo(0,y);
 if(innerWidth<951)document.querySelector('.rnDetail').scrollIntoView({block:'nearest'})
}
function topicList(){
 modal(`<h2>Temas de ${h(cert.id)}</h2><div class="rnList">${topics().map(t=>`<button data-click="show.atlas ${t.i}">${h(t.name)} ${ic('ChevronRight',16)}</button>`).join('')}</div>`)
}
function practice(){
 const t=topics()[topic];
 if(t.review.length)run(scoped(t.review));else if(t.scored.length)topicRun(topic);else run(t.qs.slice(0,10))
}
// Uma rodada por prova em memória. Voltar a uma resposta corrigida não a pontua outra vez.
function snapshot(s){
 const {q,answers,order,done,ok,flag,options}=s;
 s.pages[s.index]={q,answers,order,done,ok,flag,options,caseOpen:document.querySelector('.case')?.open}
}
function answered(page){return !!page?.done&&(page.q.amb||page.ok!==null)}
function last(s){return s.items.every((q,i)=>answered(i===s.index?s:s.pages[i]))}
function jump(i){
 const s=session;
 if(i<0||i>=s.items.length)return;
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
 <div class="rnWave spread"><div><div class="cap">Questão ${String(s.index+1).padStart(2,'0')} de ${s.items.length}</div><h1>${h(q.tema)}</h1></div><button class="tiny" id="flag" data-click="toggleMark"></button></div>
 <div class="spread qhead">${tags(q)}</div>`
}
function rail(s){
 const pages=s.items.map((q,i)=>i===s.index?s:s.pages[i]);
 const done=pages.filter(answered).length;
 const cells=pages.map((p,i)=>{
  const kind=answered(p)?p.q.amb?'read':p.ok&&!p.flag?'right':'retry':'';
  const state={read:'Discussão',right:'Acerto',retry:'Revisar','':'Sem resposta'}[kind];
  return `<button class="${kind}" aria-label="Questão ${i+1} · ${state}" ${s.index===i?'aria-current="step"':''} data-click="rocket.jump ${i}">${String(i+1).padStart(2,'0')}${kind==='right'?' ✓':kind==='retry'?' ⚑':''}</button>`
 }).join('');
 return `<div class="rnRail"><article><div class="spread"><h2>Nesta sessão</h2>${ic('LayoutGrid',16)}</div>
 <small>${done} de ${pages.length} respondidas</small>${bar(done,pages.length)}
 <div class="rnTiles">${cells}</div><small>✓ Acerto &nbsp; ⚑ Revisar</small><button data-click="rocket.pause">${ic('Pause',16)} Pausar sessão</button></article>
 <p class="fine">${s.mode==='flash'?'Avalie se você se lembrou da resposta. Os cartões ficam fora da taxa de acertos.':'Use “Chutei ou tive dúvida” para rever a questão mesmo se acertar.'}</p></div>`
}
function resume(){if(saved.has(cert)){session=saved.get(cert);paint()}}
function pause(){snapshot(session);session.focused=false;
 if(session.from==='atlas'){const i=session.origin;session=null;atlas(i)}else go('home')}
function focus(){session.focused=!session.focused;paint();document.querySelector('.rnToolbar button').focus()}
return {mark,navigation,home,atlas,select,favorites,practice,topicList,showDay,repeatDay:i=>run(practiceWeek()[i].questions),
 reviewNow:()=>run(scoped(cert.scored.filter(pending))),questionTop,rail,jump,next,last,pause,resume,focus,
 track:s=>{s.origin=topic;saved.set(cert,s)},finish:()=>saved.delete(cert)}
})();
