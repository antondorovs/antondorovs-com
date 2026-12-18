export async function accountRequest(action, { body, csrf, signal, keepalive = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    headers['X-Account-Request'] = '1';
  }
  if (csrf) headers['X-Account-CSRF'] = csrf;
  const json = body === undefined ? undefined : JSON.stringify(body);
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, 8000);
  let response;
  let payload;
  try {
    response = await fetch(`/api/account.php?action=${action}`, {
      method: body === undefined ? 'GET' : 'POST',
      body: json,
      headers,
      credentials: action === 'leaderboards' ? 'omit' : 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
      keepalive: keepalive && (!json || new Blob([json]).size < 60000),
    });
    payload = await response.json();
  } catch {
    throw new Error('unavailable');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
  if (!response.ok || !payload || typeof payload !== 'object') {
    throw new Error(payload?.error || 'unavailable');
  }
  return payload;
}
