const setEditor = document.createElement('dialog');
setEditor.className = 'set-editor';
setEditor.setAttribute('aria-labelledby','set-editor-heading');
setEditor.innerHTML = `<header class="editor-header"><h2>Log a set</h2><button type="button" id="set-close" aria-label="Close set editor">×</button></header><div id="set-editor-content"></div>`;
document.body.append(setEditor);
setEditor.querySelector('h2').id='set-editor-heading';
setEditor.querySelector('#set-close').textContent='Close';
const entryCard = document.querySelector('#view-log .entry-card');
const entryHome = document.createElement('div');
entryCard.before(entryHome);
let editorReturnRoute = '#home';
let editorOpener = null;

let exerciseRequest = 0;
const lastValue = document.createElement('p');
lastValue.className = 'muted';
form.elements.exercise.after(lastValue);
const catalogue = document.createElement('datalist');
catalogue.id = 'common-exercise-options';
form.elements.exercise.setAttribute('list', catalogue.id);
form.append(catalogue);
window.addEventListener('exercise-library-loaded', () => {
  catalogue.replaceChildren(...exercises.map(item => new Option(item.exercise)));
});
const adjustments = document.createElement('div');
adjustments.innerHTML = `<label>Load step <input id="load-step" type="number" min="0.01" max="1000" step="any" value="2.5"></label><div id="load-adjustments" class="quick-links"></div><p id="adjust-status" class="status" role="status"></p>`;
form.elements.load.closest('.pair').after(adjustments);
const stepInput = adjustments.querySelector('input');
const stepKey = () => `fitnessos-step:${form.elements.exercise.value.toLowerCase()}:${form.elements.unit.value}`;
function refreshStep() {
  stepInput.value = '2.5';
  if (window.workspaceSteps?.[stepKey()]) stepInput.value=window.workspaceSteps[stepKey()];
  drawAdjustments();
}
function drawAdjustments() {
  const group = document.querySelector('#load-adjustments');
  group.replaceChildren();
  const step = Number(stepInput.value);
  for (const multiple of [-2, -1, 1, 2]) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'secondary-button';
    button.textContent = `${multiple > 0 ? '+' : '−'}${Number((Math.abs(multiple) * step).toFixed(4))} ${form.elements.unit.value}`;
    button.disabled = !stepInput.checkValidity() || !Number.isFinite(step) || step <= 0;
    button.addEventListener('click', () => {
      const input = form.elements.load;
      const value = Number(input.value) + multiple * step;
      if (input.value === '' || value < 0 || value > 10000) {
        document.querySelector('#adjust-status').textContent = 'Enter a load first and keep adjustments between 0 and 10000.';
        return;
      }
      exerciseRequest++;
      input.value = Number(value.toFixed(4));
      input.dispatchEvent(new Event('input', {bubbles:true}));
      document.querySelector('#adjust-status').textContent = `Draft load ${input.value} ${form.elements.unit.value}.`;
    });
    group.append(button);
  }
}
stepInput.addEventListener('input', () => {
  if (stepInput.checkValidity() && Number(stepInput.value) > 0) {
    try { localStorage.setItem(stepKey(), stepInput.value); } catch {}
    window.saveLoadStep?.(stepKey(), Number(stepInput.value));
  }
  drawAdjustments();
});
async function prefillLastSet() {
  const request = ++exerciseRequest;
  const name = form.elements.exercise.value.trim();
  refreshStep();
  if (!name) { lastValue.textContent = ''; return; }
  form.elements.reps.value = '';
  form.elements.load.value = '';
  lastValue.textContent = 'Loading previous set…';
  try {
    const rows = await readFeature(`/api/sets?exercise=${encodeURIComponent(name)}`);
    if (request !== exerciseRequest) return;
    const row = [...rows].sort((a,b) => b.id - a.id).find(row => row.unit === form.elements.unit.value && row.load_type === form.elements.load_type.value);
    lastValue.textContent = row ? `Last entered · ${row.activity_date} · ${describeSet(row)}` : 'First set in this unit and load convention.';
    form.elements.reps.value = row?.reps ?? '';
    form.elements.load.value = row?.load ?? '';
  } catch { lastValue.textContent = 'Previous set unavailable. Enter values manually.'; }
  form.dispatchEvent(new Event('input', {bubbles:true}));
}
for (const input of [form.elements.exercise, form.elements.reps, form.elements.load]) input.addEventListener('input', () => { exerciseRequest++; });
form.elements.exercise.addEventListener('change', prefillLastSet);
form.elements.unit.addEventListener('change', prefillLastSet);
form.elements.load_type.addEventListener('change', prefillLastSet);
window.openSetEditor = function () {
  if (setEditor.open) return;
  editorOpener=document.activeElement;
  editorReturnRoute = location.hash === '#log' ? '#home' : location.hash || '#home';
  document.querySelector('#set-editor-content').append(entryCard);
  setEditor.showModal();
  refreshStep();
  if (form.elements.exercise.value && !form.elements.reps.value && !form.elements.load.value) prefillLastSet();
  (form.elements.exercise.value ? form.elements.reps : form.elements.exercise).focus();
};
function closeSetEditor() {
  if (saveButton.disabled) return;
  setEditor.close();
}
document.querySelector('#set-close').addEventListener('click', closeSetEditor);
setEditor.addEventListener('cancel', event => { if (saveButton.disabled) event.preventDefault(); });
setEditor.addEventListener('close', () => {
  exerciseRequest++;
  entryHome.after(entryCard);
  if (location.hash === '#log') location.hash = editorReturnRoute;
  if(editorOpener?.isConnected)editorOpener.focus();
});
const addAnother = document.createElement('button');
addAnother.type = 'submit'; addAnother.className = 'secondary-button'; addAnother.textContent = 'Save & add another';
addAnother.dataset.keepValues = 'true';
saveButton.after(addAnother);
const reviewPending = document.createElement('button');
reviewPending.type='button';reviewPending.className='text-button';reviewPending.textContent='Review pending set';
reviewPending.onclick=()=>window.FitnessDrafts?.reviewPending(form);
addAnother.after(reviewPending);
window.addEventListener('set-saved', event => {
  exerciseRequest++;
  if (!setEditor.open) return;
  lastValue.textContent = '';
  if (event.detail.keepValues) form.elements.reps.focus();
  else setEditor.close();
});
window.addEventListener('set-queued',event=>{exerciseRequest++;lastValue.textContent='';if(!event.detail.keepValues)setEditor.close();else form.elements.reps.focus();});
window.addEventListener('set-exercise-selected', prefillLastSet);
window.addEventListener('set-draft-replaced', () => {
  exerciseRequest++;
  refreshStep();
  lastValue.textContent = '';
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href="#log"]');
  if (link) { event.preventDefault(); openSetEditor(); }
});
window.addEventListener('hashchange', () => { if (location.hash === '#log') openSetEditor(); });
if (location.hash === '#log') openSetEditor();
(async function workspaceLayout() {
  if (document.readyState === 'loading') await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
  const loaded = await readFeature('/api/workspace/state');
  const state = loaded.workspace;
  const needsMigration = state.schema_version !== 2;
  state.schema_version = 2;
  // Keep older section data for page migration and backup compatibility, but do not show a section editor.
  window.workspaceSteps = state.steps || {};
  window.saveLoadStep = (key,value) => { state.steps = window.workspaceSteps; state.steps[key] = value; persist(); };
  refreshStep();

  const sidebarTree = document.createElement('nav');
  sidebarTree.className = 'workspace-navigation';
  sidebarTree.setAttribute('aria-label', 'Your pages');
  const pagesSpace=document.createElement('section');pagesSpace.className='sidebar-pages';
  const pagesHeading=document.createElement('div');pagesHeading.className='sidebar-pages-heading';
  const heading=document.createElement('button');heading.type='button';heading.className='sidebar-pages-toggle';heading.textContent='Pages';heading.setAttribute('aria-controls','sidebar-pages-list');
  sidebarTree.id='sidebar-pages-list';
  let pagesOpen=true;try{pagesOpen=localStorage.getItem('fitnessos-pages-open')!=='false'}catch{}
  const setPagesOpen=open=>{pagesOpen=open;pagesSpace.classList.toggle('is-collapsed',!open);heading.setAttribute('aria-expanded',String(open));sidebarTree.inert=!open};
  heading.onclick=()=>{setPagesOpen(!pagesOpen);try{localStorage.setItem('fitnessos-pages-open',String(pagesOpen))}catch{}};
  setPagesOpen(pagesOpen);
  const addPage=document.createElement('button');addPage.type='button';addPage.textContent='+';addPage.title='New page';addPage.setAttribute('aria-label','New page');
  addPage.onclick=()=>window.dispatchEvent(new Event('fitness-new-page'));
  pagesHeading.append(heading,addPage);pagesSpace.append(pagesHeading,sidebarTree);
  document.querySelector('.sidebar .brand').after(pagesSpace);
  const breadcrumb = document.createElement('span');
  breadcrumb.className = 'workspace-breadcrumb';
  document.querySelector('.topbar').prepend(breadcrumb);

  function appearance() {
    document.documentElement.dataset.theme = state.theme || 'dark';
    document.documentElement.dataset.font = state.font || 'serif';
    try {
      localStorage.setItem('fitnessos-appearance', JSON.stringify({
        theme:state.theme || 'dark', font:state.font || 'serif',
        density:document.documentElement.dataset.density || 'comfortable',
        vibe:document.documentElement.dataset.vibe || 'classic'
      }));
    } catch {}
  }
  const store = window.createWorkspaceStore(state, loaded.revision, snapshot => {
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, snapshot);
    window.workspaceSteps = state.steps || {};
    window.fitnessPages = state.pages || [];
    appearance();
    refreshStep();
    window.dispatchEvent(new Event('workspace-reset'));
  });
  function persist() { appearance(); store.save(); }
  window.fitnessWorkspace = {state,persist};
  appearance();
  window.dispatchEvent(new CustomEvent('workspace-ready', {detail:{state,persist}}));
  store.checkpoint();
  if (needsMigration) persist();
})().catch(error => { showSaveStatus(`Workspace could not load: ${error.message}`, 'error'); });

const savedToast=document.createElement('p');savedToast.className='saved-toast';savedToast.setAttribute('role','status');savedToast.hidden=true;document.body.append(savedToast);
let savedToastTimeout;
window.addEventListener('set-saved',event=>{
  savedToast.textContent=`Saved ${event.detail.exercise} · ${describeSet(event.detail)}`;savedToast.hidden=false;
  clearTimeout(savedToastTimeout);savedToastTimeout=setTimeout(()=>savedToast.hidden=true,5000);
});

window.addEventListener('set-queued',event=>{
  savedToast.textContent=`${event.detail.exercise} saved on this device · upload queued`;savedToast.hidden=false;
  clearTimeout(savedToastTimeout);savedToastTimeout=setTimeout(()=>savedToast.hidden=true,5000);
});
