Object.assign(icons,{
 List:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
 Route:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M9 18h8a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h8"/>',
 Star:'<path d="m12 2 3 6.6 7 .9-5.1 5 1.2 7.1-6.1-3.4-6.2 3.4 1.2-7.1-5-5 7-.9Z"/>',
 Globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
 Undo:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.5 7"/>',
 Search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 FlagEnd:'<path d="M5 22V4c6-5 9 4 15 0v11c-6 4-9-5-15 0"/>',
 Plus:'<path d="M5 12h14M12 5v14"/>',
 ArrowLeft:'<path d="M21 12H3m8-8-8 8 8 8"/>',
 Trophy:'<path d="M7 3h10v6a5 5 0 1 1-10 0V3ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v6m-5 1h10"/>',
 Layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 Galaxy:'<path d="M3 12C4 4 14 1 18 7c3 6-4 10-7 7-2-2 0-5 2-3M21 12C20 20 10 23 6 17c-3-6 4-10 7-7"/><path d="M4 4h.01M20 20h.01"/>',
 MS:'<path fill="currentColor" stroke="none" d="M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z"/>'
})


// Adaptador do Atlas. Os planetas apontam para os próprios bancos de estudo.
let root,app,gs,g=0,s=0,e=0,t=0,level=2,offset=0,page=0,selectedExam,groups=[],moving=!matchMedia('(prefers-reduced-motion: reduce)').matches
const dialog=document.getElementById('popup'),$=sel=>root.querySelector(sel),esc=h
const btn=(action,body,cls='',title='',attrs='')=>`<button type="button" ${attrs} class="${cls}" data-act="${esc(action)}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''}>${body}</button>`
const img=i=>`<i class="planet" style="background-image:var(--p${i})"></i>`
const label=(ico,text)=>`<span class="kicker">${ic(ico,16)}${text}</span>`
const row=(action,art,name,sub,end='',cl='')=>btn(action,art+`<span class="grow"><strong>${name}</strong><small>${sub}</small></span>${end||ic('ChevronRight',16)}`,'row '+cl)
const badge=a=>`<i class="token">${ic(a.icon,20)}</i>`
const word=(n,a,b)=>n+' '+(n===1?a:b)
const galaxy=()=>gs[g],path=()=>galaxy().paths[s],code=()=>path()[1][e]
const allCodes=j=>[...new Set(gs[j].paths.flatMap(p=>p[1]))]
const scores=new Map()
const done=(c,i)=>scores.get(c).has(byCode.get(c).topics[i])
const nstar=c=>scores.get(c).size
const points=()=>[...scores.values()].reduce((sum,x)=>sum+x.size,0)
const pts=()=>btn('stars',ic('Star',18)+points()+'<span> '+(points()===1?'estrela':'estrelas')+'</span>','total','Conquistas de estudo')
const skills=(c=code())=>byCode.get(c).topics.map((title,j)=>[esc(title),symbol(j)])
const exam=(c=code())=>[esc(byCode.get(c).titulo),({'AZ-104':0,'AZ-305':1,'AI-103':2,'AB-100':3,'AZ-400':4,'AZ-401':2,'GH-900':1,SFPC:3})[byCode.get(c).catalogId||c]??2]
const step=i=>path()[4]?'Prova pessoal':path()[1].length===1?'Prova do objetivo':i===0?'Etapa Associate':'Exame Expert'
function catalogMap(){
 const id=key=>DATA.exams.find(x=>(x.catalogId||x.id)===key).id
 const route=(name,codes,title,info)=>[name,codes.map(id),title,info]
 gs=[
 {name:'Microsoft',icon:'MS',paths:[
 route('Arquitetura do Azure',['AZ-104','AZ-305'],'Azure Solutions Architect Expert','O título exige a certificação Azure Administrator Associate e o exame AZ-305.'),
 route('Soluções com agentes',['AI-103','AB-100'],'Agentic AI Business Solutions Architect Expert','A certificação Associate da AI-103 é uma das opções aceitas para o título Expert, que exige também o exame AB-100.'),
 route('Engenharia de DevOps',['AZ-104','AZ-400'],'DevOps Engineer Expert','O exame AZ-400 exige uma certificação Associate para o título Expert. Esta rota mostra a opção Azure Administrator. Aposentadoria anunciada para 01/02/2027.'),
 route('DevOps com agentes',['AZ-401'],'Agentic DevOps Engineer Expert','A AZ-401 tem guia próprio e aparece como beta na fonte consultada. Confira a situação atual da credencial no Microsoft Learn.'),
 route('Administração do Azure',['AZ-104'],'Azure Administrator Associate','A prática da AZ-104 é compartilhada com os caminhos de Arquitetura do Azure e Engenharia de DevOps.'),
 route('Desenvolvimento de IA',['AI-103'],'Azure AI Apps and Agents Developer Associate','A prática da AI-103 também aparece em Soluções com agentes.')]},
 {name:'CertiProf',icon:'Layers',paths:[route('Fundamentos do Scrum',['SFPC'],'Scrum Foundation','SFPC é a prova de fundamentos da CertiProf. Verifique as condições de emissão do certificado no site oficial.')]},
 {name:'GitHub',icon:'GitHub',paths:[route('GitHub Foundations',['GH-900'],'GitHub Foundations','O exame GH-900 avalia Git, GitHub e o fluxo de colaboração no desenvolvimento de software.')]},
 {name:'Meu universo',icon:'Bookmark',paths:[]}]
 // Inclua também bancos simples adicionados ao gerador sem uma rota própria.
 const mapped=new Set(gs.flatMap((_,j)=>allCodes(j)))
 for(const x of exams.filter(x=>!mapped.has(x.id))){
  const dest=gs.find(group=>group.name===x.atlasGalaxy)||gs[3]
  dest.paths.push([x.atlasGoal||x.titulo,[x.id],x.custom?'Prova pessoal':'Estudo livre','Esta prova pertence à sua biblioteca local.',true])
 }
 scores.clear()
 for(const x of exams)scores.set(x.id,new Set(x.scored.filter(q=>state(q).hits>0).map(q=>q.tema)))
}
function locate(id){
 if(gs[g]?.paths[s]?.[1].includes(id)){e=path()[1].indexOf(id);return}
 g=gs.findIndex((_,j)=>allCodes(j).includes(id));s=galaxy().paths.findIndex(r=>r[1].includes(id));e=path()[1].indexOf(id)
}
function selectExam(index){
 cert=byCode.get(code())
 if(cert!==selectedExam){scope='one';labIndex=0}
 save()
 groups=topics().map(group=>({...group,star:studyStar(group)}))
 const next=groups.findIndex(x=>x.review.length)
 const start=groups.findIndex(x=>x.done<x.scored.length)
 t=groups[index]?index:next>=0?next:start>=0?start:0
 topic=t;selectedExam=cert;offset=Math.floor(t/7)*7
}
function skillPage(){return groups.slice(offset,offset+7)}

function travel(from){
 const target=$('.terrain')||$('.systemspace')||$('.skyfield')||$('.route')||$('.sky')
 if(!target||!moving)return
 const r=target.getBoundingClientRect()
 const dx=from.x+from.width/2-r.x-r.width/2,dy=from.y+from.height/2-r.y-r.height/2
 target.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.19) rotate(-8deg)',opacity:.36},{transform:'none',opacity:1}],{duration:820,easing:'cubic-bezier(.18,.77,.23,1)'})
}
