
builders.CUSTOM=()=>{
 const rows=lesson.actions
 const clean=v=>String(v||'').trim().replace(/\s+/g,' ').toLowerCase()
 return {icon:'boards',name:'Operação',brief:lesson.challenge,challenge:esc(lesson.challenge),
 criteria:'Conclua as seis operações na ordem indicada. Confira o histórico da sessão antes de encerrar.',
 success:'As seis operações foram registradas e verificadas.',lesson:esc(rows[5].reason),
 steps:rows.map((r,i)=>step(i,'entry'+i,esc(r.name),esc(r.goal),esc(lesson.tips[i]),esc(r.reason))),
 pages:rows.map((r,i)=>[esc(r.name),()=>{
  const log=rows.slice(0,s.pos).map((r,k)=>[r.name,s['entry'+k]])
  const history=log.length?box('Histórico de operações',table(['Etapa','Valor aplicado'],log)):''
  return heading(esc(r.name),pill(`${i+1} / 6`))+
   (i>s.pos?note('Conclua as etapas anteriores antes de prosseguir.','warn'):
    i<s.pos?note('Operação concluída.','pass'):note(esc(r.goal))+field('entry'+i,'Valor da operação')+
    actions(primary('apply'+i,i===5?'Verificar e encerrar':'Aplicar e verificar')))+history
 }]),
 act(id){
  const i=s.pos
  if(id!=='apply'+i)return
  if(clean(s['entry'+i])!==clean(challenge?rows[i].variant:rows[i].value))return fail('Valor incompatível. Confira o caso e os registros anteriores.')
  advance(i+1,Math.min(i+1,5),'Operação aplicada.')
 }}
}
