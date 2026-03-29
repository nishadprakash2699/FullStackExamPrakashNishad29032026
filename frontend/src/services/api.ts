const BASE = '';

function emitCartUpdated(cart: any) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: cart ?? null }));
  } catch {}
}

export async function apiGet(path: string) {
  try {
    const res = await fetch(`${BASE}${path}`, { credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && path.startsWith('/api/cart')) emitCartUpdated(null);
      return { error: { code: 'HTTP_ERROR', status: res.status, message: data?.error?.message || 'Request failed' } };
    }
    if (path.startsWith('/api/cart')) emitCartUpdated(data?.data ?? null);
    return data;
  } catch (e: any) {
    return { error: { code: 'NETWORK_ERROR', message: e?.message || 'Network error' } };
  }
}

export async function apiPost(path: string, body: any) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && path.startsWith('/api/cart')) emitCartUpdated(null);
      return { error: { code: 'HTTP_ERROR', status: res.status, message: data?.error?.message || 'Request failed' } };
    }
    if (path.startsWith('/api/cart')) emitCartUpdated(data?.data ?? null);
    return data;
  } catch (e: any) {
    return { error: { code: 'NETWORK_ERROR', message: e?.message || 'Network error' } };
  }
}

export async function apiPut(path: string, body: any) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && path.startsWith('/api/cart')) emitCartUpdated(null);
      return { error: { code: 'HTTP_ERROR', status: res.status, message: data?.error?.message || 'Request failed' } };
    }
    if (path.startsWith('/api/cart')) emitCartUpdated(data?.data ?? null);
    return data;
  } catch (e: any) {
    return { error: { code: 'NETWORK_ERROR', message: e?.message || 'Network error' } };
  }
}

export async function apiDelete(path: string) {
  try {
    const res = await fetch(`${BASE}${path}`, { method: 'DELETE', credentials: 'include' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && path.startsWith('/api/cart')) emitCartUpdated(null);
      return { error: { code: 'HTTP_ERROR', status: res.status, message: data?.error?.message || 'Request failed' } };
    }
    if (path.startsWith('/api/cart')) emitCartUpdated(data?.data ?? null);
    return data;
  } catch (e: any) {
    return { error: { code: 'NETWORK_ERROR', message: e?.message || 'Network error' } };
  }
}
