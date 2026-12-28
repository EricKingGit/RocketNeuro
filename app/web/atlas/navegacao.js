function mount(index,home=false){
 openedLab=null
 catalogMap();locate(cert.id)
 selectExam(index??(selectedExam===cert?t:undefined));level=home?0:2;surface=true;pendingTurn=t
 show('<div id="atlasView"></div>','atlas')
 root=document.getElementById('atlasView').attachShadow({mode:'open'})
 ui.observe(root)
 root.append(document.getElementById('atlasTheme').content.cloneNode(true))
 app=document.createElement('div');root.append(app)
 root.addEventListener('click',activate)
 draw()
}
function pick(j){
 scope="one";labIndex=0
 let previous=offset
 t=topic=j;offset=Math.floor(t/7)*7
 if(!surface||previous!==offset){surface=true;pendingTurn=t;draw();return}
 updatePanel()
 aim(t)
}
function activate(ev){
 const button=ev.target.closest('button[data-act]')
 if(!button)return
 const [action,arg]=button.dataset.act.split(':'),j=Number(arg),r=button.getBoundingClientRect()
 let focus=button.dataset.act,up=false
 switch(action){
  case 'achievements':return go('achievements')
  case 'summary':return go('home')
  case 'current':locate(cert.id);selectExam(selectedExam===cert?t:undefined);level=2;surface=true;pendingTurn=t;up=true;break
  case 'direct':chooseExam(j);up=true;break
  case 'map':chartType=arg;page=0;break
  case 'scope':case 'activity':case 'labpick':{
   const y=$('.labsList')?.scrollTop||0
   if(action==='scope')scope=arg
   if(action==='activity'){
    activity=arg
    if(arg==='labs'&&workshops.find())scope='all'
   }
   labIndex=action==='labpick'?j:0
   updatePanel()
   if(action==='labpick')$('.labsList').scrollTop=y
   root.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true})
   return
  }
  case 'runQ':return runQuestions()
  case 'planetMock':return simulado.launch(false,true)
  case 'planetSetup':return simulado.configure(scope==='all'?null:t)
  case 'launchLab':return launchLab()
  case 'goals':return modal('<h2>Rotas de estudo</h2><div class="rnList">'+gs.slice(0,3).flatMap((group,k)=>group.paths.map((p,i)=>p[4]?'':'<button data-click="openRoute '+k+' '+i+'">'+esc(p[2])+' · '+esc(p[1].join(' / '))+'</button>')).join('')+'</div>')
  case 'all':case 'change':return suggestions(true)
  case 'skills':case 'topics':return topicList()
  case 'material':return go('study')
  case 'resume':return resume()
  case 'review':return go('review')
  case 'organize':return go('manage')
  case 'train':return practice()
  case 'search':case 'stars':return suggestions(action==='search')
  case 'info':return modal('<h2>Como explorar o Atlas</h2><p>Galáxias agrupam instituições. Cada sistema mostra um objetivo e os planetas representam provas. Você pode praticar em qualquer ordem.</p><p>Gire o planeta com o dedo, o mouse ou as setas. Cada continente é uma competência. Selecione o nome para centralizar a região.</p><p>O número na estrela identifica a competência. Ela fica branca no primeiro acerto com nota, mesmo com 0% de domínio. O anel mostra o percentual de questões consolidadas.</p><p>A estrela muda com o domínio atual. Bronze aos 25%, prata aos 50%, ouro aos 75% e diamante aos 100%. As medalhas guardam o nível mais alto que você alcançou.</p><p>Para rever uma questão, abra as estatísticas abaixo da lista.</p>')
  case 'credential':return modal(`<h2>${esc(path()[2])}</h2><p>${esc(path()[3])}</p><p>A ordem sugerida não bloqueia a prática. Consulte os requisitos oficiais em Material.</p><div class="rnList">${path()[1].map(c=>`<button data-click="atlasOpen ${exams.indexOf(byCode.get(c))}">${esc(c)} · ${exam(c)[0]}</button>`).join('')}</div>`)
  case 'questions':{
   const a=groups[t],qs=a.review.length?a.review:a.qs
   return modal(`<h2>${esc(a.name)}</h2><p>${a.hits} acertos em ${a.tries} tentativas · ${a.review.length} para revisar</p><div class="rnList">${qs.map(q=>`<button data-click="runQuestion ${cert.qs.indexOf(q)}">${esc(q.id)} · ${esc(q.text.slice(0,105))}</button>`).join('')}</div>`)
  }
  case 'motion':case 'spin':{
   if(action==='motion')moving=!moving
   else if(!moving){moving=true;turning=true}
   else turning=!turning
   root.host.dataset.motion=moving?'on':'off'
   flybys.sync()
   cruise?.sync()
   $('[data-act="motion"]').outerHTML=pause()
   const spin=$('[data-act="spin"]')
   if(spin)spin.outerHTML=spinButton()
   $(`[data-act="${action}"]`).focus({preventScroll:true})
   return
  }
  case 'galaxies':level=0;page=0;break
  case 'systems':case 'pathpick':level=1;page=Math.floor((chartType==="tests"?Math.max(0,allCodes(g).indexOf(cert.id)):s)/3);break
  case 'older':case 'newer':{
   const pages=Math.ceil((chartType==='tests'?allCodes(g):galaxy().paths).length/3)
   page=(page+pages+(action==='older'?-1:1))%pages;break
  }
  case 'galaxy':chartType='systems';g=j;s=e=page=0;level=1;focus='systems';break
  case 'path':s=j;e=Math.max(0,path()[1].indexOf(cert.id));selectExam();level=2;surface=false;focus='planet:0';up=true;break
  case 'overview':case 'backspace':selectExam(level===2?t:undefined);level=2;surface=false;focus='planet:'+e;break
  case 'leg':case 'planet':case 'landing':{
   const same=j===e||action==='landing'
   if(action!=='landing')e=j
   selectExam(same&&level===2?t:undefined);level=2;surface=true;pendingTurn=t;focus='backspace';up=true;break
  }
  case 'skill':case 'prev':case 'forward':case 'page':{
   const n=groups.length,dir=action==='prev'?-1:1
   const pages=Math.ceil(n/7)
   const k=action==='skill'?j:action==='page'?7*((offset/7+j+pages)%pages):(t+dir+n)%n
   pick(k)
   if(!button.closest('.pinpoint')){
    const el=action==='skill'?$('.skill.selected'):$(`[data-act="${focus}"]`)
    el?.focus({preventScroll:true})
    if(innerWidth<=820&&action==='skill')$('.surface').scrollIntoView({block:'start',behavior:moving?'smooth':'instant'})
   }
   return
  }
  default:return
 }
 draw()
 $(`[data-act="${focus}"]`)?.focus({preventScroll:true})
 if(up)window.scrollTo(0,0)
 if(moving&&['leg','planet','path','galaxy','landing'].includes(action))travel(r)
}
function award(q){
 const node=document.querySelector('.pulsar .ok')
 if(!node)return
 node.insertAdjacentHTML('afterbegin','<span class="rnPrize">'+ic('Star',24)+' Estrela conquistada · '+esc(q.tema)+'</span>')
 if(!moving)return
 const prize=node.firstChild
 prize.animate([{transform:'scale(.86)',opacity:.1},{transform:'scale(1.04)',opacity:1},{transform:'none'}],{duration:680})
 const star=prize.querySelector('svg').getBoundingClientRect()
 for(let i=0;i<12;i++){
  const spark=document.createElement('i'),a=i*Math.PI/6,r=i%2?44:66
  spark.setAttribute('aria-hidden','true')
  Object.assign(spark.style,{position:'fixed',left:star.left+10+'px',top:star.top+10+'px',width:'5px',height:'5px',borderRadius:'50%',pointerEvents:'none',zIndex:100,background:i%2?'#92eaff':'#ffd073'})
  document.body.appendChild(spark)
  const fx=spark.animate([{opacity:1,transform:'scale(.6)'},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) scale(1.4)'}],{duration:640,easing:'ease-out'})
  fx.onfinish=fx.oncancel=()=>spark.remove()
 }
}
function openRoute(k,i){
 dialog.close();g=k;s=i;e=0;selectExam();level=2;surface=false;draw();window.scrollTo(0,0)
}
return {mount,award,labList,planet:c=>exam(c)[1],openRoute,total,suggestions,fromPlanet:l=>l===openedLab,stop(){
 flybys?.stop();flybys=null
 cruise?.stop();cruise=null
 cancelAnimationFrame(spinFrame);world=null;root=null;app=null
}}
