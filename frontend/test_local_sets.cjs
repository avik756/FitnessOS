const assert=require('node:assert/strict');
const {createSetStore}=require('./local_sets.js');
const payload={activity_date:'2026-12-03',exercise:'Squat',reps:8,load:'40',unit:'kg',load_type:'total'};
const memory=()=>{const data=new Map();return {list:async()=>[...data.values()],put:async row=>data.set(row.id,structuredClone(row))};};
(async()=>{
  const storage=memory(),remote=new Map();let loseReply=true,calls=0;
  const send=async row=>{calls++;if(!remote.has(row.id))remote.set(row.id,{...row.payload,id:42});if(loseReply){loseReply=false;throw Error('Response lost');}return {ok:true,status:201,value:remote.get(row.id)};};
  let store=createSetStore({storage,send});
  await store.enqueue(payload,'stable-id');await store.flush();
  assert.equal((await store.rows())[0].state,'pending');
  store=createSetStore({storage,send}); // Reload preserves retry identity.
  await Promise.all([store.flush(),store.flush()]);
  assert.equal(remote.size,1);assert.equal(calls,2);assert.equal((await store.rows())[0].state,'confirmed');
  assert.equal(store.merge([...remote.values()],await store.rows()).length,1);
  await assert.rejects(()=>store.enqueue({...payload,reps:9},'stable-id'));
  const other=createSetStore({storage:memory(),send});assert.equal((await other.rows()).length,0);
  const blocked=createSetStore({storage:memory(),send:async()=>({ok:false,status:403})});
  await blocked.enqueue(payload,'wrong-account');await blocked.flush();assert.equal((await blocked.rows())[0].state,'pending');
  const rejected=createSetStore({storage:memory(),send:async row=>row.id==='bad'?{ok:false,status:400,value:{error:'Invalid set'}}:{ok:true,status:201,value:{...payload,id:43}}});
  await rejected.enqueue(payload,'bad');await rejected.enqueue(payload,'good');await rejected.flush();
  assert.deepEqual((await rejected.rows()).map(r=>r.state),['rejected','confirmed']);
  const diskFailure=createSetStore({storage:{list:async()=>[],put:async()=>{throw Error('Disk full');}},send});
  await assert.rejects(()=>diskFailure.enqueue(payload,'disk-full'));
  const pending=createSetStore({storage:memory(),send});await pending.enqueue(payload,'pending');
  assert.equal(pending.merge([],await pending.rows(),'Bench').length,0);
  assert.equal(pending.merge([],await pending.rows(),'squat')[0].local_state,'pending');
  console.log('Outbox: lost response, reload, idempotency, duplicate flush, isolation, rejection, disk failure and local views passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
