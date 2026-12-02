import test from 'node:test';
import assert from 'node:assert/strict';
import {planRoutine} from '../routines.js';
import {planSync} from '../sync.js';
import {createTimer} from '../focus.js';
test('routine preserves existing matching activity',()=>{
 const existing=[{id:'old',kind:'agenda',payload:{date:'2026-12-02',time:'09:00',title:'Estudo',done:true}}];
 assert.equal(planRoutine([{time:'09:00',title:'Estudo'}],'2026-12-02',existing,()=> 'new').length,0);
 assert.equal(existing[0].payload.done,true);
});
test('remote revision mismatch blocks pending upload',()=>{
 const local=[{id:'a',serverRevision:'v1'}];
 const remote=[{id:'a',updated_at:'v2',kind:'agenda',payload:{}}];
 const result=planSync(local,remote,[{id:'a'}]);
 assert.equal(result.conflicts.length,1);
 assert.equal(result.uploads.length,0);
});
test('clean remote record is imported',()=>{
 assert.equal(planSync([],[{id:'a',updated_at:'v1',kind:'agenda',payload:{}}],[]).imports.length,1);
});
