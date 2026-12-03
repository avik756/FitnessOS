/* Durable, account-scoped set outbox. Confirmed remote snapshots and local commands
   are separate: the command itself is the atomic local record + upload intent. */
(() => {
  function createSetStore({storage, send, changed = () => {}, clock = Date.now}) {
    let running = false, stopped = false, issue = '';
    async function rows() { return (await storage.list()).sort((a,b)=>a.created-b.created); }
    async function enqueue(payload, id) {
      const existing = (await rows()).find(row=>row.id===id);
      if(existing) {
        if(JSON.stringify(existing.payload)!==JSON.stringify(payload)) throw Error('Retry values differ from the original set.');
        return existing;
      }
      const row={id,payload,created:clock(),state:'pending'};
      await storage.put(row); changed(); return row;
    }
    async function flush() {
      if(running || stopped)return;
      running=true;issue='';
      try {
        for(const row of await rows()) {
          if(stopped)break;
          if(row.state!=='pending')continue;
          let reply;
          try { reply=await send(row); }
          catch { issue='Connection unavailable; retrying while the app is open.';break; } // Unknown outcome: preserve the same id for the retry.
          if(reply.status===401 || reply.status===403){issue='Sign back into the account that owns these queued sets.';break;}
          if(reply.ok) {
            // Persist acknowledgement before notifying UI. If this fails, retry is idempotent.
            await storage.put({...row,state:'confirmed',record:reply.value,error:null});
          } else if([400,409,422].includes(reply.status)) {
            await storage.put({...row,state:'rejected',error:reply.value?.error||'Set rejected. Review its values.'});
          } else {issue='Server unavailable; upload will retry.';break;}
          changed();
        }
      } finally {running=false;changed();}
    }
    function merge(remote, local, exercise) {
      const ids=new Set(remote.map(row=>String(row.id)));
      const extra=local.filter(row=>row.state!=='rejected' && (!exercise || row.payload.exercise.toLowerCase()===exercise.toLowerCase()))
        .filter(row=>row.state!=='confirmed'||!ids.has(String(row.record.id)))
        .map(row=>row.state==='confirmed'?row.record:{...row.payload,load:row.payload.load===''?null:row.payload.load,id:`local:${row.id}`,local_state:'pending',local_created:row.created});
      return [...extra,...remote].sort((a,b)=>b.activity_date.localeCompare(a.activity_date)||Number(Boolean(b.local_state))-Number(Boolean(a.local_state))||(b.local_created||Number(b.id))-(a.local_created||Number(a.id)));
    }
    return {rows,enqueue,flush,merge,stop(){stopped=true;},get running(){return running;},get issue(){return issue;}};
  }
  if(typeof module!=='undefined')module.exports={createSetStore};
  if(typeof window==='undefined')return;
  let scope=null, db, store, available=false, refreshes=new Map();
  const emit=()=>window.dispatchEvent(new Event('local-sets-changed'));
  function open() {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('fitnessos-records',1);
      request.onupgradeneeded=()=>{request.result.createObjectStore('commands');request.result.createObjectStore('reads');};
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(Error('Device storage is blocked.'));
    });
  }
  function transact(table,mode,work) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(table,mode);let result;
      try{result=work(tx.objectStore(table));}catch(error){tx.abort();reject(error);return;}
      tx.oncomplete=()=>resolve(result?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Device write failed.'));
    });
  }
  const eligible=path=>path==='/api/overview'||path==='/api/recent-exercises'||path==='/api/exercises'||path==='/api/sets'||path.startsWith('/api/sets?');
  let channel;
  try{channel=new BroadcastChannel('fitnessos-records');channel.onmessage=event=>{if(event.data?.signedOut===scope){store?.stop();available=false;location.replace('/login');}else emit();};}catch{}
  async function activate(identity) {
    store?.stop();scope=identity;available=false;
    if(!identity)return;
    const owner=identity;
    try {
      db=await open();
      const storage={
        list:async()=> (await transact('commands','readonly',s=>s.getAll())).filter(row=>row.owner===owner),
        put:row=>transact('commands','readwrite',s=>s.put({...row,owner},`${owner}:${row.id}`))
      };
      store=createSetStore({storage,changed(){emit();channel?.postMessage('changed');},send:async row=>{
        const response=await fetch('/api/sets',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':row.id,'X-FitnessOS-Account':owner},body:JSON.stringify(row.payload),signal:AbortSignal.timeout(15000)});
        const value=await response.json();
        if(response.ok){FitnessData.invalidateWhere(key=>key.startsWith('/api/'));await clearReads(owner);window.dispatchEvent(new CustomEvent('record-changed',{detail:{type:'set',record:value,activityDate:value.activity_date}}));}
        return {status:response.status,ok:response.ok,value};
      }});
      available=true;emit();void store.flush().catch(()=>{});
    } catch {emit();}
  }
  async function clearReads(owner=scope) {
    if(!db)return;
    await transact('reads','readwrite',s=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(c.value.owner===owner)c.delete();c.continue();}};});
  }
  async function read(path,loader,{fresh=false}={}) {
    if(!available || !eligible(path))return loader();
    const owner=scope,key=`${owner}:${path}`;
    let cached;try{cached=await transact('reads','readonly',s=>s.get(key));}catch{return loader();}
    const refresh=()=>{
      if(!refreshes.has(key))refreshes.set(key,(async()=>{
        const value=await loader();
        if(scope!==owner)throw Error('Account changed.');
        await transact('reads','readwrite',s=>s.put({owner,value,at:Date.now()},key));
        if(JSON.stringify(cached?.value)!==JSON.stringify(value))emit();
        return value;
      })().finally(()=>refreshes.delete(key)));
      return refreshes.get(key);
    };
    let value;
    const hasLocal=path.startsWith('/api/sets')&&(await store.rows()).some(row=>row.state!=='rejected');
    if(!cached&&!fresh&&hasLocal){value=[];void refresh().catch(()=>{});}
    else if(cached&&!fresh){value=cached.value;if(Date.now()-cached.at>30000)void refresh().catch(()=>{});}
    else {try{value=await refresh();}catch(error){if(cached)value=cached.value;else if(path.startsWith('/api/sets')&&(await store.rows()).length)value=[];else throw error;}}
    if(scope!==owner)throw Error('Account changed.');
    if(path.startsWith('/api/sets')){
      const local=await store.rows(),ids=new Set(value.map(row=>String(row.id)));
      for(const row of local)if(row.state==='confirmed'&&ids.has(String(row.record.id)))await transact('commands','readwrite',s=>s.delete(`${owner}:${row.id}`));
      const merged=store.merge(value,local,new URL(path,location.origin).searchParams.get('exercise'));
      return path==='/api/sets'?merged.slice(0,100):merged;
    }
    return value;
  }
  window.FitnessLocalSets={activate,read,eligible,get available(){return available;},get issue(){return store?.issue||'';},
    async enqueue(payload,id){if(!available)throw Error('Device storage unavailable. Your form is still here.');const row=await store.enqueue(payload,id);void store.flush().catch(()=>{});return row;},
    rows:()=>store?store.rows():Promise.resolve([]),
    flush:()=>store?.flush(),
    async hasPending(){return store?.running||(await this.rows()).some(row=>row.state!=='confirmed');},
    async clear(){store?.stop();const owner=scope;await clearReads(owner);await transact('commands','readwrite',s=>{const r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){if(c.value.owner===owner&&c.value.state==='confirmed')c.delete();c.continue();}};});channel?.postMessage({signedOut:owner});available=false;scope=null;},
    async discardRejected(id){const row=(await this.rows()).find(r=>r.id===id);if(row?.state==='rejected'){await transact('commands','readwrite',s=>s.delete(`${scope}:${id}`));emit();}},
    clearReads
  };
  window.addEventListener('online',()=>void store?.flush().catch(()=>{}));
  setInterval(()=>{if(available&&!document.hidden)void store.flush().catch(()=>{});},30000);
})();
