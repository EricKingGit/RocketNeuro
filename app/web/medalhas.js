// Órbita + Aurora. Os SVGs compartilham a geometria, mas nunca os IDs de gradientes.
const medals=(()=>{
const metals=[
 ['#dde6f3','#bdc9db','#8899b3','#455679','#192c48'],
 ['#ffefd3','#ffb778','#db6f39','#75311e','#371327'],
 ['#ffffff','#e9f7ff','#9cb9dc','#4d709c','#182948'],
 ['#fffde0','#ffdf78','#f8a328','#a8540f','#572508'],
 ['#efffff','#88fbff','#36c4fc','#3a73d9','#143b93'],
 ['#e5faff','#9bd6ff','#4395ff','#2355bc','#102e6d'],
 ['#f7e8ff','#dabaff','#995df9','#5732ae','#351853'],
 ['#dcfff5','#aaffdf','#1cbe97','#0b7669','#0c374a']
]
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
const cross='M0 -11 Q.65 -1 9 0 Q.65 1 0 11 Q-.65 1 -9 0 Q-.65 -1 0 -11'
function sparkle(x,y,k,color,i=0){
 return '<g transform="translate('+x+' '+y+') scale('+k+')"><path class="twinkle" style="animation-delay:-'+(i*.59)+'s" d="'+cross+'" fill="'+color+'"/></g>'
}
let serial=0
function artwork(t,shape,path,big){
 const key='rnGem'+(++serial)+'-',id=s=>key+s,paint=s=>'url(#'+id(s)+')'
 const accent='#59adff'
 const [white,pale,base,deep,shade]=metals[t], metal=paint('metal'), glossy=paint('gloss'), tint=paint('tint')
 const grad=(name,arr,pos='x1="0%" y1="0%" x2="75%" y2="100%"',kind='linearGradient')=>'<'+kind+' id="'+id(name)+'" '+pos+'>'+arr.map((c,i)=>'<stop offset="'+100*i/(arr.length-1)+'%" stop-color="'+(Array.isArray(c)?c[0]:c)+'" stop-opacity="'+(Array.isArray(c)?c[1]:1)+'"/>').join('')+'</'+kind+'>'
 const rad=(n,a,pos='cx="50%" cy="50%" r="50%"')=>grad(n,a,pos,'radialGradient')
 const circle=(r,fill,stroke='none',w=0,more='')=>'<circle r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+more+'/>'
 const ring=(r,stroke,w,more='')=>circle(r,'none',stroke,w,more)
 const defs=grad('metal',[deep,pale,white,base,deep,pale,white,base,deep])+grad('gloss',[deep,base,white,pale,base,deep,shade],'x1="0" y1="0" x2="1" y2=".35"')+
 grad('tint',[white,pale,base,deep],'x1=".2" y1="0" x2=".6" y2="1"')+
 grad('rim',['#fff','#98fdff','#627cff','#dd8aff','#8c9cff','#ccffff'])+
 grad('haze',['#9afaff','#4aafff','#7764ff','#e684ff','#83f6ff'],'x1=".1" y1=".3" x2=".9" y2=".7"')+
 rad('mist',[['#171159',0],['#3a33e5',.13],['#9651ff',.43],['#5d57ff',0]])+
 grad('ice',[[white,0],[white,.08],[white,.7],[white,.03],[white,0]],'x1="0" y1="0" x2="1" y2="0"')+
 rad('face',['#1c5ab0','#0a2559','#060e26','#3174b9'],'cx=".43" cy=".31" r=".74"')+
 rad('halo',[[accent,.8],[accent,.5],[accent,0]])+rad('beam',[[white,1],[pale,.52],[base,0]])+
 rad('lens',[['#96ddff',0],['#0f2248',.13],['#00132e',.85],['#76ccff',.72]],'cx=".44" cy=".4" r=".61"')+
 grad('glass',[['#fff',.52],['#def8ff',.13],['#c8eaff',0]],'x1="0" y1="0" x2=".45" y2=".85"')+
 '<clipPath id="'+id('disc')+'"><circle r="74"/></clipPath>'
 function flash(){return '<g clip-path="'+paint('disc')+'"><g class="sheen"><rect x="-32" y="-120" width="64" height="240" transform="rotate(24)" fill="'+paint('ice')+'" opacity=".52"/></g></g>'}
 function crest(){
  const cup='<g transform="translate(0 1)"><path d="M-23 -28H-39Q-43 -28 -41 -20Q-38 -3 -20 0M23 -28H39Q43 -28 41 -20Q38 -3 20 0" fill="none" stroke="'+metal+'" stroke-width="6"/>'+
  '<path d="M-6 4H6L5 17Q5 26 17 28H-17Q-5 26 -5 17Z" fill="'+glossy+'"/><ellipse cy="13" rx="7" ry="3" fill="'+pale+'"/>'+
  '<path d="M-26 -32 Q-25 6 0 10Q25 6 26 -32Z" fill="'+glossy+'" stroke="'+pale+'" stroke-width="1.3"/><path d="M-18 -28Q-17 -5 -6 2Q-15 -1 -21 -28Z" fill="'+white+'" opacity=".84"/>'+
  '<rect x="-29" y="-36" width="58" height="7" rx="3.5" fill="'+tint+'" stroke="'+pale+'"/><rect x="-18" y="26" width="36" height="7" rx="3.5" fill="'+glossy+'"/><rect x="-23" y="32" width="46" height="7" rx="3.5" fill="'+tint+'"/>'+
  '<path d="M0 -23Q2 -15 10 -13Q3 -12 0 -3Q-2 -12 -10 -13Q-2 -15 0 -23Z" fill="'+deep+'"/></g>'
  const net='<g stroke-linecap="round" stroke-width="6.2" fill="none" stroke="'+metal+'"><path d="M-8 -19Q-26 -17 -26 11M8 -19Q26 -17 26 11M-16 25Q0 37 16 25M0 -18V-3M-16 15L-4 7M16 15L4 7"/>'+[[0,-26],[-26,20],[26,20],[0,2]].map(([x,y])=>'<g transform="translate('+x+' '+y+')">'+circle(11,glossy,pale,1.3)+circle(5,paint('face'))+'</g>').join('')+'</g>'
  const glyph='<g transform="translate(-39 -39) scale(3.25)" fill="none" stroke="'+metal+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</g>'
  return '<g class="crest">'+(shape==='trophy'?cup:shape==='network'?net:glyph)+'</g>'
 }
 const stars=big?repeat(32,i=>{const [x,y]=polar(97+(i*17%52),i*2.399);return '<circle class="twinkle" cx="'+x+'" cy="'+y+'" r="'+(.5+i%5*.23)+'" fill="'+(i%3?accent:white)+'" style="animation-delay:-'+i*.32+'s"/>'}):''
 const gloss='<path d="M-59 -12A60 60 0 0 1 51 -32Q-5 -26 -46 19Q-59 29 -59 -12Z" fill="'+paint('glass')+'" opacity=".67"/>'
 const halo=big?circle(151,paint('halo'),'none',0,'class="softglow"'):''
 const planet=rad('pearl',[white,pale,base,deep,shade,base,white],'cx=".5" cy=".5" r=".5" fx=".27" fy=".16"')+
 grad('lightBand',[[white,0],[white,.12],[white,.64],[white,.01],[white,0]],'x1="0" y1="0" x2=".1" y2="1"')+
 rad('flare',[[white,1],[white,.35],[pale,.08],[base,0]])+
 rad('veil',[[white,0],[base,.016],[base,.14],[white,.95]])+
 '<clipPath id="'+id('round')+'"><circle r="5.2"/></clipPath>'
 const sphere=big?circle(13,paint('flare'))+circle(5.2,paint('pearl'),white,.12)+
 '<g clip-path="'+paint('round')+'"><path d="M-6 -2Q0 1.4 6 -2L6 5Q1 1 -6 3Z" fill="'+paint('lightBand')+'" opacity=".65"/><path d="M-6 -1 Q0 1.9 6 -.75" stroke="'+pale+'" stroke-width=".025" fill="none"/>'+
 '<ellipse cx="-1" cy="-3.4" rx="3.35" ry="1.35" fill="'+paint('glass')+'" opacity=".8"/>'+circle(5.2,paint('veil'))+
 '<ellipse cx="2" cy="3.85" rx="2.7" ry=".2" transform="rotate(-19)" fill="'+pale+'" opacity=".44"/></g>'+
 '<g class="glint">'+circle(4.5,paint('beam'))+'<ellipse rx="8" ry=".24" fill="'+paint('flare')+'"/><ellipse ry="2.1" rx=".11" fill="'+paint('flare')+'"/>'+circle(.25,white)+'</g>':circle(19,paint('beam'))+circle(5.2,glossy,white,1.5)
 const orbitSide=front=>'<g transform="rotate(-21)"><path class="rail" d="M-139 0A139 41 0 0 '+(front?0:1)+' 139 0" stroke="'+metal+'" stroke-width="3.4" fill="none"/><path class="thread" d="M-146 0A146 47 0 0 '+(front?0:1)+' 146 0" fill="none" stroke="'+pale+'" stroke-width=".9" opacity=".7"/><g class="satellite" data-front="'+(front?1:0)+'" opacity="0">'+sphere+'</g></g>'
 const dots=(r,count,size)=>repeat(count,i=>{const [x,y]=polar(r,2*Math.PI*i/count);return '<circle cx="'+x+'" cy="'+y+'" r="'+(i%4?size:1.7*size)+'" fill="'+(i%4?pale:white)+'"/>'})
 const aurora=big?'<g class="lights" opacity="0">'+circle(156,paint('mist'))+
  '<g class="plasma">'+repeat(12,i=>'<path class="wave" fill="none" stroke="'+paint(i===0||i===10?'rim':'haze')+'" stroke-linejoin="round" stroke-width="'+(i===0?2.25:i===6?2:1.1)+'" opacity="'+(i===0||i===10?.92:.3+i%4*.135)+'"/>')+'</g>'+
  '<g class="wisps">'+repeat(12,i=>{const [px,py]=polar(109+7*Math.sin(i*7),i*Math.PI/6+.2);return i%4===1?sparkle(px,py,.57,'#c3faff',i):'<circle cx="'+px+'" cy="'+py+'" r="'+(i%3?1.12:1.68)+'" fill="'+(i%2?'#89efff':'#d9aeff')+'"/>'})+'</g>'+
  ring(100,paint('rim'),1.6,'class="pulse"')+'</g>':'<g class="miniLights" stroke="'+paint('haze')+'" fill="none" stroke-width="3">'+repeat(3,i=>'<path d="'+wavePath(i/2,0,48)+'"/>')+'</g>'
 const jewel=(big?'<defs>'+planet+'</defs>':'')+aurora+orbitSide(false)+circle(86,glossy,white,.8)+circle(82,metal,shade,1.5)+circle(76,paint('face'),pale,1.4)+
 '<g clip-path="'+paint('disc')+'">'+(big?'<image href="__MEDAL_SKIN__" x="-74" y="-74" width="148" height="148" opacity=".82"/>':'')+circle(74,paint('lens'))+circle(74,'#03183a60')+'</g>'+
 '<g class="spinning">'+dots(68,52,1)+'</g>'+ring(62,'#9fddff66',1)+gloss+'<g transform="translate(0 -9) scale(.94)">'+crest()+'</g>'+flash()+orbitSide(true)+sparkle(-57,-62,1.05,white,1)+sparkle(86,-51,.84,white,3)+sparkle(28,80,.69,white,2)
 return '<svg class="medal '+(big?'live':'mini')+'" aria-hidden="true" viewBox="'+(big?'-165 -143 330 286':'-151 -124 302 248')+'" xmlns="http://www.w3.org/2000/svg"><defs>'+defs+'</defs>'+stars+'<g class="burst"><g class="float">'+halo+jewel+'</g></g></svg>'
}

const duration=2
const directions=Array.from({length:96},(_,i)=>{const a=i*Math.PI/48;return [Math.cos(a),Math.sin(a),a]})
const unit=t=>Math.min(1,Math.max(0,t))
function smooth(a,b,x){
 const u=unit((x-a)/(b-a))
 return u*u*(3-2*u)
}
let seed=723
function random(){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 return seed/4294967296
}
const stars3d=Array.from({length:370},()=>[random(),random(),random(),random()])
function halo(c,x,y,r,color,a){
 if(a<=.002||r<=0)return
 const gradient=c.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,'rgba('+color+','+unit(a)+')')
 gradient.addColorStop(.35,'rgba('+color+','+unit(a*.45)+')')
 gradient.addColorStop(1,'rgba('+color+',0)')
 c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r)
}

