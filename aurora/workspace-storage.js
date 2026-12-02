import * as guest from './storage.js';
import {createWorkspace} from './integration.js';
import {getAccessToken} from './auth.js';
import {supabaseConfig} from './supabase-config.js';
import {currentUser} from './auth.js';

export function openWorkspace(){
 const user=currentUser();
 const cloud=user?createWorkspace({userId:user.id,getAccessToken}):null;
 const account=cloud?.storage;
 let closed=false;
 function guard(){
  if(closed||(currentUser()?.id||null)!==(user?.id||null))throw new Error('Ambiente encerrado ou sessão alterada');
 }
 async function list(){guard();const rows=await (account?account.list():guest.listRecords());guard();return rows}
 async function save(record){guard();await (account?account.save(record):guest.saveRecord(record));guard()}
 async function mark(id,deleted){
  guard();
  if(!account){await (deleted?guest.trashRecord(id):guest.restoreRecord(id));guard();return}
  const record=(await list()).find(r=>r.id===id);
  if(!record)throw new Error('Registro não encontrado');
  await save({...record,deletedAt:deleted?new Date().toISOString():null});
 }
 return Object.freeze({user,mode:account?'account':'local',list,save,syncEnabled:Boolean(cloud&&supabaseConfig.syncEnabled),async sync(){guard();if(!cloud||!supabaseConfig.syncEnabled)throw new Error('Sincronização indisponível');const result=await cloud.sync();guard();return result},trash:id=>mark(id,true),restore:id=>mark(id,false),close(){closed=true;cloud?.close()}});
}
// No automatic guest import or cloud synchronization.
