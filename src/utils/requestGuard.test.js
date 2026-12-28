import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RATE_LIMIT_MESSAGE,
  buildRequestError,
  createRequestGuard,
  normalizeBaseUrl,
  normalizeEndpointKey,
  parseRetryAfterMs,
} from './requestGuard.js';

test('normalizeBaseUrl strips trailing slashes and whitespace', () => {
  assert.equal(normalizeBaseUrl('https://api.example.com/// '), 'https://api.example.com');
  assert.equal(normalizeBaseUrl('', 'http://localhost:8000'), 'http://localhost:8000');
});

test('normalizeEndpointKey collapses duplicate slashes and strips origin/query', () => {
  assert.equal(
    normalizeEndpointKey('https://api.example.com//posts/api/v1/getallposts?limit=10'),
    '/posts/api/v1/getallposts'
  );
  assert.equal(normalizeEndpointKey('users/api/v1/getcurrentuser'), '/users/api/v1/getcurrentuser');
});

test('deduplicates concurrent in-flight requests and caches successful responses for TTL', async () => {
  let time = 1000;
  let calls = 0;
  const guard = createRequestGuard({ now: () => time, defaultTtlMs: 30000 });

  const fetcher = () =>
    new Promise((resolve) => {
      calls += 1;
      setTimeout(() => resolve({ success: true, data: [calls] }), 15);
    });

  const [a, b, c] = await Promise.all([
    guard.run('posts:getallposts', fetcher),
    guard.run('posts:getallposts', fetcher),
    guard.run('posts:getallposts', fetcher),
  ]);

  assert.equal(calls, 1);
  assert.deepEqual(a, b);
  assert.deepEqual(b, c);

  time += 10000;
  const cached = await guard.run('posts:getallposts', fetcher);
  assert.equal(calls, 1);
  assert.deepEqual(cached, { success: true, data: [1] });

  time += 25000;
  await guard.run('posts:getallposts', fetcher);
  assert.equal(calls, 2);
});

test('invalidates cache explicitly after mutations', async () => {
  let calls = 0;
  const guard = createRequestGuard({ defaultTtlMs: 30000 });
  const fetcher = async () => {
    calls += 1;
    return { success: true, data: calls };
  };

  await guard.run('posts:getallposts', fetcher);
  assert.equal(calls, 1);

  guard.invalidate('posts:getallposts');
  const fresh = await guard.run('posts:getallposts', fetcher);
  assert.equal(calls, 2);
  assert.equal(fresh.data, 2);
});

test('enforces 429 cooldown circuit breaker and respects Retry-After header', async () => {
  let time = 0;
  let calls = 0;
  const guard = createRequestGuard({ now: () => time, defaultCooldownMs: 15000 });

  assert.equal(parseRetryAfterMs('20', 15000), 20000);
  assert.equal(parseRetryAfterMs('', 15000), 15000);

  const errRes = buildRequestError({
    response: { status: 429, headers: { 'retry-after': '12' } },
  });
  assert.equal(errRes.rateLimited, true);
  assert.equal(errRes.retryAfterMs, 12000);
  assert.equal(errRes.message, RATE_LIMIT_MESSAGE);

  const first = await guard.run('posts:getallposts', async () => {
    calls += 1;
    return errRes;
  });
  assert.equal(first.status, 429);
  assert.equal(calls, 1);

  time += 5000;
  const blocked = await guard.run('posts:getallposts', async () => {
    calls += 1;
    return { success: true, data: [] };
  });
  assert.equal(blocked.rateLimited, true);
  assert.equal(calls, 1);

  time += 8000;
  const recovered = await guard.run('posts:getallposts', async () => {
    calls += 1;
    return { success: true, data: ['ok'] };
  });
  assert.equal(recovered.success, true);
  assert.equal(calls, 2);
});

test('does not cache failed responses or network errors', async () => {
  let calls = 0;
  const guard = createRequestGuard({ defaultTtlMs: 30000 });

  const fail = await guard.run('users:getcurrentuser', async () => {
    calls += 1;
    return buildRequestError({ response: { status: 401 } }, 'Unauthorized');
  });
  assert.equal(fail.success, false);
  assert.equal(fail.status, 401);

  const retry = await guard.run('users:getcurrentuser', async () => {
    calls += 1;
    return { success: true, data: { _id: '1' } };
  });
  assert.equal(calls, 2);
  assert.equal(retry.success, true);
});