// O mesmo satélite segue a elipse durante a aproximação e o movimento contínuo.
const angle=p=>.33+.55*p+2.975*p*p-1.635*p*p*p
function frame(box,p){
 const w=box.clientWidth,h=box.clientHeight
 if(!w||!h)return
 const u=Math.min(w/330,h/286)
 const scale=Math.min(w*.265,h*.33)/(u*5.2)
 const pull=smooth(.035,.785,p),release=smooth(.37,.79,p)
 const zoom=Math.pow(scale,1-pull)
 const a=angle(p)
 const x=139*Math.cos(a),y=41*Math.sin(a),rot=-21*Math.PI/180
 const sx=x*Math.cos(rot)-y*Math.sin(rot),sy=x*Math.sin(rot)+y*Math.cos(rot)
 const tx=w*(.53-.08*pull),ty=h*(.48+.06*pull)
 const followX=(tx-w/2)/u-zoom*sx,followY=(ty-h/2)/u-zoom*sy
 const medal=box.querySelector('.burst')
 medal.setAttribute('transform','translate('+followX*(1-release)+' '+followY*(1-release)+') scale('+zoom+')')
 const reveal=smooth(.32,.65,p)
 for(const rail of box.querySelectorAll('.rail'))rail.setAttribute('stroke-width',.42+2.98*reveal)
 for(const rail of box.querySelectorAll('.thread'))rail.setAttribute('stroke-width',.09+.81*reveal)
 for(const glint of box.querySelectorAll('.glint')){
  const shine=-1.83+1.22*smooth(0,.5,p)
  glint.setAttribute('transform','translate('+5.14*Math.cos(shine)+' '+5.14*Math.sin(shine)+') rotate(21)')
 }
 box.querySelector('.softglow').style.visibility=p<.27?'hidden':'visible'
 box.querySelector('.softglow').setAttribute('r',90+61*reveal)
 const canvas=box.querySelector('canvas')
 canvas.hidden=p>=1
 if(p>=1)return
 const d=Math.min(2,devicePixelRatio||1)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=canvas.getContext('2d')
 c.setTransform(d,0,0,d,0,0)
 c.clearRect(0,0,w,h)
 halo(c,w*.68,h*.25,w*.7,'42,76,185',.36)
 halo(c,w*.19,h*.69,h,'78,34,170',.28)
 for(const [i,j,z,l] of stars3d){
  const depth=1+z*.56*(1-pull)
  const px=w*(.5+(i-.5)*1.68*depth+z*.28*p),py=h*(.5+(j-.5)*1.98*depth-z*.31*p)
  if(px<0||px>w||py<0||py>h)continue
  c.globalAlpha=(.15+.8*z*z)*(.8+.2*Math.sin(i*20+11*p))
  c.fillStyle=l<.25?'#ffe4ac':'#b8daff'
  c.beginPath();c.arc(px,py,.3+.87*z*z,0,Math.PI*2);c.fill()
  if(z>.93)halo(c,px,py,6,'96,165,255',.5)
 }
 c.globalAlpha=1
 canvas.style.opacity=1-smooth(.64,.9,p)
}

