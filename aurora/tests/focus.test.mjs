import test from 'node:test';
import assert from 'node:assert/strict';
import {createTimer,start,pause,advance,remaining} from '../focus.js';
test('custom duration and bounds',()=>{assert.equal(createTimer({focus:1440}).remaining,86400000);assert.throws(()=>createTimer({focus:0}));});
test('pause at expiration advances and records once',()=>{const t=start(createTimer({focus:1}),1000);const p=pause(t,61000);assert.equal(p.phase,'short');assert.equal(p.history.length,1);assert.equal(advance(p,62000).history.length,1);});
test('pause and resume preserve remaining time',()=>{const t=pause(start(createTimer({focus:1}),1000),11000);assert.equal(remaining(t),50000);assert.equal(remaining(start(t,20000),30000),40000);});
test('long break after configured cycles',()=>{const t=advance(start(createTimer({focus:1,cycles:1}),1000),61000);assert.equal(t.phase,'long');});
