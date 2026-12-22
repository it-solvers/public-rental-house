import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapMyHomeNoticeResponse} from '../src/services/api/myhomeNotice';
import {refreshFavorite} from '../src/services/api/refresh';
const row = {pblancId:'21605',houseSn:0,pblancNm:'고령자 매입임대 모집',sttusNm:'일반공고',suplyTyNm:'매입임대',houseTyNm:'다가구주택',brtcNm:'서울특별시',signguNm:'은평구',beginDe:'20261221',endDe:'20261223',sumSuplyCo:90};
const envelope = (item:unknown[]) => ({response:{header:{resultCode:'00'},body:{totalCount:String(item.length),numOfRows:'20',pageNo:'1',item}}});
test('MyHome favorite refresh matches the exact district, retains id and updates changed dates',async()=>{
 const original=globalThis.fetch;
 const saved=mapMyHomeNoticeResponse(envelope([row])).items[0];
 try {
  globalThis.fetch=async input=>{const url=new URL(String(input));assert.equal(url.searchParams.get('brtcCode'),'11');assert.equal(url.searchParams.get('signguCode'),'380');return new Response(JSON.stringify(envelope([{...row,signguNm:'강동구'},{...row,endDe:'20261225'}])));};
  const updated=await refreshFavorite(saved,'mock-key'); assert.equal(updated.id,saved.id); assert.equal(updated.endsAt,'2026-12-25');
  globalThis.fetch=async()=>new Response(JSON.stringify(envelope([])));
  await assert.rejects(refreshFavorite(saved,'mock-key'),/기존 관심 공고/);
 } finally {globalThis.fetch=original;}
});
