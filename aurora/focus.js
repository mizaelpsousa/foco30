export const presets={pomodoro:[25,5,15,4],deep:[90,15,30,4],flow:[52,17,30,4],focus:[50,10,25,4]};
export function createTimer({focus=25,short=5,long=15,cycles=4,subject=''}={}){
 for(const [v,max] of [[focus,1440],[short,1440],[long,1440],[cycles,100]])if(!Number.isInteger(v)||v<1||v>max)throw new Error('Configuração inválida');
 return {focus,short,long,cycles,subject,phase:'focus',completed:0,remaining:focus*60000,deadline:null,history:[]};
}
export function remaining(t,now=Date.now()){return Math.max(0,t.deadline===null?t.remaining:t.deadline-now)}
export function start(t,now=Date.now()){return t.deadline!==null||t.remaining<=0?t:{...t,deadline:now+t.remaining}}
export function pause(t,now=Date.now()){return t.deadline!==null&&remaining(t,now)===0?advance(t,now):{...t,remaining:remaining(t,now),deadline:null}}
export function advance(t,now=Date.now(),skip=false){
 if(!skip&&(t.deadline===null||remaining(t,now)>0))return t;
 let completed=t.completed,history=[...t.history],phase;
 if(t.phase==='focus'){
 if(!skip){completed++;history.push({subject:t.subject,minutes:t.focus,finishedAt:new Date(t.deadline).toISOString()});}
 phase=!skip&&completed%t.cycles===0?'long':'short';
 }else phase='focus';
 return {...t,completed,history,phase,remaining:t[phase]*60000,deadline:null};
}
export function reset(t){return {...t,remaining:t[t.phase]*60000,deadline:null}}
