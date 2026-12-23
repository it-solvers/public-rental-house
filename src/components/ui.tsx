import React from 'react';
import { Pressable, Text, View, TextInput } from 'react-native';
import type { Colors } from '../theme';
import type { Housing } from '../models/housing';

export function Button({ label, onPress, colors }: {label:string; onPress:()=>void; colors:Colors}) { return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{minHeight:52, paddingHorizontal:18, justifyContent:'center', alignItems:'center', borderWidth:1, borderColor:colors.border, backgroundColor:colors.card, borderRadius:6, marginVertical:8}}><Text style={{color:colors.text, fontSize:16, fontWeight:'700'}}>{label}</Text></Pressable>; }
export function Field({ label, value, onChange, onBlur, colors, numeric=false }: {label:string; value:string; onChange:(v:string)=>void; onBlur?:()=>void; colors:Colors; numeric?:boolean}) { return <View style={{marginVertical:10}}><Text style={{color:colors.muted, fontSize:13, fontWeight:'600', marginBottom:8}}>{label}</Text><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} onBlur={onBlur} keyboardType={numeric?'numeric':'default'} style={{color:colors.text, backgroundColor:colors.soft, borderColor:colors.border, borderWidth:0, borderRadius:6, padding:16, minHeight:52,fontSize:16}} /></View>; }
export const money = (n?:number) => n == null ? '정보 미제공' : `${n.toLocaleString()}원`;
export function Card({item, favorite, onOpen, onFavorite, colors}:{item:Housing; favorite:boolean; onOpen:()=>void; onFavorite:()=>void; colors:Colors}) {
  const isComplex = item.kind === 'complex';
  const textStyle = {fontSize:14,lineHeight:23,color:colors.muted};
  return <View style={{backgroundColor:colors.card,paddingVertical:24,borderBottomWidth:1,borderColor:colors.border}}>
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.title} ${isComplex?'단지정보 ':' '}상세 보기`.replace(/ +/g,' ')} onPress={onOpen}>
      <View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:10}}><Text style={{fontSize:12,fontWeight:'700',color:!isComplex&&item.status==='open'?colors.danger:colors.muted}}>{isComplex?'단지정보':({open:'모집중',closed:'마감',upcoming:'접수예정',unknown:'확인필요'})[item.status]}</Text><Text style={{fontSize:12,color:colors.muted}}>{item.category==='public'?'공공임대':'공공지원 민간임대'}</Text></View><Text style={{fontSize:19,lineHeight:29,fontWeight:'700',color:colors.text}}>{item.title}</Text>
      <Text style={{fontSize:13,lineHeight:21,color:colors.muted,marginTop:8}}>{isComplex?'단지정보':item.category==='public'?'공공임대':'공공지원 민간임대'} · {item.provider || '공급기관 미제공'} · {item.type || '유형 미제공'}</Text>
      <Text style={{...textStyle,marginTop:6}}>{item.address || [item.region,item.district].filter(Boolean).join(' ') || '주소 미제공'}</Text>
      {!isComplex && item.houseForm && <Text style={textStyle}>주택 형태 {item.houseForm}</Text>}
      {!isComplex && item.sourceStatus && <Text style={{...textStyle,color:colors.danger}}>공고 상태 {item.sourceStatus}</Text>}
      {!isComplex && item.previousNoticeId && <Text style={textStyle}>이전 공고번호 {item.previousNoticeId}</Text>}
      {isComplex && <Text style={textStyle}>주택형 {item.houseStyle || '미제공'} · 전용면적 {item.area == null ? '미제공' : `${item.area}㎡`}</Text>}
      <Text style={textStyle}>{isComplex?'기본 보증금':'보증금'} {money(item.deposit)} / {isComplex?'기본 월 임대료':'월'} {money(item.monthlyRent)}</Text>
      {isComplex ? <Text style={textStyle}>세대수 (단지정보) {item.complexHouseholds == null ? '미제공' : `${item.complexHouseholds}세대`}</Text> : <Text style={textStyle}>접수 {item.startsAt || '미제공'} ~ {item.endsAt || '미제공'} · <Text style={{color:item.status==='open'?colors.danger:colors.muted,fontWeight:'700'}}>{({open:'접수 중',closed:'마감',upcoming:'접수 예정',unknown:'확인 필요'})[item.status]}</Text></Text>}
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.title} ${favorite?'관심 해제':'관심 등록'}`} accessibilityState={{selected:favorite}} onPress={onFavorite} style={{minHeight:44,alignSelf:'flex-end',flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:10,marginTop:8}}><Text style={{fontSize:22,color:favorite?colors.danger:colors.muted}}>{favorite?'♥':'♡'}</Text><Text style={{fontSize:13,color:colors.muted}}>{favorite?'관심 해제':'관심 등록'}</Text></Pressable>
  </View>;
}
