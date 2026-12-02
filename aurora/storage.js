export const DB_NAME = 'foco30-aurora';
export function openDatabase() {
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,1);
  request.onupgradeneeded=()=>{const db=request.result; if(!db.objectStoreNames.contains('records'))db.createObjectStore('records',{keyPath:'id'});};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}
async function transaction(mode,operation){
 const db=await openDatabase();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction('records',mode);
  let request;
  tx.oncomplete=()=>resolve(request.result);
  tx.onabort=()=>reject(tx.error||new Error('Transaction aborted'));
  tx.onerror=()=>reject(tx.error);
  request=operation(tx.objectStore('records'));
 });}finally{db.close();}
}
export const listRecords=()=>transaction('readonly',s=>s.getAll());
export const getRecord=id=>transaction('readonly',s=>s.get(id));
export const saveRecord=record=>transaction('readwrite',s=>s.put(record));
export async function trashRecord(id){
 const record=await getRecord(id);
 if(record)await saveRecord({...record,deletedAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
}
export async function restoreRecord(id){
 const record=await getRecord(id);
 if(record)await saveRecord({...record,deletedAt:null,updatedAt:new Date().toISOString()});
}
export function readLegacyBackup(){
 const raw=localStorage.getItem('foco30-v1');
 if(!raw)return null;
 const data=JSON.parse(raw);
 if(!data||!data.days||!Array.isArray(data.goals)||!Array.isArray(data.routine))throw new Error('Backup legado inválido');
 return data;
}
export async function archiveLegacy(){
 const data=readLegacyBackup();
 if(!data)return false;
 const id='legacy-foco30-v1';
 if(await getRecord(id))return false;
 await saveRecord({id,kind:'legacy_archive',payload:data,updatedAt:new Date().toISOString()});
 return true;
}