function wavePath(f,time,count=96){
 let d=''
 for(let j=0;j<directions.length;j+=96/count){
  const [x,y,a]=directions[j]
  const r=94+14*f+7.5*Math.sin(a*4+time*1.1+f*3)+6.6*Math.cos(a*3-time*.75-f*2)
  d+=(d?'L':'M')+Math.round(10*r*x)/10+' '+Math.round(10*r*y)/10
 }
 return d+'Z'
}
function illuminate(s,p,time){
 const {lights,waves}=s
 if(p<=.8){
  lights.setAttribute('opacity','0')
  return
 }
 const age=(p-.8)*duration+time
 const open=smooth(0,.4,age),pulse=smooth(.15,.89,age)
 const strength=.88
 lights.setAttribute('opacity',strength*smooth(0,.22,age))
 lights.setAttribute('transform','scale('+(.73+.27*open+.045*Math.sin(Math.PI*open))+')')
 s.wisps.setAttribute('transform','rotate('+(-13*age)+')')
 s.pulse.setAttribute('r',90+pulse*44)
 s.pulse.setAttribute('opacity',.68*(1-pulse))
 const elapsed=age*.78
 for(let i=0;i<waves.length;i++){
  waves[i].setAttribute('d',wavePath(i/(waves.length-1),elapsed))
 }
}

