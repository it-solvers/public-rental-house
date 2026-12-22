import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {Housing} from '../src/models/housing';
import {refreshFavorites} from '../src/features/favorites/refreshFavorites';
const record=(id:string):Housing=>({id,source:'청약홈',sourceId:id,category:'supported-private',title:id,status:'unknown'});
test('refresh preserves failures and does not re-add removed favorites', async () => {
  const one=record('one'), two=record('two'), removed=record('removed'); let saved=[one,two];
  const outcome=await refreshFavorites([one,two,removed],async item=>{if(item.id==='two')throw new Error('network');return {...item,title:'new'};},async item=>{if(!saved.some(old=>old.id===item.id)) return false;saved=saved.map(old=>old.id===item.id?item:old);return true;});
  assert.deepEqual(outcome,{refreshed:1,failed:1});
  assert.equal(saved[0].title,'new'); assert.equal(saved[1].title,'two'); assert.equal(saved.length,2);
});
