import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deduplicate, filterHousing } from '../src/services/api/filter';
import { requestJson, ApiError } from '../src/services/api/client';
import type { Housing } from '../src/models/housing';
const house: Housing = { id: 'one', source: 'a', sourceId: '1', category: 'public', title: '행복주택', status: 'unknown', deposit: 0 };
test('unknown prices are excluded from bounded filters while zero remains valid', () => {
  assert.deepEqual(filterHousing([house, { ...house, id: 'two', deposit: undefined }], { maxDeposit: 0 }), [house]);
});
test('only identical source and source identifier are merged', () => {
  assert.equal(deduplicate([house, house, { ...house, id: 'other', source: 'b' }]).length, 2);
});
test('missing API key yields a clear error without a network call', async () => {
  await assert.rejects(requestJson('https://example.invalid', {}, ''), (error: unknown) => error instanceof ApiError && error.kind === 'key');
});

test('concurrent identical requests are deduplicated and encode decoded service keys', async () => {
  const original = globalThis.fetch;
  let count = 0;
  let requested = '';
  globalThis.fetch = async (input) => { count++; requested = String(input); await new Promise(resolve => setTimeout(resolve, 5)); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
  try {
    const [first, second] = await Promise.all([requestJson('https://example.invalid', { page: 1 }, 'a+b/='), requestJson('https://example.invalid', { page: 1 }, 'a+b/=')]);
    assert.deepEqual(first, second);
    assert.equal(count, 1);
    assert.equal(new URL(requested).searchParams.get('serviceKey'), 'a+b/=');
  } finally { globalThis.fetch = original; }
});

test('rate limits and malformed JSON are reported as failures', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response('', { status: 429 });
    await assert.rejects(requestJson('https://example.invalid', {}, 'key'), (e: unknown) => e instanceof ApiError && e.kind === 'quota');
    globalThis.fetch = async () => new Response('not json', { status: 200 });
    await assert.rejects(requestJson('https://example.invalid', {}, 'key'), (e: unknown) => e instanceof ApiError && e.kind === 'response');
  } finally { globalThis.fetch = original; }
});

test('HTTP 200 gateway result codes distinguish quota, key, and server errors', async () => {
  const original = globalThis.fetch;
  try {
    for (const [code,kind] of [['22','quota'],['23','quota'],['30','key'],['20','key'],['99','response']] as const) {
      globalThis.fetch=async()=>new Response(JSON.stringify({response:{header:{resultCode:code,resultMsg:'error'}}}),{status:200});
      await assert.rejects(requestJson('https://example.invalid',{},'key'), (e:unknown)=>e instanceof ApiError && e.kind===kind);
    }
    globalThis.fetch=async()=>new Response(JSON.stringify({response:{header:{resultCode:'00'},body:{}}}),{status:200});
    await assert.doesNotReject(requestJson('https://example.invalid',{},'key'));
  } finally { globalThis.fetch=original; }
});

test('housing-form filtering excludes unknown forms', () => {
  const apartment = { ...house, houseForm: '아파트' };
  assert.deepEqual(filterHousing([apartment, house], { houseForm: '아파트' }), [apartment]);
});
