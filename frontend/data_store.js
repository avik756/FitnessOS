/* Account-scoped, in-memory JSON reads. No private response enters browser storage. */
(() => {
  const values = new Map(), flights = new Map(), versions = new Map(), listeners = new Map();
  let scope = null, epoch = 0;
  const notify = key => { for (const fn of listeners.get(key) || []) fn(values.get(key)?.value); };
  function clear() { epoch++; values.clear(); flights.clear(); versions.clear(); for (const key of listeners.keys()) notify(key); }
  function activate(identity) { if (scope !== identity) { clear(); scope = identity; } }
  function invalidate(keys) { for (const key of keys) { versions.set(key, (versions.get(key) || 0) + 1); flights.delete(key); values.delete(key); notify(key); } }
  function peek(key) { return values.get(key)?.value; }
  function put(key, value) { versions.set(key, (versions.get(key) || 0) + 1); values.set(key, {value, at: Date.now(), scope}); notify(key); }
  function invalidateWhere(predicate) { invalidate([...new Set([...values.keys(),...flights.keys()])].filter(predicate)); }
  async function get(key, loader, {maxAge = 30000, fresh = false} = {}) {
    const known = values.get(key);
    if (!fresh && known?.scope === scope && Date.now() - known.at < maxAge) return known.value;
    if (flights.has(key)) return flights.get(key);
    const capturedEpoch = epoch, version = versions.get(key) || 0;
    const task = Promise.resolve().then(loader).then(value => {
      if (epoch !== capturedEpoch || version !== (versions.get(key) || 0))
        throw new Error('A newer request replaced this response.');
      if (epoch === capturedEpoch && version === (versions.get(key) || 0)) {
        values.set(key, {value, at: Date.now(), scope}); notify(key);
      }
      return value;
    }).finally(() => { if (flights.get(key) === task) flights.delete(key); });
    flights.set(key, task); return task;
  }
  const refresh = (key, loader) => get(key, loader, {fresh:true});
  const subscribe = (key, listener) => {
    if (!listeners.has(key)) listeners.set(key, new Set()); listeners.get(key).add(listener);
    return () => listeners.get(key)?.delete(listener);
  };
  window.FitnessData = {activate, clear, peek, put, get, refresh, invalidate, invalidateWhere, subscribe,
    mutate(keys, update) { for (const key of keys) if (peek(key) !== undefined) put(key, update(peek(key), key)); }};
  // Enable with sessionStorage.fitnessosMetrics = '1'. Paths, timings and counts only.
  window.FitnessMetrics = {rows:[], mark(label, start, extra={}) {
    if (sessionStorage.getItem('fitnessosMetrics') !== '1') return;
    const row={label, ms:Math.round((performance.now()-start)*10)/10, ...extra};
    this.rows.push(row); if(this.rows.length>200)this.rows.shift(); console.debug('[FitnessOS timing]',row);
  }};
})();
