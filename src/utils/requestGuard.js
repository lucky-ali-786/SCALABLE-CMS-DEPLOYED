export const RATE_LIMIT_MESSAGE = 'Too many requests. Please wait a moment and retry.';
export const NETWORK_ERROR_MESSAGE =
  'Unable to reach the server. Please check your connection and retry.';
export const DEFAULT_TTL_MS = 30000;
export const DEFAULT_COOLDOWN_MS = 15000;
const MIN_COOLDOWN_MS = 1000;
const MAX_COOLDOWN_MS = 120000;

export function normalizeBaseUrl(rawUrl, fallback = 'http://localhost:8000') {
  const candidate = String(rawUrl || fallback).trim();
  if (!candidate) return fallback;
  return candidate.replace(/\/+$/, '');
}

export function normalizeEndpointKey(url = '') {
  const raw = String(url || '').trim();
  if (!raw) return 'global';
  const withoutOrigin = raw.replace(/^https?:\/\/[^/]+/i, '');
  const withoutQuery = withoutOrigin.split('?')[0];
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  return collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
}

export function parseRetryAfterMs(headerValue, fallbackMs = DEFAULT_COOLDOWN_MS) {
  if (headerValue == null || headerValue === '') return fallbackMs;
  const raw = String(headerValue).trim();
  const numericSeconds = Number(raw);
  if (Number.isFinite(numericSeconds) && numericSeconds >= 0) {
    return Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, Math.round(numericSeconds * 1000)));
  }
  const dateMs = Date.parse(raw);
  if (Number.isFinite(dateMs)) {
    const delta = dateMs - Date.now();
    if (delta > 0) {
      return Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, delta));
    }
  }
  return fallbackMs;
}

export function buildRequestError(err, fallbackMessage = 'Request failed') {
  const status = err?.response?.status ?? null;
  const isNetworkError = !err?.response;
  const rateLimited = status === 429;
  const retryAfterHeader =
    err?.response?.headers?.['retry-after'] ?? err?.response?.headers?.['Retry-After'];
  const retryAfterMs = rateLimited ? parseRetryAfterMs(retryAfterHeader, DEFAULT_COOLDOWN_MS) : 0;

  let message = fallbackMessage;
  if (rateLimited) {
    message = RATE_LIMIT_MESSAGE;
  } else if (isNetworkError) {
    message = NETWORK_ERROR_MESSAGE;
  } else if (err?.response?.data?.message) {
    message = err.response.data.message;
  } else if (err?.message) {
    message = err.message;
  }

  return {
    success: false,
    status,
    rateLimited,
    isNetworkError,
    retryAfterMs,
    message,
  };
}

export function createRequestGuard({
  now = () => Date.now(),
  defaultTtlMs = DEFAULT_TTL_MS,
  defaultCooldownMs = DEFAULT_COOLDOWN_MS,
} = {}) {
  const inFlight = new Map();
  const cache = new Map();
  const cooldowns = new Map();

  const getCooldownRemainingMs = (key) => {
    const until = cooldowns.get(key) || 0;
    const remaining = until - now();
    if (remaining <= 0) {
      cooldowns.delete(key);
      return 0;
    }
    return remaining;
  };

  const isCoolingDown = (key) => getCooldownRemainingMs(key) > 0;

  const recordCooldown = (key, retryAfterHeader) => {
    const ms = parseRetryAfterMs(retryAfterHeader, defaultCooldownMs);
    cooldowns.set(key, now() + ms);
    return ms;
  };

  const clearCooldown = (key) => {
    cooldowns.delete(key);
  };

  const invalidate = (key) => {
    cache.delete(key);
  };

  const clearAll = () => {
    inFlight.clear();
    cache.clear();
    cooldowns.clear();
  };

  const run = (key, fetcher, options = {}) => {
    const {
      ttlMs = defaultTtlMs,
      force = false,
      shouldCache = (result) => Boolean(result?.success),
    } = options;

    if (!force && ttlMs > 0) {
      const cached = cache.get(key);
      if (cached && cached.expiresAt > now()) {
        return Promise.resolve(cached.value);
      }
      if (cached) {
        cache.delete(key);
      }
    }

    const remainingMs = getCooldownRemainingMs(key);
    if (remainingMs > 0) {
      return Promise.resolve({
        success: false,
        status: 429,
        rateLimited: true,
        isNetworkError: false,
        retryAfterMs: remainingMs,
        message: RATE_LIMIT_MESSAGE,
      });
    }

    const existing = inFlight.get(key);
    if (existing) {
      return existing;
    }

    const promise = Promise.resolve()
      .then(() => fetcher())
      .then((result) => {
        if (result?.rateLimited) {
          recordCooldown(key, result.retryAfterMs ? result.retryAfterMs / 1000 : undefined);
        } else if (result?.success && ttlMs > 0 && shouldCache(result)) {
          cache.set(key, {
            value: result,
            expiresAt: now() + ttlMs,
          });
        }
        return result;
      })
      .finally(() => {
        inFlight.delete(key);
      });

    inFlight.set(key, promise);
    return promise;
  };

  return {
    run,
    invalidate,
    clearAll,
    clearCooldown,
    recordCooldown,
    isCoolingDown,
    getCooldownRemainingMs,
  };
}

export const requestGuard = createRequestGuard();
