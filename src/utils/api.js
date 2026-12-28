import axios from 'axios';
import {
  normalizeBaseUrl,
  normalizeEndpointKey,
  requestGuard,
} from './requestGuard.js';

const SKIP_REFRESH_PATHS = new Set([
  '/users/api/v1/login',
  '/users/api/v1/register',
  '/users/api/v1/refresh-token',
  '/users/api/v1/getcurrentuser',
]);

const API_BASE_URL = normalizeBaseUrl(
  import.meta.env.VITE_API_URL,
  'http://localhost:8000'
);

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const config = error?.config;
    const response = error?.response;

    if (!response) {
      return Promise.reject(error);
    }

    const endpointKey = normalizeEndpointKey(config?.url);

    if (response.status === 429) {
      const retryAfter =
        response.headers?.['retry-after'] ?? response.headers?.['Retry-After'];
      requestGuard.recordCooldown(endpointKey, retryAfter);
      if (endpointKey === '/posts/api/v1/getallposts') {
        requestGuard.recordCooldown('posts:getallposts', retryAfter);
      } else if (endpointKey === '/users/api/v1/getcurrentuser') {
        requestGuard.recordCooldown('users:getcurrentuser', retryAfter);
      }
      return Promise.reject(error);
    }

    if (response.status === 401) {
      if (!config || config._retry || SKIP_REFRESH_PATHS.has(endpointKey)) {
        return Promise.reject(error);
      }
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
