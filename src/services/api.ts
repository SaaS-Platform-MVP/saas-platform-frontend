const API_URL = import.meta.env.VITE_BFF_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  const config: RequestInit = {
    ...options,
    headers,
    credentials: 'include',
  };

  const normalizedEndpoint = endpoint.startsWith('/api') ? endpoint : `/api${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const response = await fetch(`${API_URL}${normalizedEndpoint}`, config);

  // Handle empty responses (like 204 No Content)
  const text = await response.text();

  if (response.status === 401) {
    if (!endpoint.includes('/auth/me')) {
      window.location.href = '/login';
    }
    
    let message = text || 'Unauthorized';
    try {
      const json = JSON.parse(text);
      message = json?.error?.message ?? json?.message ?? message;
    } catch {
      // Not JSON, keep default message
    }
    
    throw new ApiError(401, message);
  }

  if (!response.ok) {
    let message = text;
    try {
      const json = JSON.parse(text);
      message = json?.error?.message ?? json?.message ?? message;
    } catch {
      // Not JSON, keep default message
    }
    
    throw new ApiError(response.status, message);
  }

  return text ? JSON.parse(text) : null;
}

export const api = {
  get: (endpoint: string) => fetchWithAuth(endpoint),
  post: (endpoint: string, body: any) => fetchWithAuth(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint: string, body: any) => fetchWithAuth(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (endpoint: string) => fetchWithAuth(endpoint, { method: 'DELETE' }),
};
