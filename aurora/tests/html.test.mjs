import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
for(const file of ['aurora/index.html','aurora/login.html']){
 test('inline JavaScript syntax: '+file,()=>{
  const html=readFileSync(file,'utf8');
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length);
  for(const [,attrs,code] of scripts){
   if(/\bsrc\s*=/.test(attrs))continue;
   const mode=/type\s*=\s*["']module["']/i.test(attrs)?'module':'commonjs';
   const result=spawnSync(process.execPath,['--input-type='+mode,'--check'],{input:code,encoding:'utf8'});
   assert.equal(result.status,0,result.stderr);
   for(const m of code.matchAll(/\bfrom\s*['"](\.\.?\/[^'"]+)['"]/g))assert.ok(existsSync(resolve(dirname(file),m[1])),m[1]);
  }
 });
}
test('PWA manifest icon files exist',()=>{
 const manifest=JSON.parse(readFileSync('aurora/manifest.webmanifest','utf8'));
 for(const icon of manifest.icons)assert.ok(existsSync(resolve('aurora',icon.src)),icon.src);
});
test('service worker precache files exist',()=>{
 const source=readFileSync('aurora/sw.js','utf8');
 const shell=source.match(/const SHELL\s*=\s*\[([^\]]+)\]/);
 assert.ok(shell);
 for(const m of shell[1].matchAll(/['"]([^'"]+)['"]/g))assert.ok(existsSync(resolve('aurora',m[1])),m[1]);
});
