import type { HousingCategory, HousingPage } from '../../models/housing';
import { mapSupportedPrivateResponse } from './mappers';
import { mapMyHomeNoticeResponse } from './myhomeNotice';
import type { MyHomeParameters } from './sources';
export type MyHomeNoticeQuery = Omit<MyHomeParameters, 'pageNo' | 'numOfRows'>;
const TTL = 5 * 60 * 1000;
const PAGE_SIZE = 20;
export interface HousingRepositoryDependencies {
  read(key: string): Promise<HousingPage | undefined>;
  write(key: string, value: HousingPage, ttl: number): Promise<void>;
  fetch(key: string, page: number, perPage: number): Promise<unknown>;
  fetchPublic?(key: string, params: MyHomeParameters): Promise<unknown>;
  now(): Date;
}
export function createHousingRepository(deps: HousingRepositoryDependencies) {
  return async function getHousingPage(category: HousingCategory, page: number, force = false, key = '', query: MyHomeNoticeQuery = {}): Promise<HousingPage> {
    if (!Number.isInteger(page) || page < 1) throw new Error('페이지 번호가 올바르지 않습니다.');
    if (!key.trim()) throw new Error('공공데이터 API 인증키가 설정되지 않았습니다.');
    const queryEntries = Object.entries(query).filter(([,value]) => typeof value === 'string' && value.trim()).sort(([a],[b]) => a.localeCompare(b));
    const cacheKey = category === 'public' ? `myhome:notice:${page}:${PAGE_SIZE}:${JSON.stringify(queryEntries)}` : `applyhome:detail:${page}:${PAGE_SIZE}`;
    if (!force) { try { const cached = await deps.read(cacheKey); if (cached) return {...cached, notices: [...(cached.notices ?? []), `기기 캐시의 조회 결과입니다. 조회 시각: ${cached.fetchedAt}`]}; } catch { /* network still available */ } }
    if (category === 'public' && !deps.fetchPublic) throw new Error('마이홈 모집공고 조회 기능이 준비되지 않았습니다.');
    const response = category === 'public'
      ? mapMyHomeNoticeResponse(await deps.fetchPublic!(key,{...Object.fromEntries(queryEntries),pageNo:page,numOfRows:PAGE_SIZE}))
      : mapSupportedPrivateResponse(await deps.fetch(key,page,PAGE_SIZE));
    const pageSize = 'pageSize' in response && typeof response.pageSize === 'number' ? response.pageSize : PAGE_SIZE;
    if ('page' in response && response.page !== page) throw new Error('요청한 페이지와 응답 페이지가 다릅니다.');
    const errors = response.rejectedCount ? [`필수 식별자 또는 공고명이 없는 응답 ${response.rejectedCount}건을 제외했습니다.`] : [];
    const result: HousingPage = {items:response.items.filter(item => item.category === category),page,hasMore:response.total !== undefined ? page*pageSize < response.total : response.rawCount === pageSize,fetchedAt:deps.now().toISOString(),errors};
    try { await deps.write(cacheKey,result,TTL); } catch { result.errors.push('기기 캐시를 저장하지 못했습니다.'); }
    return result;
  };
}
