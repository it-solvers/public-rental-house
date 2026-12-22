import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapMyHomeComplexResponse } from '../src/services/api/myhomeComplex';
import { deduplicate } from '../src/services/api/filter';
import { ApiError } from '../src/services/api/client';

// Representative rows from the actual portal response shared by the user.
const base = {
  hsmpSn: 31870122, insttNm: 'LH충북', brtcCode: '43', brtcNm: '충청북도',
  signguCode: '750', signguNm: '진천군', hsmpNm: '충청북도 진천군',
  rnAdres: '충청북도 진천군 덕산읍 덕금로 729-2', pnu: '4375025332100050009',
  competDe: '', hshldCo: 19, suplyTyNm: '매입임대', styleNm: '23',
  suplyPrvuseAr: 23.92, suplyCmnuseAr: 8.4569, houseTyNm: '다가구주택',
  heatMthdDetailNm: '', buldStleNm: '', elvtrInstlAtNm: '', parkngCo: 0,
  bassRentGtn: 9225000, bassMtRntchrg: 160140, bassCnvrsGtnLmt: 0,
};
const envelope = (item: unknown[], totalCount = '48', pageNo = '1') => ({
  response: { header: { resultCode: '00', resultMsg: 'NORMAL SERVICE' }, body: { totalCount, numOfRows: '10', pageNo, item } },
});

test('actual complex response maps rental conditions separately from recruitment dates and counts', () => {
  const result = mapMyHomeComplexResponse(envelope([base]));
  assert.equal(result.total, 48);
  assert.equal(result.page, 1);
  assert.equal(result.pageSize, 10);
  const item = result.items[0];
  assert.equal(item.kind, 'complex');
  assert.equal(item.complexId, '31870122');
  assert.equal(item.provider, 'LH충북');
  assert.equal(item.regionCode, '43');
  assert.equal(item.districtCode, '750');
  assert.equal(item.houseStyle, '23');
  assert.equal(item.houseForm, '다가구주택');
  assert.equal(item.area, 23.92);
  assert.equal(item.commonArea, 8.4569);
  assert.equal(item.deposit, 9225000);
  assert.equal(item.monthlyRent, 160140);
  assert.equal(item.conversionDepositLimit, 0);
  assert.equal(item.complexHouseholds, 19);
  assert.equal(item.units, undefined);
  assert.equal(item.status, 'unknown');
  assert.equal(item.startsAt, undefined);
  assert.equal(item.endsAt, undefined);
  assert.equal(item.guarantee, undefined);
});

test('rows sharing complex and style survive when common area or supply type differs', () => {
  const rows = [base, { ...base, suplyCmnuseAr: 8.5341 }, { ...base, suplyTyNm: '국민임대' }];
  const { items } = mapMyHomeComplexResponse(envelope(rows));
  assert.equal(new Set(items.map(item => item.id)).size, 3);
  assert.equal(deduplicate(items).length, 3);
  assert.deepEqual(mapMyHomeComplexResponse(envelope([...rows].reverse())).items.map(item => item.id).reverse(), items.map(item => item.id));
});

test('malformed identity, unknown amounts and invalid envelopes are handled explicitly', () => {
  const result = mapMyHomeComplexResponse(envelope([{}, { ...base, bassRentGtn: '', bassMtRntchrg: -1, hshldCo: null }]));
  assert.equal(result.rawCount, 2);
  assert.equal(result.rejectedCount, 1);
  assert.equal(result.items[0].deposit, undefined);
  assert.equal(result.items[0].monthlyRent, undefined);
  assert.equal(result.items[0].complexHouseholds, undefined);
  assert.deepEqual(mapMyHomeComplexResponse(envelope([], '0')).items, []);
  assert.throws(() => mapMyHomeComplexResponse(envelope([], 'bad')), /형식/);
  const invalidPageSize = envelope([]);
  invalidPageSize.response.body.numOfRows = '0';
  assert.throws(() => mapMyHomeComplexResponse(invalidPageSize), /형식/);
  assert.throws(() => mapMyHomeComplexResponse({ response: { header: { resultCode: '30' } } }), (error: unknown) => error instanceof ApiError && error.kind === 'key');
});
