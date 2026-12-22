import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchMyHomeComplexes} from '../src/services/api/sources';

test('complex request uses the user-verified operation and region codes', async () => {
  const original = globalThis.fetch;
  let address: URL | undefined;
  globalThis.fetch = async input => {address = new URL(String(input));return new Response('{}');};
  try {
    await fetchMyHomeComplexes('test-key',{brtcCode:'43',signguCode:'750',pageNo:2,numOfRows:10});
    assert.equal(address?.pathname,'/1613000/HWSPR04/rentalHouseGwList');
    assert.deepEqual(Object.fromEntries(address!.searchParams),{brtcCode:'43',signguCode:'750',pageNo:'2',numOfRows:'10',serviceKey:'test-key'});
  } finally {globalThis.fetch=original;}
});
