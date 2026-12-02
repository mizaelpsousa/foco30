import {accountStorage} from './account-storage.js';
import {pullRecords,planSync,pushChange} from './sync.js';
export function createWorkspace({userId,getAccessToken}){
 const storage=accountStorage(userId);
 let closed=false,running=null,controller=null;
 async function execute(){
  if(closed)throw new Error('Workspace closed');
  controller=new AbortController();
  const signal=controller.signal;
  const credentials=async()=>{if(closed||signal.aborted)throw new Error('Workspace closed');return {userId,accessToken:await getAccessToken(),signal}};
  const remote=await pullRecords(await credentials());
  const plan=planSync(await storage.list(),remote,await storage.pending());
  for(const record of plan.imports){if(closed)throw new Error('Workspace closed');await storage.applyRemote(record)}
  for(const conflict of plan.conflicts){if(closed)throw new Error('Workspace closed');await storage.applyRemote(conflict.remote)}
  let accepted=0,conflicts=plan.conflicts.length;
  for(const change of plan.uploads){
   const result=await pushChange({...await credentials(),change});
   if(closed)throw new Error('Workspace closed');
   if(result.status==='accepted'){await storage.acknowledge(change.id,result.mutationId,result.serverRevision);accepted++}
   else conflicts++;
  }
  return {accepted,conflicts,imported:plan.imports.length};
 }
 return Object.freeze({
  storage,
  sync(){if(closed)return Promise.reject(new Error('Workspace closed'));if(!running)running=execute().finally(()=>{running=null;controller=null});return running},
  close(){closed=true;controller?.abort();storage.close()}
 });
}
// Only instantiate after verified authentication. Sync remains disabled by configuration.
// UI integration, cross-tab coordination, session refresh and live tests are pending.
