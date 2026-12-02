import {supabaseConfig} from './supabase-config.js';
// Transport deliberately does not upload or overwrite records yet.
export async function pullRecords({userId,accessToken,signal}){
 if(!supabaseConfig.syncEnabled)throw new Error('Cloud sync disabled pending validation');
 if(!userId||!accessToken)throw new Error('Authenticated session required');
 const result=[];let cursor=null;
 for(;;){
  const url=new URL(supabaseConfig.url+'/rest/v1/aurora_records');
  url.searchParams.set('user_id','eq.'+userId);
  url.searchParams.set('order','id.asc');
  url.searchParams.set('limit','200');
  if(cursor)url.searchParams.set('id','gt.'+cursor);
  const response=await fetch(url,{signal,cache:'no-store',headers:{apikey:supabaseConfig.publishableKey,Authorization:'Bearer '+accessToken}});
  if(!response.ok)throw new Error('Sync HTTP '+response.status);
  const rows=await response.json();
  if(!Array.isArray(rows)||rows.some(r=>r.user_id!==userId))throw new Error('Unexpected account data');
  result.push(...rows);
  if(rows.length<200)return result;
  const next=rows.at(-1).id;if(next===cursor)throw new Error('Pagination stalled');cursor=next;
 }
}
export function planSync(local,remote,pending){
 const localById=new Map(local.map(r=>[r.id,r])),dirty=new Set(pending.map(r=>r.id));
 const imports=[],conflicts=[],uploads=[];
 for(const row of remote){
  const record={id:row.id,kind:row.kind,payload:row.payload,updatedAt:row.updated_at,deletedAt:row.deleted_at,serverRevision:row.updated_at};
  const existing=localById.get(row.id);
  if(dirty.has(row.id)){
   if(!existing||existing.serverRevision!==row.updated_at)conflicts.push({id:row.id,local:existing||null,remote:record});
  }else if(!existing||existing.serverRevision!==row.updated_at)imports.push(record);
 }
 const blocked=new Set(conflicts.map(r=>r.id));
 for(const change of pending)if(!blocked.has(change.id))uploads.push(change);
 return {imports,conflicts,uploads};
}
// Uploads are plans only. Server-side compare-and-set and atomic local acknowledgement are required before enabling writes.

export async function pushChange({userId,accessToken,change,signal}){
 if(!supabaseConfig.syncEnabled)throw new Error('Cloud sync disabled pending validation');
 if(!userId||!accessToken||!change?.record)throw new Error('Authenticated mutation required');
 const r=change.record;
 const response=await fetch(supabaseConfig.url+'/rest/v1/rpc/aurora_write',{
 method:'POST',signal,cache:'no-store',
 headers:{apikey:supabaseConfig.publishableKey,Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},
 body:JSON.stringify({p_id:r.id,p_kind:r.kind,p_payload:r.payload,p_deleted_at:r.deletedAt??null,p_expected_revision:r.serverRevision??null})
 });
 if(!response.ok)throw new Error('Sync write HTTP '+response.status);
 const rows=await response.json();
 if(!Array.isArray(rows)||rows.length>1)throw new Error('Unexpected write response');
 if(!rows.length)return {status:'conflict',mutationId:change.mutationId};
 if(rows[0].user_id!==userId||rows[0].id!==r.id)throw new Error('Unexpected record identity');
 return {status:'accepted',mutationId:change.mutationId,serverRevision:rows[0].updated_at};
}
// Caller must atomically acknowledge only the matching mutationId.
// A failed or ambiguous request must retain the outbox entry.
