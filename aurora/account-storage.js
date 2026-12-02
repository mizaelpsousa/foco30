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
  async acknowledge(id,mutationId,serverRevision){
   if(!serverRevision)throw new Error('Missing server revision');
   await transact(['records','outbox'],'readwrite',tx=>{
    const queue=tx.objectStore('outbox'),records=tx.objectStore('records');
    const q=queue.get(id);
    q.onsuccess=()=>{
     const pending=q.result;
     if(!pending)return;
     const r=records.get(id);
     r.onsuccess=()=>{
      if(!r.result){tx.abort();return}
      const updated={...r.result,serverRevision};
      records.put(updated);
      if(pending.mutationId===mutationId)queue.delete(id);
      else queue.put({...pending,record:{...pending.record,serverRevision}});
     };
    };
   });
  },
  async applyRemote(record){
   await transact(['records','outbox','conflicts'],'readwrite',tx=>{
    const q=tx.objectStore('outbox').get(record.id);
    q.onsuccess=()=>{
     if(q.result)tx.objectStore('conflicts').put({id:record.id,local:q.result.record,remote:record});
     else tx.objectStore('records').put(record);
    };
   });
  },
  async resolveConflict(id,choice){
   if(!['local','remote','both'].includes(choice))throw new Error('Invalid conflict resolution');
   await transact(['records','outbox','conflicts'],'readwrite',tx=>{
    const conflicts=tx.objectStore('conflicts'),records=tx.objectStore('records'),queue=tx.objectStore('outbox');
    const req=conflicts.get(id);
    req.onsuccess=()=>{
     const conflict=req.result;if(!conflict){tx.abort();return}
     const pending=queue.get(id);
     pending.onsuccess=()=>{
      const local=pending.result?.record||conflict.local,remote=conflict.remote;
      if(!local||!remote||!remote.serverRevision){tx.abort();return}
      if(choice==='local'){
       const record={...local,serverRevision:remote.serverRevision,updatedAt:new Date().toISOString()};
       records.put(record);queue.put({id,mutationId:crypto.randomUUID(),record});
      }else{
       records.put(remote);queue.delete(id);
       if(choice==='both'){
        const copy={...local,id:crypto.randomUUID(),serverRevision:null,updatedAt:new Date().toISOString()};
        records.put(copy);queue.put({id:copy.id,mutationId:crypto.randomUUID(),record:copy});
       }
      }
      conflicts.delete(id);
     };
    };
   });
  },
  close(){closed=true}
 });
}
// This module is not an authentication boundary against local device access.
// Only instantiate from a verified session; do not import anonymous data automatically.
