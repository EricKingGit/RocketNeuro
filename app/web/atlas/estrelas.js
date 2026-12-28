// O Atlas mostra o domínio atual. As medalhas guardam o maior nível já alcançado.
const starLevels=[
 {name:'Sem acerto',tone:'#a6b7cf'},
 {name:'Branca',tone:'#f8fbff',light:'#fff',base:'#f5faff'},
 {name:'Bronze',tone:'#ffb478',light:'#ffe2be',base:'#e68c48',dark:'#8f401e'},
 {name:'Prata',tone:'#c0d3f2',light:'#f8fcff',base:'#a3b8d7',dark:'#5d7498'},
 {name:'Ouro',tone:'#ffdb73',light:'#fff8bb',base:'#ffc337',dark:'#c1720b'},
 {name:'Diamante',tone:'#71ebff',light:'#f1ffff',base:'#54e4ff',dark:'#3263df'}
]
function studyStar(group){
 const value=achievements.masteryValue(group.scored)
 const rank=group.hits?1+achievements.masteryTier(value):0
 const label=value===null?'Discussão sem nota':starLevels[rank].name
 const percent=value===null?'—':value+'%'
 const description=value===null?label:label+' · '+percent+' de domínio'
 return {value,rank,label,percent,description}
}

// As pontas são facetadas, com o centro liso para manter o número legível.
const starTips=Array.from({length:10},(_,j)=>{
 const a=j*Math.PI/5-Math.PI/2,r=j%2?12.45:20.4
 return [(22+r*Math.cos(a)).toFixed(2),(23+r*Math.sin(a)).toFixed(2)].join(',')
})
const starShapes=starLevels.map(({tone,light,base,dark},rank)=>{
 let shape=`<path d="M${starTips.join('L')}Z" fill="${rank?tone:'#0b1a30'}" stroke="${light||'#c7d9ef'}" stroke-linejoin="round" stroke-width="2.4"/>`
 if(rank>=2){
  const faces=[light,base,dark,base,dark,light,base,dark,base,light]
  shape+=starTips.map((p,j)=>`<path d="M22 23L${p}L${starTips[(j+1)%10]}Z" fill="${faces[j]}"/>`).join('')
  shape+=`<path d="M${starTips.filter((_,j)=>j%2).join('L')}Z" fill="${tone}"/><path d="M22 2.6 24.2 12.8 29.3 12.9 22 16 14.7 12.9Z" fill="${light}" opacity=".52"/>`
 }
 if(rank===5)shape+='<path d="M22 3 25 13 36 18 27 16 22 13 16 16 9 18 19 13Z" fill="#efffff"/><path class="glint" d="M37 1 38 5 42 6 38 7 37 11 36 7 32 6 36 5Z" fill="white"/>'
 return shape
})
function starOrbit({i,star}){
 const {value,rank}=star,number=i+1
 const size=number<10?18:number<100?14:11
 return `<svg aria-hidden="true" class="starOrbit" data-rank="${rank}" viewBox="0 0 48 48" style="--tone:${starLevels[rank].tone}">
 <g fill="none" stroke-width="3.5"><circle cx="24" cy="24" r="21" stroke="#3a506b"/>
 ${value?`<circle cx="24" cy="24" r="21" stroke="var(--tone)" pathLength="100" stroke-dasharray="${value} 100" stroke-linecap="round" transform="rotate(-90 24 24)"/>`:''}</g>
 <g transform="translate(7 7) scale(.773)"><g class="crystal">${starShapes[rank]}</g>
 <text x="22" y="30" text-anchor="middle" font-weight="850" font-size="${size}" fill="${rank?'#07142b':'white'}">${number}</text></g></svg>`
}
function skillButton(group,pin,all=false){
 const {name,i,star}=group,chosen=all||i===t
 const title=(all&&!pin?'Estudar só ':'')+(i+1)+'. '+name+' · '+star.description
 const classes=(pin?'':'skill')+(star.rank?' won':'')+(chosen?(pin?' chosen':' selected'):'')
 const meter=star.value===null?'':`<span class="masteryBar"><b style="width:${star.value}%"></b></span>`
 const summary=pin?'':`<span class="subject">${esc(name)}${meter}</span><small>${star.percent}</small>`
 return btn('skill:'+i,starOrbit(group)+summary,classes,title,`aria-pressed="${chosen}" style="--tone:${starLevels[star.rank].tone}"`)
}
function skillsList(all=false){
 return `<div class="skills ${all?'inclusive':''}">${skillPage().map(group=>skillButton(group,false,all)).join('')}</div>`
}
function skillCaption(){
 const {i,name,star}=groups[t]
 return `<strong>${i+1}. ${esc(name)}</strong><small style="--tone:${starLevels[star.rank].tone}">${star.label}${star.value===null?'':' · '+star.percent}</small>`
}