// Cada medalha só anima enquanto está na tela. Remover a tela encerra o ciclo.
const preference=matchMedia('(prefers-reduced-motion: reduce)')
let enabled=!preference.matches
const visible=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!target.isConnected)continue
  target.visible=isIntersecting
  target.sync()
 }
})
class OrbitalMedal extends HTMLElement{
 connectedCallback(){
  this.big=this.hasAttribute('data-stage')
  this.dots=this.querySelectorAll('.satellite')
  this.ring=this.querySelector('.float')
  if(this.big){
   this.lights=this.querySelector('.lights')
   this.waves=this.querySelectorAll('.wave')
   this.wisps=this.querySelector('.wisps')
   this.pulse=this.querySelector('.pulse')
   this.resize=new ResizeObserver(()=>{if(this.p<1)frame(this,this.p)})
   this.resize.observe(this)
  }
  this.start(this.hasAttribute('data-intro')&&enabled)
  visible.observe(this)
 }
 disconnectedCallback(){
  visible.unobserve(this)
  this.resize?.disconnect()
  cancelAnimationFrame(this.request)
  this.visible=false
 }
 start(intro){
  this.elapsed=intro?0:duration
  this.paint(true)
  this.sync()
 }
 sync(){
  cancelAnimationFrame(this.request)
  const run=enabled&&this.visible&&!this.closest('.locked')
  this.toggleAttribute('data-still',!run)
  if(run){
   this.previous=performance.now()
   this.request=requestAnimationFrame(this.tick)
  }
 }
 tick=now=>{
  const dt=(now-this.previous)/1000
  if(dt>=(this.p<1 ? .012 : .03)){
   this.elapsed+=dt
   this.previous=now
   this.paint(false)
  }
  this.request=requestAnimationFrame(this.tick)
 }
 paint(force){
  const p=Math.min(1,this.elapsed/duration),time=Math.max(0,this.elapsed-duration)
  if(this.big){
   if(force||this.p!==p)frame(this,p)
   illuminate(this,p,time)
   this.ring.setAttribute('transform','translate(0 '+3*Math.sin(time*1.2)+')')
  }
  this.p=p
  const a=angle(p)+time*.83
  for(const dot of this.dots){
   dot.setAttribute('transform','translate('+139*Math.cos(a)+' '+41*Math.sin(a)+')')
   dot.setAttribute('opacity',Number((Math.sin(a)>=0)===Boolean(+dot.dataset.front)))
  }
 }
}
customElements.define('rn-medal',OrbitalMedal)
function motion(on,finish=false){
 enabled=on
 for(const item of document.querySelectorAll('rn-medal')){
  if(finish&&item.p<1)item.start(false)
  else item.sync()
 }
 for(const button of document.querySelectorAll('.rnMotion')){
  button.setAttribute('aria-label',on?'Pausar animações':'Ativar animações')
  button.setAttribute('aria-pressed',String(!on))
  button.innerHTML=motionIcon()
 }
}
preference.addEventListener('change',()=>motion(!preference.matches,preference.matches))
function motionIcon(){
 return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="'+(enabled?'M8 5V19M16 5V19':'M6 4L20 12 6 20Z')+'"/></svg>'
}
function motionButton(){
 return '<button type="button" class="rnMotion" data-click="achievement motion" aria-pressed="'+!enabled+'" aria-label="'+(enabled?'Pausar animações':'Ativar animações')+'">'+motionIcon()+'</button>'
}
function render(t,shape,path,key,big,intro){
 return '<rn-medal id="rn-'+key+'" data-symbol="'+shape+'" aria-hidden="true"'+(big?' data-stage':'')+(intro?' data-intro':'')+'>'+
  (big?'<canvas hidden></canvas>':'')+artwork(t,shape,path,big)+'</rn-medal>'
}
function replay(key){
 const item=document.getElementById('rn-'+key)
 if(!item?.big)return
 if(!enabled)motion(true)
 item.start(true)
}
return {render,replay,motionButton,toggle:()=>motion(!enabled)}
})()
