import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHousingRepository } from '../src/services/api/repository-core';
import type { HousingPage } from '../src/models/housing';
function fixture() {
  let time=0, calls=0, fail=false;
  const cache=new Map<string,{value:HousingPage; expires:number}>();
  const repo=createHousingRepository({
    async read(k) {const x=cache.get(k); return x && x.expires>time ? x.value : undefined;},
    async write(k,value,ttl) {cache.set(k,{value,expires:time+ttl});},
    async fetch(_key,page) {calls++; if(fail) throw new Error('network'); return {data:Array.from({length:20},(_,i)=>i===0?{}:{HOUSE_MANAGE_NO:`${page}-${i}`,PBLANC_NO:'1',HOUSE_NM:'테스트'})};},
    now:()=>new Date(time),
  });
  return {repo,calls:()=>calls,advance:(ms:number)=>{time+=ms;},fail:()=>{fail=true;}};
}
test('cache hit, forced refresh, expiration and next page are independent',async()=>{
  const f=fixture(); const page=await f.repo('supported-private',1,false,'key');
  assert.equal(page.items.length,19); assert.equal(page.hasMore,true); assert.equal(page.errors.length,1);
  const cached=await f.repo('supported-private',1,false,'key'); assert.equal(f.calls(),1); assert.equal(cached.errors.length,1); assert.match(cached.notices?.[0] ?? '', /캐시/);
  await f.repo('supported-private',1,true,'key'); assert.equal(f.calls(),2);
  await f.repo('supported-private',2,false,'key'); assert.equal(f.calls(),3);
  f.advance(300001); await f.repo('supported-private',1,false,'key'); assert.equal(f.calls(),4);
});
test('network failure remains an error instead of an empty list',async()=>{
  const f=fixture(); f.fail(); await assert.rejects(f.repo('supported-private',1,false,'key'),/network/);
});
test('MyHome uses region-specific cache keys and actual response pagination',async()=>{
  let calls=0;
  const saved=new Map<string,HousingPage>();
  const repo=createHousingRepository({
    async read(key){return saved.get(key);}, async write(key,value){saved.set(key,value);},
    async fetch(){throw new Error('unexpected Applyhome call');},
    async fetchPublic(key,params){
      calls++;assert.equal(key,'notice-key');assert.equal(params.numOfRows,20);
      return {response:{header:{resultCode:'00'},body:{totalCount:'16',pageNo:String(params.pageNo),numOfRows:'10',item:[{pblancId:'21605',houseSn:0,pblancNm:'공고',suplyTyNm:'매입임대',brtcNm:'서울특별시',signguNm:'은평구'},{pblancId:'21606',pblancNm:'민간',suplyTyNm:'공공지원민간임대'}]}}};
    },now:()=>new Date(0),
  });
  const page=await repo('public',1,false,'notice-key',{brtcCode:'11',signguCode:'380'});
  assert.equal(page.items.length,1); assert.equal(page.hasMore,true);
  await repo('public',1,false,'notice-key',{signguCode:'380',brtcCode:'11'});assert.equal(calls,1);
  await repo('public',1,false,'notice-key',{brtcCode:'11',signguCode:'740'});assert.equal(calls,2);
  assert.equal((await repo('public',2,false,'notice-key',{brtcCode:'11'})).hasMore,false);
});
