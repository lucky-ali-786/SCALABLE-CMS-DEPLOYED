import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCachedExplanation,
  getCachedFactCheck,
  getLastExplainerSelection,
  saveCachedExplanation,
  saveCachedFactCheck,
} from './aiCache.js';

function createMemoryStorage(options = {}) {
  const store = new Map();
  let failOnce = Boolean(options.failOnce);
  return {
    store,
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      if (failOnce) {
        failOnce = false;
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

test('fact-check cache persists and respects postUpdatedAt invalidation', () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  const sample = {
    overallVerdict: 'verified',
    summary: 'All claims match sources.',
    claims: [{ claim: 'Earth orbits Sun', verdict: 'verified', sources: [] }],
  };

  assert.equal(getCachedFactCheck('post-1', '2026-01-01'), null);
  assert.equal(saveCachedFactCheck('post-1', sample, '2026-01-01'), true);
  assert.deepEqual(getCachedFactCheck('post-1', '2026-01-01'), sample);
  assert.deepEqual(getCachedFactCheck('post-1', undefined), sample);
  assert.equal(getCachedFactCheck('post-1', '2026-02-01'), null);
});

test('explainer cache isolates per language and depth and remembers last selection', () => {
  globalThis.window = { localStorage: createMemoryStorage() };
  const enLow = {
    summary: 'Short English summary.',
    keyTakeaways: ['Point A'],
    language: 'English',
    depth: 'low',
    modelUsed: 'qwen3.5-397b',
  };
  const hiHigh = {
    summary: 'Detailed Hindi breakdown.',
    keyTakeaways: ['Point B'],
    language: 'Hindi',
    depth: 'high',
    modelUsed: 'deepseek-v4.1-flash-1017',
  };

  assert.equal(getLastExplainerSelection('post-2'), null);
  saveCachedExplanation('post-2', 'English', 'low', enLow, 't1');
  saveCachedExplanation('post-2', 'Hindi', 'high', hiHigh, 't1');

  assert.deepEqual(getCachedExplanation('post-2', 'English', 'low', 't1'), enLow);
  assert.deepEqual(getCachedExplanation('post-2', 'Hindi', 'high', 't1'), hiHigh);
  assert.equal(getCachedExplanation('post-2', 'English', 'high', 't1'), null);
  assert.deepEqual(getLastExplainerSelection('post-2'), { language: 'Hindi', depth: 'high' });
  assert.equal(getCachedExplanation('post-2', 'Hindi', 'high', 't2'), null);
});

test('caps entries at 40 and recovers from corrupt JSON', () => {
  const storage = createMemoryStorage();
  globalThis.window = { localStorage: storage };

  storage.setItem('ai_toolkit_cache_v1', '{not valid json');
  assert.equal(getCachedFactCheck('post-x'), null);

  for (let i = 1; i <= 45; i += 1) {
    saveCachedFactCheck(`p-${i}`, {
      overallVerdict: 'verified',
      summary: `Summary ${i}`,
      claims: [],
    });
  }

  const parsed = JSON.parse(storage.getItem('ai_toolkit_cache_v1'));
  assert.equal(Object.keys(parsed.factChecks).length, 40);
  assert.ok(parsed.factChecks['p-45']);
});

test('evicts oldest entries and retries save on QuotaExceededError', () => {
  const storage = createMemoryStorage();
  globalThis.window = { localStorage: storage };

  saveCachedFactCheck('old-1', { overallVerdict: 'verified', summary: 'old', claims: [] });
  saveCachedFactCheck('old-2', { overallVerdict: 'verified', summary: 'old 2', claims: [] });

  const quotaStorage = createMemoryStorage({ failOnce: true });
  quotaStorage.store.set('ai_toolkit_cache_v1', storage.getItem('ai_toolkit_cache_v1'));
  globalThis.window = { localStorage: quotaStorage };

  const saved = saveCachedFactCheck('new-1', { overallVerdict: 'mixed', summary: 'fresh', claims: [] });
  assert.equal(saved, true);
  assert.equal(getCachedFactCheck('new-1')?.summary, 'fresh');
});
