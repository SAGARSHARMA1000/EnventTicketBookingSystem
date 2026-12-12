const API_BASE = import.meta.env.VITE_API_URL;

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
};

export const eventsApi = {
  getUpcoming: () => request('/events'),
  search: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        query.set(key, String(val).trim());
      }
    });
    const qs = query.toString();
    return request(qs ? `/events/search?${qs}` : '/events');
  },
  create: (payload) =>
    request('/events', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats) =>
    request(`/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats: Number(seats) }),
    }),
  book: (id, tickets) =>
    request(`/events/${id}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets: Number(tickets) }),
    }),
  getBookings: (id) => request(`/events/${id}/bookings`),
};

export const bookingsApi = {
  myBookings: () => request('/bookings/me'),
  cancel: (id) => request(`/bookings/${id}/cancel`, { method: 'POST' }),
};
