const rules=[
[/pomodoro|concentra|foco|distra/,'Experimente 25 minutos de foco e 5 de pausa. Se estiver cansado, comece com 10 minutos. Configure a duração no Focus Lab.'],
[/feynman|explicar/,'Método Feynman: escolha um conceito, explique sem consultar material, identifique lacunas, revise e explique novamente com um exemplo simples.'],
[/flashcard|memor|revis|espaçada/,'Use recuperação ativa: responda sem consultar as anotações. Revise após 1, 3, 7 e 14 dias, ajustando conforme seus erros.'],
[/entrevista|star/,'Prepare um exemplo real usando STAR: situação, tarefa, ação e resultado. Destaque sua contribuição e resultados verificáveis.'],
[/curr[ií]culo|vaga|emprego|carreira/,'Escolha vagas alinhadas ao seu perfil, adapte o currículo com competências verdadeiras, registre candidaturas e reserve tempo para networking.'],
[/ingl[eê]s|english/,'Pratique 15 minutos: leia um texto técnico, anote cinco termos, explique o assunto em inglês e revise as frases.'],
[/fortinet|firewall|sd.wan|redes|cloud|azure|aws|seguran/,'Estudo técnico: defina um objetivo, revise a documentação oficial, monte um laboratório isolado, valide o comportamento e registre evidências. Qual conceito deseja estudar?'],
[/cans|energia|descans|sobrecarreg/,'Reduza a carga do dia. Escolha uma prioridade viável, faça pausas e preserve o descanso. A rotina Recuperação e equilíbrio pode ajudar.'],
[/agenda|rotina|planej/,'Abra Rotinas, escolha um modelo e revise as atividades antes de aplicar. Preserve compromissos existentes e reserve intervalos.'],
[/estud|aprend|prova/,'Defina um objetivo verificável, estude um conceito, pratique sem consultar a resposta e registre as dúvidas para revisão.']
];
export function respond(message,context={}){
 const q=String(message||'').trim().toLowerCase();
 if(!q)return 'Escreva uma pergunta ou objetivo.';
 const match=rules.find(([pattern])=>pattern.test(q));
 const pending=Number(context.pending);
 const prefix=/agenda|rotina|planej/.test(q)&&Number.isInteger(pending)&&pending>=0?'Você tem '+pending+' atividades pendentes na data selecionada. ':'';
 return prefix+(match?match[1]:'Sou um assistente local baseado em regras. Posso orientar sobre estudo, foco, rotina, carreira, inglês e revisão. Ainda não consigo responder livremente a qualquer pergunta.');
}
