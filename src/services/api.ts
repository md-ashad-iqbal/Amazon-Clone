import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const AUTH_TOKEN_KEY = 'kgn_garments_auth_token';
export const AUTH_USER_KEY = 'kgn_garments_user';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const path = window.location.pathname;
      if (
        path.startsWith('/checkout') ||
        path.startsWith('/orders') ||
        path.startsWith('/account') ||
        path.startsWith('/admin')
      ) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    }
    return Promise.reject(error);
  },
);
