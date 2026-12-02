/* User-authored pages share the existing workspace save and fitness APIs. */
window.addEventListener('workspace-ready', ({detail:{state,persist}}) => {
  const root = document.querySelector('#view-page');
  const pageSettings = document.querySelector('#view-settings .settings-grid');
  const sidebar = document.querySelector('.workspace-navigation');
  const pageFonts=['default','serif','sans','book','humanist','rounded','editorial','mono'];
  const button = (label, action, className='secondary-button') => {
    const node=document.createElement('button'); node.type='button'; node.className=className;
    node.textContent=label; node.addEventListener('click',action); return node;
  };
  const id = () => crypto.randomUUID();
  const safeMediaUrl = value => {try{const url=new URL(value);return url.protocol==='https:'||url.origin===location.origin?url.href:null}catch{return null}};
  const routes = {home:'Overview',workouts:'Workout sessions',log:'Log a set',calories:'Nutrition',foods:'Food library',body:'Body',daily:'Daily journal',history:'History',progress:'Progress',photos:'Photos',make:'Make a routine',backup:'Backup',exercises:'Exercises'};
  if (!Array.isArray(state.pages)) {
    const old = state.sections || [];
    state.pages=old.map(section=>({id:section.id,parent:section.parent||null,title:section.title,emoji:section.emoji||'📄'}));
    if (!state.pages.length) state.pages=[{id:'training',parent:null,title:'Training',emoji:'🏋️'}];
    state.blocks=old.map(section=>({id:id(),page:section.id,parent:null,kind:'tool',route:section.route||'home',title:`Open ${routes[section.route]||'tool'}`}));
    const first=state.pages.find(page=>page.id==='training')||state.pages[0];
    state.blocks.push({id:id(),page:first.id,parent:null,kind:'section',title:'Today',collapsed:false});
    state.blocks.push({id:id(),page:first.id,parent:null,kind:'sets',title:'Recent sets',exercise:''});
    persist();
  }
  state.blocks ||= [];
  if(!state.starter_views_v2){
    for(const [key,title,kind,route] of [['training','Training','workouts','workouts'],['history','History','sets','history'],['nutrition','Nutrition','meals','calories'],['journal','Journal','journal','daily'],['body','Body','body','body']]){
      let page=state.pages.find(p=>p.id===key);
      if(!page){page={id:key,title,emoji:'',parent:null};state.pages.push(page);}
      if(!state.blocks.some(b=>b.page===page.id&&b.kind===kind))state.blocks.push({id:id(),page:page.id,parent:null,kind,title});
      if(!state.blocks.some(b=>b.page===page.id&&b.route===route))state.blocks.push({id:id(),page:page.id,parent:null,kind:'tool',route,title:'Open '+title});
    }state.starter_views_v2=true;persist();
  }
  if(!state.pages_zen_v1){
    for(const page of state.pages)if(!state.blocks.some(block=>block.page===page.id&&block.kind==='text'&&!block.parent))
      state.blocks.push({id:id(),page:page.id,parent:null,kind:'text',text:'',title:''});
    state.pages_zen_v1=true;persist();
  }
  window.fitnessPages = state.pages;
  let selected=new Set();let editingBlocks=false;
  const retainedPages=new Map();let mountedPage=null;
  let request=0;
  let lastRoute='';
  const pageFor = () => {
    if(!location.hash.startsWith('#page/'))return null;
    try {return state.pages.find(p=>p.id===decodeURIComponent(location.hash.slice(6)))} catch {return null}
  };
  const children = (page,parent) => state.blocks.filter(b=>b.page===page && (b.parent||null)===parent);
  const parentPage = page => state.pages.find(p=>p.id===page?.parent);
  const context=document.createElement('div');context.className='page-context-menu';context.hidden=true;context.setAttribute('role','menu');document.body.append(context);
  function closeContext(){context.hidden=true;context.replaceChildren()}
  function openContext(x,y,items){
    context.replaceChildren();for(const [label,action] of items){const item=button(label,()=>{closeContext();action()},'page-context-item');item.setAttribute('role','menuitem');context.append(item)}
    context.hidden=false;context.style.left=`${x}px`;context.style.top=`${y}px`;
    const rect=context.getBoundingClientRect();context.style.left=`${Math.max(8,Math.min(x,innerWidth-rect.width-8))}px`;context.style.top=`${Math.max(8,Math.min(y,innerHeight-rect.height-8))}px`;
    context.querySelector('button')?.focus();
  }
  document.addEventListener('pointerdown',event=>{if(!context.hidden&&!context.contains(event.target))closeContext()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!context.hidden)closeContext()});
  document.addEventListener('scroll',closeContext,true);
  window.addEventListener('hashchange',closeContext);
  document.addEventListener('contextmenu',event=>{
    if(event.defaultPrevented||window.getSelection()?.toString()||event.target.closest('a,button,input,textarea,select,[contenteditable],dialog,summary,img,audio,video'))return;
    if(!event.target.closest('main.page,.sidebar'))return;
    event.preventDefault();openContext(event.clientX,event.clientY,[['Log a set',()=>window.openSetEditor?.()],['Quick add',()=>document.querySelector('[data-quick-add]')?.click()],['Open Pages',()=>location.hash='#page'],['Settings',()=>location.hash='#settings']]);
  });
  function breadcrumbs(page) {
    const path=[], seen=new Set();
    while(page && !seen.has(page.id)){seen.add(page.id);path.unshift(page);page=parentPage(page);}
    return path;
  }
  function nav() {
    const mobile=document.querySelector('.mobile-nav [data-nav=page]');
    if(mobile)mobile.href='#page';
    sidebar.querySelectorAll('.custom-page-row').forEach(node=>node.remove());
    const listed=new Set();
    function branch(parent,depth) {
      for(const page of state.pages.filter(p=>(p.parent||null)===parent)) {
        if(listed.has(page.id)) continue;
        listed.add(page.id);
        const link=document.createElement('a');link.href=`#page/${encodeURIComponent(page.id)}`;
        link.className='custom-page-link';link.style.paddingLeft=`${10+Math.min(depth,4)*16}px`;
        link.textContent=`${page.emoji||'📄'} ${page.title}`;
        if(pageFor()?.id===page.id) link.setAttribute('aria-current','page');
        const row=document.createElement('div');row.className='custom-page-row';row.append(link);
        const more=button('⋯',()=>openContext(more.getBoundingClientRect().left,more.getBoundingClientRect().bottom+4,pageMenu(page)),'custom-page-more');more.setAttribute('aria-label',`Options for ${page.title}`);row.append(more);
        link.addEventListener('contextmenu',event=>{event.preventDefault();openContext(event.clientX,event.clientY,pageMenu(page))});
        sidebar.append(row);branch(page.id,depth+1);
      }
    }
    branch(null,0);
    const homePages=document.querySelector('#workspace-page-links')||document.createElement('div');
    homePages.id='workspace-page-links';homePages.className='workspace-page-links';
    if(!homePages.isConnected)pageSettings.append(homePages);
    homePages.replaceChildren();
    const heading=document.createElement('h2');heading.textContent='Your pages';homePages.append(heading);
    for(const page of state.pages.filter(p=>!p.parent)){
      const link=document.createElement('a');link.href=`#page/${encodeURIComponent(page.id)}`;
      link.className='secondary-button';link.textContent=`${page.emoji||'📄'} ${page.title}`;homePages.append(link);
    }
    homePages.append(button('+ New page',()=>editPage()));
  }
  window.addEventListener('fitness-new-page',()=>editPage());
  function pageMenu(page){return [['Open page',()=>location.hash=`#page/${encodeURIComponent(page.id)}`],['New subpage',()=>editPage(null,page.id)],['Edit title, icon and font',()=>editPage(page)],['Remove page…',()=>removePage(page)]]}
  const dialog=document.createElement('dialog');dialog.className='quick-dialog page-edit-dialog';
  dialog.innerHTML='<form class="section-editor"><h2>Edit page</h2><label>Title<input name="title" maxlength="80" required></label><label>Icon or emoji<input name="emoji" maxlength="16" placeholder="Pick one below or type your own"></label><div class="page-icon-choices" role="group" aria-label="Suggested page icons"></div><label>Page font<select name="font"></select></label><label>Inside page<select name="parent"></select></label><div class="quick-links"><button class="primary-button">Save page</button><button type="button" class="secondary-button" data-cancel>Cancel</button></div></form>';
  document.body.append(dialog);dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
  for(const font of pageFonts)dialog.querySelector('[name=font]').add(new Option(font==='default'?'Use workspace font':font[0].toUpperCase()+font.slice(1),font));
  for(const icon of ['📝','💪','🍲','📓','🎯','🧠','⚡','🌙','🏃','📌']){
    const choice=button(icon,()=>{dialog.querySelector('[name=emoji]').value=icon;dialog.querySelector('[name=emoji]').focus()},'page-icon-choice');
    choice.setAttribute('aria-label',`Use ${icon} as page icon`);dialog.querySelector('.page-icon-choices').append(choice);
  }
  function editPage(page=null,defaultParent=null) {
    const fields=dialog.querySelector('form').elements, parent=fields.parent;
    parent.replaceChildren(new Option('Top level',''));
    for(const candidate of state.pages) if(candidate!==page && !isPageDescendant(candidate.id,page?.id)) parent.add(new Option(`${candidate.emoji||''} ${candidate.title}`,candidate.id));
    fields.title.value=page?.title||'';fields.emoji.value=page?.emoji||'';fields.font.value=page?.font||'default';
    parent.value=page?.parent||defaultParent||'';
    dialog.querySelector('form').onsubmit=event=>{
      event.preventDefault();const title=fields.title.value.trim();if(!title)return;
      if(page)Object.assign(page,{title,emoji:fields.emoji.value,font:fields.font.value,parent:parent.value||null});
      else {page={id:id(),title,emoji:fields.emoji.value,font:fields.font.value,parent:parent.value||null};state.pages.push(page);state.blocks.push({id:id(),page:page.id,parent:null,kind:'text',text:'',title:''});}
      dialog.close();persist();nav();location.hash=`#page/${encodeURIComponent(page.id)}`;render();window.dispatchEvent(new Event('fitness-pages-changed'));
    };
    dialog.showModal();fields.title.focus();
  }
  function isPageDescendant(candidate, ancestor) {
    if(!ancestor)return false;
    const seen=new Set();
    while(candidate&&!seen.has(candidate)){if(candidate===ancestor)return true;seen.add(candidate);candidate=state.pages.find(p=>p.id===candidate)?.parent;}
    return false;
  }
  function removePage(page){
    if(!confirm('Remove this page, its subpages and their blocks? Fitness records stay intact. Undo layout can restore the pages.'))return;
    const removed=new Set(state.pages.filter(p=>isPageDescendant(p.id,page.id)).map(p=>p.id));
    state.pages=state.pages.filter(p=>!removed.has(p.id));state.blocks=state.blocks.filter(b=>!removed.has(b.page));
    for(const pageId of removed)retainedPages.delete(pageId);
    window.fitnessPages=state.pages;selected.clear();mountedPage=null;persist();location.hash='#page';nav();render();window.dispatchEvent(new Event('fitness-pages-changed'));
  }
  const blockDialog=document.createElement('dialog');blockDialog.className='quick-dialog page-edit-dialog';
  blockDialog.innerHTML='<form class="section-editor"><h2>Content block</h2><label>Type<select name="kind"><option value="text">Writing</option><option value="heading">Heading</option><option value="checklist">Checklist</option><option value="quote">Quote</option><option value="entry">Formatted entry</option><option value="link">Link</option><option value="image">Image URL</option><option value="audio">Audio URL</option><option value="section">Group</option><option value="divider">Divider</option><option value="sets">Set history</option><option value="meals">Meals</option><option value="body">Body records</option><option value="journal">Journal entries</option><option value="workouts">Workout sessions</option><option value="tool">Tool link</option><option value="action">Quick action</option></select></label><label>Title<input name="title" maxlength="80"></label><label>Text or caption<textarea name="text" maxlength="10000"></textarea></label><label>Web address<input name="url" type="url" maxlength="2000" placeholder="https://example.com"></label><label>Entry type<select name="entry_type"><option value="workout">Workout</option><option value="meal">Meal</option><option value="journal">Journal</option><option value="other">Other</option></select></label><label>Copy a recent saved log<select name="recent"><option value="">Choose a set or meal</option></select></label><label>Entry date<input name="entry_date" type="date"></label><label>Exercise filter (blank means all)<input name="exercise" maxlength="80"></label><label>Tool<select name="route"></select></label><label>Inside group<select name="parent"></select></label><div class="quick-links"><button class="primary-button">Save block</button><button type="button" class="secondary-button" data-cancel>Cancel</button></div></form>';
  document.body.append(blockDialog);blockDialog.querySelector('[data-cancel]').onclick=()=>blockDialog.close();
  for(const [route,label] of Object.entries(routes))blockDialog.querySelector('[name=route]').add(new Option(label,route));
  const routeField=blockDialog.querySelector('[name=route]');
  const kindField=blockDialog.querySelector('[name=kind]');
  function restrictRoutes(){
    for(const option of routeField.options)option.hidden=kindField.value==='action'&&!['log','workouts','calories','daily'].includes(option.value);
    if(routeField.selectedOptions[0]?.hidden)routeField.value='log';
  }
  function updateBlockFields(){
    const kind=kindField.value,fields=blockDialog.querySelector('form').elements;
    for(const [name,kinds] of Object.entries({title:['heading','section','entry','link','image','audio','sets','meals','body','journal','workouts','tool','action'],text:['text','checklist','quote','entry','image','audio'],url:['link','image','audio'],entry_type:['entry'],entry_date:['entry'],recent:['entry'],exercise:['sets'],route:['tool','action']}))fields[name].closest('label').hidden=!kinds.includes(kind);
    fields.url.required=['link','image','audio'].includes(kind);
  }
  let recentLogs=[];
  async function loadRecentLogs(){
    const field=blockDialog.querySelector('[name=recent]');field.replaceChildren(new Option('Loading recent logs…',''));
    try{
      const results=await Promise.allSettled([readFeature('/api/record-view?kind=sets'),readFeature('/api/record-view?kind=meals')]);
      recentLogs=results.flatMap((result,index)=>result.status==='fulfilled'?(result.value.rows||[]).map(row=>({type:index?'meal':'workout',row})):[]);
      field.replaceChildren(new Option(recentLogs.length?'Choose a set or meal':'No recent logs available',''));
      recentLogs.forEach((item,index)=>field.add(new Option(`${item.row.activity_date} · ${item.type==='meal'?item.row.label:item.row.exercise}`,String(index))));
    }catch{field.replaceChildren(new Option('Recent logs unavailable; write one manually',''))}
  }
  blockDialog.querySelector('[name=recent]').addEventListener('change',event=>{
    const item=recentLogs[Number(event.target.value)];if(!item||event.target.value==='')return;
    const fields=blockDialog.querySelector('form').elements,row=item.row;
    fields.entry_type.value=item.type;fields.entry_date.value=row.activity_date||'';
    fields.title.value=item.type==='meal'?row.label:row.exercise;
    fields.text.value=item.type==='meal'?`${row.kcal} kcal${row.meal_time?' · '+row.meal_time:''}`:`${row.reps} reps · ${row.load==null?'load unknown':row.load+' '+(row.unit||'kg')}`;
  });
  kindField.addEventListener('change',()=>{restrictRoutes();updateBlockFields();if(kindField.value==='entry')loadRecentLogs()});
  blockDialog.querySelector('[name=url]').addEventListener('input',event=>event.target.setCustomValidity(''));
  function editBlock(block=null,inside=null,kind='text',after=null) {
    const page=pageFor();if(!page)return;
    const fields=blockDialog.querySelector('form').elements;
    fields.parent.replaceChildren(new Option('Page root',''));
    for(const candidate of state.blocks.filter(b=>b.page===page.id&&b.kind==='section'&&b!==block&&!isBlockDescendant(candidate.id,block?.id)))fields.parent.add(new Option(candidate.title||'Untitled group',candidate.id));
    fields.kind.value=block?.kind||kind;fields.kind.disabled=Boolean(block);
    for(const key of ['title','text','exercise','url','entry_date'])fields[key].value=block?.[key]||'';
    fields.entry_type.value=block?.entry_type||'workout';
    fields.route.value=block?.route||'home';restrictRoutes();updateBlockFields();fields.parent.value=block?.parent||inside||'';
    blockDialog.querySelector('form').onsubmit=event=>{
      event.preventDefault();
      if(fields.url.required && !safeMediaUrl(fields.url.value)){fields.url.setCustomValidity('Use an HTTPS address or a URL on this site.');fields.url.reportValidity();return;}
      fields.url.setCustomValidity('');
      const data={title:fields.title.value.trim(),text:fields.text.value,url:fields.url.value.trim(),entry_type:fields.entry_type.value,entry_date:fields.entry_date.value,exercise:fields.exercise.value.trim(),route:fields.route.value,parent:fields.parent.value||null};
      if(block){if(block.kind==='checklist'&&block.text!==data.text)block.checked=[];Object.assign(block,data);}
      else {
        const item={id:id(),page:page.id,kind:fields.kind.value,collapsed:false,...data};
        const index=after?state.blocks.findIndex(b=>b.id===after.id):-1;
        if(index<0)state.blocks.push(item);else state.blocks.splice(index+1,0,item);
      }
      blockDialog.close();persist();render();
    };
    blockDialog.showModal();if(fields.kind.value==='entry')loadRecentLogs();(fields.title.closest('label').hidden?fields.text:fields.title).focus();
  }
  function addWriting(after=null){
    const page=pageFor();if(!page)return;
    const item={id:id(),page:page.id,parent:after?.parent||null,kind:'text',title:'',text:''};
    const index=after?state.blocks.findIndex(b=>b.id===after.id):-1;
    if(index<0)state.blocks.push(item);else state.blocks.splice(index+1,0,item);
    persist();render();root.querySelector(`[data-block="${item.id}"] .page-writing`)?.focus();
  }
  function addMenu(after=null){return [['Text',()=>addWriting(after)],['Heading',()=>editBlock(null,after?.parent||null,'heading',after)],['Checklist',()=>editBlock(null,after?.parent||null,'checklist',after)],['Quote',()=>editBlock(null,after?.parent||null,'quote',after)],['Link',()=>editBlock(null,after?.parent||null,'link',after)],['Image',()=>editBlock(null,after?.parent||null,'image',after)],['Audio',()=>editBlock(null,after?.parent||null,'audio',after)],['Formatted entry',()=>editBlock(null,after?.parent||null,'entry',after)],['Live records',()=>editBlock(null,after?.parent||null,'sets',after)]]}
  function duplicateBlock(block){
    const subtree=state.blocks.filter(b=>isBlockDescendant(b.id,block.id)),mapping=new Map(subtree.map(b=>[b.id,id()]));
    state.blocks.push(...subtree.map(b=>({...b,id:mapping.get(b.id),parent:mapping.get(b.parent)||b.parent})));persist();render();
  }
  function removeBlock(block){
    if(!confirm('Remove this block and its nested blocks? Saved fitness records stay intact. Undo layout can restore it.'))return;
    const removed=new Set(state.blocks.filter(b=>isBlockDescendant(b.id,block.id)).map(b=>b.id));state.blocks=state.blocks.filter(b=>!removed.has(b.id));selected.clear();persist();render();
  }
  function blockMenu(block){return [['Add below',()=>{const rect=root.querySelector(`[data-block="${block.id}"]`)?.getBoundingClientRect();openContext(rect?.left||innerWidth/2,rect?.bottom||innerHeight/3,addMenu(block))}],['Edit block',()=>editBlock(block)],['Duplicate',()=>duplicateBlock(block)],['Remove block…',()=>removeBlock(block)]]}
  function convertBlock(block,kind){
    if(block.kind===kind)return;
    if(kind==='heading'){block.title=(block.text||block.title||'Heading').split('\n')[0];block.text=''}
    else if(block.kind==='heading'){block.text=block.title||'';block.title=''}
    block.kind=kind;if(kind==='checklist')block.checked=[];persist();render();
  }
  function isBlockDescendant(candidate,ancestor){
    if(!ancestor)return false;
    const seen=new Set();
    while(candidate&&!seen.has(candidate)){if(candidate===ancestor)return true;seen.add(candidate);candidate=state.blocks.find(b=>b.id===candidate)?.parent;}
    return false;
  }
  function move(ids,destination,before=null,targetPageId=null) {
    const page=pageFor();
    targetPageId ||= page?.id;
    if(!state.pages.some(p=>p.id===targetPageId))return false;
    const roots=state.blocks.filter(b=>b.page===page.id&&ids.includes(b.id)&&!ids.some(other=>other!==b.id&&isBlockDescendant(b.parent,other)));
    if(!roots.length||roots.some(b=>isBlockDescendant(destination,b.id))||roots.some(b=>b.id===destination))return false;
    const target=destination&&state.blocks.find(b=>b.id===destination);
    if(destination&&(!target||target.page!==targetPageId||target.kind!=='section'))return false;
    if(before && !state.blocks.some(b=>b.id===before&&b.page===targetPageId&&(b.parent||null)===(destination||null)))return false;
    if(before&&roots.some(b=>b.id===before))return false;
    const rootIds=new Set(roots.map(b=>b.id));
    state.blocks=state.blocks.filter(b=>!rootIds.has(b.id));
    for(const b of state.blocks)if(roots.some(root=>isBlockDescendant(b.id,root.id)))b.page=targetPageId;
    roots.forEach(b=>{b.parent=destination||null;b.page=targetPageId});
    const at=before?state.blocks.findIndex(b=>b.id===before):state.blocks.length;
    state.blocks.splice(at,0,...roots);
    selected.clear();persist();render();return true;
  }
  function moveDialog() {
    const page=pageFor();if(!page||!selected.size)return;
    const box=document.createElement('dialog');box.className='quick-dialog page-edit-dialog';
    const panel=document.createElement('div');panel.className='section-editor';
    const title=document.createElement('h2');title.textContent=`Move ${selected.size} selected block(s)`;
    const pagePicker=document.createElement('select');pagePicker.setAttribute('aria-label','Destination page');
    for(const p of state.pages)pagePicker.add(new Option(`${p.emoji||'📄'} ${p.title}`,p.id));
    pagePicker.value=page.id;
    const parent=document.createElement('select');parent.setAttribute('aria-label','Destination group');parent.add(new Option('Page root',''));
    function choices(){parent.replaceChildren(new Option('Page root',''));
      for(const b of state.blocks.filter(b=>b.page===pagePicker.value&&b.kind==='section'&&![...selected].some(s=>isBlockDescendant(b.id,s))))parent.add(new Option(b.title||'Untitled group',b.id));
    }
    pagePicker.onchange=choices;choices();
    const action=button('Move here',()=>{if(move([...selected],parent.value||null,null,pagePicker.value)){box.close();location.hash=`#page/${encodeURIComponent(pagePicker.value)}`;}else title.textContent='Choose a valid destination.'},'primary-button');
    const cancel=button('Cancel',()=>box.close());panel.append(title,pagePicker,parent,action,cancel);box.append(panel);document.body.append(box);
    box.addEventListener('close',()=>box.remove());box.showModal();
  }
  function blockElement(block,depth) {
    const wrap=document.createElement('div');wrap.className='page-block';wrap.dataset.block=block.id;
    wrap.classList.toggle('page-text-block',block.kind==='text');
    wrap.style.setProperty('--depth',String(Math.min(depth,5)));
    wrap.classList.toggle('selected',selected.has(block.id));
    const hover=document.createElement('div');hover.className='page-block-hover';
    const add=button('+',()=>{const rect=add.getBoundingClientRect();openContext(rect.left,rect.bottom+4,addMenu(block))},'page-block-add');add.setAttribute('aria-label','Add block below');hover.append(add);
    if(block.kind==='text'){
      const format=button('Aa',()=>{const rect=format.getBoundingClientRect();openContext(rect.left,rect.bottom+4,[['Text',()=>convertBlock(block,'text')],['Heading',()=>convertBlock(block,'heading')],['Quote',()=>convertBlock(block,'quote')],['Checklist',()=>convertBlock(block,'checklist')]])},'page-block-format');format.setAttribute('aria-label','Format text block');hover.append(format);
    }
    const more=button('⋯',()=>{const rect=more.getBoundingClientRect();openContext(rect.left,rect.bottom+4,blockMenu(block))},'page-block-more');more.setAttribute('aria-label','More block actions');hover.append(more);
    wrap.addEventListener('contextmenu',event=>{if(event.target.closest('a,audio,input,select'))return;event.preventDefault();openContext(event.clientX,event.clientY,blockMenu(block))});
    const toolbar=document.createElement('div');toolbar.className='block-toolbar';
    toolbar.draggable=true;toolbar.setAttribute('aria-label',`Drag ${block.title||block.kind} to move`);
    toolbar.addEventListener('dragstart',event=>{
      if(!editingBlocks){event.preventDefault();return;}
      event.stopPropagation();event.dataTransfer.effectAllowed='move';
      event.dataTransfer.setData('application/x-fitnessos-blocks',JSON.stringify(selected.has(block.id)?[...selected]:[block.id]));
    });
    toolbar.addEventListener('dragend',()=>root.querySelectorAll('.page-block.drop-target').forEach(node=>{
      node.classList.remove('drop-target');delete node.dataset.dropPosition;
    }));
    const dropPosition=event=>{
      if(event.shiftKey&&block.kind==='section')return 'inside';
      const rect=wrap.getBoundingClientRect(),fraction=(event.clientY-rect.top)/rect.height;
      if(block.kind==='section'&&fraction>.35&&fraction<.65)return 'inside';
      return fraction<.5?'before':'after';
    };
    wrap.addEventListener('dragover',event=>{
      if(!editingBlocks||!event.dataTransfer.types.includes('application/x-fitnessos-blocks'))return;
      event.preventDefault();event.stopPropagation();event.dataTransfer.dropEffect='move';
      wrap.classList.add('drop-target');wrap.dataset.dropPosition=dropPosition(event);
    });
    wrap.addEventListener('dragleave',event=>{if(!wrap.contains(event.relatedTarget)){wrap.classList.remove('drop-target');delete wrap.dataset.dropPosition;}});
    wrap.addEventListener('drop',event=>{
      event.preventDefault();event.stopPropagation();const position=dropPosition(event);
      wrap.classList.remove('drop-target');delete wrap.dataset.dropPosition;
      try{
        const ids=JSON.parse(event.dataTransfer.getData('application/x-fitnessos-blocks'));
        if(!Array.isArray(ids)||!ids.length||!ids.every(id=>state.blocks.some(b=>b.id===id&&b.page===block.page)))return;
        if(position==='inside')move(ids,block.id);
        else if(position==='before')move(ids,block.parent||null,block.id);
        else {
          const siblings=children(block.page,block.parent||null),next=siblings[siblings.indexOf(block)+1];
          move(ids,block.parent||null,next?.id||null);
        }
      }catch{}
    });
    const check=document.createElement('input');check.type='checkbox';check.checked=selected.has(block.id);
    check.setAttribute('aria-label',`Select ${block.title||block.kind}`);
    check.onchange=()=>{if(check.checked)selected.add(block.id);else selected.delete(block.id);wrap.classList.toggle('selected',check.checked)};
    toolbar.append(button('Move to...',()=>{selected.clear();selected.add(block.id);moveDialog();},'text-button'));
    toolbar.append(check,button('↑',()=>{const siblings=children(block.page,block.parent||null),at=siblings.indexOf(block);if(at>0)move([block.id],block.parent||null,siblings[at-1].id)},'text-button'),button('↓',()=>{
      const siblings=children(block.page,block.parent||null),at=siblings.indexOf(block);if(at<siblings.length-1){const next=siblings[at+2];move([block.id],block.parent||null,next?.id||null)}
    },'text-button'),button('Edit',()=>editBlock(block),'text-button'));
    toolbar.append(button('Duplicate',()=>{
      const subtree=state.blocks.filter(b=>isBlockDescendant(b.id,block.id)), mapping=new Map(subtree.map(b=>[b.id,id()]));
      state.blocks.push(...subtree.map(b=>({...b,id:mapping.get(b.id),parent:mapping.get(b.parent)||b.parent})));persist();render();
    },'text-button'),button('Remove view',()=>{
      if(!confirm('Remove this block and its nested blocks? Saved fitness records stay intact. Use Undo layout to recover.'))return;
      const removed=new Set(state.blocks.filter(b=>isBlockDescendant(b.id,block.id)).map(b=>b.id));state.blocks=state.blocks.filter(b=>!removed.has(b.id));selected.clear();persist();render();
    },'text-button'));
    const body=document.createElement('div');body.className='block-body';
    if(block.kind==='section'){
      const head=document.createElement('div');head.className='section-head';
      head.append(button(block.collapsed?'▸':'▾',()=>{block.collapsed=!block.collapsed;persist();render()},'text-button'));
      const label=document.createElement('h2');label.textContent=block.title||'Group';head.append(label);
      head.append(button('+ Inside',()=>editBlock(null,block.id),'text-button'));body.append(head);
      if(!block.collapsed)for(const child of children(block.page,block.id))body.append(blockElement(child,depth+1));
    } else if(block.kind==='heading'){const heading=document.createElement('h2');heading.textContent=block.title||'Heading';body.append(heading)}
    else if(block.kind==='text'){
      const paragraph=document.createElement('div');paragraph.className='page-writing';paragraph.contentEditable='plaintext-only';paragraph.setAttribute('role','textbox');paragraph.setAttribute('aria-label','Page text');paragraph.setAttribute('aria-multiline','true');paragraph.dataset.placeholder='Write something… Type / for blocks';paragraph.spellcheck=true;paragraph.textContent=block.text||'';
      let timer,dirty=false;const save=()=>{clearTimeout(timer);if(dirty){dirty=false;persist()}};
      paragraph.addEventListener('input',()=>{block.text=paragraph.textContent;dirty=true;clearTimeout(timer);timer=setTimeout(save,500)});
      paragraph.addEventListener('keydown',event=>{
        if(event.key==='/'&&!paragraph.textContent.trim()){event.preventDefault();editBlock(null,block.parent||null);blockDialog.querySelector('[name=kind]').focus();}
      });
      paragraph.addEventListener('blur',save);body.append(paragraph);
    }
    else if(block.kind==='entry'){
      const card=document.createElement('article');card.className='page-entry';
      const meta=document.createElement('div');meta.className='page-entry-meta';meta.textContent=`${block.entry_type||'Entry'}${block.entry_date?' · '+block.entry_date:''}`;
      const title=document.createElement('h3');title.textContent=block.title||'Untitled entry';
      const content=document.createElement('p');content.textContent=block.text||'';card.append(meta,title,content);body.append(card);
    }
    else if(block.kind==='quote'){
      const quote=document.createElement('blockquote');quote.className='page-quote';quote.textContent=block.text||'A thought worth keeping.';body.append(quote);
    }
    else if(block.kind==='checklist'){
      const list=document.createElement('ul');list.className='page-checklist';
      (block.text||'').split('\n').map(line=>line.trim()).filter(Boolean).forEach((line,index)=>{
        const row=document.createElement('li'),label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=Boolean(block.checked?.[index]);
        check.onchange=()=>{block.checked||=[];block.checked[index]=check.checked;persist()};
        const text=document.createElement('span');text.textContent=line;label.append(check,text);row.append(label);list.append(row);
      });body.append(list);
    }
    else if(['link','image','audio'].includes(block.kind)){
      const url=safeMediaUrl(block.url);
      if(!url){const error=document.createElement('p');error.className='muted';error.textContent='Add a valid web address to this block.';body.append(error)}
      else if(block.kind==='link'){
        const link=document.createElement('a');link.className='page-link';link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=block.title||url;
        const address=document.createElement('small');address.textContent=new URL(url).hostname;link.append(address);body.append(link);
      }else{
        const figure=document.createElement('figure');figure.className='page-media';
        if(block.kind==='image'){const image=document.createElement('img');image.src=url;image.alt=block.title||block.text||'Page image';image.loading='lazy';figure.append(image)}
        else {const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=url;figure.append(audio)}
        if(block.title||block.text){const caption=document.createElement('figcaption');caption.textContent=[block.title,block.text].filter(Boolean).join(' · ');figure.append(caption)}
        const source=document.createElement('a');source.href=url;source.target='_blank';source.rel='noopener noreferrer';source.textContent='Open source';figure.append(source);body.append(figure);
      }
    }
    else if(block.kind==='divider')body.append(document.createElement('hr'));
    else if(block.kind==='tool'||block.kind==='action'){
      const link=document.createElement('a');link.href=`#${block.route||'home'}`;link.className='secondary-button';link.textContent=block.title||routes[block.route]||'Open tool';body.append(link);
    } else if(['sets','meals','body','journal','workouts'].includes(block.kind)){body.append(window.renderRecordView(block));}
    if(!['text','divider','section'].includes(block.kind)){
      const edit=button('Edit',()=>editBlock(block),'page-edit-affordance');
      edit.setAttribute('aria-label',`Edit ${block.title||block.kind} block`);body.append(edit);
    }
    wrap.append(hover,toolbar,body);return wrap;
  }
  function render() {
    document.documentElement.classList.toggle('is-customizing',editingBlocks);
    nav();const page=pageFor();if(!page){
      mountedPage=null;
      root.classList.remove('document-page');root.removeAttribute('data-page-font');
      if(location.hash==='#page'){
        const heading=document.createElement('div');heading.className='page-directory-heading';
        const title=document.createElement('h1');title.textContent='Your pages';
        const intro=document.createElement('p');intro.textContent='Plans, notes, and records, arranged your way.';
        heading.append(title,intro,button('+ New page',()=>editPage(),'primary-button'));
        const list=document.createElement('div');list.className='page-directory';
        for(const item of state.pages.filter(p=>!p.parent)){
          const link=document.createElement('a');link.href=`#page/${encodeURIComponent(item.id)}`;link.className='page-directory-card';
          const icon=document.createElement('span');icon.textContent=item.emoji||'📄';
          const name=document.createElement('strong');name.textContent=item.title;
          const count=document.createElement('small');const n=state.blocks.filter(b=>b.page===item.id).length;count.textContent=`${n} ${n===1?'block':'blocks'}`;
          link.append(icon,name,count);list.append(link);
        }
        root.replaceChildren(heading,list);return;
      }
      if(location.hash.startsWith('#page/'))root.replaceChildren(Object.assign(document.createElement('p'),{textContent:'Page not found. Open a page from the sidebar.'}));
      return;
    }
    root.classList.add('document-page');root.dataset.pageFont=pageFonts.includes(page.font)?page.font:'default';
    retainedPages.delete(page.id);mountedPage=page.id;
    root.replaceChildren();
    const heading=document.createElement('div');heading.className='page-heading page-document-heading';
    const icon=button(page.emoji||'📄',()=>editPage(page),'page-document-icon');icon.setAttribute('aria-label',`Change icon and font for ${page.title}`);
    const title=document.createElement('h1');title.textContent=page.title;heading.append(icon,title);
    const tools=document.createElement('div');tools.className='page-actions';
    const picker=document.createElement('select');picker.setAttribute('aria-label','Open page');
    for(const p of state.pages)picker.add(new Option(`${'  '.repeat(Math.min(breadcrumbs(p).length-1,4))}${p.emoji||'📄'} ${p.title}`,p.id));
    picker.value=page.id;picker.onchange=()=>location.hash=`#page/${encodeURIComponent(picker.value)}`;
    tools.classList.toggle('editing-layout',editingBlocks);
    const customize=button(editingBlocks?'Done arranging':'Arrange blocks',()=>{editingBlocks=!editingBlocks;render();});
    customize.classList.add('customize-toggle');
    const menu=document.createElement('details');menu.className='page-more-menu';const summary=document.createElement('summary');summary.textContent='⋯';summary.setAttribute('aria-label','Page actions');menu.append(summary);
    menu.append(button('+ Subpage',()=>editPage(null,page.id),'text-button'),button('Edit page',()=>editPage(page),'text-button'),customize,button('Remove page…',()=>removePage(page),'text-button'));
    tools.append(menu);
    if(editingBlocks)tools.append(picker,button('Move selected',moveDialog),button('Refresh records',()=>{window.clearRecordViewCache();render();}));
    const columns=document.createElement('select');columns.setAttribute('aria-label','Page columns');columns.append(new Option('One column','1'),new Option('Two columns','2'));columns.value=page.columns||1;columns.onchange=()=>{page.columns=Number(columns.value);persist();render();};if(editingBlocks)tools.append(columns);
    const canvas=document.createElement('div');canvas.className='page-canvas';canvas.dataset.columns=page.columns||1;canvas.classList.toggle('editing-layout',editingBlocks);
    const starter=['training','nutrition','journal','history','body'].includes(page.id);
    const legacy=starter?document.createElement('details'):null;
    if(legacy){legacy.className='page-linked-records';const summary=document.createElement('summary');summary.textContent='Linked records and tools';legacy.append(summary);legacy.addEventListener('toggle',()=>{if(legacy.open)window.dispatchEvent(new CustomEvent('view-activated',{detail:{route:'page'}}))})}
    for(const block of children(page.id,null)){
      const old=starter&&(['sets','meals','body','journal','workouts','tool','action'].includes(block.kind)||(block.kind==='section'&&block.title==='Today'));
      (old?legacy:canvas).append(blockElement(block,0));
    }
    if(legacy?.querySelector('.page-block'))canvas.append(legacy);
    const emptySlot=document.createElement('div');emptySlot.className='page-empty-slot';emptySlot.tabIndex=0;emptySlot.setAttribute('role','button');emptySlot.setAttribute('aria-label','Add a writing block');
    const addHere=button('+',()=>{const rect=addHere.getBoundingClientRect();openContext(rect.left,rect.bottom+4,addMenu())},'page-slot-add');addHere.setAttribute('aria-label','Add content');
    emptySlot.append(addHere,Object.assign(document.createElement('span'),{textContent:'Click to write, or add a block'}));
    emptySlot.addEventListener('click',event=>{if(event.target!==addHere)addWriting()});
    emptySlot.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();addWriting()}});
    canvas.append(emptySlot);
    canvas.addEventListener('contextmenu',event=>{if(event.target.closest('.page-block,a,input,select,audio'))return;event.preventDefault();openContext(event.clientX,event.clientY,addMenu())});
    root.append(heading,tools,canvas);
    if(!root.hidden)queueMicrotask(()=>window.dispatchEvent(new CustomEvent('view-activated',{detail:{route:'page'}})));
    let start=null,rect=null;
    canvas.addEventListener('pointerdown',event=>{
      if(!editingBlocks||event.pointerType==='touch'||event.button!==0||event.target!==canvas)return;
      start={x:event.clientX,y:event.clientY};rect=document.createElement('div');rect.className='selection-rectangle';document.body.append(rect);canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove',event=>{
      if(!start||!rect)return;
      const left=Math.min(start.x,event.clientX),top=Math.min(start.y,event.clientY),right=Math.max(start.x,event.clientX),bottom=Math.max(start.y,event.clientY);
      Object.assign(rect.style,{left:`${left}px`,top:`${top}px`,width:`${right-left}px`,height:`${bottom-top}px`});
      selected.clear();
      for(const node of canvas.querySelectorAll('.page-block')){
        const b=node.getBoundingClientRect(),hit=b.right>left&&b.left<right&&b.bottom>top&&b.top<bottom;
        if(hit)selected.add(node.dataset.block);node.classList.toggle('selected',hit);node.querySelector('input[type=checkbox]').checked=hit;
      }
    });
    const end=()=>{start=null;rect?.remove();rect=null};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  }
  window.addEventListener('hashchange',()=>{
    selected.clear();const page=pageFor();
    if(mountedPage && mountedPage!==page?.id && root.childNodes.length)
      retainedPages.set(mountedPage,[...root.childNodes]);
    if(page && retainedPages.has(page.id)){
      root.replaceChildren(...retainedPages.get(page.id));retainedPages.delete(page.id);
      mountedPage=page.id;nav();
      queueMicrotask(()=>window.dispatchEvent(new CustomEvent('view-activated',{detail:{route:'page'}})));
    } else render();
  });
  window.addEventListener('records-changed',()=>{if(location.hash.startsWith('#page/'))render()});
  window.addEventListener('record-changed',event=>{if(!location.hash.startsWith('#page/'))return;
    const type=event.detail?.type;
    const kind=type==='set'?'sets':['water','sleep','steps','checkin','food'].includes(type)?'journal':type==='body'?'body':type==='calories'||type==='food-log'?'meals':type==='start-workout'?'workouts':null;
    if(kind){FitnessData.invalidateWhere(key=>key.startsWith(`/api/record-view?kind=${kind}`));
      for(const view of root.querySelectorAll(`.record-view[data-kind="${kind}"]`))if(view.getClientRects().length)view.refreshRecords?.(false);}
  });
  window.addEventListener('workspace-reset',()=>{selected.clear();retainedPages.clear();window.fitnessPages=state.pages;render();});
  nav();render();
});
