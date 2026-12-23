import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { HousingList, DetailScreen } from '../src/features/screens';
import { palette } from '../src/theme';

const colors = palette(false);
const item={id:'notice-21605-eunpyeong',source:'마이홈',sourceId:'21605-eunpyeong',kind:'notice',category:'public',title:'고령자 매입임대주택 예비입주자 모집공고',region:'서울특별시',district:'은평구',type:'매입임대',houseForm:'다가구주택',sourceStatus:'일반공고',previousNoticeId:'21600',units:90,status:'open',startsAt:'2026-12-21',endsAt:'2026-12-23'};
const base={items:[item],favorites:[],colors,loading:false,onOpen:jest.fn(),onFavorite:jest.fn(),onRefresh:jest.fn(),onNoticeQueryChange:jest.fn(),onNoticeSearch:jest.fn()};

test('notice API filters use regional codes, reset incompatible district, and search explicitly',async()=>{
  const screen=await render(<HousingList {...base} noticeQuery={{brtcCode:'43',signguCode:'750'}}/>);
  await fireEvent.press(screen.getByLabelText('광역시도'));
  await fireEvent.press(screen.getByLabelText('서울특별시'));
  expect(base.onNoticeQueryChange).toHaveBeenCalledWith({brtcCode:'11',signguCode:undefined});
  await screen.rerender(<HousingList {...base} noticeQuery={{brtcCode:'11'}}/>);
  await fireEvent.press(screen.getByLabelText('시군구 코드'));
  await fireEvent.press(screen.getByLabelText('은평구'));
  expect(base.onNoticeQueryChange).toHaveBeenCalledWith({brtcCode:'11',signguCode:'380'});
  await fireEvent.press(screen.getByLabelText('공급유형'));
  await fireEvent.press(screen.getByLabelText('매입임대 (04)'));
  expect(base.onNoticeQueryChange).toHaveBeenCalledWith({brtcCode:'11',suplyTy:'04'});
  expect(base.onNoticeSearch).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('공고 조회'));
  expect(base.onNoticeSearch).toHaveBeenCalledTimes(1);
});

test('notice displays region without address and omits unprovided prices',async()=>{
  const screen=await render(<HousingList {...base}/>);
  expect(screen.getByText('서울특별시 은평구')).toBeTruthy();
  expect(screen.getByText('주택 형태 다가구주택')).toBeTruthy();
  expect(screen.getByText('공고 상태 일반공고')).toBeTruthy();
  expect(screen.getByText('보증금 정보 미제공 / 월 정보 미제공')).toBeTruthy();
  const detail=await render(<DetailScreen item={item} colors={colors} favorite={false} onFavorite={()=>{}} onLink={()=>{}} onShare={()=>{}} onBack={()=>{}}/>);
  expect(detail.getByLabelText('소재지: 서울특별시 은평구')).toBeTruthy();
  expect(detail.getByLabelText('공급 세대수: 90')).toBeTruthy();
  expect(detail.getByLabelText('이전 공고번호: 21600')).toBeTruthy();
});

test('housing form picker selects the filter and can clear it',async()=>{
  const onFilters=jest.fn();
  const screen=await render(<HousingList {...base} filters={{}} onFilters={onFilters}/>);
  await fireEvent.press(screen.getByLabelText('주택유형'));
  await fireEvent.press(screen.getByLabelText('아파트'));
  expect(onFilters).toHaveBeenCalledWith({houseForm:'아파트'});
  await screen.rerender(<HousingList {...base} filters={{houseForm:'아파트'}} onFilters={onFilters}/>);
  await fireEvent.press(screen.getByLabelText('주택유형'));
  await fireEvent.press(screen.getByLabelText('전체'));
  expect(onFilters).toHaveBeenCalledWith({houseForm:undefined});
});
