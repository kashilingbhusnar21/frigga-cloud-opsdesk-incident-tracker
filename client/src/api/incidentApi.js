const API_BASE = '/api/incidents';

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error?.message || `Request failed with status ${response.status}`;
    const details = payload?.error?.details || [];
    const error = new Error(details.length ? `${message}: ${details.join(' ')}` : message);
    error.status = response.status;
    throw error;
  }

  return payload.data;
}

export function fetchIncidents({ status = '', severity = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (severity) params.set('severity', severity);
  if (search.trim()) params.set('search', search.trim());

  const query = params.toString();
  return request(query ? `${API_BASE}?${query}` : API_BASE);
}

export function fetchIncidentStats() {
  return request(`${API_BASE}/stats`);
}

export function createIncident(data) {
  return request(API_BASE, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateIncident(id, data) {
  return request(`${API_BASE}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function addIncidentNote(id, note) {
  return request(`${API_BASE}/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify(note),
  });
}

export function deleteIncident(id) {
  return request(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
}
