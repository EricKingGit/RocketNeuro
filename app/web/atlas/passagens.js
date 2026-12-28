// Na superfície, o arco acompanha o globo real. As pontas se estendem até
// as bordas mesmo quando o painel é muito mais largo que o planeta.
function gravityPoint(s,ob,q){
 const {w,h,kind,globe}=s
 const f=ob.side<0?1-q:q,u=2*f-1
 if(ob.type==='comet'){
  const y=.69-(.48+ob.bend)*q
  return [w*f,h*((ob.ascending?y:1-y)+ob.shift)]
 }
 const rock=ob.type==='rock'
 if(globe){
  const {cx,cy,r}=globe,a=(f-.5)*Math.PI*1.10
  const clearance=Math.min(w,h)*(.045+ob.shift*.32)
  const rx=r+clearance,ry=r+clearance*.8
  const reach=Math.max(0,w/2+12-rx*Math.sin(.55*Math.PI))
  return [cx+rx*Math.sin(a)+reach*u**5,cy+(rock?1:-1)*ry*Math.cos(a)]
 }
 const y=(kind==='sector' ? .225+.45*u*u : .31+.46*u*u)+ob.bend*(1-u*u)
 return [f*w,((rock?1.04-y:y)+ob.shift)*h]
}

function parallaxPoint(s,ob,q){
 // Ao se aproximar, o objeto cresce e ganha velocidade aparente.
 const t=q+(ob.towards?-1:1)*.34*q*(1-q)
 const x=ob.side<0?1-t:t
 let y
 if(ob.type==='comet')y=ob.ascending ? .8-.62*t : .18+.62*t
 else if(ob.type==='rock')y=.47-.23*x
 else if(s.kind==='surface')y=.86-.29*x
 else y=s.kind==='sector' ? .93-.155*x : .88-.26*x
 return [x*s.w,(y+ob.shift)*s.h]
}

// O mesmo cálculo orienta a nave, o rastro e a seleção de rotas.
function flybyPoint(s,ob,q){
 if(s.kind!=='galaxies')return ob.depth?parallaxPoint(s,ob,q):gravityPoint(s,ob,q)
 const {w,h}=s,m=w<=560
 let y
 if(ob.type==='pilot'){
  y=ob.depth?(m?.75-.45*q:.86-.75*q):(m?.64-.31*q:.46-.36*q)
  y+=Math.sin(q*Math.PI)*ob.bend
 }else if(ob.type==='rock'){
  y=ob.depth?.52-.21*q:(m?.86-.06*q:.81-.07*q)
 }else y=.83-ob.tilt*q
 if(!ob.ascending)y=1-y
 if(ob.type==='rock'&&!ob.depth&&!ob.ascending)y+=.1
 const x=(ob.side<0?1-q:q)*w
 return [x,(y+ob.shift)*h]
}

function flybyZoom(s,ob,q){
 if(s.kind==='galaxies')return ob.depth ? .8+.42*(ob.towards?q:1-q) : 1
 if(ob.depth)return .68+.70*(ob.towards?q:1-q)
 return ob.type==='comet'?1:.82+.26*Math.sin(q*Math.PI)
}

