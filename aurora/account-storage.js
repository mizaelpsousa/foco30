// Separate databases prevent accidental mixing with the legacy local workspace.
export function accountStorage(userId){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId))throw new Error('Invalid account identifier');
 const name='foco30-aurora-account-'+userId.toLowerCase();
 let closed=false;
 async function transact(stores,mode,operation){
  if(closed)throw new Error('Account workspace closed');
  const db=await new Promise((resolve,reject)=>{
   const r=indexedDB.open(name,1);
   r.onupgradeneeded=()=>{for(const s of ['records','outbox','conflicts'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'id'})};
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
  });
  try{
   if(closed)throw new Error('Account workspace closed');
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction(stores,mode);
    let result;
    tx.oncomplete=()=>resolve(result?.result);
    tx.onabort=()=>reject(tx.error||new Error('Transaction aborted'));
    tx.onerror=()=>reject(tx.error);
    try{result=operation(tx)}catch(e){tx.abort();reject(e)}
   });
  }finally{db.close()}
 }
 const all=store=>transact([store],'readonly',tx=>tx.objectStore(store).getAll());
 return Object.freeze({
  list:()=>all('records'),
  pending:()=>all('outbox'),
  conflicts:()=>all('conflicts'),
  async save(record){
   if(!record||record.kind==='legacy_archive'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(record.id))throw new Error('Invalid account record');
   const value={...structuredClone(record),updatedAt:new Date().toISOString()};
   await transact(['records','outbox'],'readwrite',tx=>{
    tx.objectStore('records').put(value);
    return tx.objectStore('outbox').put({id:value.id,mutationId:crypto.randomUUID(),record:value});
   });
  },
  close(){closed=true}
 });
}
// This module is not an authentication boundary against local device access.
// Only instantiate from a verified session; do not import anonymous data automatically.
