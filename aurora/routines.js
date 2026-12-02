export const templates = {
 transicao:{name:'Transição profissional',items:[['06:00','Acordar e hidratar'],['06:10','Oração e gratidão'],['06:20','Meditação'],['06:30','Leitura'],['07:30','Academia'],['09:30','Pesquisar oportunidades'],['10:00','Candidaturas qualificadas'],['10:45','Networking'],['11:15','Preparar entrevistas'],['12:00','Almoço'],['13:00','Estudo técnico'],['14:00','Laboratório prático'],['15:00','Inglês'],['16:00','Projetos e portfólio'],['17:00','Revisão do dia'],['18:00','Família'],['19:00','Jantar'],['20:30','Leitura'],['21:00','Diário'],['21:15','Planejamento'],['22:00','Dormir']]},
 profissional:{name:'Horário comercial',items:[['05:45','Acordar'],['06:00','Oração'],['06:15','Academia'],['07:30','Deslocamento'],['08:00','Expediente'],['12:00','Almoço'],['13:00','Expediente'],['18:00','Retorno'],['19:00','Família e jantar'],['20:00','Estudo'],['22:00','Dormir']]},
 estudo:{name:'Imersão tecnológica',items:[['07:00','Preparação'],['08:00','Estudo de redes'],['10:00','Laboratório cloud'],['12:00','Almoço'],['13:00','Cibersegurança'],['15:00','Automação'],['16:30','Inglês'],['17:30','Revisão']]},
 recuperacao:{name:'Recuperação e equilíbrio',items:[['08:00','Acordar e hidratar'],['09:00','Caminhada leve'],['12:00','Almoço'],['14:00','Descanso'],['18:00','Família'],['21:00','Reflexão']]},
 domingo:{name:'Domingo com propósito',items:[['07:00','Oração e leitura'],['09:00','Atividade espiritual (ajustar horário)'],['12:00','Almoço em família'],['15:00','Estudo das escrituras'],['18:00','Convivência familiar'],['20:00','Planejamento semanal']]},
 sabado:{name:'Sábado produtivo',items:[['08:00','Atividade física'],['09:30','Organização pessoal'],['11:00','Projeto pessoal'],['14:00','Lazer'],['18:00','Família']]},
 empreendedor:{name:'Empreendedor',items:[['07:00','Planejamento'],['08:00','Projetos e clientes'],['12:00','Almoço'],['13:00','Execução'],['16:00','Desenvolvimento profissional'],['18:00','Encerramento']]},
 ferias:{name:'Férias',items:[['08:00','Café e descanso'],['10:00','Lazer'],['12:00','Almoço'],['18:00','Família']]}
};
export function previewRoutine(key){if(!Object.hasOwn(templates,key))throw new Error('Rotina desconhecida');return templates[key].items.map(([time,title])=>({time,title}));}
export function planRoutine(items,date,existing,idFactory=()=>crypto.randomUUID()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('Data inválida');
 const seen=new Set(existing.filter(r=>r.kind==='agenda'&&!r.deletedAt&&r.payload.date===date).map(r=>r.payload.time+'|'+r.payload.title.trim().toLowerCase()));
 const result=[];
 for(const item of items){
 const title=String(item.title||'').trim(),time=String(item.time||'');
 if(!title||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('Atividade inválida');
 const key=time+'|'+title.toLowerCase();if(seen.has(key))continue;seen.add(key);
 result.push({id:idFactory(),kind:'agenda',payload:{date,time,title,done:false},updatedAt:new Date().toISOString()});
 }
 return result;
}