function flybySchedule(){
 const types=['pilot','comet','rock']
 const rand=(a,b)=>a+(b-a)*Math.random()
 let previous='',lastDepth=false,bag=[]
 const scales=[.40,.30,.20]
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 function shuffled(list){
  const a=list.slice()
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(rand(0,i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 function nextType(){
  if(!bag.length){
   bag=shuffled(types)
   if(bag[0]===previous)bag.reverse()
  }
  previous=bag.shift()
  return previous
 }
 // A cada grupo, 75% de chance de uma passagem, 20% de dupla e 5% de trio.
 function choose(){
  const u=Math.random()
  return u<.05?3:u<.25?2:1
 }
 function track(type,scale,depth,stoneIndex){
  const span=type==='pilot'?rand(12,17):type==='rock'?rand(16,24):rand(3.3,5.1)
  return {type,scale,depth,span,stoneIndex,side:Math.random()<.5?1:-1,
   ascending:Math.random()<.5,shift:rand(-.045,.045),bend:rand(-.035,.035),
   tilt:rand(.44,.74),seed:rand(0,9),towards:Math.random()<.5}
 }
 // Compara as rotas no instante em que todos estão em cena e ao longo do percurso.
 function quality(s,group){
  const centers=group.map(o=>flybyPoint(s,o,o.q))
  let score=0
  for(let i=0;i<group.length;i++){
   const a=group[i], [x,y]=centers[i]
   const t=a.q*a.span
   if(y<s.h*(s.globe ? .04 : .225)||y>s.h*(s.globe ? .96 : .85))score-=60
   if(s.globe&&!a.depth&&Math.hypot(x-s.globe.cx,y-s.globe.cy)<s.globe.r)score-=80
   for(const {cx,cy,left,top,width,height} of s.labels){
    if(x>left-8&&x<left+width+8&&y>top-8&&y<top+height+8)score-=65
    if(Math.hypot(x-cx,(y-cy)*1.6)<.106*s.w)score-=15
   }
   for(let j=0;j<i;j++){
    const b=group[j]
    if(Math.abs(t-b.q*b.span)<1.55)return -Infinity
    const [px,py]=centers[j]
    score+=Math.min(.36,Math.hypot(x-px,y-py)/s.w)*6
    if(Math.hypot(x-px,y-py)<s.w*.27)score-=18
    for(let delta=-Math.min(t,b.q*b.span);delta<Math.min(a.span-t,(1-b.q)*b.span);delta+=.25){
     const A=flybyPoint(s,a,a.q+delta/a.span),B=flybyPoint(s,b,b.q+delta/b.span)
     if(Math.hypot(A[0]-B[0],A[1]-B[1])<Math.min(46,s.w*.07)){score-=21;break}
    }
   }
  }
  return score
 }
 return function nextGroup(s,initial=false){
  const count=choose()
  const first=nextType(),kinds=[first,...shuffled(types.filter(t=>t!==first)).slice(0,count-1)]
  // Em 10% dos grupos múltiplos, um tipo se repete, sempre em outro tamanho.
  if(count>1&&Math.random()<.10)kinds[count-1]=pick(kinds.slice(0,-1))
  const sizes=shuffled(scales)
  const near=!lastDepth&&Math.random()<.20?Math.floor(rand(0,count)):-1
  lastDepth=near!==-1
  let best=-Infinity,group=[]
  for(let attempt=0;attempt<64;attempt++){
   let stoneIndex=0
   const candidate=kinds.map((type,i)=>{
    const ob=track(type,sizes[i],i===near,type==='rock'?stoneIndex++:0)
    ob.q=rand(.18,.76)
    return ob
   })
   const weight=quality(s,candidate)
   if(!group.length||weight>best){best=weight;group=candidate}
   if(weight>=count-1)break
  }
  // Se nenhuma tentativa espaçou as entradas, coloque os mais rápidos
  // por último. Mesmo dois cometas ainda compartilham um trecho da cena.
  if(best===-Infinity){
   group.sort((a,b)=>a.span-b.span)
   group.forEach((ob,i)=>ob.q=(.8+1.6*i)/ob.span)
  }
  // À abertura, a cena já está em andamento. Os próximos grupos entram pela borda.
  if(!initial){
   const lead=Math.max(...group.map(o=>o.q*o.span))
   for(const ob of group)ob.q-=(lead+.3)/ob.span
  }
  return group.sort((a,b)=>a.scale-b.scale)
 }
}

// A trilha e as travessias do Atlas usam a mesma nave.
const pioneerSrc=(()=>{
 const vertical=(id,colors)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>'
 const wing='<path d="M1 -9C-6 -23 -27 -34 -43 -29L-34 -20L-30 -10Z" fill="url(#fin)" stroke="#9fe4ff"/><path d="M-43 -29Q-24 -35 -3 -14Q-28 -30 -43 -29" fill="#73caff"/><path d="M-36 -25L-23 -22L-7 -13L-28 -16Z" fill="#163f98"/>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="-49 -35 105 70"><defs>'+
  vertical('fin',['8ae9ff','297fff','174acd','092681','4993ff'])+vertical('hull',['99cfff','fbffff','ffffff','e3f1ff','9cbcf6','5e81cc','cefaff'])+vertical('engine',['d9eeff','354f89','0b1940','5477bc','1b2f61'])+vertical('port',['061435','0660a3','39ecff','20369c'])+
  '</defs><path d="M-30 -8L-42 -10L-42 10L-30 8Z" fill="url(#engine)" stroke="#a1ccff"/>'+wing+'<g transform="scale(1 -1)">'+wing+'</g><path d="M-33 -11C-12 -19 23 -22 51 0C24 22 -12 19 -33 11Q-38 0 -33 -11Z" fill="url(#hull)" stroke="#bdedff" stroke-width="1.2"/><path d="M27 -12Q42 -8 51 0Q41 8 27 12Q32 0 27 -12M-26 -13Q-31 0 -26 13L-32 11Q-36 0 -32 -11ZM-33 0L-10 -4L-3 0L-10 4Z" fill="url(#fin)"/><circle cx="11" r="11.5" fill="url(#engine)" stroke="#ecfcff"/><circle cx="11" r="9.7" fill="url(#hull)"/><circle cx="11" r="8.3" fill="url(#port)" stroke="#061836"/><ellipse cx="8" cy="-4" rx="2.5" ry="1.7" fill="white"/><path d="M-19 -12Q9 -19 33 -9" stroke="white" stroke-width="1.6" fill="none"/></svg>')
})()

let flybys=null
function startFlybys(canvas,kind){
 const ship=new Image()
 const two=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x))
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 ship.src=pioneerSrc
 function glow(c,x,y,r,color,alpha=1){
  c.save();c.globalAlpha*=alpha
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function dot(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,two);c.fill()
 }
 // Superfície rochosa em 3D. As crateras giram com a pedra e a luz vem da galáxia.
 function stone(seed){
  const rnd=rng(seed),V=[],F=[],N=38,M=21
  const pits=Array.from({length:33},(_,i)=>{
   const a=rnd()*two,b=rnd()*2-1,h=Math.sqrt(1-b*b)
   return [h*Math.cos(a),b,h*Math.sin(a),i<6?.25:.07+.1*rnd()]
  })
  for(let i=0;i<=M;i++)for(let j=0;j<N;j++){
   const k=i===0||i===M?0:1
   const a=(j+(.6*rnd()-.3)*k)*two/N,b=(i+(.6*rnd()-.3)*k)*Math.PI/M
   const x=Math.cos(a)*Math.sin(b),y=Math.cos(b),z=Math.sin(a)*Math.sin(b)
   let r=1+.1*Math.cos(4*x+5*z)+.07*Math.sin(6*y+3*x)+.06*Math.cos(9*z-2*y)+(.12*rnd()-.06)*k
   for(const [u,v,w,size] of pits){
    const d=((u-x)**2+(v-y)**2+(w-z)**2)/(size*size)
    if(d<1.5)r+=size*(d<.8?-.64+.92*d:.09*(1.5-d))
   }
   V.push([x*r,y*r*.81,z*r*.95])
   if(i){const v=i*N+j,w=i*N+(j+1)%N;F.push([v,w,w-N,.75+rnd()*.4],[v,w-N,v-N,.7+rnd()*.5])}
  }
  const buf=document.createElement('canvas');buf.width=buf.height=164
  const ctx=buf.getContext('2d')
  let last=-10
  return (c,x,y,r,t,kind)=>{
   if(Math.abs(t-last)>.041){
    last=t
    const tint=kind?[98,155,255]:[158,161,236]
    const a=t*.44+.5,b=t*.22-.6,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
    const P=V.map(([x,y,z])=>{const u=x*ca+z*sa;return [u*cb-y*sb,u*sb+y*cb,z*ca-x*sa]})
    const faces=[]
    for(const [i,j,k,grain] of F){
     const A=P[i],B=P[j],C=P[k]
     const u=B[0]-A[0],v=B[1]-A[1],w=B[2]-A[2],d=C[0]-A[0],e=C[1]-A[1],f=C[2]-A[2]
     let X=v*f-w*e,Y=w*d-u*f,Z=u*e-v*d
     if(Z>=-1e-8)continue
     const L=-1/Math.hypot(X,Y,Z);X*=L;Y*=L;Z*=L
     const lum=Math.max(0,-X*.5-Y*.77+Z*.35)*grain,edge=Math.max(0,X*.85+Y*.16-Z*.34)**2
     const sh=[25,27,42].map((q,n)=>Math.min(255,Math.round(q+lum*[185,163,141][n]+edge*tint[n]*.77)))
     faces.push([A,B,C,(A[2]+B[2]+C[2]),'rgb('+sh.join(',')+')'])
    }
    ctx.setTransform(60,0,0,60,82,82);ctx.clearRect(-2,-2,4,4);ctx.lineWidth=.012;ctx.lineJoin='round'
    faces.sort((a,b)=>a[3]-b[3])
    for(const [A,B,C,,fill] of faces){
     ctx.fillStyle=ctx.strokeStyle=fill;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(C[0],C[1]);ctx.closePath();ctx.fill();ctx.stroke()
    }
   }
   const sz=r*164/60;c.drawImage(buf,x-sz/2,y-sz/2,sz,sz)
  }
 }
 const rocks=[]
 const palettes=[['#77baf5','#c7faff'],['#9b99ff','#a3ecff']]
 function rocket(c,x,y,dir,r,t){
  c.save();c.translate(x,y);c.rotate(dir);c.scale(r/100,r/100)
  c.shadowBlur=r*.12;c.shadowColor='#02082999'
  if(ship.naturalWidth)c.drawImage(ship,-49,-35,105,70)
  c.shadowBlur=0;c.globalCompositeOperation='lighter'
  const len=86+7*Math.cos(t*28)+4*Math.cos(t*47)
  glow(c,-48,0,34,'#22abff',.72)
  for(const [l,w,col] of [[len,9,'#147aff'],[len*.77,6,'#36faff'],[len*.44,4,'#ffffff']]){
   const gr=c.createLinearGradient(-42-l,0,-42,0)
   gr.addColorStop(0,col+'00');gr.addColorStop(.58,col+'af');gr.addColorStop(1,col)
   c.fillStyle=gr;c.beginPath();c.moveTo(-42,w);c.quadraticCurveTo(-69,w*.79,-42-l,0);c.quadraticCurveTo(-69,-w*.79,-42,-w);c.fill()
  }
  for(let i=0;i<20;i++){
   const age=(t*1.12+i*.317)%1
   c.globalAlpha=(1-age)*.56;dot(c,-57-age*103,Math.sin(i*84)*(4+12*age),1.7-age,'#70eaff')
  }
  c.restore()
 }
 function comet(c,x,y,dir,r,len,colors,t,seed){
  const [a,b]=colors
  c.save();c.translate(x,y);c.rotate(dir);c.globalCompositeOperation='lighter'
  for(const [l,w,col,opacity] of [[len,4.8*r,a,.17],[len*.94,r*1.55,a,.65],[len*.83,r*.56,b,.98],[len*.47,r*.26,'#ffffff',1]]){
   const gr=c.createLinearGradient(-l,0,0,0)
   gr.addColorStop(0,col+'00');gr.addColorStop(.72,col+'85');gr.addColorStop(1,col)
   c.save();c.globalAlpha*=opacity;c.beginPath();c.moveTo(0,-r*.7);c.quadraticCurveTo(-l*.4,-w,-l,-w*.65)
   c.lineTo(-l,w*.65);c.quadraticCurveTo(-l*.4,w,0,r*.7);c.fillStyle=gr;c.fill();c.restore()
  }
  for(let i=0;i<21;i++){
   const age=(t*(.87+.026*(i%10))+i*.618+seed)%1
   c.save();c.globalAlpha*=(1-age)*.86
   dot(c,-len*age,Math.sin(i*413+seed)*r*(.7+age*4),r*(.10+(i%5)*.048),i%3?b:a);c.restore()
  }
  glow(c,0,0,r*7,a,.53);glow(c,0,0,r*3,b,.85)
  c.scale(1.4,1);dot(c,0,0,r,'#fbfeff');c.restore()
 }

 const area=canvas.parentElement,terrain=area.querySelector('.terrain')
 const s={kind,labels:[]}
 const nursery=kind==='sector'?createNursery(area.querySelector('.nursery'),s,{rng,glow,dot,fit}):null
 const back=canvas.getContext('2d')
 let front=null
 const nextGroup=flybySchedule()
 let currentTime=0,last=0,passes=[],gap=0,frame=0,visible=false
 function renderPass(c,ob){
  const {w}=s,{type,q,depth}=ob
  const [x,y]=flybyPoint(s,ob,q),[xx,yy]=flybyPoint(s,ob,q+.0001)
  const dir=Math.atan2(yy-y,xx-x)
  const z=flybyZoom(s,ob,clamp(q))
  const scale=ob.scale*z*Math.min(1.15,w/650+.13)
  const t=currentTime
  c.save()
  if(type==='pilot'){
   rocket(c,x,y,dir,54*scale,t)
  }else if(type==='rock'){
   const drawRock=rocks[ob.stoneIndex]??=stone(ob.stoneIndex?235:604)
   drawRock(c,x,y,18*scale,t+ob.seed,depth)
  }else{
   const len=Math.min(w*.36,172)*ob.scale*z
   c.globalAlpha=.86
   comet(c,x,y,dir,3.1*scale,len,palettes[+depth],t,ob.seed)
  }
  c.restore()
 }
 function fit(c){
  c.canvas.width=Math.round(s.w*s.d);c.canvas.height=Math.round(s.h*s.d)
  c.setTransform(s.d,0,0,s.d,0,0)
 }
 function paint(){
  back.clearRect(0,0,s.w,s.h)
  if(front)front.clearRect(0,0,s.w,s.h)
  for(const ob of passes){
   if(ob.q<=-.06)continue
   const near=ob.depth&&(kind==='system'||kind==='surface')
   if(near&&!front){
    const layer=canvas.cloneNode(false)
    layer.className='parallax'
    area.append(layer)
    front=layer.getContext('2d')
    fit(front)
   }
   renderPass(near?front:back,ob)
  }
  if(front&&!passes.some(o=>o.depth)){
   front.canvas.remove();front=null
  }
 }
 function advance(dt){
  currentTime+=dt
  nursery?.paint(currentTime)
  if(!passes.length){
   gap-=dt
   if(gap>0)return
   passes=nextGroup(s)
  }
  for(const ob of passes)ob.q+=dt/ob.span
  passes=passes.filter(o=>o.q<(o.type==='rock'?1.05:o.type==='pilot'?1.16:1.21))
  if(!passes.length)gap=1.2+Math.random()*2.4
  paint()
 }
 function resize(){
  s.w=canvas.clientWidth;s.h=canvas.clientHeight
  if(!s.w||!s.h)return
  s.d=Math.min(2,devicePixelRatio||1)
  fit(back)
  if(front)fit(front)
  // Medidas de layout para ignorar o zoom temporário de entrada no Atlas.
  if(terrain){
   const zone=terrain.offsetParent,r=terrain.offsetWidth/2
   s.globe={cx:zone.offsetLeft+terrain.offsetLeft+r,cy:zone.offsetTop+terrain.offsetTop+r,r}
  }
  s.labels=Array.from(area.querySelectorAll('.gal,.node,.planetnode'),node=>{
   const label=node.querySelector('.gtitle,.coord,.skyname'),field=node.offsetParent
   const cx=field.offsetLeft+node.offsetLeft,cy=field.offsetTop+node.offsetTop
   return {cx,cy,left:cx-node.offsetWidth/2+label.offsetLeft,top:cy-node.offsetHeight/2+label.offsetTop,
    width:label.offsetWidth,height:label.offsetHeight}
  })
  if(!currentTime&&!passes.length&&moving)passes=nextGroup(s,true)
  nursery?.resize(currentTime)
  paint()
 }
 function animate(now){
  const dt=Math.min(.08,(now-last)/1000)
  if(dt>=(nursery ? .031 : .014)){
   last=now
   if(!dialog.open&&s.w&&s.h)advance(dt)
  }
  frame=requestAnimationFrame(animate)
 }
 function sync(){
  cancelAnimationFrame(frame)
  if(moving&&visible&&canvas.isConnected&&!document.hidden){
   last=performance.now()
   frame=requestAnimationFrame(animate)
  }
 }
 const size=new ResizeObserver(resize)
 const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
 size.observe(canvas);view.observe(canvas)
 if(terrain)size.observe(terrain)
 document.addEventListener('visibilitychange',sync)
 return {sync,stop(){
  visible=false
  cancelAnimationFrame(frame)
  size.disconnect();view.disconnect()
  document.removeEventListener('visibilitychange',sync)
 }}
}
