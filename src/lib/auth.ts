// Typed client for the auth endpoints exposed by the NestJS backend
// (books-app-backend, separate repo, built in parallel against the same
// contract — see docs/tasks/02-auth.md in the root books-app repo for the
// business rules this implements: three login methods, one-email-one-user
// account linking, 8-char minimum password).
//
// Access tokens are short-lived (15 min) and deliberately kept in a
// module-level variable rather than localStorage/sessionStorage — that
// avoids exposing them to XSS-driven exfiltration. The longer-lived session
// lives entirely in an httpOnly refresh cookie the backend sets/reads; this
// module never touches that cookie directly, it just always sends
// `credentials: 'include'` on requests that need it.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
  isPublic: boolean;
};

// Shape of GET /me — the superset of AuthUser used once a full profile has
// been fetched (settings page, header, route guard).
export type MeResponse = {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  isPublic: boolean;
  emailVerified: boolean;
  providers: string[];
  hasPassword: boolean;
};

class AuthApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function readErrorBody(res: Response): Promise<{ message: string; code?: string }> {
  try {
    const data: unknown = await res.json();
    if (data && typeof data === 'object' && 'error' in data) {
      const code = String((data as { error: unknown }).error);
      return { message: code, code };
    }
    return { message: res.statusText || `HTTP ${res.status}` };
  } catch {
    return { message: res.statusText || `HTTP ${res.status}` };
  }
}

// --- in-memory access token store -----------------------------------------

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

// --- plain (unauthenticated) auth calls ------------------------------------

export async function register(email: string, password: string): Promise<{ id: string; email: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const { message, code } = await readErrorBody(res);
    throw new AuthApiError(res.status, message, code);
  }
  return (await res.json()) as { id: string; email: string };
}

export async function login(email: string, password: string): Promise<{ accessToken: string; user: AuthUser }> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const { message, code } = await readErrorBody(res);
    throw new AuthApiError(res.status, message, code);
  }
  const data = (await res.json()) as { accessToken: string; user: AuthUser };
  setAccessToken(data.accessToken);
  return data;
}

// Tries to mint a fresh access token from the httpOnly refresh cookie. Used
// both on hard app load (silent session restore) and by apiFetch's 401
// retry path. Clears the in-memory token and resolves to null on failure —
// callers treat null as "not authenticated", not as an error to surface.
export async function refresh(): Promise<string | null> {
  const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) {
    setAccessToken(null);
    return null;
  }
  const data = (await res.json()) as { accessToken: string };
  setAccessToken(data.accessToken);
  return data.accessToken;
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } finally {
    setAccessToken(null);
  }
}

// GET /auth/google and /auth/yandex are full-page redirect targets, not
// fetch calls — render these as plain <a href> links.
export function googleLoginUrl(): string {
  return `${API_BASE_URL}/auth/google`;
}

export function yandexLoginUrl(): string {
  return `${API_BASE_URL}/auth/yandex`;
}

// --- authenticated fetch wrapper -------------------------------------------

// Attaches `Authorization: Bearer <token>` when a token is held in memory.
// On a 401, tries POST /auth/refresh exactly once and retries the original
// request with the new token before giving up.
export async function apiFetch(path: string, init: RequestInit = {}, _retried = false): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: init.credentials ?? 'include',
  });

  if (res.status === 401 && !_retried) {
    const newToken = await refresh();
    if (newToken) {
      return apiFetch(path, init, true);
    }
  }

  return res;
}

export async function getMe(): Promise<MeResponse> {
  const res = await apiFetch('/me');
  if (!res.ok) {
    const { message, code } = await readErrorBody(res);
    throw new AuthApiError(res.status, message, code);
  }
  return (await res.json()) as MeResponse;
}

export async function updatePassword(body: { currentPassword?: string; newPassword: string }): Promise<void> {
  const res = await apiFetch('/me/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const { message, code } = await readErrorBody(res);
    throw new AuthApiError(res.status, message, code);
  }
}

export async function deleteAccount(): Promise<void> {
  const res = await apiFetch('/me', { method: 'DELETE' });
  if (!res.ok) {
    const { message, code } = await readErrorBody(res);
    throw new AuthApiError(res.status, message, code);
  }
}

export { AuthApiError };
