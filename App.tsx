import React from 'react';
import { Alert, Linking, Share, View, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ComplexScreen, DetailScreen, FavoritesScreen, HomeScreen, HousingList, SettingsScreen } from './src/features/screens';
import { Button } from './src/components/ui';
import { ReferenceArtwork } from './src/features/ReferenceHome';
import { useComplexSearch } from './src/hooks/useComplexSearch';
import { useHousingApp } from './src/hooks/useHousingApp';
import type { Housing } from './src/models/housing';
import { palette } from './src/theme';
import { openExternalUrl } from './src/utils/openExternalUrl';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
export default function App() {
  const state = useHousingApp();
  const complex = useComplexSearch();
  const system = useColorScheme();
  const colors = palette(state.settings.theme === 'dark' || (state.settings.theme === 'system' && system === 'dark'));
  const [selected, setSelected] = React.useState<Housing>();
  const ids = state.favorites.map(item => item.id);
  const info: Record<string, string> = {
    '개인정보 처리방침': '관심주택, 최근 조회 및 설정은 기기에 저장됩니다. 공공데이터 조회 시 API 제공기관에 요청이 전송됩니다. 정식 배포 전 실제 처리방침을 확정해야 합니다.',
    '서비스 이용안내': '이 앱은 공공데이터를 활용하는 독립 서비스이며 정부나 공공기관이 운영하는 공식 앱이 아닙니다. 신청 자격과 일정은 공식 공고를 확인하세요.',
    '공공데이터 출처': '국토교통부 마이홈포털, 한국부동산원 청약홈 / 공공데이터포털', '앱 버전': '0.1.0 (개발용)'
  };
  return <SafeAreaProvider><NavigationContainer><Stack.Navigator screenOptions={{headerShown:false}}>
    <Stack.Screen name="Tabs">{({navigation}) => {
      const open = (item: Housing) => { setSelected(item); void state.open(item); navigation.navigate('Detail'); };
      const common = { favorites:ids, colors, loading:state.loading, error:state.error, onOpen:open, onFavorite:(item:Housing)=>void state.toggle(item), onRefresh:()=>void state.refresh() };
      return <Tab.Navigator screenOptions={({route})=>({headerShown:false,tabBarActiveTintColor:'#222',tabBarInactiveTintColor:'#a5a5a5',tabBarStyle:{backgroundColor:'#fafafa',borderTopWidth:0,height:74,paddingTop:8,paddingBottom:8},tabBarLabelStyle:{fontSize:13,marginTop:3},tabBarIcon:({focused})=><View style={{opacity:focused?1:.48}}><ReferenceArtwork x={72+(['홈','공공임대','공공지원','관심주택','설정'].indexOf(route.name))*216} y={5340} w={78} h={80} width={28} label={route.name}/></View>})}>
        <Tab.Screen name="홈">{({navigation:tabs})=><HomeScreen {...common} items={state.items} notice={[state.pages.public.notice,state.pages['supported-private'].notice].filter(Boolean).join('\n') || undefined} recent={state.recent} region={state.settings.region} fetchedAt={state.fetchedAt} onRegion={()=>tabs.navigate('설정')} onCategory={c=>tabs.navigate(c==='public'?'공공임대':'공공지원')}/>}</Tab.Screen>
        <Tab.Screen name="공공임대">{()=> <View style={{flex:1,backgroundColor:colors.bg}}><Button label="단지정보 검색" colors={colors} onPress={()=>navigation.navigate('Complex')}/><HousingList {...common} title="공공임대" noticeQuery={state.noticeQuery} onNoticeQueryChange={state.setNoticeQuery} onNoticeSearch={()=>void state.searchNotices()} items={state.categoryItems('public')} filters={state.filters} onFilters={state.setFilters} loading={state.pages.public.loading} error={state.pages.public.error || state.storageError} notice={state.pages.public.notice} onRefresh={()=>void state.refreshCategory('public')} hasMore={state.pages.public.hasMore && state.pages.public.page > 0} onMore={()=>void state.more('public')}/></View>}</Tab.Screen>
        <Tab.Screen name="공공지원" options={{tabBarLabel:'민간지원',tabBarAccessibilityLabel:'공공지원 민간임대'}}>{()=> <HousingList {...common} title="공공지원 민간임대" items={state.categoryItems('supported-private')} filters={state.filters} onFilters={state.setFilters} loading={state.pages['supported-private'].loading} error={state.pages['supported-private'].error || state.storageError} notice={state.pages['supported-private'].notice} onRefresh={()=>void state.refreshCategory('supported-private')} hasMore={state.pages['supported-private'].hasMore && state.pages['supported-private'].page > 0} onMore={()=>void state.more('supported-private')}/>}</Tab.Screen>
        <Tab.Screen name="관심주택">{()=> <FavoritesScreen {...common} loading={state.favoritesLoading} error={state.storageError} onRefresh={()=>void state.refreshFavorites()} items={state.favorites}/>}</Tab.Screen>
        <Tab.Screen name="설정">{()=> <SettingsScreen settings={state.settings} colors={colors} error={state.storageError} onChange={s=>void state.updateSettings(s)} onClearRecent={()=>void state.clearRecent()} onInfo={name=>Alert.alert(name,info[name])}/>}</Tab.Screen>
      </Tab.Navigator>;
    }}</Stack.Screen>
    <Stack.Screen name="Complex">{({navigation})=><View style={{flex:1,backgroundColor:colors.bg}}><Button label="뒤로" colors={colors} onPress={()=>navigation.goBack()}/><ComplexScreen {...complex} colors={colors} favorites={ids} onOpen={item=>{setSelected(item);void state.open(item);navigation.navigate('Detail');}} onFavorite={item=>void state.toggle(item)}/></View>}</Stack.Screen>
    <Stack.Screen name="Detail">{({navigation})=>selected ? <DetailScreen item={state.favorites.find(item=>item.id===selected.id) ?? state.allItems.find(item=>item.id===selected.id) ?? selected} colors={colors} modelsError={selected.kind === 'complex' ? undefined : "주택형 응답의 공식 항목 확인이 필요합니다."} favorite={ids.includes(selected.id)} onFavorite={()=>void state.toggle(selected)} onBack={()=>navigation.goBack()} onLink={url=>openExternalUrl(url, Linking.openURL, Alert.alert)} onShare={()=>void Share.share({message:`${selected.title}\n${selected.officialUrl ?? ''}`})}/> : null}</Stack.Screen>
  </Stack.Navigator></NavigationContainer></SafeAreaProvider>;
}
