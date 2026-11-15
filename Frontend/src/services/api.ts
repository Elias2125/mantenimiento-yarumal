const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error('No está configurada la variable VITE_API_URL.');
  }

  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/${endpoint.replace(/^\/+/, '')}`,
      {
        ...options,
        headers,
      }
    );
  } catch {
    throw new Error(
      'No fue posible conectar con el servidor Django. Verifica que el backend esté ejecutándose.'
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const responseText = await response.text();
  let responseData: unknown = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }
  }

  if (!response.ok) {
    let message = `Error HTTP ${response.status}`;

    if (typeof responseData === 'string') {
      message += `: ${responseData}`;
    } else if (
      responseData &&
      typeof responseData === 'object' &&
      'detail' in responseData
    ) {
      message += `: ${String(responseData.detail)}`;
    } else if (responseData) {
      message += `: ${JSON.stringify(responseData)}`;
    }

    throw new Error(message);
  }

  return responseData as T;
}

export function apiGet<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: 'GET' });
}

export function apiPost<T>(endpoint: string, data: unknown): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function apiPatch<T>(endpoint: string, data: unknown): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function apiDelete(endpoint: string): Promise<void> {
  return apiRequest<void>(endpoint, { method: 'DELETE' });
}
