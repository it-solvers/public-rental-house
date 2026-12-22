import { useCallback, useEffect, useRef, useState } from 'react';
import type { Housing, HousingCategory, HousingFilters, Settings } from '../models/housing';
import { filterHousing, deduplicate } from '../services/api/filter';
import { getHousingPage } from '../services/api/repository';
import type { MyHomeNoticeQuery } from '../services/api/repository-core';
import * as storage from '../services/storage';
import { refreshFavorite } from '../services/api/refresh';
import { recruitmentStatus } from '../services/api/mappers';
import { refreshFavorites as refreshSavedFavorites } from '../features/favorites/refreshFavorites';

type PageState = { items: Housing[]; page: number; hasMore: boolean; fetchedAt?: string; loading: boolean; error?: string; notice?: string };
const initial = (): PageState => ({items:[], page:0, hasMore:true, loading:false});
const categories: HousingCategory[] = ['public', 'supported-private'];
const defaults: Settings = { region: '', housingTypes: [], theme: 'system' };
export function useHousingApp() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const settingsQueue = useRef<Promise<void>>(Promise.resolve());
  const [pages, setPages] = useState<Record<HousingCategory, PageState>>({'public':initial(), 'supported-private':initial()});
  const pagesRef = useRef(pages); pagesRef.current = pages;
  const inFlight = useRef<Record<HousingCategory, Promise<void> | null>>({'public':null, 'supported-private':null});
  const favoriteQueue = useRef<Promise<void>>(Promise.resolve());
  const queuedRefresh = useRef<Record<HousingCategory, Promise<void> | null>>({'public':null, 'supported-private':null});
  const [favorites, setFavorites] = useState<Housing[]>([]);
  const [recent, setRecent] = useState<Housing[]>([]);
  const [noticeQuery,setNoticeQuery] = useState<MyHomeNoticeQuery>({});
  const appliedNoticeQuery = useRef<MyHomeNoticeQuery | undefined>(undefined);
  const [filters, setFilters] = useState<HousingFilters>({});
  const [storageError, setStorageError] = useState<string>();
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const favoriteRefreshLock = useRef(false);
  const load = useCallback(async function run(category: HousingCategory, reset: boolean, force = false): Promise<void> {
    const pending = inFlight.current[category];
    if (pending) {
      if (!force) return pending;
      if (queuedRefresh.current[category]) return queuedRefresh.current[category]!;
      const queued = pending.then(() => run(category, reset, force));
      queuedRefresh.current[category] = queued;
      try { await queued; } finally { if (queuedRefresh.current[category] === queued) queuedRefresh.current[category] = null; }
      return;
    }
    const old = pagesRef.current[category];
    if (!reset && (old.page === 0 || !old.hasMore)) return;
    const page = reset ? 1 : old.page + 1;
    const query = category === 'public' ? appliedNoticeQuery.current : undefined;
    setPages(prev => ({...prev, [category]:{...prev[category],loading:true,error:undefined}}));
    const task = (async () => {
      try {
        const response = query ? await getHousingPage(category,page,force,undefined,query) : await getHousingPage(category,page,force);
        if (category === 'public' && query !== appliedNoticeQuery.current) return;
        setPages(prev => ({...prev,[category]: {items:deduplicate(reset ? response.items : [...prev[category].items,...response.items]),page,hasMore:response.hasMore,fetchedAt:response.fetchedAt,loading:false,error:response.errors.join('\n') || undefined,notice:response.notices?.join('\n') || undefined}}));
      } catch (error) {
        if (category === 'public' && query !== appliedNoticeQuery.current) return;
        setPages(prev => ({...prev,[category]:{...prev[category],loading:false,error:error instanceof Error ? error.message : '데이터 조회에 실패했습니다.'}}));
      }
    })();
    inFlight.current[category] = task;
    try { await task; } finally { if (inFlight.current[category] === task) inFlight.current[category] = null; }
  }, []);
  const refresh = useCallback(async () => { await Promise.all(categories.map(category => load(category,true,true))); }, [load]);
  const refreshCategory = useCallback((category: HousingCategory) => load(category,true,true), [load]);
  const searchNotices = async () => {
    const next = {...noticeQuery};
    appliedNoticeQuery.current = next;
    setPages(prev => ({...prev,public:{...initial(),loading:true}}));
    await inFlight.current.public;
    await queuedRefresh.current.public;
    if (appliedNoticeQuery.current === next) await load('public',true,true);
  };
  const more = useCallback((category: HousingCategory) => load(category,false), [load]);
  useEffect(() => {
    let active = true;
    Promise.all([storage.getSettings(), storage.getFavorites(), storage.getRecent()])
      .then(([s,f,r])=>{if(active){setSettings(s);setFavorites(f);setRecent(r);}})
      .catch(()=>{if(active)setStorageError('기기 저장소를 열지 못했습니다.');});
    categories.forEach(category => { void load(category,true); });
    return () => { active = false; };
  }, [load]);
  const toggle = async (item: Housing) => {
    favoriteQueue.current = favoriteQueue.current.catch(() => undefined).then(async () => {
      const saved = await storage.getFavorites();
      if (saved.some(f=>f.id===item.id)) await storage.deleteFavorite(item.id); else await storage.saveFavorite(item);
      setFavorites(await storage.getFavorites()); setStorageError(undefined);
    });
    try { await favoriteQueue.current; } catch { setStorageError('관심주택 저장에 실패했습니다.'); }
  };
  const refreshFavorites = async () => {
    if (favoriteRefreshLock.current) return;
    favoriteRefreshLock.current = true; setFavoritesLoading(true); setStorageError(undefined);
    try {
      const result = await refreshSavedFavorites(favorites,refreshFavorite,storage.updateFavoriteIfPresent);
      setFavorites(await storage.getFavorites());
      if (result.failed) setStorageError(`${result.failed}건의 최신 상태를 확인하지 못해 기존 정보를 유지했습니다.`);
    } catch { setStorageError('관심주택 최신 정보를 저장하지 못했습니다.'); }
    finally {favoriteRefreshLock.current = false; setFavoritesLoading(false);}
  };
  const open = async (item: Housing) => {try {await storage.addRecent(item);setRecent(await storage.getRecent());} catch {setStorageError('최근 조회 저장에 실패했습니다.');}};
  const updateSettings = async (value: Settings) => {setSettings(value);settingsQueue.current=settingsQueue.current.catch(()=>undefined).then(()=>storage.saveSettings(value));try {await settingsQueue.current;} catch {setStorageError('설정 저장에 실패했습니다.');}};
  const clearRecent = async () => {try {await storage.clearRecent();setRecent([]);} catch {setStorageError('최근 조회 기록을 삭제하지 못했습니다.');}};
  const currentStatus = (item: Housing): Housing => item.startsAt && item.endsAt && (item.source !== '마이홈' || item.sourceStatus === '일반공고') ? {...item,status:recruitmentStatus(item.startsAt,item.endsAt)} : item;
  const categoryItems = (category: HousingCategory) => filterHousing(pages[category].items.map(currentStatus),filters);
  const allItems = categories.flatMap(category => pages[category].items.map(currentStatus));
  const items = allItems.filter(item => (!settings.region || item.address?.includes(settings.region) || item.region === settings.region) && (!settings.housingTypes.length || (!!item.type && settings.housingTypes.includes(item.type))));
  const currentFavorites = favorites.map(currentStatus);
  const currentRecent = recent.map(currentStatus);
  const error = [storageError,...categories.map(c=>pages[c].error && `${c==='public'?'공공임대':'공공지원 민간임대'}: ${pages[c].error}`)].filter(Boolean).join('\n') || undefined;
  const fetchedAt = categories.map(c=>`${c === 'public' ? '공공임대' : '공공지원'}: ${pages[c].fetchedAt ?? '조회 기록 없음'}`).join(' / ');
  return {settings,items,allItems,noticeQuery,setNoticeQuery,searchNotices,favorites:currentFavorites,recent:currentRecent,filters,setFilters,loading:categories.some(c=>pages[c].loading),error,storageError,fetchedAt,refresh,refreshCategory,refreshFavorites,favoritesLoading,more,pages,toggle,open,updateSettings,clearRecent,categoryItems};
}
