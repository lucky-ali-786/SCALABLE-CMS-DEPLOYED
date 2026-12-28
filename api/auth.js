
import api from '../src/utils/api.js';
import {
  DEFAULT_TTL_MS,
  buildRequestError,
  requestGuard,
} from '../src/utils/requestGuard.js';

const API_BASE = '/users/api/v1';
const CURRENT_USER_KEY = 'users:getcurrentuser';

export const invalidateCurrentUser = () => {
  requestGuard.invalidate(CURRENT_USER_KEY);
};

export const registerUser = async (payload) => {
  try {
    const res = await api.post(`${API_BASE}/register`, payload);
    invalidateCurrentUser();
    return {
      success: true,
      data: res.data.data,
    };
  } catch (err) {
    return buildRequestError(err, 'Registration failed');
  }
};
export const sendotp = async (payload) => {
  try {
    const res = await api.post(`${API_BASE}/sendotp`, payload);
    return {
      success: true,
      verificationToken: res.data,
    };
    
  } catch (error) {
    return {
      success: false,
      message: error?.response?.data?.message || error?.message || "Failed to send OTP",
    };
  }
}
export const loginUser = async (payload) => {
  try {
    const res = await api.post(`${API_BASE}/login`, payload);
    invalidateCurrentUser();
    return {
      success: true,
      data: res.data.data.user,
    };
  } catch (err) {
    return buildRequestError(err, 'Login failed');
  }
};

export const getCurrentUser = async ({ force = false } = {}) => {
  return requestGuard.run(
    CURRENT_USER_KEY,
    async () => {
      try {
        const res = await api.get(`${API_BASE}/getcurrentuser`);
        return {
          success: true,
          data: res.data.data,
        };
      } catch (err) {
        const errorInfo = buildRequestError(err, 'User not logged in');
        if (errorInfo.status === 401) {
          return {
            success: false,
            status: 401,
            rateLimited: false,
            isNetworkError: false,
            retryAfterMs: 0,
            message: 'User not logged in',
          };
        }
        return errorInfo;
      }
    },
    { ttlMs: DEFAULT_TTL_MS, force }
  );
};

export const getUser = async (userId) => {
  try {
    const res = await api.get(`${API_BASE}/user/${userId}`);
    return {
      success: true,
      data: res.data.data,
    };
  } catch (err) {
    return buildRequestError(err, 'User not found');
  }
};

export const logoutUser = async () => {
  try {
    await api.post(`${API_BASE}/logout`, {});
    return { success: true };
  } catch (err) {
    return buildRequestError(err, 'Logout failed');
  } finally {
    invalidateCurrentUser();
    requestGuard.clearCooldown(CURRENT_USER_KEY);
  }
};
