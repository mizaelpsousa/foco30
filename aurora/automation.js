export const rules=[
{id:'energy',name:'Proteção de energia',event:'Reflexão diária',condition:'Energia até 2',action:'Sugerir rotina de recuperação'},
{id:'career',name:'Follow-up profissional',event:'Consulta diária',condition:'Follow-up vencido ou hoje',action:'Destacar oportunidade'},
{id:'review',name:'Revisão de estudos',event:'Consulta diária',condition:'Flashcard com revisão pendente',action:'Sugerir revisão'},
{id:'goal',name:'Conquista',event:'Consulta de metas',condition:'Progresso igual a 100%',action:'Reconhecer conclusão'},
{id:'weekly',name:'Revisão semanal',event:'Domingo',condition:'Dia de revisão',action:'Sugerir planejamento semanal'}
];
export function evaluate(records,today,enabled=rules.map(r=>r.id)){
 const active=records.filter(r=>!r.deletedAt),out=[];
 const add=(rule,key,text,tab)=>{if(enabled.includes(rule))out.push({rule,key,text,tab})};
 for(const r of active){const p=r.payload||{};
 if(r.kind==='journal'&&p.date===today&&Number(p.energy)<=2)add('energy',r.id,'Energia baixa: considere uma rotina mais leve.','Rotinas');
 if(r.kind==='career'&&p.followup&&p.followup<=today&&!['Contratado','Encerrado'].includes(p.stage))add('career',r.id,'Follow-up: '+p.company+' — '+p.role,'Carreira');
 if(r.kind==='flashcard'&&p.due&&p.due<=today)add('review',r.id,'Revisar: '+p.question,'Estudos');
 if(['goal','project'].includes(r.kind)&&p.progress===100)add('goal',r.id,'Objetivo concluído: '+p.title,'Evolução');
 }
 if(new Date(today+'T12:00:00').getDay()===0)add('weekly',today,'Reserve tempo para revisar a semana e planejar a próxima.','Diário');
 return out;
}
