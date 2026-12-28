const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')

// Semente fixa para conferir a distribuição sem depender de sorte no teste.
let seed=8297
const math=Object.create(Math)
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const source=readFileSync('app/web/atlas/passagens.js','utf8')
const {flybySchedule,flybyPoint,flybyZoom}=runInNewContext(source+'\n;({flybySchedule,flybyPoint,flybyZoom})',{Math:math})
for(const kind of ['galaxies','sector','system','surface']){
 const nextGroup=flybySchedule()
 const totals=[0,0,0,0],sizes=new Map()
 let repeats=0,lastDepth=false
 for(let i=0;i<10000;i++){
  const scene=i%2?{w:1100,h:600,labels:[]}:{w:340,h:540,labels:[]}
  scene.kind=kind
  if(kind==='surface')scene.globe={cx:scene.w/2,cy:scene.h/2,r:Math.min(scene.w,scene.h)*.44}
  const group=nextGroup(scene,i===0)
  assert(group.length>=1&&group.length<=3)
  totals[group.length]++
  assert.equal(new Set(group.map(o=>o.scale)).size,group.length)
  const types=new Set(group.map(o=>o.type))
  assert(types.size>=group.length-1)
  if(types.size<group.length)repeats++
  const depth=group.filter(o=>o.depth).length
  assert(depth<=1&&!(lastDepth&&depth))
  lastDepth=!!depth
  for(const ob of group){
   const {type,scale,q}=ob
   assert([.2,.3,.4].includes(scale))
   if(!sizes.has(type))sizes.set(type,new Set())
   sizes.get(type).add(scale)
   assert(i===0?q>0&&q<1:q<0)
   if(kind==='galaxies')continue
   const [x0,y0]=flybyPoint(scene,ob,0),[xm,ym]=flybyPoint(scene,ob,.5),[x1,y1]=flybyPoint(scene,ob,1)
   assert(Math.min(x0,x1)<=0.001&&Math.max(x0,x1)>=scene.w-.001)
   assert.equal(Math.sign(x1-x0),ob.side)
   if(ob.depth){
    assert.equal(flybyZoom(scene,ob,1)>flybyZoom(scene,ob,0),ob.towards)
   }else if(type==='comet'){
    assert(Math.abs(ym-(y0+y1)/2)<1e-6)
   }else{
    assert(Math.abs(ym-(y0+y1)/2)>scene.h*.15)
    assert(Math.abs(xm-scene.w/2)<.001)
    if(scene.globe){
     const {cx,cy,r}=scene.globe
     for(const u of [.15,.3,.45,.5,.65,.8]){
      const [x,y]=flybyPoint(scene,ob,u)
      assert(Math.hypot(x-cx,y-cy)>r)
     }
    }
   }
  }
  const starts=group.map(o=>-o.q*o.span).sort((a,b)=>a-b)
  assert(starts.at(-1)<Math.min(...group.map(o=>(1-o.q)*o.span)))
  for(let j=1;j<starts.length;j++)assert(starts[j]-starts[j-1]>=1.55)
 }
 for(const type of ['pilot','comet','rock'])assert.equal(sizes.get(type).size,3)
 assert(Math.abs(totals[1]-7500)<200&&Math.abs(totals[2]-2000)<200&&Math.abs(totals[3]-500)<100)
 assert(Math.abs(repeats/(totals[2]+totals[3])-.1)<.03)
 console.log('Atlas OK ·',kind,totals[1],'individuais,',totals[2],'duplas,',totals[3],'trios,',repeats,'grupos com repetição.')
}
