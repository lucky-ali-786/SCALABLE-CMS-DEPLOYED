import api from '../utils/api.js';

export const googleAuth = (code) => {
  return api.get(`/users/api/v1/google?code=${encodeURIComponent(code)}`, {
    withCredentials: true,
  });
};