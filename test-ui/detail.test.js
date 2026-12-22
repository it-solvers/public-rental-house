import React from 'react';
import { render } from '@testing-library/react-native';
import { DetailScreen } from '../src/features/screens';
import { palette } from '../src/theme';
const item={id:'x',source:'test',sourceId:'x',category:'public',title:'예시',status:'unknown'};
const props={item,colors:palette(false),favorite:false,onFavorite:()=>{},onLink:()=>{},onShare:()=>{},onBack:()=>{}};
test('shows model values and unknown fields without substituting zero',async()=>{const screen=await render(<DetailScreen {...props} models={[{label:'A형',area:42},{label:'B형',units:0}]}/>);expect(screen.getByText('A형 · 공급 면적 42㎡ · 공급 세대수 미제공')).toBeTruthy();expect(screen.getByText('B형 · 공급 면적 미제공 · 공급 세대수 0세대')).toBeTruthy();});
test('distinguishes loading and error from missing model data',async()=>{const screen=await render(<DetailScreen {...props} modelsLoading/>);expect(screen.getByText('주택형 정보를 불러오는 중입니다.')).toBeTruthy();expect(screen.queryByText('주택형 정보 미제공')).toBeNull();await screen.rerender(<DetailScreen {...props} modelsError="조회 실패"/>);expect(screen.getByText('주택형 조회 오류: 조회 실패')).toBeTruthy();expect(screen.queryByText('주택형 정보 미제공')).toBeNull();});
