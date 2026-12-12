const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface ProductImageItem {
  id: string;
  url: string;
  sortOrder: number;
}

export interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string | null;
  category?: string | null;
  isActive?: boolean;
  images?: ProductImageItem[];
  vendor?: {
    id: string;
    storeName: string;
    status?: string;
  };
}

export interface AuthUser {
  id?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  role?: string;
  avatar?: string | null;
}

export const AUTH_CHANGE_EVENT = 'velomarket:auth-change';

function notifyAuthChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}



export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

export function setToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('accessToken', token);
}

export function setUser(user: AuthUser) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('user', JSON.stringify(user));
  notifyAuthChange();
}

export function clearAuth() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('user');
  notifyAuthChange();
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function getEffectiveUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;

  const rawUser = localStorage.getItem('user');
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser) as AuthUser;
      if (parsed && (parsed.role || parsed.email || parsed.fullName || parsed.avatar)) {
        return {
          ...parsed,
          avatar: parsed.avatar ?? null,
        };
      }
    } catch {
      // ignore invalid JSON
    }
  }

  const token = getToken();
  if (!token) return null;

  const payload = decodeJwtPayload(token);
  if (!payload) return null;

  return {
    id: typeof payload.sub === 'string' ? payload.sub : undefined,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    fullName:
      typeof payload.fullName === 'string' ? payload.fullName : undefined,
    role: typeof payload.role === 'string' ? payload.role : undefined,
  };
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `Xatolik yuz berdi (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}