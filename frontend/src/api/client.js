import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carenest_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 &&
        error.config?.headers?.Authorization === `Bearer ${localStorage.getItem('carenest_token')}`) {
      localStorage.removeItem('carenest_token');
      localStorage.removeItem('carenest_user');
      window.dispatchEvent(new Event('carenest:expired'));
    }
    return Promise.reject(error);
  }
);

export async function downloadAuthenticatedFile(url, fallbackFilename) {
  const response = await api.get(url, { responseType: 'blob' });
  const disposition = response.headers['content-disposition'] || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match ? match[1] : fallbackFilename;

  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export function extractErrorMessage(err, fallback = 'Request failed') {
  const data = err?.response?.data;
  if (data?.validationErrors) {
    return Object.entries(data.validationErrors)
      .map(([k, v]) => `${k}: ${v}`)
      .join(' | ');
  }
  return data?.message || err?.message || fallback;
}

export default api;
