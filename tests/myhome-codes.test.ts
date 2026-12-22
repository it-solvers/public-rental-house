import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  myHomeProvinces, getMyHomeDistricts, findMyHomeSupplyCodes,
  myHomeHousingTypes, myHomeMonthlyRentBands, myHomeLeaseFlags,
} from '../src/constants/myhomeCodes';

test('MyHome official regions use province-scoped district codes', () => {
  assert.equal(myHomeProvinces.length, 16);
  assert.equal(myHomeProvinces.flatMap(p => p.districts).length, 256);
  assert.deepEqual(getMyHomeDistricts('11').find(d => d.code === '110'), {code:'110', label:'종로구'});
  assert.deepEqual(getMyHomeDistricts('52').find(d => d.code === '111'), {code:'111', label:'전주시 완산구'});
  assert.deepEqual(getMyHomeDistricts('unknown'), []);
  for (const province of myHomeProvinces) {
    assert.equal(new Set(province.districts.map(d => d.code)).size, province.districts.length);
  }
});

test('MyHome code options preserve leading zeros and duplicate official labels', () => {
  assert.deepEqual(findMyHomeSupplyCodes('매입임대'), ['04','09']);
  assert.deepEqual(findMyHomeSupplyCodes('공공지원민간임대'), ['11']);
  assert.deepEqual(findMyHomeSupplyCodes('미확인'), []);
  assert.equal(myHomeHousingTypes[0].code, '11');
  assert.equal(myHomeMonthlyRentBands[0].code, '01');
  assert.deepEqual(myHomeLeaseFlags.map(o => o.code), ['N','Y']);
});
