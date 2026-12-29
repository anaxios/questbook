export function dayKey(date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()]
    .map(n => String(n).padStart(2,'0')).join('-')
}

export function board(data, saved, date) {
  const day = dayKey(date)
  const daily = data.daily.filter(q => !q.days || q.days.includes(date.getDay()))
    .map(q => ({...q, key:day+'/'+q.id, group:'Daily routine'}))
  const lines = data.lines.map(line => ({
    ...line, steps:line.steps.map(q => ({...q,key:'quest/'+q.id,group:line.name}))
  }))
  const quests = lines.flatMap(line => line.steps)
  const done = q => !!saved[q.key]
  const missing = q => (q.requires || []).filter(id => !saved['quest/'+id])
    .map(id => quests.find(step => step.id===id)?.name || id)
  const next = lines.map(line => line.steps.find(q => !done(q) && !missing(q).length)).filter(Boolean)
  const stats = items => {
    const finished = items.filter(done)
    return {count:finished.length,total:items.length,xp:finished.reduce((sum,q)=>sum+q.xp,0)}
  }
  return {day,daily,lines,quests,next,done,missing,stats}
}
