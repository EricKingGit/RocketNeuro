function planetAward(c){
 const exam=byCode.get(c)
 return achievements.trophy(exam)?'<b class="planetCup" title="Desafio concluído">'+ic('Trophy',16)+'</b>':
  achievements.entry(exam).approved?'<b class="planetFlag" title="Aprovação informada por mim">'+ic('FlagEnd',14)+'</b>':''
}
function planetHeader(){
 const cup=achievements.trophy(cert),flag=achievements.entry(cert).approved
 const status=cup?'Desafio concluído':flag?'Aprovação informada por mim':'Conquistas'
 return `<div class="line">${label('Globe','Planeta · '+code())}${btn('achievements',ic(flag&&!cup?'FlagEnd':'Trophy',16)+achievements.mastery(cert.scored),'plain'+(cup?' earned':''),status+' · Conquistas')}</div>`
}
function system(){
 return `<section class="sky system">${sky()}<div class="skyhead">${label(path()[4]?'Library':'Orbit',path()[4]?'Coleção':'Sistema')}<h1>${esc(path()[0])}</h1><div class="subsky">${esc(path()[2])}</div></div>
 <div class="systemspace ${path()[1].length===1?'single':''}">${orbits}${sun()}
 ${path()[1].map((c,i)=>btn('planet:'+i,`${globe(exam(c)[1],i===1)}<span class="skyname">${c}<small>${nstar(c)}/${skills(c).length} ${ic('Star',12)}${planetAward(c)}</small></span>`,'planetnode n'+i+(e===i?' chosen':''),'Explorar '+c+' · '+exam(c)[0])).join('')}</div>
 <div class="orbitHelp">${btn('info',ic('CircleHelp'),'glass square','Como funciona')}</div>${routeStrip()}</section>`
}
const spinButton=()=>btn('spin',ic(moving&&turning?'Pause':'Play',16)+'<span>'+(moving&&turning?'Pausar rotação':'Girar planeta')+'</span>','glass','Alternar rotação do planeta')
function closeup(){
 return `<section class="sky surface">${sky()}<div class="planethead">${btn('backspace',ic('ArrowLeft')+' Sistema','glass')}<div class="rotateGroup">${spinButton()}${btn('info',ic('CircleHelp'),'glass square','Como funciona')}</div></div>
 <div class="surfacezone">${terrain()}</div>
 <div class="selectPlace">${btn('prev',ic('ChevronLeft',19),'glass square','Competência anterior')}<div class="placetitle"><small>CONTINENTE ${String(t+1).padStart(2,'0')}</small><strong>${skills()[t][0]}</strong></div>${btn('forward',ic('ChevronRight',19),'glass square','Próxima competência')}</div>
 ${routeStrip()}</section>`
}
function skillsList(){
 return `<div class="skills">${skillPage().map(([title,icon],k)=>{let j=k+offset;return btn('skill:'+j,`<i>${surface?j+1:ic(icon,18)}</i><span>${title}</span>${ic('Star',17)}`,'skill'+(done(code(),j)?' won':'')+(t===j?' selected':''))}).join('')}</div>`
}
function detail(){
 if(surface)return studyPanel()
 return `<aside class="detail pane">${planetHeader()}<h2>${exam()[0]}</h2>
 <div class="progressLabel"><span>${step(e)}</span><b>${nstar(code())} / ${skills().length} ${ic('Star',16)}</b></div>${starbar(code())}
 <div class="line skillsHead"><h3>Competências</h3><small>${word(groups.length,"continente","continentes")}</small></div>${skillsList()}${groups.length>7?`<div class="line">${btn('page:-1',ic('ChevronLeft'),'square','Temas anteriores')}<small>Mapa ${offset/7+1} de ${Math.ceil(groups.length/7)}</small>${btn('page:1',ic('ChevronRight'),'square','Mais temas')}</div>`:''}
 ${btn("questions",ic("BookOpen",16)+groups[t].done+" de "+groups[t].scored.length+" vistas · "+(groups[t].tries?groups[t].accuracy+" de acertos":"Sem tentativas"),"plain stats")}<div class="push"></div>
 ${btn('planet:'+e,ic('Globe')+' Explorar '+code()+ic('ArrowRight'),'primary wide')}<div class="line">${btn('credential',ic('Trophy',16)+' Requisitos','plain')}${btn('material',ic('BookMarked',16)+' Material','plain')}</div></aside>`
}
function routeStrip(){
 let ids=path()[1]
 return `<div class="strip">
 <div class="route ${ids.length===1?'solo':''}">
 <svg class="track" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 49 Q220 10 500 49 T1000 49" stroke="#88bffb" stroke-width="1.7" fill="none" stroke-dasharray="5 6"/></svg>
 <div class="cruiser" aria-hidden="true"><svg viewBox="-41 -17 63 34"><path d="M-10 -4L-39 0-10 4" fill="#63d8ff"/><path d="M-4 -5L-14 -11L-10 0L-14 11L-4 5" fill="#5099ff"/><path d="M-10 -5Q4 -10 19 0Q4 10 -10 5Z" fill="white"/><circle cx="5" cy="0" r="3.6" fill="#185dc7"/></svg></div>
 ${ids.map((c,i)=>btn('leg:'+i,img(exam(c)[1])+`<span>${c}<small>${nstar(c)}/${skills(c).length} ${ic('Star',12)}${planetAward(c)}</small></span>`,'stop stop'+i+(i===e?' selected':''))).join('')}
 ${btn('credential',ic('Trophy',22)+'<span>Objetivo<small>'+(path()[4]?'Treino livre':path()[2].includes('Expert')?'Expert':'Ver meta')+'</small></span>','stop target')}</div></div>`
}
