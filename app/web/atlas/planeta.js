const regions={
7:[[-64,28,27],[13,33,32],[92,32,30],[172,13,34],[-3,-27,28],[78,-32,32],[-102,-28,37]],
6:[[-62,31,35],[38,30,34],[144,19,40],[-12,-23,31],[79,-31,31],[-123,-29,37]],
1:[[0,0,74]],
5:[[-56,25,32],[43,33,30],[140,-4,50],[0,-13,31],[-91,-33,35]],
4:[[-44,24,38],[45,7,41],[150,19,45],[-118,-29,38]],
3:[[-38,17,48],[62,-10,44],[-167,0,54]],
2:[[-35,16,59],[126,-16,63]]
}

const cache=new Map()
function cosmos(kind){
 if(cache.has(kind))return cache.get(kind)
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d'),sun=kind===3,N=sun?660:1040
 cv.width=cv.height=N
 let seed=823+kind*104
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const G=()=>rnd()+rnd()+rnd()+rnd()-2,pi=Math.PI
 ctx.translate(N/2,N/2);ctx.globalCompositeOperation='lighter'
 function mist(x,y,r,c,alpha=1){
  const grad=ctx.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(1,'transparent')
  ctx.fillStyle=grad;ctx.globalAlpha=alpha;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 if(sun){
  mist(0,0,330,'#e66816',.36);mist(0,0,244,'#ff9f37',.48);mist(0,0,165,'#ffc254',.92)
  for(let i=0;i<3800;i++){let angle=rnd()*pi*2,r=108+rnd()**3*120;ctx.strokeStyle=i%3?'#ffa43a':'#fff2be';ctx.globalAlpha=.09*rnd();ctx.beginPath();ctx.moveTo(99*Math.cos(angle),99*Math.sin(angle));ctx.lineTo(r*Math.cos(angle),r*Math.sin(angle));ctx.stroke()}
  for(let i=0;i<1100;i++){const a=rnd()*pi*2;ctx.save();ctx.rotate(a);ctx.strokeStyle='#ff9940';ctx.lineWidth=.7;ctx.globalAlpha=.16;ctx.beginPath();ctx.moveTo(-12,94);ctx.quadraticCurveTo(G()*25,100+rnd()*47,12,92);ctx.stroke();ctx.restore()}
  let pix=ctx.getImageData(229,229,202,202)
  for(let y=-101;y<101;y++)for(let x=-101;x<101;x++){
   let d=Math.hypot(x,y)/100
   if(d>1)continue
   let i=((y+101)*202+x+101)*4
   let rough=G()*20+10*Math.sin(x*.17+Math.sin(y*.15)*2)+6*Math.sin(.42*y+x*.31)
   pix.data.set([255,Math.min(255,221+rough-66*d**4+70*d**25),Math.max(0,Math.min(255,114+rough*1.8-66*d*d+123*d**17)),255],i)
  }
  ctx.putImageData(pix,229,229)
 }else{
  const palette=[['#3978ff','#6198fa','#afdaff','#ffdabc'],['#f08752','#ef977d','#fbcdac','#ffeecc'],['#7645ea','#9971ff','#c6aaff','#fff1db']][kind]
  ctx.rotate([-.32,.25,-.6][kind]);ctx.scale(1,[.55,.72,.43][kind]);mist(0,0,500,palette[0],.33)
  for(let i=0;i<60000;i++){
   let q=rnd(),r=q*422+3,a=(i%4)*1.5708+4.7*Math.pow(q,.66)+G()*(.52-.34*q)+Math.sin(q*14)*.07
   let x=r*Math.cos(a)+G()*17,y=r*Math.sin(a)+G()*17
   ctx.globalAlpha=(1-q**2)*(.25+rnd()*.65)
   ctx.fillStyle=palette[i%11===0?3:i%5===0?2:i%2?1:0]
   let w=.4+rnd()**6*2.4
   ctx.fillRect(x,y,w,w)
   if(i%35===0)mist(x,y,rnd()*44+7,palette[i%2],.038*(1-q))
  }
  mist(0,0,150,palette[1]);mist(0,0,82,'#ffe6c0');mist(0,0,38,'#fffbdd')
 }
 let src=cv.toDataURL();cache.set(kind,src);return src
}
const sun=()=>`<div class="sun"><img alt="" src="${cosmos(3)}"><i></i><u></u></div>`
const spiral=(j)=>`<img class="spiral" alt="" src="${cosmos(j%3)}">`
function stars(){
 root.querySelectorAll('canvas.stars').forEach(c=>{
  const x=c.getContext('2d');c.width=1700;c.height=920;let f=23;const r=()=>((f=Math.imul(1664525,f)+1013904223>>>0)/4294967296)
  for(let i=0;i<1200;i++){
   let a=r()*1700,b=r()*920,d=.5+r()**6*2.1
   x.globalAlpha=r()*.72+.15;x.fillStyle=i%4?'#dfedff':'#7aaeff'
   if(i%79===0){x.fillRect(a-8,b,16,1);x.fillRect(a,b-8,1,16);x.shadowBlur=8;x.shadowColor='#6eb6ff'}
   x.beginPath();x.arc(a,b,d*.65,0,Math.PI*2);x.fill();x.shadowBlur=0
  }
 })
}
const sky=(background='stars')=>`<canvas class="${background}" aria-hidden="true"></canvas><canvas class="flybys" aria-hidden="true"></canvas>`
function globe(i,ring=false){
 return `<span class="body p${i}">${img(i)}${ring?'<span class="saturn"></span>':''}</span>`
}
const starbar=(c)=>`<div class="ticks" aria-label="${nstar(c)} de ${skills(c).length} estrelas">${skills(c).map((_,i)=>`<i class="${done(c,i)?'full':''}"></i>`).join('')}</div>`
const orbits=`<svg class="orbits" viewBox="0 0 900 560" preserveAspectRatio="none" aria-hidden="true"><g transform="rotate(-19 450 280)" fill="none" stroke="#90baff" stroke-width="1.2">
 <ellipse cx="450" cy="280" rx="165" ry="81" opacity=".35"/><ellipse cx="450" cy="280" rx="268" ry="132" opacity=".8"/><ellipse cx="450" cy="280" rx="360" ry="178" opacity=".4"/><ellipse cx="450" cy="280" rx="463" ry="230" opacity=".25" stroke-dasharray="5 6"/><ellipse cx="450" cy="280" rx="535" ry="271" opacity=".18"/>
 <g fill="#bcd8ff"><circle cx="615" cy="280" r="3"/><circle cx="450" cy="148" r="3"/><circle cx="450" cy="458" r="3"/><circle cx="90" cy="280" r="3"/></g></svg>`


const coast=__COAST__
function geography(n){
 const bytes=Uint8Array.from(atob(coast[n]),s=>s.charCodeAt(0)),limits=new Uint32Array(bytes.buffer),ids=new Uint8Array(2097152)
 for(let i=0;i<limits.length;i++)if(limits[i]&7)ids.fill(limits[i]&7,limits[i]>>3,i===limits.length-1?ids.length:limits[i+1]>>3)
 return ids
}
const skins=__SKINS__
let surface=true,turning=true,spinFrame=0,world=null,remember='',yaw=-12,pendingTurn=null
const pi=Math.PI,RAD=pi/180,wrap=a=>a-360*Math.floor((a+180)/360)
function terrain(){
 return `<div class="terrain" tabindex="0" role="group" aria-label="Planeta ${code()}. Arraste ou use as setas para girar."><canvas width="600" height="600" aria-hidden="true"></canvas>${skillPage().map(([title],i)=>`<div class="pinpoint" hidden>${btn('skill:'+(i+offset),`<span>${i+offset+1}${done(code(),i+offset)?ic('Star',14):''}</span>`,(i+offset===t?'chosen ':'')+(done(code(),i)?'won':''),title)}</div>`).join('')}</div>`
}
function project(size){
 const data=[],half=size/2
 for(let j=0;j<size;j++){
  const y=1-(j+.5)/half,r=Math.sqrt(1-y*y),start=Math.ceil(half*(1-r)-.5),end=size-start,n=end-start,lon=new Uint32Array(n),lum=new Float32Array(n),haze=new Float32Array(n),shine=new Float32Array(n)
  for(let x=0;x<n;x++){
   let u=(start+x+.5)/half-1,z=Math.sqrt(Math.max(0,1-u*u-y*y))
   lon[x]=Math.round((.5+Math.atan2(u,z)/(2*pi))*2048*256)
   let light=-.54*u+.45*y+.724*z
   lum[x]=.195+1.01*Math.pow(Math.min(1,Math.max(0,(light+.15)/1.15)),.76)
   haze[x]=(1-z)**3.2*(.56+.6*Math.max(light,0))
   shine[x]=Math.exp(-((u+.34)**2+(y-.27)**2)*32)*35
  }
  data.push({first:(j*size+start)*4,row:Math.floor((.5-Math.asin(y)/pi)*1024)*8192,lon,lum,haze,shine})
 }
 return data
}
let projection,atlasMap={}
async function loadChart(n){
 if(!atlasMap[n])atlasMap[n]=(async()=>{
  const image=new Image();image.src=skins[n];await image.decode()
  const temp=document.createElement('canvas');temp.width=2048;temp.height=1024
  let ctx=temp.getContext('2d');ctx.drawImage(image,0,0)
  return ctx.getImageData(0,0,2048,1024).data
 })()
 return atlasMap[n]
}
function paint(globe,angle){
 const src=globe.source,b=globe.pixels.data,off=Math.round(angle/360*2048*256)
 if(!src)return
 for(let j=0;j<600;j++){
  const {first,row,lon,lum,haze,shine}=projection[j]
  let p=first
  for(let x=0;x<lon.length;x++){
   const u=lon[x]+off,l=row+((u>>8&2047)*4),r=row+(((u>>8)+1&2047)*4),q=(u&255)/256,light=lum[x],rim=haze[x],spec=shine[x]
   b[p++]=(src[l]+(src[r]-src[l])*q)*light+rim*100+spec
   b[p++]=(src[l+1]+(src[r+1]-src[l+1])*q)*light+rim*195+spec
   b[p++]=(src[l+2]+(src[r+2]-src[l+2])*q)*light+rim*323+spec+9
   b[p++]=255
  }
 }
 globe.ctx.putImageData(globe.pixels,0,0)
 globe.nodes.forEach((node,i)=>{
  const [lon,lat]=globe.areas[i],a=(lon-angle)*RAD,d=lat*RAD
  const z=Math.cos(a)*Math.cos(d),x=Math.sin(a)*Math.cos(d)
  node.hidden=z<.20
  if(!node.hidden){
   node.style.left=(50+50*x)+'%';node.style.top=(50-50*Math.sin(d))+'%'
   node.style.opacity=Math.min(1,(z-.20)*5)
  }
 })
}
function aim(i,instant=false){
 if(!world)return
 let target=world.areas[i-offset][0],step=wrap(target-yaw)
 world.last=performance.now();world.hold=world.last+5000;world.speed=0;world.tween=null
 if(!moving||instant||Math.abs(step)<.1){yaw=target;paint(world,yaw)}
 else world.tween={from:yaw,step,start:world.last,duration:520+Math.abs(step)*4}
}
function startGlobe(){
 cancelAnimationFrame(spinFrame);world=null
 const area=$('.terrain')
 if(!area)return
 const cv=area.querySelector('canvas'),ctx=cv.getContext('2d'),n=skillPage().length
 if(remember!==code()+'/'+offset){yaw=regions[n][t-offset][0]-10;remember=code()+'/'+offset}
 if(!projection)projection=project(600)
 const w=world={ctx,pixels:ctx.createImageData(600,600),areas:regions[n],nodes:[...area.querySelectorAll('.pinpoint')],last:0,hold:0,speed:0,drag:null,tween:null}
 const ids=geography(n)
 function region(ev){
  const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*2/r.width-1,y=1-(ev.clientY-r.top)*2/r.height,z=1-x*x-y*y
  if(z<=0)return -1
  const lon=Math.floor((.5+Math.atan2(x,Math.sqrt(z))/(2*pi)+yaw/360)*2048)&2047,lat=Math.floor((.5-Math.asin(y)/pi)*1024)
  return ids[lat*2048+lon]-1
 }
 const renderFrame=now=>{
  if(world!==w||!area.isConnected)return
  spinFrame=requestAnimationFrame(renderFrame)
  if((!moving&&!w.tween)||dialog.open||document.hidden||w.drag){w.last=now;return}
  let dt=Math.min(60,now-w.last)
  if(dt<31)return
  w.last=now
  if(w.tween&&moving){
   let u=Math.min(1,(now-w.tween.start)/w.tween.duration)
   yaw=w.tween.from+w.tween.step*u*u*(3-2*u)
   if(u>=1)w.tween=null
  }else if(moving&&Math.abs(w.speed)>.001){
   yaw+=w.speed*dt;w.speed*=Math.exp(-dt/210)
  }else if(moving&&turning&&now>w.hold&&!area.matches(':focus-visible, :has(button:focus-visible)')){
   yaw+=dt*.0059
  }else return
  paint(w,wrap(yaw))
 }
 loadChart(n).then(tex=>{
  if(world!==w||!area.isConnected)return
  w.source=tex;paint(w,yaw);area.classList.add('ready')
  w.last=performance.now();spinFrame=requestAnimationFrame(renderFrame)
 })
 area.addEventListener('pointerdown',ev=>{
  if(ev.button!==0||w.drag||ev.target.closest('button'))return
  area.setPointerCapture(ev.pointerId);w.drag={id:ev.pointerId,x:ev.clientX,at:ev.timeStamp,begin:ev.clientX,clicked:region(ev),moved:false};w.tween=null;w.speed=0
  area.classList.add('dragging')
 })
 area.addEventListener('pointermove',ev=>{
  if(!w.drag){area.style.cursor=region(ev)>=0?'pointer':'grab';return}
  if(ev.pointerId!==w.drag.id)return
  if(Math.abs(ev.clientX-w.drag.begin)>4)w.drag.moved=true
  let dx=(w.drag.x-ev.clientX)/area.clientWidth*142
  const elapsed=ev.timeStamp-w.drag.at
  if(elapsed>0)w.speed=Math.max(-.18,Math.min(.18,dx/Math.max(12,elapsed)))
  yaw=wrap(yaw+dx);w.drag.x=ev.clientX;w.drag.at=ev.timeStamp;paint(w,yaw)
 })
 function release(ev){
  if(!w.drag||ev.pointerId!==w.drag.id)return
  if(!moving||!turning||ev.timeStamp-w.drag.at>65)w.speed=0
  const pick=!w.drag.moved&&ev.type==='pointerup'?w.drag.clicked:-1;w.drag=null;area.classList.remove('dragging');w.hold=performance.now()+2800;if(pick>=0)w.nodes[pick].firstChild.click()
 }
 area.addEventListener('pointerleave',()=>area.style.cursor='');for(const event of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,release)
 area.onkeydown=ev=>{
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
   ev.preventDefault();w.tween=null;w.speed=0;yaw=wrap(yaw+(ev.key==='ArrowLeft'?-19:19));paint(w,yaw);w.hold=performance.now()+3200
  }
 }
 if(pendingTurn!==null){aim(pendingTurn);pendingTurn=null}
}
