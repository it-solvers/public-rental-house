import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchMyHomeNotices } from '../src/services/api/sources';

test('MyHome recruitment request preserves the documented filter codes and pagination', async () => {
  const original = globalThis.fetch;
  let requested: URL | undefined;
  globalThis.fetch = async input => {
    requested = new URL(String(input));
    return new Response('{}', { status: 200 });
  };
  try {
    await fetchMyHomeNotices('test-key', {
      pageNo: 2, numOfRows: 20, brtcCode: '43', signguCode: '750',
      suplyTy: '08', lfstsTyAt: 'N', bassMtRntchrgSe: '01',
    });
    assert.equal(requested?.pathname, '/1613000/HWSPR02/rsdtRcritNtcList');
    assert.deepEqual(Object.fromEntries(requested!.searchParams), {
      pageNo: '2', numOfRows: '20', brtcCode: '43', signguCode: '750',
      suplyTy: '08', lfstsTyAt: 'N', bassMtRntchrgSe: '01', serviceKey: 'test-key',
    });
  } finally { globalThis.fetch = original; }
});
