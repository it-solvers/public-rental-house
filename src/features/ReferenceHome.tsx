import React, { useState } from 'react';
import { Alert, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ListProps } from './screens';
import type { Housing, HousingCategory } from '../models/housing';

const reference = require('../../assets/home-reference.png');
// Display only the artwork inside the supplied screenshot; text and controls remain native.
export function ReferenceArtwork({x,y,w,h,width,label}:{x:number;y:number;w:number;h:number;width:number;label:string}) {
  const scale=width/w;
  return <View accessible accessibilityLabel={label} style={{width,height:h*scale,overflow:'hidden'}}><Image source={reference} accessibilityIgnoresInvertColors style={{position:'absolute',width:1080*scale,height:5488*scale,left:-x*scale,top:-y*scale}} resizeMode="stretch"/></View>;
}
type Props=ListProps & {region:string; fetchedAt?:string; onCategory:(c:HousingCategory)=>void; onRegion:()=>void; recent:Housing[]};
const guideLabels=['신청 방법','지도로보기','자격조건','평면구조','채팅'];
const editorial=[
  ['월세 없이 20년! 중장년 혼자 살아도 유리합니다. 방 3개 ...','조회수 26276회 · 2일 전',60,3135],
  ['지하철역 도보 3분! 원룸부터 투룸까지, 1순위 확인하고 ...','조회수 6330회 · 3일 전',552,3135],
  ['혼자 살아도 가능합니다. 서울 방배역 옆 집이 보증금...','조회수 16294회 · 4일 전',60,3658],
  ['혼자 사는 중장년도 신청 가능! 방 3개 34평 아파트 ...','조회수 18740회 · 5일 전',552,3658],
] as const;
export function ReferenceHome(p:Props) {
  const {width:windowWidth}=useWindowDimensions();
  const width=Math.min(windowWidth,600);
  const u=width/1080;
  const [guide,setGuide]=useState<string>();
  const latest=[...p.items].sort((a,b)=>(b.postedAt||'').localeCompare(a.postedAt||'')).slice(0,5);
  const open=p.items.filter(i=>i.status==='open').slice(0,4);
  const sectionTitle=(text:string)=><Text accessibilityRole="header" style={[s.heading,{fontSize:48*u,marginBottom:50*u}]}>{text}</Text>;
  const more=(label:string,action:()=>void)=><Pressable accessibilityRole="button" onPress={action} style={[s.more,{height:136*u,marginTop:65*u,borderRadius:16*u}]}><Text style={{fontSize:42*u,fontWeight:'700',color:'#262828'}}>{label}  &gt;</Text></Pressable>;
  const rows=(items:Housing[],bold=false)=><View>{items.map(item=><Pressable accessibilityRole="button" key={item.id} onPress={()=>p.onOpen(item)} style={{flexDirection:'row',alignItems:'center',gap:26*u,minHeight:Math.max(44,114*u)}}><Text style={{fontSize:32*u,color:'#df0000',fontWeight:'700'}}>{({open:'모집중',upcoming:'접수예정',closed:'마감',unknown:'확인필요'})[item.status]}</Text><Text numberOfLines={1} style={{flex:1,fontSize:42*u,color:'#222',fontWeight:bold?'700':'400'}}>{item.title}</Text></Pressable>)}{!items.length&&<Text style={[s.muted,{fontSize:34*u,paddingVertical:40*u}]}>{p.loading?'공고를 불러오는 중입니다.':'표시할 공고가 없습니다.'}</Text>}</View>;
  return <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:'#fff'}}><ScrollView refreshControl={<RefreshControl refreshing={p.loading} onRefresh={p.onRefresh}/>} style={{backgroundColor:'#f8f8f8'}} contentContainerStyle={{width,alignSelf:'center'}}>
    <ReferenceArtwork x={0} y={0} w={1080} h={174} width={width} label="휴대폰안심 광고 이미지"/>
    <View style={[s.searchRow,{paddingHorizontal:36*u,paddingVertical:32*u,gap:25*u}]}>
      <Pressable accessibilityRole="button" accessibilityLabel="임대주택 알리미 공고 검색" onPress={()=>p.onCategory('public')} style={[s.search,{height:120*u,borderRadius:16*u,paddingHorizontal:30*u,gap:45*u}]}><Text style={{fontSize:64*u,color:'#111'}}>⌕</Text><Text numberOfLines={1} style={{fontSize:42*u,color:'#898c9c',flex:1}}>임대주택 알리미 공고 검색</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="알림 안내" onPress={()=>Alert.alert('알림','공고의 접수 일정은 상세 화면에서 확인하세요.')}><ReferenceArtwork x={865} y={225} w={75} h={82} width={65*u} label="알림"/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="설정" onPress={p.onRegion}><Text style={{fontSize:70*u,color:'#111'}}>⋮</Text></Pressable>
    </View>
    <View style={{backgroundColor:'#fff',marginTop:4*u,paddingTop:36*u,paddingBottom:65*u}}>
      <View style={{marginHorizontal:48*u,borderRadius:22*u,overflow:'hidden'}}><ReferenceArtwork x={48} y={388} w={984} h={296} width={width-96*u} label="임대알리미 100만 이벤트 참고 배너"/></View>
      <View style={{paddingHorizontal:48*u,paddingTop:63*u}}>{sectionTitle('TIP 임대주택 초보 가이드')}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal:48*u,gap:60*u}}>{guideLabels.map((label,i)=><Pressable accessibilityRole="button" key={label} onPress={()=>i===1?p.onRegion():setGuide(label)} style={{alignItems:'center',width:175*u}}><ReferenceArtwork x={48+235*i} y={839} w={175} h={175} width={175*u} label={label}/><Text style={{fontSize:36*u,color:'#222',marginTop:22*u}}>{label}</Text></Pressable>)}</ScrollView>
      {guide&&<Pressable accessibilityRole="button" accessibilityLabel="가이드 닫기" onPress={()=>setGuide(undefined)} style={{margin:20,padding:16,backgroundColor:'#f4f5f9',borderRadius:12}}><Text style={{fontWeight:'700',marginBottom:8}}>{guide}</Text><Text>{guide==='채팅'?'채팅 서비스는 제공하지 않습니다.':guide==='자격조건'?'소득·자산·무주택 요건은 각 공식 모집공고에서 확인하세요.':guide==='평면구조'?'공식 모집공고 첨부자료에서 주택형별 평면도를 확인하세요.':'공고 확인 → 자격 확인 → 공식 공급기관에서 신청 → 결과 확인'}</Text></Pressable>}
    </View>
    <View style={[s.section,{padding:48*u,paddingTop:65*u,marginTop:30*u,paddingBottom:60*u}]}>
      <Text accessibilityRole="header" style={[s.heading,{fontSize:48*u,marginBottom:45*u}]}>지금 뜬 최신공고 <Text style={{fontSize:36*u,color:'#df0000'}}>NEW</Text></Text>
      {rows(latest)}{p.error&&<Pressable onPress={p.onRefresh}><Text style={{color:'#b00020',fontSize:14}}>{p.error} · 다시 시도</Text></Pressable>}{p.notice&&<Text style={s.muted}>{p.notice}</Text>}
      {more('전체 공고보기',()=>p.onCategory('public'))}
    </View>
    <View style={[s.section,{marginTop:30*u,paddingTop:65*u,paddingBottom:55*u}]}><View style={{paddingHorizontal:48*u}}>{sectionTitle('우리동네 임대공고')}</View><Pressable accessibilityRole="button" accessibilityLabel="관심 지역 선택, 지도는 참고 이미지" onPress={p.onRegion}><ReferenceArtwork x={0} y={2346} w={1080} h={527} width={width} label="우리동네 임대공고 지도 참고 이미지"/></Pressable></View>
    <View style={[s.section,{marginTop:30*u,padding:48*u,paddingTop:65*u,paddingBottom:60*u}]}>{sectionTitle('HOT 인기 공고')}
      <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:65*u}}>{editorial.map(([title,meta,x,y])=><View key={title} style={{width:'48%'}}><ReferenceArtwork x={x} y={y} w={468} h={263} width={(width-96*u)*.48} label={title}/><Text numberOfLines={2} style={{fontSize:40*u,lineHeight:62*u,color:'#222',marginTop:22*u}}>{title}</Text><Text style={{fontSize:32*u,color:'#777',marginTop:12*u}}>{meta}</Text></View>)}</View>
      <Text style={{color:'#999',fontSize:11,marginTop:18}}>첨부 이미지의 콘텐츠 미리보기</Text>{more('더보기',()=>p.onCategory('public'))}
    </View>
    <View style={[s.section,{marginTop:30*u,padding:48*u,paddingTop:65*u,paddingBottom:60*u}]}>{sectionTitle('NOW 공공임대 청약공고')}{rows(open,true)}{more('청약 더보기',()=>p.onCategory('public'))}</View>
  </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({searchRow:{flexDirection:'row',alignItems:'center',backgroundColor:'#fff'},search:{flex:1,backgroundColor:'#f3f4fa',flexDirection:'row',alignItems:'center'},heading:{fontWeight:'800',color:'#222'},section:{backgroundColor:'#fff'},more:{borderWidth:1,borderColor:'#d6dae6',alignItems:'center',justifyContent:'center'},muted:{color:'#777',lineHeight:22}});
