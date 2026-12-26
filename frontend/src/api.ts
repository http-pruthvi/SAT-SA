export const API_BASE = 'http://127.0.0.1:8000/api';

const TOKEN_KEY = 'satsa_token';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => sessionStorage.setItem(TOKEN_KEY, token);

export async function apiFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(url, { ...init, headers });
  if (res.status === 401 && token) {
    sessionStorage.removeItem(TOKEN_KEY);
    window.location.reload();
  }
  return res;
}
