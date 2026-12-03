/* Shared, bounded record queries. Views store filters, never copies of records. */
(() => {
  const cache=new Map();
  window.addEventListener('records-changed',()=>cache.clear());
  const query=url=>{cache.set(url,true);return readFeature(url);};
  window.clearRecordViewCache=()=>{for(const key of cache.keys())FitnessData.invalidate([key]);cache.clear();};
  window.renderRecordView=(block)=>{
    const root=document.createElement('section');root.className='record-view';root.dataset.kind=block.kind;
    const heading=document.createElement('h2');heading.textContent=block.title||{sets:'Recent sets',meals:'Meals',body:'Body records',journal:'Journal entries',workouts:'Workout sessions'}[block.kind];root.append(heading);
    const list=document.createElement('ul');list.className='compact-list';const status=document.createElement('p');status.setAttribute('role','status');
    const more=document.createElement('button');more.type='button';more.className='text-button';more.textContent='Next records';more.hidden=true;
    const link=document.createElement('a');link.className='inline-link';link.href='#'+{sets:'history',meals:'calories',body:'body',journal:'daily',workouts:'workouts'}[block.kind];link.textContent='Open full tool';
    root.append(status,list,more,link);let cursor=null,request=0;
    if(block.kind==='sets'){
      const log=document.createElement('a');log.className='primary-link';log.href='#log';log.textContent=block.exercise?`Log ${block.exercise}`:'Log a set';log.onclick=event=>{event.preventDefault();event.stopPropagation();if(block.exercise)selectExerciseForLog(block.exercise);else window.openSetEditor?.();};root.insertBefore(log,list);
    }
    async function load(){const number=++request;more.disabled=true;status.textContent=list.children.length?'Refreshing…':'Loading records…';
      try{const params=new URLSearchParams({kind:block.kind});if(block.exercise&&block.kind==='sets')params.set('exercise',block.exercise);if(cursor)params.set('before',cursor);
        let result;
        if(block.kind==='sets'&&!cursor){const path=block.exercise?'/api/sets?exercise='+encodeURIComponent(block.exercise):'/api/sets';const rows=await readCached(path);result={rows:rows.slice(0,8),next_cursor:null};}
        else result=await query('/api/record-view?'+params);
        if(number!==request)return;
        list.replaceChildren();for(const row of result.rows){const li=document.createElement('li'),data=row.data||{};
          if(block.kind==='sets'){
            const title=document.createElement('strong');title.textContent=row.exercise;
            const value=document.createElement('span');value.className='record-value';value.textContent=describeSet(row);
            const date=document.createElement('small');date.textContent=row.activity_date;
            const repeat=document.createElement('button');repeat.type='button';repeat.className='text-button';repeat.textContent='Use again';repeat.onclick=()=>fillFromSavedSet(row);
            if(row.local_state)date.textContent+=' · Upload pending';
            li.append(title,value,date,repeat);
          }
          if(block.kind==='meals')li.textContent=`${row.activity_date} · ${row.label} · ${row.kcal} kcal`;
          if(block.kind==='body')li.textContent=`${row.activity_date} · ${row.weight==null?'Weight not recorded':row.weight+' '+row.weight_unit} · ${row.body_fat_pct==null?'Body fat not recorded':row.body_fat_pct+'% body fat'}`;
          if(block.kind==='workouts')li.textContent=`${data.activity_date||''} · ${data.name||'Workout'} · ${data.status==='finished'?'Finished':'Active'}`;
          if(block.kind==='journal')li.textContent=`${data.activity_date||data.date||''} · ${row.kind} · ${row.kind==='water'?data.ml+' ml':row.kind==='steps'?data.count+' steps':row.kind==='sleep'?(data.start||'')+' → '+(data.end||''):data.notes||'Check-in recorded'}`;
          list.append(li);
        }cursor=result.next_cursor;more.hidden=!cursor;status.textContent=result.rows.length?(block.kind==='sets'?'Latest 8 available sets. Uploads pending are labelled.':'Most recently saved records.'):block.kind==='workouts'?'No workout sessions yet. Saved sets appear in Recent sets.':'No records yet.';
      }catch(error){status.textContent=`Could not refresh; showing available records. ${error.message}`;more.hidden=false;more.textContent='Retry';}finally{more.disabled=false;}
    }
    more.onclick=load;root.refreshRecords=(invalidate=true)=>{cursor=null;
      if(invalidate)for(const key of cache.keys())if(key.includes(`kind=${block.kind}`)){cache.delete(key);FitnessData.invalidate([key]);}
      if(root.getClientRects().length)load();};
    root.setExercise=exercise=>{block.exercise=exercise;root.refreshRecords();};
    const activated=()=>{if(!root.isConnected)return;
      if(root.getClientRects().length)load();};
    root.activateRecords=activated;
    return root;
  };
  window.addEventListener('local-sets-changed',()=>{for(const view of document.querySelectorAll('.record-view[data-kind=sets]'))view.refreshRecords?.(false);});
  window.addEventListener('view-activated',()=>{
    for(const view of document.querySelectorAll('.record-view'))view.activateRecords?.();
  });
})();
