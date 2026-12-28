// Only matches text nodes and attributes. Never insert translations as HTML.
function localizeUI(messages,english){
 const originals=new WeakMap()
 const has=k=>Object.prototype.hasOwnProperty.call(messages,k)
 const terms=Object.keys(messages).filter(s=>s.length>=3&&s.length<90&&!/^\d+$/.test(s)&&s!==messages[s]).sort((a,b)=>b.length-a.length)
 const fragments=new RegExp('(?<![\\p{L}\\d])(?:'+terms.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\d])','gu')
 function translate(text){
  const key=text.trim().replace(/\s+/g,' ')
  if(!key||key.length>2500)return text
  const val=has(key)?messages[key]:key.replace(/(\d+) de (\d+)/g,'$1 of $2').replace(fragments,x=>messages[x])
  return val===key?text:text.replace(text.trim(),()=>val)
 }
 function convert(node,attr){
  const before=attr?node.getAttribute(attr):node.nodeValue
  if(!before?.trim())return
  let cache=originals.get(node)
  if(!cache){cache={};originals.set(node,cache)}
  const original=cache[attr]?.translated===before?cache[attr].source:before
  const translated=english()?translate(original):original
  cache[attr]={source:original,translated}
  if(translated!==before){
   if(attr)node.setAttribute(attr,translated)
   else node.nodeValue=translated
  }
 }
 const attrs=['aria-label','aria-description','title','placeholder','alt']
 const watched=new WeakSet()
 function visit(node){
  if(node.nodeType===3){convert(node,'');return}
  if(node.nodeType===1){
   if(node.matches('script,style,template,svg,code,pre,textarea,[translate=no],[contenteditable]'))return
   if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.textContent
   for(const attr of attrs)if(node.hasAttribute(attr))convert(node,attr)
   if(node.shadowRoot)observe(node.shadowRoot)
  }
  for(const child of node.childNodes)visit(child)
 }
 const observer=new MutationObserver(mutations=>{
  for(const m of mutations){
   if(m.type==='attributes'){convert(m.target,m.attributeName);continue}
   if(m.target.parentElement?.closest('[translate=no],pre,code,textarea,script,style'))continue
   if(m.target.nodeType===1&&m.target.matches('[translate=no],pre,code,textarea,script,style'))continue
   if(m.type==='characterData')convert(m.target,'')
   else for(const added of m.addedNodes)visit(added)
  }
 })
 function observe(node){
  if(!watched.has(node)){
   observer.observe(node,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs})
   watched.add(node)
  }
  visit(node)
 }
 function refresh(){
  document.documentElement.lang=english()?'en-US':'pt-BR'
  observe(document.body)
  visit(document.querySelector('title'))
 }
 refresh()
 return {refresh,observe,translate}
}


const languageKey='rocketneuro.languages.v1'
const deviceLanguage=()=>/^en\b/i.test(navigator.language)?'en-US':'pt-BR'
const languages={ui:'auto',questions:'auto',help:'auto'}
const language=key=>languages[key]==='auto'?deviceLanguage():languages[key]
try{
 const saved=JSON.parse(localStorage.getItem(languageKey))
 for(const k of Object.keys(languages))if(['pt-BR','en-US'].includes(saved?.[k]))languages[k]=saved[k]
}catch{}
const ui=localizeUI(__LABELS__,()=>language('ui')==='en-US')
const contentLanguages=__CONTENT__
const sources=new WeakMap()
const originalSets=new WeakMap()
function localizeCatalog(){
 const en=language('questions')==='en-US',help=language('help')==='en-US'
 for(const bank of DATA.exams){
  const alternate=contentLanguages[bank.id]
  if(!alternate)continue
  if(!sources.has(bank))sources.set(bank,bank.cases)
  bank.cases=!en&&alternate.cases?alternate.cases:sources.get(bank)
  if(alternate.exhibitSets){
   if(!originalSets.has(bank))originalSets.set(bank,bank.exhibitSets)
   bank.exhibitSets=en?alternate.exhibitSets:originalSets.get(bank)
  }
  for(const q of bank.qs){
   const variant=alternate.qs[q.id]
   if(!variant)continue
   if(!sources.has(q))sources.set(q,{...q})
   const original=sources.get(q)
   for(const k of Object.keys(variant)){
    if(k==='resultPT'){q.result=help?original.result:variant.resultPT;continue}
    const prompt=['text','intro','rows','clues'].includes(k)
    const originalEnglish=q.bank==='R'?false:prompt?alternate.english:(alternate.englishHelp[k]??false)
    const useAlt=(prompt?en:help)!==originalEnglish
    q[k]=useAlt?variant[k]:original[k]
   }
  }
 }
}
localizeCatalog()
function languageSettings(){
 const options=[['auto','Usar idioma do navegador'],['pt-BR','Português (Brasil)'],['en-US','English (United States)']]
 const field=(k,name)=>`<label class="label">${name}<select id="lang-${k}">${opt(options,languages[k])}</select></label>`
 modal(`<h2>Idiomas</h2><div class="languagePanel">${field('ui','Idioma da interface')}${field('questions','Enunciados e alternativas')}${field('help','Ajudas e explicações')}<p class="fine">As traduções são automáticas e podem conter erros. Provas pessoais mantêm o idioma original.</p><button class="primary" data-click="saveLanguages">Aplicar</button></div>`)
}
function saveLanguages(){
 for(const k of Object.keys(languages))languages[k]=$('lang-'+k).value
 try{localStorage.setItem(languageKey,JSON.stringify(languages))}catch{warning()}
 $('popup').close()
 localizeCatalog()
 ui.refresh()
 if(session?.q&&$('root').querySelector('.rnToolbar'))paint()
 else if(active==='catalog')catalog()
 else if(active==='achievements')achievements.refresh()
}
