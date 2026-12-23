import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ComplexScreen, DetailScreen } from '../src/features/screens';
import { palette } from '../src/theme';

const item = {
  id:'complex-1', source:'마이홈', sourceId:'1234:14', category:'public', kind:'complex',
  title:'진천문백1단지', status:'unknown', type:'매입임대', provider:'LH충북',
  houseStyle:'14', houseForm:'다가구주택', area:14.88, commonArea:5.2594,
  complexHouseholds:19, deposit:2000000, monthlyRent:88320, conversionDepositLimit:0,
};
const colors = palette(false);
const base = {items:[item],favorites:[],colors,loading:false,onOpen:jest.fn(),onFavorite:jest.fn(),onRefresh:jest.fn(),onRegionChange:jest.fn(),onDistrictChange:jest.fn(),onSearch:jest.fn(),onMore:jest.fn(),hasMore:true};

test('selects valid official region and district codes and runs search',async()=>{
  const screen=await render(<ComplexScreen {...base} regionCode="" districtCode=""/>);
  expect(screen.queryByText('조회')).toBeNull();
  await fireEvent.press(screen.getByLabelText('광역시도'));
  await fireEvent.press(screen.getByLabelText('충청북도'));
  expect(base.onRegionChange).toHaveBeenCalledWith('43');
  await screen.rerender(<ComplexScreen {...base} regionCode="43" districtCode=""/>);
  await fireEvent.press(screen.getByLabelText('시군구'));
  await fireEvent.press(screen.getByLabelText('진천군'));
  expect(base.onDistrictChange).toHaveBeenCalledWith('750');
  await screen.rerender(<ComplexScreen {...base} regionCode="43" districtCode="750"/>);
  await fireEvent.press(screen.getByLabelText('조회'));
  expect(base.onSearch).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByLabelText('더 보기'));
  expect(base.onMore).toHaveBeenCalledTimes(1);
});

test('complex list and detail represent rental conditions without notice schedule',async()=>{
  const screen=await render(<ComplexScreen {...base} regionCode="43" districtCode="750"/>);
  expect(screen.getByText('주택형 14 · 전용면적 14.88㎡')).toBeTruthy();
  expect(screen.getByText('세대수 (단지정보) 19세대')).toBeTruthy();
  expect(screen.queryByText(/접수 .*~ /)).toBeNull();
  await fireEvent.press(screen.getByLabelText('진천문백1단지 단지정보 상세 보기'));
  expect(base.onOpen).toHaveBeenCalledWith(item);
  const detail=await render(<DetailScreen item={item} colors={colors} favorite={false} onBack={()=>{}} onFavorite={()=>{}} onLink={()=>{}} onShare={()=>{}} modelsError="조회 실패"/>);
  expect(detail.getByLabelText('전용면적: 14.88㎡')).toBeTruthy();
  expect(detail.getByLabelText('공용면적: 5.2594㎡')).toBeTruthy();
  expect(detail.getByLabelText('세대수 (단지정보): 19')).toBeTruthy();
  expect(detail.getByLabelText('보증금 전환 한도: 0원')).toBeTruthy();
  expect(detail.queryByText(/접수 시작/)).toBeNull();
  expect(detail.queryByText(/공급 세대수/)).toBeNull();
  expect(detail.queryByText(/주택형 조회 오류/)).toBeNull();
});
