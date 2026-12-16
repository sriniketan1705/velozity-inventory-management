import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
});

api.interceptors.request.use((c) => {
  const t = localStorage.getItem('velo_token');

  if (t) {
    c.headers.Authorization = `Bearer ${t}`;
  }

  return c;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401) {
      localStorage.removeItem('velo_token');
      localStorage.removeItem('velo_user');

      if (location.pathname !== '/login') {
        location.href = '/login';
      }
    }

    return Promise.reject(e);
  }
);

export const errorMessage = (e: any) =>
  e?.response?.data?.message ||
  e?.message ||
  'Something went wrong';