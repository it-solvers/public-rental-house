import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { HousingList } from '../src/features/screens';
import { palette } from '../src/theme';

const base={items:[],favorites:[],colors:palette(false),loading:false,onOpen:jest.fn(),onFavorite:jest.fn(),onRefresh:jest.fn()};
test('empty and error states remain distinct', async () => {
  const screen=await render(<HousingList {...base}/>);
  expect(screen.getByText('표시할 공고가 없습니다.')).toBeTruthy();
  await screen.rerender(<HousingList {...base} error="연결 실패"/>);
  expect(screen.getByText('조회 오류: 연결 실패')).toBeTruthy();
  expect(screen.queryByText('표시할 공고가 없습니다.')).toBeNull();
});
test('filters reset and more action invoke provided callbacks', async () => {
  const onFilters=jest.fn(), onMore=jest.fn();
  const screen=await render(<HousingList {...base} filters={{region:'서울'}} onFilters={onFilters} hasMore onMore={onMore}/>);
  await fireEvent.press(screen.getByLabelText('검색 조건 초기화'));
  await fireEvent.press(screen.getByLabelText('더 보기'));
  expect(onFilters).toHaveBeenCalledWith({});
  expect(onMore).toHaveBeenCalledTimes(1);
});

test('cache notice remains separate from error and permits empty result', async () => {
  const screen=await render(<HousingList {...base} notice="기기 캐시"/>);
  expect(screen.getByText('조회 안내: 기기 캐시')).toBeTruthy();
  expect(screen.getByText('표시할 공고가 없습니다.')).toBeTruthy();
  expect(screen.queryByText('조회 오류: 기기 캐시')).toBeNull();
});
