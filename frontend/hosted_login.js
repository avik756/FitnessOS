/* Tokens arrive only in the email-link fragment. Never persist them in browser storage. */
(async () => {
  const params = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  history.replaceState(null, '', '/auth/callback');
  const status = document.querySelector('#callback-status');
  try {
    const providerError = query.has('error') ? query : params.has('error') ? params : null;
    if (providerError) {
      const detail = providerError.get('error_description') || providerError.get('error_code') || providerError.get('error');
      throw new Error('Sign-in was rejected: ' + detail.slice(0, 240).replace(/[\r\n]/g, ' ') + '. Try again or use an email link.');
    }
    if (!params.get('access_token') || !params.get('refresh_token')) throw new Error('No sign-in session found. Request a fresh link.');
    let remember = false;
    try { remember = localStorage.getItem('fitnessos-remember-login') === '1'; localStorage.removeItem('fitnessos-remember-login'); } catch {}
    const response = await fetch('/api/auth/exchange', {method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({access_token:params.get('access_token'), refresh_token:params.get('refresh_token'), remember})});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not verify sign-in.');
    location.replace('/');
  } catch (error) { status.textContent = error.message; }
})();
