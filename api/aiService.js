import api from '../src/utils/api.js';

const API_BASE = '/posts/api/v1';
const AI_TIMEOUT_MS = 60000;

const extractErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export const aiService = {
  async explainPost({ postId, language, depth, model }) {
    if (!postId) {
      throw new Error('Post ID is required to generate an explanation.');
    }

    try {
      const res = await api.post(
        `${API_BASE}/${encodeURIComponent(postId)}/explain`,
        { language, depth, model },
        { timeout: AI_TIMEOUT_MS }
      );
      const data = res?.data?.data;
      if (!data || typeof data !== 'object') {
        throw new Error('Unexpected response from explainer service.');
      }
      return {
        summary: data.summary || '',
        keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [],
        language: data.language || language,
        depth: data.depth || depth,
        modelUsed: data.modelUsed || model,
      };
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Failed to explain post.'));
    }
  },

  async factCheckPost({ postId }) {
    if (!postId) {
      throw new Error('Post ID is required to verify claims.');
    }

    try {
      const res = await api.post(
        `${API_BASE}/${encodeURIComponent(postId)}/fact-check`,
        {},
        { timeout: AI_TIMEOUT_MS }
      );
      const data = res?.data?.data;
      if (!data || typeof data !== 'object') {
        throw new Error('Unexpected response from fact-check service.');
      }
      return {
        overallVerdict: data.overallVerdict || 'unverified',
        summary: data.summary || '',
        claims: Array.isArray(data.claims) ? data.claims : [],
      };
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Failed to verify claims.'));
    }
  },
};

export default aiService;
