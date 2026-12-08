const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export async function api(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = { success: false, message: 'Invalid server response.' };
  }

  return { ok: res.ok, status: res.status, data };
}
