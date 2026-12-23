
function draw(){
 root.host.dataset.motion=moving?'on':'off'
 app.innerHTML=`<div class="line head"><h1>Atlas</h1><nav aria-label="Atlas">${[['galaxies','Galaxy','Galáxias'],['overview','Orbit','Sistema'],['landing','Globe','Planeta']].map(([action,ico,name],j)=>`<button data-act="${action}" aria-pressed="${(level<2?0:surface?2:1)===j}">${ic(ico,17)}${name}</button>`).join('')}</nav><div class="tools">${btn('motion',ic(moving?'Pause':'Play'),'square',moving?'Pausar animações':'Ativar animações')}${btn(saved.has(cert)?'resume':'review',saved.has(cert)?'Continuar sessão':'Minha revisão','outline')}</div></div>
 ${crumbs()}${level<2?galaxyMap():`<div class="split">${surface?closeup():system()}${detail()}</div>`}
 <div class="foot">${level<2?'Selecione um destino para explorar.':surface?'Arraste o planeta para girar ou escolha uma competência.':'Selecione um planeta para explorar a prova.'}${level===2?btn('topics',ic('Layers',16)+' Temas em lista','plain'):''}</div>`
 stars();startGlobe()
}
function mount(index){
 catalogMap();locate(cert.id)
 selectExam(index??(selectedExam===cert?t:undefined));level=2;surface=true;pendingTurn=t
 show('<div id="atlasView"></div>','atlas')
 root=document.getElementById('atlasView').attachShadow({mode:'open'})
 root.append(document.getElementById('atlasTheme').content.cloneNode(true))
 app=document.createElement('div');root.append(app)
 root.addEventListener('click',activate)
 draw()
}
function pick(j){
 let previous=offset
 t=topic=j;offset=Math.floor(t/7)*7
 if(!surface||previous!==offset){surface=true;pendingTurn=t;draw();return}
 $('.detail').outerHTML=detail()
 $('.placetitle').innerHTML='<small>CONTINENTE '+String(t+1).padStart(2,'0')+'</small><strong>'+esc(groups[t].name)+'</strong>'
 world.nodes.forEach((node,i)=>node.firstChild.classList.toggle('chosen',i+offset===t))
 aim(t)
}
function chooser(search){
 modal(`<h2>${search?'Buscar prova':points()+' estrelas de estudo'}</h2>${search?'<input id="findAtlas" type="search" placeholder="Nome ou código" aria-label="Nome ou código da prova">':'<p>O primeiro acerto de uma questão com nota rende uma estrela para a competência. Um planeta compartilhado entre objetivos só pontua uma vez. As estrelas representam prática, não aprovação oficial.</p>'}<div class="rnList">${exams.map((x,i)=>`<button data-click="atlasOpen ${i}">${esc(x.id)} · ${esc(x.titulo)} · ${nstar(x.id)}/${x.topics.length} ★</button>`).join('')}</div><p id="emptySearch" hidden>Nenhuma prova encontrada.</p>`)
 if(search){
  const field=document.getElementById('findAtlas');field.focus()
  field.oninput=()=>{
   const buttons=[...document.querySelectorAll('#modal .rnList button')]
   for(const b of buttons)b.hidden=!b.textContent.toLowerCase().includes(field.value.toLowerCase().trim())
   document.getElementById('emptySearch').hidden=buttons.some(b=>!b.hidden)
  }
 }
}
function activate(ev){
 const button=ev.target.closest('button[data-act]')
 if(!button)return
 const [action,arg]=button.dataset.act.split(':'),j=Number(arg),r=button.getBoundingClientRect()
 let focus=button.dataset.act,up=false
 switch(action){
  case 'topics':return topicList()
  case 'material':return go('study')
  case 'resume':return resume()
  case 'review':return go('review')
  case 'organize':return go('manage')
  case 'train':return practice()
  case 'search':case 'stars':return chooser(action==='search')
  case 'info':return modal('<h2>Como explorar o Atlas</h2><p>Galáxias agrupam instituições. Cada sistema mostra um objetivo e os planetas representam provas. Você pode praticar em qualquer ordem.</p><p>Gire o planeta com o dedo, o mouse ou as setas. Cada continente é uma competência. Selecione o nome para centralizar a região.</p><p>Ganhe uma estrela no primeiro acerto com nota de cada competência. As tentativas anteriores já contam. Para rever uma questão, abra as estatísticas abaixo da lista.</p>')
  case 'credential':return modal(`<h2>${esc(path()[2])}</h2><p>${esc(path()[3])}</p><p>A ordem sugerida não bloqueia a prática. Consulte os requisitos oficiais em Material.</p><div class="rnList">${path()[1].map(c=>`<button data-click="atlasOpen ${exams.indexOf(byCode.get(c))}">${esc(c)} · ${exam(c)[0]}</button>`).join('')}</div>`)
  case 'questions':{
   const a=groups[t],qs=a.review.length?a.review:a.qs
   return modal(`<h2>${esc(a.name)}</h2><p>${a.hits} acertos em ${a.tries} tentativas · ${a.review.length} para revisar</p><div class="rnList">${qs.map(q=>`<button data-click="runQuestion ${cert.qs.indexOf(q)}">${esc(q.id)} · ${esc(q.text.slice(0,105))}</button>`).join('')}</div>`)
  }
  case 'motion':moving=!moving;break
  case 'spin':if(!moving){moving=true;turning=true}else turning=!turning;break
  case 'galaxies':level=0;page=0;break
  case 'systems':case 'pathpick':level=1;page=Math.floor(s/3);break
  case 'older':case 'newer':{
   const pages=Math.ceil(galaxy().paths.length/3)
   page=(page+pages+(action==='older'?-1:1))%pages;break
  }
  case 'galaxy':g=j;s=e=page=0;level=1;focus='systems';break
  case 'path':s=j;e=0;selectExam();level=2;surface=false;focus='planet:0';up=true;break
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
 if(up)root.host.scrollIntoView({block:'start'})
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
return {mount,award,stop(){cancelAnimationFrame(spinFrame);world=null;root=null;app=null}}
