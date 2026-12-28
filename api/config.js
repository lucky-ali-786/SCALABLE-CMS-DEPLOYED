import api from '../src/utils/api.js';
import {
  DEFAULT_TTL_MS,
  buildRequestError,
  requestGuard,
} from '../src/utils/requestGuard.js';

const API_BASE = '/posts/api/v1';
const ALL_POSTS_KEY = 'posts:getallposts';

export const invalidateAllPosts = () => {
  requestGuard.invalidate(ALL_POSTS_KEY);
};

export const createPost = async (payload) => {
  try {
    const formData = new FormData();
    Object.keys(payload).forEach((key) => {
      formData.append(key, payload[key]);
    });
    const res = await api.post(`${API_BASE}/createpost`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    invalidateAllPosts();
    return {
      success: true,
      data: res.data.data,
    };
  } catch (err) {
    return buildRequestError(err, 'Create post failed');
  }
};

export const updatePost = async (postId, payload) => {
  try {
    const formData = new FormData();
    Object.keys(payload).forEach((key) => {
      formData.append(key, payload[key]);
    });

    const res = await api.patch(`${API_BASE}/${postId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    invalidateAllPosts();

    return {
      success: true,
      data: res.data.data,
    };
  } catch (err) {
    return buildRequestError(err, 'Update post failed');
  }
};

export const deletePost = async (postId) => {
  try {
    await api.delete(`${API_BASE}/${postId}`);
    invalidateAllPosts();

    return { success: true };
  } catch (err) {
    return buildRequestError(err, 'Delete post failed');
  }
};

export const getPost = async (postId) => {
  try {
    const res = await api.get(`${API_BASE}/getpost/${postId}`);

    return {
      success: true,
      data: res.data.data,
    };
  } catch {
    return {
      success: false,
      message: "Post not found",
    };
  }
};

export const getAllPosts = async ({ force = false } = {}) => {
  return requestGuard.run(
    ALL_POSTS_KEY,
    async () => {
      try {
        const res = await api.get(`${API_BASE}/getallposts`);
        return {
          success: true,
          data: res.data.data,
        };
      } catch (err) {
        return buildRequestError(err, 'Could not fetch posts');
      }
    },
    { ttlMs: DEFAULT_TTL_MS, force }
  );
};

export const myposts = async () => {
  try {
    const res = await api.get(`${API_BASE}/myposts`);
    return {
      success: true,
      data: res.data.data,
    };
  } catch (err) {
    return buildRequestError(err, 'Could not fetch posts');
  }
};

export const scheduledpost = async (payload) => {
  try {
    const formdata = new FormData();
    Object.keys(payload).forEach((key) => {
      formdata.append(key, payload[key]);
    });
    const response = await api.post(`${API_BASE}/scheduledpost`, formdata, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    invalidateAllPosts();
    return {
      success: true,
      data: response.data.data,
    };
  } catch (err) {
    return buildRequestError(err, 'Could not schedule post');
  }
};

export const generateBlog = async (topic) => {
  try {
    const res = await api.post(`${API_BASE}/generate-blog`, { topic });
    return {
      success: true,
      data: res.data.data.content,
    };
  } catch (err) {
    return buildRequestError(err, 'Failed to generate blog');
  }
};