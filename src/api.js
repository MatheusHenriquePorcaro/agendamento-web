import { API_URL } from './config.js';

// O token fica em sessionStorage: some quando a aba fecha (mais seguro que localStorage).
const KEY = 'access_token';
export const getToken = () => sessionStorage.getItem(KEY);
export const setToken = (t) => sessionStorage.setItem(KEY, t);
export const clearToken = () => sessionStorage.removeItem(KEY);

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

/** Chama a API. auth=false para rotas públicas (login, página do cliente). */
export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(API_URL + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth) {
    clearToken();
    window.location.href = '/login';
    throw new ApiError(401, 'Sessão expirada');
  }
  const data = await res.json().catch(() => null); // 202/204 não têm corpo
  if (!res.ok) {
    const fieldErrors = data?.errors ? Object.values(data.errors)[0] : null;
    throw new ApiError(res.status, fieldErrors || data?.detail || `Algo deu errado (código ${res.status}). Tente novamente.`, data?.errors);
  }
  return data;
}

export const money = (cents) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);

export const timeIn = (iso, tz) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: tz });

export const dayIn = (iso, tz) =>
  new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', timeZone: tz });

export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const addDaysISO = (iso, n) => {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
