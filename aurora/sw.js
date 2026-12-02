const CACHE='aurora-shell-v2';
const SHELL=['./','./index.html','./login.html','./storage.js','./routines.js','./focus.js','./core.js','./automation.js','./auth.js','./supabase-config.js','./account-storage.js','./sync.js','./integration.js','./workspace-storage.js','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aurora-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope)||u.search||u.hash)return;
 const allowed=SHELL.some(p=>new URL(p,self.registration.scope).href===u.href);
 if(!allowed)return;
 e.respondWith(fetch(e.request).catch(async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||Response.error()}));
});