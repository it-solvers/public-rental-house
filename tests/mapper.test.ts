import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapSupportedPrivateResponse, recruitmentStatus } from '../src/services/api/mappers';
test('maps dedicated public supported endpoint without assuming amounts or guarantee', () => {
  const result=mapSupportedPrivateResponse({totalCount:1,data:[{HOUSE_MANAGE_NO:'123',PBLANC_NO:'456',HOUSE_NM:'예시',BSNS_MBY_NM:'사업자',SUBSCRPT_RCEPT_BGNDE:'2026-01-01',SUBSCRPT_RCEPT_ENDDE:'2026-01-05'}]});
  assert.equal(result.items[0].id,'applyhome:123:456'); assert.equal(result.items[0].operator,'사업자'); assert.equal(result.items[0].guarantee,undefined); assert.equal(result.items[0].deposit,undefined);
});
test('invalid payload fails; missing identity excluded',()=>{assert.throws(()=>mapSupportedPrivateResponse({})); assert.equal(mapSupportedPrivateResponse({data:[{HOUSE_NM:'x'}]}).items.length,0);});
test('status uses inclusive closing date and incomplete dates are unknown',()=>{assert.equal(recruitmentStatus('2026-01-01','2026-01-05','2026-01-05'),'open');assert.equal(recruitmentStatus(undefined,'2026-01-05'),'unknown');});
import { deduplicate } from '../src/services/api/filter';
import { refreshFavorite } from '../src/services/api/refresh';
import type { Housing } from '../src/models/housing';
const base: Housing = {id:'a',source:'청약홈',sourceId:'123:456',category:'supported-private',title:'예시',status:'unknown',officialUrl:'https://example.com/notice',postedAt:'2026-01-01'};
test('cross-source dedup requires strong evidence and preserves different announcements',()=>{
  const dated = {...base, startsAt:'2026-01-02', endsAt:'2026-01-03'};
  const same = {...dated,id:'b',source:'다른기관',sourceId:'other'};
  assert.equal(deduplicate([dated,same]).length,1);
  assert.equal(deduplicate([dated,{...same,postedAt:'2026-01-02'}]).length,2);
  assert.equal(deduplicate([base,{...same,startsAt:undefined,endsAt:undefined}]).length,2);
  assert.equal(deduplicate([{...dated,startsAt:'2026-02-30'},{...same,startsAt:'2026-02-30'}]).length,2);
  assert.equal(deduplicate([base,{...same,officialUrl:undefined}]).length,2);
});
test('favorite refresh requests exact ids and preserves old item on empty response',async()=>{
  const old=globalThis.fetch; let url='';
  globalThis.fetch=async input=>{url=String(input);return new Response(JSON.stringify({data:[]}));};
  try { await assert.rejects(refreshFavorite(base,'key'), /유지/); assert.equal(new URL(url).searchParams.get('cond[HOUSE_MANAGE_NO::EQ]'),'123'); assert.equal(base.title,'예시'); } finally {globalThis.fetch=old;}
});
test('numeric identifiers are rejected to avoid loss of leading zeroes',()=>{
  const result=mapSupportedPrivateResponse({data:[{HOUSE_MANAGE_NO:123,PBLANC_NO:'001',HOUSE_NM:'A'},{HOUSE_MANAGE_NO:'001',PBLANC_NO:1,HOUSE_NM:'B'},{HOUSE_MANAGE_NO:'001',PBLANC_NO:'002',HOUSE_NM:'C'}]});
  assert.equal(result.items.length,1); assert.equal(result.rejectedCount,2); assert.equal(result.items[0].sourceId,'001:002');
});
