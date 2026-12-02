
const API = '/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || 'API request failed');
  }

  return data;
}

export const api = {
  getPatients: () => request('/patients/'),

  createPatient: (data) =>
    request('/patients/', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  deactivatePatient: (id) =>
    request(`/patients/${id}`, {
      method: 'DELETE'
    }),

  getDoctors: () => request('/doctors/'),

  createDoctor: (data) =>
    request('/doctors/', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  deactivateDoctor: (id) =>
    request(`/doctors/${id}`, {
      method: 'DELETE'
    }),

  getAppointments: () => request('/appointments/'),

  createAppointment: (data) =>
    request('/appointments/', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  updateAppointment: (id, status) =>
    request(`/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),

  getStats: () => request('/dashboard/stats')
};

