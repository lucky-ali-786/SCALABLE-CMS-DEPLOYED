const CACHE_KEY = 'ai_toolkit_cache_v1';
const MAX_FACT_CHECK_ENTRIES = 40;
const MAX_EXPLAINER_ENTRIES = 40;
const MAX_LAST_SELECTIONS = 40;

const createEmptyStore = () => ({
  factChecks: {},
  explainers: {},
  lastSelections: {},
});

const getStorage = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
};

const normalizeToken = (value) =>
  String(value || '')
    .trim()
    .toLowerCase();

const buildExplainerKey = (postId, language, depth) =>
  `${String(postId).trim()}::${normalizeToken(language)}::${normalizeToken(depth)}`;

const isPlainObject = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const isStale = (storedUpdatedAt, currentUpdatedAt) => {
  const stored = storedUpdatedAt ? String(storedUpdatedAt).trim() : '';
  const current = currentUpdatedAt ? String(currentUpdatedAt).trim() : '';
  if (!stored || !current) return false;
  return stored !== current;
};

const readStore = () => {
  const storage = getStorage();
  if (!storage) return createEmptyStore();
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed)) return createEmptyStore();
    return {
      factChecks: isPlainObject(parsed.factChecks) ? parsed.factChecks : {},
      explainers: isPlainObject(parsed.explainers) ? parsed.explainers : {},
      lastSelections: isPlainObject(parsed.lastSelections) ? parsed.lastSelections : {},
    };
  } catch {
    return createEmptyStore();
  }
};

const pruneMap = (map, maxEntries, protectedKey) => {
  const keys = Object.keys(map);
  if (keys.length <= maxEntries) return;
  const sorted = keys
    .filter((key) => key !== protectedKey)
    .sort((a, b) => (map[a]?.savedAt || 0) - (map[b]?.savedAt || 0));
  let excess = keys.length - maxEntries;
  for (let i = 0; i < sorted.length && excess > 0; i += 1) {
    delete map[sorted[i]];
    excess -= 1;
  }
};

const evictOldestHalf = (store, protectedFactKey, protectedExplainerKey) => {
  const candidates = [];
  Object.keys(store.factChecks).forEach((key) => {
    if (key !== protectedFactKey) {
      candidates.push({
        bucket: 'factChecks',
        key,
        savedAt: store.factChecks[key]?.savedAt || 0,
      });
    }
  });
  Object.keys(store.explainers).forEach((key) => {
    if (key !== protectedExplainerKey) {
      candidates.push({
        bucket: 'explainers',
        key,
        savedAt: store.explainers[key]?.savedAt || 0,
      });
    }
  });
  if (candidates.length === 0) return false;
  candidates.sort((a, b) => a.savedAt - b.savedAt);
  const removeCount = Math.max(1, Math.ceil(candidates.length / 2));
  for (let i = 0; i < removeCount; i += 1) {
    const item = candidates[i];
    delete store[item.bucket][item.key];
  }
  return true;
};

const writeStore = (store, protectedFactKey = null, protectedExplainerKey = null) => {
  const storage = getStorage();
  if (!storage) return false;

  pruneMap(store.factChecks, MAX_FACT_CHECK_ENTRIES, protectedFactKey);
  pruneMap(store.explainers, MAX_EXPLAINER_ENTRIES, protectedExplainerKey);
  pruneMap(store.lastSelections, MAX_LAST_SELECTIONS, protectedFactKey);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      storage.setItem(CACHE_KEY, JSON.stringify(store));
      return true;
    } catch {
      const evicted = evictOldestHalf(store, protectedFactKey, protectedExplainerKey);
      if (!evicted) return false;
    }
  }
  return false;
};

export function getCachedFactCheck(postId, postUpdatedAt) {
  if (!postId) return null;
  const store = readStore();
  const entry = store.factChecks[String(postId).trim()];
  if (!entry || !isPlainObject(entry.data)) return null;
  if (isStale(entry.postUpdatedAt, postUpdatedAt)) return null;
  return {
    overallVerdict: entry.data.overallVerdict || 'unverified',
    summary: entry.data.summary || '',
    claims: Array.isArray(entry.data.claims) ? entry.data.claims : [],
    ...(entry.data.modelUsed ? { modelUsed: entry.data.modelUsed } : {}),
  };
}

export function saveCachedFactCheck(postId, data, postUpdatedAt) {
  if (!postId || !isPlainObject(data)) return false;
  const key = String(postId).trim();
  const store = readStore();
  store.factChecks[key] = {
    savedAt: Date.now(),
    postUpdatedAt: postUpdatedAt ? String(postUpdatedAt).trim() : null,
    data: {
      overallVerdict: data.overallVerdict || 'unverified',
      summary: data.summary || '',
      claims: Array.isArray(data.claims) ? data.claims : [],
      ...(data.modelUsed ? { modelUsed: data.modelUsed } : {}),
    },
  };
  return writeStore(store, key, null);
}

export function getCachedExplanation(postId, language, depth, postUpdatedAt) {
  if (!postId || !language || !depth) return null;
  const store = readStore();
  const key = buildExplainerKey(postId, language, depth);
  const entry = store.explainers[key];
  if (!entry || !isPlainObject(entry.data)) return null;
  if (isStale(entry.postUpdatedAt, postUpdatedAt)) return null;
  return {
    summary: entry.data.summary || '',
    keyTakeaways: Array.isArray(entry.data.keyTakeaways) ? entry.data.keyTakeaways : [],
    language: entry.data.language || language,
    depth: entry.data.depth || depth,
    modelUsed: entry.data.modelUsed || '',
  };
}

export function saveCachedExplanation(postId, language, depth, data, postUpdatedAt) {
  if (!postId || !language || !depth || !isPlainObject(data)) return false;
  const cleanPostId = String(postId).trim();
  const key = buildExplainerKey(cleanPostId, language, depth);
  const now = Date.now();
  const store = readStore();
  store.explainers[key] = {
    savedAt: now,
    postUpdatedAt: postUpdatedAt ? String(postUpdatedAt).trim() : null,
    data: {
      summary: data.summary || '',
      keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [],
      language: data.language || language,
      depth: data.depth || depth,
      modelUsed: data.modelUsed || '',
    },
  };
  store.lastSelections[cleanPostId] = {
    language,
    depth,
    savedAt: now,
  };
  return writeStore(store, cleanPostId, key);
}

export function getLastExplainerSelection(postId) {
  if (!postId) return null;
  const store = readStore();
  const selection = store.lastSelections[String(postId).trim()];
  if (!selection || !selection.language || !selection.depth) return null;
  return {
    language: selection.language,
    depth: selection.depth,
  };
}
