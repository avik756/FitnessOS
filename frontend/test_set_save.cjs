// Exercise the actual save handler with delayed replies and its normal DOM contract.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('frontend/app.js', 'utf8');
const start = source.indexOf('form.addEventListener("submit"');
const end = source.indexOf('\nasync function postBackup', start);
async function scenario(keepValues, fail = false, local = false) {
  let handler, calls = 0, release;
  const responseReady = new Promise(resolve => release = resolve);
  const primary = {disabled:false,dataset:{}}, another = {disabled:false,dataset:{keepValues:'true'}};
  const fields = {activity_date:'2026-11-18',exercise:'Bench',reps:'8',load:'40',unit:'kg',load_type:'total'};
  const form = {
    elements:Object.assign(Object.fromEntries(Object.entries(fields).map(([key,value])=>[key,{value,focus(){}}])),{namedItem(key){return this[key];}}),
    querySelectorAll:()=>[primary,another], getClientRects:()=>[{}],
    addEventListener:(type, callback)=>handler=callback
  };
  const events=[];
  const context = {
    crypto:{randomUUID:()=> 'stable-local-id'}, form, saveButton:primary, setInFlight:false, pendingByRequest:new Map(), pendingSets:{prepend(){}}, performance:{now:()=>0},location:{hash:'#log'},
    document:{createElement:()=>({children:[],append(...children){this.children.push(...children);},querySelector(selector){return selector==='button'?this.children.find(n=>n.type==='button'):this.children.find(n=>n.className==='set-state');},dataset:{}})},FitnessData:{mutate(){},invalidate(){},invalidateWhere(){}},
    FormData:class {get(key){return form.elements[key].value;}},
    apiFetch:async()=>{calls++;await responseReady;return {ok:!fail,json:async()=>fail?{error:'Failed'}:{...fields,reps:8,load:'40'}};},
    showSaveStatus(){},lastSavedSet:null,lastSavedDetails:{},lastSavedCard:{},describeSet:()=>'',
    window:{dispatchEvent:event=>events.push(event),FitnessMetrics:{mark(){}}},Event:class {constructor(type){this.type=type;}},
    CustomEvent:class {constructor(type,options){this.type=type;this.detail=options.detail;}},
    loadExercises:async()=>{},loadHistory:async()=>{},loadRecentExercises:async()=>{},loadOverview:async()=>{},loadProgress:async()=>{}
  };
  if(local){context.window.FitnessLocalSets={available:true,enqueue:async()=>{calls++;await responseReady;if(fail)throw Error('Device full');}};context.FitnessLocalSets=context.window.FitnessLocalSets;}
  vm.runInNewContext(source.slice(start,end),context);
  const event = {preventDefault(){},submitter:keepValues?another:primary};
  const pending = handler(event);
  await handler(event);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls,1,'Concurrent submits must not duplicate a set');
  assert.equal(form.elements.reps.value,'8','Form is preserved until durable write succeeds');
  release();await pending;
  assert.equal(primary.disabled,false);assert.equal(another.disabled,false);
  const saved=events.find(event=>event.type===(local?'set-queued':'set-saved'));
  if(fail){assert.equal(saved,undefined);assert.equal(form.elements.reps.value,'8');}
  else {assert.equal(saved.detail.keepValues,keepValues);assert.equal(String(form.elements.reps.value),keepValues?'8':'');}
}
(async()=>{await scenario(true);await scenario(false);await scenario(true,true);await scenario(false,false,true);await scenario(true,false,true);await scenario(true,true,true);console.log('Set save, repeat, failure, and duplicate submission checks passed.');})().catch(error=>{console.error(error);process.exitCode=1;});

