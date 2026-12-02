import {supabaseConfig} from './supabase-config.js';
const endpoint=supabaseConfig.url+'/auth/v1';
async function request(path,body,token){
 const response=await fetch(endpoint+path,{method:'POST',headers:{apikey:supabaseConfig.publishableKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.msg||data.message||'Falha na autenticação');
 return data;
}
// Session remains in memory until account-partitioned storage is implemented.
let session=null;
export async function signIn(email,password){
 if(session)throw new Error('Encerre a sessão atual primeiro.');
 session=await request('/token?grant_type=password',{email,password});
 return {id:session.user.id,email:session.user.email};
}
export async function signOut(){
 const token=session?.access_token;
 session=null;
 if(token)await request('/logout',{},token);
}
export function currentUser(){return session?{id:session.user.id,email:session.user.email}:null;}
// No record synchronization or access token export in this foundation.
