import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { getHousingPage } from '../src/services/api/repository';
import * as storage from '../src/services/storage';
import { useHousingApp } from '../src/hooks/useHousingApp';

jest.mock('../src/services/api/repository',()=>({getHousingPage:jest.fn()}));
jest.mock('../src/services/storage',()=>({getSettings:jest.fn(),getFavorites:jest.fn(),getRecent:jest.fn(),saveFavorite:jest.fn(),deleteFavorite:jest.fn()}));
const page={items:[],page:1,hasMore:false,fetchedAt:'2026-01-01',errors:[]};
const item={id:'one',source:'test',sourceId:'1',title:'주택',category:'public',status:'unknown'};
let saved;
beforeEach(()=>{jest.clearAllMocks(); saved=[]; storage.getSettings.mockResolvedValue({region:'',housingTypes:[],theme:'system'}); storage.getRecent.mockResolvedValue([]); storage.getFavorites.mockImplementation(async()=>[...saved]); storage.saveFavorite.mockImplementation(async x=>{saved.push(x)}); storage.deleteFavorite.mockImplementation(async id=>{saved=saved.filter(x=>x.id!==id)}); getHousingPage.mockResolvedValue(page);});
test('StrictMode initial requests settle',async()=>{const {result}=await renderHook(()=>useHousingApp(),{wrapper:({children})=><React.StrictMode>{children}</React.StrictMode>}); await waitFor(()=>expect(result.current.loading).toBe(false)); expect(result.current.pages.public.page).toBe(1);});
test('refresh during pending load runs a subsequent forced request',async()=>{let finish; const pending=new Promise(resolve=>{finish=resolve}); getHousingPage.mockImplementation((category,p,force)=>category==='public'&&!force?pending:Promise.resolve(page)); const {result}=await renderHook(()=>useHousingApp()); let refreshing; await act(async()=>{refreshing=result.current.refreshCategory('public');}); expect(getHousingPage.mock.calls.filter(c=>c[0]==='public')).toHaveLength(1); await act(async()=>{finish(page);await refreshing;}); expect(getHousingPage.mock.calls.filter(c=>c[0]==='public')).toEqual([['public',1,false],['public',1,true]]);});
test('two rapid favorite toggles leave no favorite',async()=>{const {result}=await renderHook(()=>useHousingApp()); await waitFor(()=>expect(result.current.loading).toBe(false)); await act(async()=>{await Promise.all([result.current.toggle(item),result.current.toggle(item)]);}); expect(saved).toEqual([]); expect(result.current.favorites).toEqual([]);});
test('concurrent refreshes during pending initial load coalesce to one forced request',async()=>{
  let finish; const pending=new Promise(resolve=>{finish=resolve});
  getHousingPage.mockImplementation((category,p,force)=>category==='public'&&!force?pending:Promise.resolve(page));
  const {result}=await renderHook(()=>useHousingApp()); let refreshes;
  await act(async()=>{refreshes=[result.current.refreshCategory('public'),result.current.refreshCategory('public'),result.current.refreshCategory('public')];});
  await act(async()=>{finish(page);await Promise.all(refreshes);});
  expect(getHousingPage.mock.calls.filter(c=>c[0]==='public')).toEqual([['public',1,false],['public',1,true]]);
});
