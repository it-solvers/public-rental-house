import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Field, money } from '../components/ui';
import type { Colors } from '../theme';
import type { Housing, HousingCategory, HousingFilters, Settings } from '../models/housing';
import { myHomeProvinces, getMyHomeDistricts, myHomeSupplyTypes, myHomeHousingTypes, myHomeLeaseFlags, myHomeMonthlyRentBands, type MyHomeCodeOption } from '../constants/myhomeCodes';

export interface ListProps { items:Housing[]; favorites:string[]; colors:Colors; loading:boolean; error?:string; notice?:string; onOpen:(item:Housing)=>void; onFavorite:(item:Housing)=>void; onRefresh:()=>void; }
const heading=(text:string,c:Colors)=><Text accessibilityRole="header" style={{fontSize:26,fontWeight:'800',lineHeight:36,color:c.text,marginTop:12,marginBottom:24}}>{text}</Text>;
const body=(text:string,c:Colors)=><Text style={{fontSize:14,lineHeight:23,color:c.muted,marginVertical:6}}>{text}</Text>;
const pageContent={paddingHorizontal:20,paddingTop:20,paddingBottom:36,width:'100%' as const,maxWidth:600,alignSelf:'center' as const};
function Page({colors,children}:{colors:Colors;children:React.ReactNode}) {return <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:colors.bg}}>{children}</SafeAreaView>;}
function Section({title,colors,children}:{title:string;colors:Colors;children:React.ReactNode}) {return <View style={{paddingVertical:24,borderTopWidth:8,borderColor:colors.soft,marginTop:20}}><Text accessibilityRole="header" style={{fontSize:19,fontWeight:'800',color:colors.text,marginBottom:16}}>{title}</Text>{children}</View>;}
export interface NoticeQuery {
  brtcCode?:string;
  signguCode?:string;
  suplyTy?:string;
  lfstsTyAt?:string;
  bassMtRntchrgSe?:string;
}
export function HousingList({items,favorites,colors,loading,error,notice,onOpen,onFavorite,onRefresh, title='주택 목록', filters,onFilters,hasMore,onMore,noticeQuery,onNoticeQueryChange,onNoticeSearch,onComplex}:ListProps & {title?:string; filters?:HousingFilters; onFilters?:(v:HousingFilters)=>void; hasMore?:boolean; onMore?:()=>void; noticeQuery?:NoticeQuery; onNoticeQueryChange?:(query:NoticeQuery)=>void; onNoticeSearch?:()=>void; onComplex?:()=>void}) {
  const f=filters||{};
  const set=(key:keyof HousingFilters,v:string)=>onFilters?.({...f,[key]:v||undefined});
  const header=<View>{heading(title,colors)}{onComplex&&<Button label="단지정보 검색" onPress={onComplex} colors={colors}/>}
    {noticeQuery && onNoticeQueryChange && onNoticeSearch && <NoticeSearch query={noticeQuery} onChange={onNoticeQueryChange} onSearch={onNoticeSearch} colors={colors}/>}
    {onFilters && <Section title="공고 검색 조건" colors={colors}>
    {(['query','region','district','type'] as const).map((k,i)=><Field key={k} label={['검색어','시도','시군구','임대 유형'][i]} value={f[k]||''} onChange={v=>set(k,v)} colors={colors}/>)}
    <RegionPicker label="주택유형" code={myHomeHousingTypes.find(option=>option.label===f.houseForm)?.code ?? ''} options={myHomeHousingTypes} onChange={code=>onFilters({...f,houseForm:myHomeHousingTypes.find(option=>option.code===code)?.label})} colors={colors} allowClear/>
    <View style={{flexDirection:'row',flexWrap:'wrap',columnGap:16}}>{(['maxDeposit','maxRent','minArea','maxArea'] as const).map((k,i)=><View key={k} style={{width:'47%'}}><Field key={k} label={['최대 보증금 (원)','최대 월 임대료 (원)','최소 면적 (㎡)','최대 면적 (㎡)'][i]} value={f[k]?.toString() ?? ''} numeric onChange={v=>onFilters({...f,[k]:v && Number.isFinite(Number(v)) ? Number(v):undefined})} colors={colors}/></View>)}</View>
    {body(hasMore?'검색 조건은 현재 불러온 공고에 적용됩니다. 더 보기를 눌러 추가 공고를 확인하세요.':'검색 조건은 현재 불러온 공고에 적용됩니다.',colors)}<Button label="검색 조건 초기화" onPress={()=>onFilters({})} colors={colors}/>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:16}}>{(['open','upcoming','closed','unknown'] as const).map((status,i)=><Pressable key={status} accessibilityRole="button" accessibilityLabel={['접수 중','접수 예정','마감','상태 미확인'][i]} accessibilityState={{selected:f.status===status}} onPress={()=>onFilters({...f,status:f.status===status?undefined:status})} style={{minHeight:44,paddingHorizontal:15,justifyContent:'center',borderRadius:6,backgroundColor:f.status===status?colors.text:colors.soft}}><Text style={{fontSize:14,fontWeight:'600',color:f.status===status?colors.bg:colors.muted}}>{['접수 중','접수 예정','마감','상태 미확인'][i]}</Text></Pressable>)}</View>
  </Section>}<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:24,borderTopWidth:1,borderColor:colors.border,paddingTop:16}}><Text style={{fontSize:18,fontWeight:'800',color:colors.text}}>공고 목록 <Text style={{color:colors.danger,fontSize:14}}>{items.length}</Text></Text><Pressable accessibilityRole="button" accessibilityLabel="새로고침" onPress={onRefresh} style={{minHeight:44,justifyContent:'center',paddingHorizontal:12}}><Text style={{color:colors.muted,fontSize:14}}>↻ 새로고침</Text></Pressable></View>{loading&&body('불러오는 중입니다.',colors)}{error&&body(`조회 오류: ${error}`,colors)}{notice&&body(`조회 안내: ${notice}`,colors)}</View>;
  return <Page colors={colors}><FlatList style={{backgroundColor:colors.bg}} contentContainerStyle={pageContent} keyboardShouldPersistTaps="handled" data={items} keyExtractor={item=>item.id} ListHeaderComponent={header} ListEmptyComponent={!loading&&!error?body('표시할 공고가 없습니다.',colors):undefined} renderItem={({item})=><Card item={item} favorite={favorites.includes(item.id)} onOpen={()=>onOpen(item)} onFavorite={()=>onFavorite(item)} colors={colors}/>} ListFooterComponent={hasMore&&onMore?<Button label="더 보기" onPress={onMore} colors={colors}/>:undefined}/></Page>;
}
function RegionPicker({label,code,options,onChange,colors,allowClear=false}:{label:string;code:string;options:readonly MyHomeCodeOption[];onChange:(code:string)=>void;colors:Colors;allowClear?:boolean}) {
  const [expanded,setExpanded] = useState(false);
  const selected = options.find(option=>option.code===code);
  return <View style={{marginVertical:10}}>
    <Text style={{color:colors.muted,fontSize:13,fontWeight:'600',marginBottom:8}}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{expanded,disabled:!options.length}} disabled={!options.length} onPress={()=>setExpanded(!expanded)} style={{minHeight:52,padding:16,backgroundColor:colors.soft,borderRadius:6,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <Text style={{color:colors.text,fontSize:16}}>{selected?.label ?? (options.length?(allowClear?'전체':'선택'):'시도를 먼저 선택하세요')}</Text><Text style={{color:colors.muted,fontSize:16}}>{expanded?'⌃':'⌄'}</Text>
    </Pressable>
    {expanded && options.length>0 && <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:8}}>{(allowClear?[{code:"",label:"전체"},...options]:options).map(option=><Pressable key={option.code} accessibilityRole="button" accessibilityLabel={option.label} accessibilityState={{selected:option.code===code}} onPress={()=>{onChange(option.code);setExpanded(false);}} style={{minHeight:48,padding:10,justifyContent:'center',borderWidth:1,borderColor:option.code===code?colors.accent:colors.border,borderRadius:8,backgroundColor:colors.card}}><Text style={{color:colors.text,fontSize:16}}>{option.label}</Text></Pressable>)}</View>}
  </View>;
}
function NoticeSearch({query,onChange,onSearch,colors}:{query:NoticeQuery;onChange:(query:NoticeQuery)=>void;onSearch:()=>void;colors:Colors}) {
  const update = (name:keyof NoticeQuery,code:string) => onChange({...query,[name]:code||undefined});
  const districts = getMyHomeDistricts(query.brtcCode ?? '');
  const supplyOptions = myHomeSupplyTypes.filter(option=>option.code!=='11').map(option=>({...option,label:option.label==='매입임대'?`${option.label} (${option.code})`:option.label}));
  return <Section title="지역별 모집공고 찾기" colors={colors}>
    <RegionPicker label="광역시도" code={query.brtcCode??''} options={myHomeProvinces} onChange={code=>onChange({...query,brtcCode:code||undefined,signguCode:undefined})} colors={colors} allowClear/>
    <RegionPicker key={query.brtcCode??''} label="시군구 코드" code={query.signguCode??''} options={districts} onChange={code=>update('signguCode',code)} colors={colors} allowClear/>
    <RegionPicker label="공급유형" code={query.suplyTy??''} options={supplyOptions} onChange={code=>update('suplyTy',code)} colors={colors} allowClear/>
    <RegionPicker label="전세형 모집 여부" code={query.lfstsTyAt??''} options={myHomeLeaseFlags} onChange={code=>update('lfstsTyAt',code)} colors={colors} allowClear/>
    <RegionPicker label="월임대료 구분" code={query.bassMtRntchrgSe??''} options={myHomeMonthlyRentBands} onChange={code=>update('bassMtRntchrgSe',code)} colors={colors} allowClear/>
    <Button label="공고 조회" onPress={onSearch} colors={colors}/>
  </Section>;
}
export interface ComplexScreenProps extends ListProps {
  regionCode:string;
  districtCode:string;
  onRegionChange:(code:string)=>void;
  onDistrictChange:(code:string)=>void;
  onSearch:()=>void;
  hasMore:boolean;
  onMore:()=>void;
  onBack?:()=>void;
}
export function ComplexScreen(p:ComplexScreenProps) {
  const districts = getMyHomeDistricts(p.regionCode);
  const valid = districts.some(option=>option.code===p.districtCode);
  const header = <View>
    {p.onBack&&<Button label="뒤로" onPress={p.onBack} colors={p.colors}/>}
    {heading('공공임대 단지정보',p.colors)}
    {body('단지와 주택형별 기본 임대조건을 조회합니다. 현재 입주자 모집 여부는 모집공고에서 확인하세요.',p.colors)}
    <RegionPicker label="광역시도" code={p.regionCode} options={myHomeProvinces} onChange={p.onRegionChange} colors={p.colors}/>
    <RegionPicker key={p.regionCode} label="시군구" code={p.districtCode} options={districts} onChange={p.onDistrictChange} colors={p.colors}/>
    {valid && <><Button label="조회" onPress={p.onSearch} colors={p.colors}/><Button label="새로고침" onPress={p.onRefresh} colors={p.colors}/></>}
    {p.loading && body('불러오는 중입니다.',p.colors)}
    {p.error && body(`조회 오류: ${p.error}`,p.colors)}
    {p.notice && body(`조회 안내: ${p.notice}`,p.colors)}
  </View>;
  return <Page colors={p.colors}><FlatList style={{backgroundColor:p.colors.bg}} contentContainerStyle={pageContent} data={p.items} keyExtractor={item=>item.id} ListHeaderComponent={header} ListEmptyComponent={!p.loading&&!p.error?body(valid ? '표시할 단지정보가 없습니다.' : '조회할 시도와 시군구를 선택하세요.',p.colors):undefined} renderItem={({item})=><Card item={item} favorite={p.favorites.includes(item.id)} onOpen={()=>p.onOpen(item)} onFavorite={()=>p.onFavorite(item)} colors={p.colors}/>} ListFooterComponent={p.hasMore?<Button label="더 보기" onPress={p.onMore} colors={p.colors}/>:undefined}/></Page>;
}
export function HomeScreen(p:ListProps & {region:string; fetchedAt?:string; onCategory:(c:HousingCategory)=>void; onRegion:()=>void; recent:Housing[]}) {const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'}); const todayUtc=Date.parse(`${today}T00:00:00Z`); const open=p.items.filter(x=>x.status==='open'); const soon=open.filter(x=>x.endsAt && x.endsAt>=today && Date.parse(`${x.endsAt}T00:00:00Z`)-todayUtc<7*86400000); const groups:[string,Housing[]][]=[['신규 모집공고',[...p.items].filter(x=>x.postedAt).sort((a,b)=>(b.postedAt||'').localeCompare(a.postedAt||'')).slice(0,5)],['현재 접수 중',open.slice(0,5)],['마감 임박',soon.slice(0,5)],['최근 조회',p.recent]]; return <ScrollView style={{backgroundColor:p.colors.bg}} contentContainerStyle={{paddingHorizontal:20,paddingTop:18,paddingBottom:32}}>{heading('공공임대주택 알리미',p.colors)}<View style={{backgroundColor:p.colors.card,borderRadius:18,padding:18,marginBottom:14,borderWidth:1,borderColor:p.colors.border}}><Text style={{fontSize:14,fontWeight:'700',color:p.colors.accent,marginBottom:4}}>내 주변 공공임대 공고</Text><Text style={{fontSize:22,fontWeight:'700',color:p.colors.text,marginBottom:6}}>필요한 정보를 한눈에</Text>{body('공식 공고와 단지 정보를 확인해 보세요.',p.colors)}<Button label={`관심 지역  ·  ${p.region || '지역 선택'}`} onPress={p.onRegion} colors={p.colors}/></View><View style={{flexDirection:'row',gap:10,marginBottom:12}}><View style={{flex:1}}><Button label="공공임대 공고 보기" onPress={()=>p.onCategory('public')} colors={p.colors}/></View><View style={{flex:1}}><Button label="공공지원 임대" onPress={()=>p.onCategory('supported-private')} colors={p.colors}/></View></View><Button label="새로고침" onPress={p.onRefresh} colors={p.colors}/>{body(`마지막 조회  ·  ${p.fetchedAt || '기록 없음'}`,p.colors)}{p.loading&&body('공고를 불러오는 중입니다.',p.colors)}{p.error&&body(`조회 오류: ${p.error}`,p.colors)}{p.notice&&body(`조회 안내: ${p.notice}`,p.colors)}{groups.map(([title,items])=><View key={title} style={{marginTop:14}}>{heading(title,p.colors)}{items.length===0&&!p.loading&&!p.error&&body('표시할 공고가 없습니다.',p.colors)}{items.map(item=><Card key={item.id} item={item} favorite={p.favorites.includes(item.id)} onOpen={()=>p.onOpen(item)} onFavorite={()=>p.onFavorite(item)} colors={p.colors}/>)}</View>)}</ScrollView>}
export function DetailScreen({item,colors,favorite,onFavorite,onLink,onShare,onBack,models,modelsLoading,modelsError}:{item:Housing;colors:Colors;favorite:boolean;onFavorite:()=>void;onLink:(url:string)=>void;onShare:()=>void;onBack:()=>void;models?:{label:string;area?:number;units?:number}[];modelsLoading?:boolean;modelsError?:string}) {
  const detailRow = ([label,value]:[string,string|number|undefined], index:number) => <View key={`${label}-${index}`} accessibilityLabel={`${label}: ${value ?? '정보 미제공'}`} style={{paddingVertical:13,borderBottomWidth:1,borderColor:colors.border}}><Text style={{fontSize:14,color:colors.muted,marginBottom:4}}>{label}</Text><Text style={{fontSize:17,lineHeight:25,color:colors.text,fontWeight:'500'}}>{value ?? '정보 미제공'}</Text></View>;
  if (item.kind === 'complex') {
    const fields: [string,string|number|undefined][] = [
      ['공급기관',item.provider], ['소재지',item.address], ['임대 유형',item.type], ['주택 형태',item.houseForm], ['주택형',item.houseStyle],
      ['세대수 (단지정보)',item.complexHouseholds], ['전용면적',item.area == null ? undefined : `${item.area}㎡`], ['공용면적',item.commonArea == null ? undefined : `${item.commonArea}㎡`],
      ['기본 보증금',money(item.deposit)], ['기본 월 임대료',money(item.monthlyRent)], ['보증금 전환 한도',money(item.conversionDepositLimit)], ['데이터 출처',item.source],
    ];
    return <Page colors={colors}><ScrollView style={{backgroundColor:colors.bg}} contentContainerStyle={pageContent}>
      <Button label="‹  뒤로" onPress={onBack} colors={colors}/>{heading(item.title,colors)}
      {body('공공임대 단지 · 주택형별 기본 임대조건',colors)}
      <View style={{backgroundColor:colors.soft,borderRadius:14,padding:14,marginVertical:10}}>{body('현재 모집 여부와 실제 적용 조건은 공식 모집공고에서 확인하세요.',colors)}</View>
      {fields.map(detailRow)}
      <Button label={favorite?'관심 해제':'관심 등록'} onPress={onFavorite} colors={colors}/>
      <Button label="공유" onPress={onShare} colors={colors}/>
    </ScrollView></Page>;
  }
  const rows:[string,string|number|undefined][]=[['공급기관',item.provider],['지원기관',item.supportAgency],['임대사업자',item.operator],['소재지',item.address || [item.region,item.district].filter(Boolean).join(' ') || undefined],['임대 유형',item.type],['주택 형태',item.houseForm],['공급 세대수',item.units],...((item.sourceStatus || item.previousNoticeId) ? [['원본 공고 상태',item.sourceStatus],['이전 공고번호',item.previousNoticeId]] as [string,string|undefined][] : []),['전용면적',item.area==null?undefined:`${item.area}㎡`],['보증금',money(item.deposit)],['월 임대료',money(item.monthlyRent)],['접수 시작',item.startsAt],['접수 마감',item.endsAt],['당첨 발표',item.announcementAt],['입주 예정',item.moveInAt],['신청 자격',item.eligibility],['반환보증',item.guarantee],['문의처',item.contact],['데이터 출처',item.source]];return <Page colors={colors}><ScrollView style={{backgroundColor:colors.bg}} contentContainerStyle={pageContent}><Button label="‹  뒤로" onPress={onBack} colors={colors}/>{heading(item.title,colors)}<View style={{backgroundColor:colors.soft,borderRadius:14,padding:14,marginBottom:10}}>{body(`${item.category==='public'?'공공임대':'공공지원 민간임대'} · ${item.type || '임대 유형 미제공'}`,colors)}</View>{rows.map(detailRow)}{heading('주택형 정보',colors)}{modelsLoading&&body('주택형 정보를 불러오는 중입니다.',colors)}{modelsError&&body(`주택형 조회 오류: ${modelsError}`,colors)}{!modelsLoading&&!modelsError&&(!models||models.length===0)&&body('주택형 정보 미제공',colors)}{models?.map((model,index)=><View key={`${model.label}-${index}`} style={{backgroundColor:colors.soft,borderRadius:12,padding:12,marginVertical:5}}>{body(`${model.label || '주택형 미제공'} · 공급 면적 ${model.area == null ? '미제공' : `${model.area}㎡`} · 공급 세대수 ${model.units == null ? '미제공' : `${model.units}세대`}`,colors)}</View>)}<Button label={favorite?'관심 해제':'관심 등록'} onPress={onFavorite} colors={colors}/>{item.officialUrl&&<Button label="공식 모집공고 원문" onPress={()=>onLink(item.officialUrl!)} colors={colors}/ >}{item.applicationUrl&&<Button label="공급 홈페이지 열기" onPress={()=>onLink(item.applicationUrl!)} colors={colors}/>}<Button label="공유" onPress={onShare} colors={colors}/></ScrollView></Page>}
export function FavoritesScreen(p:ListProps) {return <HousingList {...p} title="관심주택" items={[...p.items].sort((a,b)=>(a.endsAt||'9999').localeCompare(b.endsAt||'9999'))}/>}
export function SettingsScreen({settings,colors,onChange,onClearRecent,onInfo,error}:{settings:Settings;colors:Colors;error?:string;onChange:(s:Settings)=>void;onClearRecent:()=>void;onInfo:(name:string)=>void}) {
  const [typesText,setTypesText]=useState(settings.housingTypes.join(', '));
  const storedTypes=settings.housingTypes.join(', ');
  useEffect(()=>setTypesText(storedTypes),[storedTypes]);
  return <Page colors={colors}><ScrollView keyboardShouldPersistTaps="handled" style={{backgroundColor:colors.bg}} contentContainerStyle={pageContent}>
    {heading('설정',colors)}{error&&body(`저장소 오류: ${error}`,colors)}
    <Section title="나의 관심 조건" colors={colors}>
      <Field label="관심 지역" value={settings.region} onChange={region=>onChange({...settings,region})} colors={colors}/>
      <Field label="관심 임대 유형 (쉼표로 구분)" value={typesText} onChange={setTypesText} onBlur={()=>onChange({...settings,housingTypes:typesText.split(',').map(x=>x.trim()).filter(Boolean)})} colors={colors}/>
    </Section>
    <Section title="화면 설정" colors={colors}><View style={{flexDirection:'row',gap:8}}>{(['system','light','dark'] as const).map((theme,i)=><Pressable key={theme} accessibilityRole="button" accessibilityLabel={['시스템','라이트','다크'][i]} accessibilityState={{selected:settings.theme===theme}} onPress={()=>onChange({...settings,theme})} style={{flex:1,minHeight:52,alignItems:'center',justifyContent:'center',borderRadius:6,backgroundColor:settings.theme===theme?colors.text:colors.soft}}><Text style={{fontSize:15,fontWeight:'600',color:settings.theme===theme?colors.bg:colors.muted}}>{['시스템','라이트','다크'][i]}</Text></Pressable>)}</View></Section>
    <Section title="이용 안내" colors={colors}>{['개인정보 처리방침','서비스 이용안내','공공데이터 출처','앱 버전'].map(name=><Pressable key={name} accessibilityRole="button" accessibilityLabel={name} onPress={()=>onInfo(name)} style={{minHeight:60,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:colors.border}}><Text style={{fontSize:16,color:colors.text}}>{name}</Text><Text style={{fontSize:24,color:colors.muted}}>›</Text></Pressable>)}</Section>
    <Section title="기록 관리" colors={colors}><Button label="최근 조회 기록 삭제" onPress={onClearRecent} colors={colors}/></Section>
  </ScrollView></Page>;
}
