import axios from 'axios';

// --- 1. CONFIGURACIÓN DE AXIOS (para enviar el token en cada petición) ---
export const api = axios.create({
  baseURL: '/api', // Todas las peticiones irán a /api
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});