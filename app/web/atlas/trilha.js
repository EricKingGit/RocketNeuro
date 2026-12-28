function routeStrip(){
 const ids=path()[1],goal=path()[4]?'Treino livre':path()[2].includes('Expert')?'Expert':'Ver meta'
 const stops=ids.map((code,i)=>{
  const examData=byCode.get(code),value=achievements.masteryValue(examData.scored)
  const pct=value===null?'—':value+'%',label=value===null?'Discussão sem nota':pct+' de domínio'
  const award=planetAward(code),status=award?(achievements.trophy(examData)?' · Desafio concluído':' · Aprovação informada por mim'):''
  const body=img(exam(code)[1])+`<span><strong>${esc(code)}</strong><small><b>${pct}</b>${value===null?'':'<span>domínio</span>'}</small></span>${award}`
  return btn('leg:'+i,body,'stop',code+' · '+label+status,`aria-pressed="${i===e}" style="--fill:${value||0}%"`)
 })
 return `<div class="strip">
 <div class="route ${ids.length===1?'solo':''}">
 <canvas class="track" aria-hidden="true"></canvas>
 <div class="cruiser" aria-hidden="true"><img alt="" src="${pioneerSrc}"></div>
 ${stops.join('')}
 ${btn('credential',ic('Trophy',24)+'<span><strong>Objetivo</strong><small>'+goal+'</small></span>','stop target')}
 </div></div>`
}

// Mantém o ponto da travessia ao trocar de planeta ou redimensionar a janela.
let cruise=null,cruiseTime=5120
function startCruise(route){
 if(!route)return null
 const ship=route.querySelector('.cruiser'),canvas=route.querySelector('.track')
 const ctx=canvas.getContext('2d'),stops=route.querySelectorAll('.stop')
 let flight
 function cancel(){
  if(!flight)return
  cruiseTime=flight.currentTime%16000
  flight.cancel()
  flight=null
 }
 function sync(){
  if(!flight)return
  if(moving)flight.play()
  else flight.pause()
 }
 function layout(){
  const w=route.clientWidth,h=route.clientHeight
  if(!w||!route.isConnected)return
  const d=Math.min(3,devicePixelRatio||1)
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d)
  const k=2*Math.PI/w,amp=Math.min(4,w*.0075)
  const y=x=>(w<=505?19:21)-amp*Math.sin(k*x)
  ctx.beginPath()
  for(let x=0;x<=w;x++)ctx.lineTo(x,y(x))
  ctx.lineWidth=1.4;ctx.strokeStyle='#8ccaffad';ctx.lineCap='round'
  ctx.setLineDash([3,6]);ctx.stroke();ctx.setLineDash([])
  for(const stop of stops){
   const x=stop.offsetLeft,z=y(x),color=stop.classList.contains('target')?'#ffd78a':'#93dfff'
   ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x,stop.offsetTop-stop.offsetHeight/2+1)
   ctx.strokeStyle=color+'70';ctx.lineWidth=1;ctx.stroke()
   ctx.save();ctx.shadowColor=color;ctx.shadowBlur=9
   ctx.beginPath();ctx.arc(x,z,3.8,0,2*Math.PI);ctx.fillStyle='#112948';ctx.fill()
   ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.stroke()
   ctx.beginPath();ctx.arc(x,z,1.6,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
   ctx.restore()
  }
  // Distribui o tempo pela distância percorrida e orienta a nave pela tangente.
  const frames=[],dx=(w+84)/96
  let distance=0
  for(let i=0;i<=96;i++){
   const x=-28+i*dx,z=y(x),angle=Math.atan(-k*amp*Math.cos(k*x))
   if(i)distance+=Math.hypot(dx,z-y(x-dx))
   frames.push({offset:distance,transform:`translate3d(${x}px,${z}px,0) translate(-50%,-50%) rotate(${angle}rad)`})
  }
  frames.forEach(f=>f.offset/=distance)
  cancel()
  flight=ship.animate(frames,{duration:16000,iterations:Infinity,easing:'linear'})
  flight.currentTime=cruiseTime
  sync()
 }
 const observer=new ResizeObserver(layout)
 observer.observe(route)
 return {sync,stop(){observer.disconnect();cancel()}}
}
