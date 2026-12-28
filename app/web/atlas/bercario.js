// Berçário estelar. Usa as mesmas medidas, relógio e pausa das passagens do Atlas.
// Os índices seguem os discos da tela de seleção, inclusive para provas importadas.
const nebulaSources=__NEBULAS__
const nurseryThemes=[
 {tint:'#89ceff',left:'#0078ff',right:'#31bcff',center:'#3444bf'}, // Microsoft
 {tint:'#ffca86',left:'#ff6114',right:'#ffab31',center:'#dc6f1b'}, // CertiProf
 {tint:'#d9acff',left:'#782aff',right:'#d25ffe',center:'#6e27cb'}, // GitHub
 {tint:'#7ff5e8',left:'#01bfcf',right:'#14d593',center:'#0faa89'}  // Meu universo
]
function createNursery(canvas,scene,{rng,glow,dot,fit}){
 const index=g,theme=nurseryThemes[index]
 const c=canvas.getContext('2d',{alpha:false}),sheet=document.createElement('canvas')
 const field=canvas.parentElement.querySelector('.skyfield')
 const nodes=Array.from(field.querySelectorAll('.node'))
 const color=field.classList.contains('fast')?'#90dfff':'#ffd498'
 const selected=Math.max(0,nodes.findIndex(node=>node.classList.contains('lit')))
 const random=rng(322+index*751),two=Math.PI*2
 const lights=Array.from({length:185},()=>({
  x:random(),y:random(),z:random()*.98+.25,r:.45+1.75*random()**8,
  speed:.55+random()*1.6,phase:random()*two,color:random()>.8?'#fdf2df':theme.tint
 }))
 let shade,elapsed=0
 if(!theme.image){
  theme.image=new Image()
  theme.image.src=nebulaSources[index]
 }
 const nebula=theme.image
 // A imagem também precisa aparecer ao abrir o Atlas com movimento reduzido.
 if(!nebula.complete)nebula.addEventListener('load',()=>{
  if(canvas.isConnected&&shade)paint(elapsed)
 },{once:true})

 function resize(time){
  const {w,h}=scene,r=rng(876+index*71)
  fit(c)
  const sky=sheet.getContext('2d')
  fit(sky)
  for(let i=0;i<Math.round(w*h/144);i++){
   const x=w*r(),y=h*r(),b=r()**5
   sky.globalAlpha=.16+.62*r()
   dot(sky,x,y,.21+.61*b,r()<.22?'#ffdaa9':r()<.52?'#7cadff':'#e4f1ff')
  }
  shade=c.createLinearGradient(0,0,0,h)
  shade.addColorStop(0,'#03091dd5');shade.addColorStop(.28,'#05112b08')
  shade.addColorStop(.66,'#03091d0a');shade.addColorStop(1,'#040d24b5')
  paint(time)
 }
 function sparkle(x,y,r,k,tint){
  c.save();c.translate(x,y);c.globalCompositeOperation='lighter'
  glow(c,0,0,r*6,tint,k*.42)
  glow(c,0,0,r*2.2,tint,k*.74)
  c.globalAlpha=k;c.fillStyle=tint;c.beginPath()
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=j%2?r*.21:r*(j%4?4:3.4)
   c.lineTo(b*Math.cos(a),b*Math.sin(a))
  }
  c.closePath();c.fill();dot(c,0,0,r*.57,'#fffaf1')
  c.restore()
 }
 function clouds(t){
  const {w,h}=scene,W=Math.max(w*1.09,h*1.62),H=W*1080/1700
  c.save();c.globalCompositeOperation='lighter'
  c.save();c.translate(w*.515+Math.sin(t*.12)*W*.012,h*.49)
  c.globalAlpha=.93
  if(nebula.complete&&nebula.naturalWidth){
   c.save();c.rotate(.012*Math.cos(t*.105))
   c.drawImage(nebula,-W/2,-H/2,W,H);c.restore()
  }
  glow(c,W*(-.21+.03*Math.sin(t*.16)),H*(-.11+.03*Math.cos(t*.32)),W*.255,theme.left,.23+.07*Math.cos(t*.55))
  glow(c,W*.22,H*.018,W*.21,theme.right,.195+.052*Math.sin(t*.71))
  glow(c,0,0,W*.18,theme.center,.13)
  c.restore()
  c.globalAlpha=.71;c.drawImage(sheet,-6,-6,w+12,h+12)
  c.restore()
  for(const a of lights){
   const x=a.x*w+Math.sin(t*.13+a.phase)*a.z*3.9,y=a.y*h+Math.cos(t*.15+a.phase)*a.z*2.2
   const opacity=.48+.36*Math.cos(t*a.speed+a.phase)
   if(a.r>1.45)sparkle(x,y,a.r,opacity,a.color)
   else{c.globalAlpha=opacity;dot(c,x,y,a.r*.72,a.color);c.globalAlpha=1}
  }
  c.fillStyle=shade;c.fillRect(0,0,w,h)
 }
 function link(a,b,i,active,t){
  const x=a.cx,y=a.cy,u=b.cx,v=b.cy
  const mx=(x+u)*.5+(v-y)*.12,my=(y+v)*.5-(u-x)*.12
  c.save();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,u,v)
  c.strokeStyle=active?'#bdefff8a':'#a2daff54';c.lineWidth=.95
  c.setLineDash([3,5]);c.lineDashOffset=-t*5;c.stroke();c.restore()
  const q=(t*.117+i*.366+.14)%1,p=1-q
  sparkle(p*p*x+2*q*p*mx+q*q*u,p*p*y+2*q*p*my+q*q*v,1.54,.9,'#91f5fc')
 }
 function beacon({cx,cy},i,active,t){
  c.save();c.translate(cx,cy)
  glow(c,0,0,55,'#020b20',.92);glow(c,0,0,31,'#07102b',.68)
  c.globalCompositeOperation='lighter'
  glow(c,0,0,active?52:34,color,active ? .26 : .16)
  if(active){
   c.save();c.rotate(-.41+i*.51)
   c.lineWidth=.78;c.strokeStyle='#d9ecff91';c.beginPath();c.ellipse(0,0,36,27,0,0,two);c.stroke()
   const a=t*.96+i*1.94,x=36*Math.cos(a),y=27*Math.sin(a)
   glow(c,x,y,7,'#82ceff',.85);dot(c,x,y,1.55+.34*Math.sin(a),'#f6fbff')
   c.restore()
  }
  const w=44+6*Math.sin(t*1.73+i*1.8),beam=c.createLinearGradient(-w,0,w,0)
  beam.addColorStop(0,color+'00');beam.addColorStop(.5,color);beam.addColorStop(1,color+'00')
  c.globalAlpha=.75;c.fillStyle=beam;c.fillRect(-w,-.45,2*w,.9)
  const phase=(t*.36+.32*i)%1
  c.globalAlpha=(1-phase)*.43;c.strokeStyle=color;c.lineWidth=.9
  c.beginPath();c.arc(0,0,14+18*phase,0,two);c.stroke()
  c.restore()
 }
 function paint(t){
  elapsed=t
  const {w,h,labels}=scene
  c.fillStyle='#03091c';c.fillRect(0,0,w,h)
  clouds(t)
  // Um par compartilha uma única ligação. Um ponto isolado conserva a órbita.
  const count=labels.length===3?3:labels.length-1
  for(let i=0;i<count;i++){
   const j=(i+1)%labels.length
   link(labels[i],labels[j],i,i===selected||j===selected,t)
  }
  const hover=nodes.findIndex(node=>node.matches(':hover,:focus-visible'))
  labels.forEach((point,i)=>beacon(point,i,i===(hover<0?selected:hover),t))
 }
 return {resize,paint}
}
