import type { HousingPage } from '../../models/housing';
import { apiKeys } from '../../config/apiKeys';
import { getMyHomeDistricts } from '../../constants/myhomeCodes';
import { readCache, writeCache } from '../storage';
import { fetchMyHomeComplexes } from './sources';
import { mapMyHomeComplexResponse } from './myhomeComplex';

const PAGE_SIZE = 20;
const TTL = 15 * 60 * 1000;
export async function getComplexPage(region: string, district: string, page: number, force = false): Promise<HousingPage> {
  if (!getMyHomeDistricts(region).some(option => option.code === district)) throw new Error('시도와 시군구를 선택해 주세요.');
  if (!Number.isInteger(page) || page < 1) throw new Error('잘못된 페이지 번호입니다.');
  const cacheKey = `myhome:complex:${region}:${district}:${page}:${PAGE_SIZE}`;
  if (!force) {
    try {
      const cached = await readCache<HousingPage>(cacheKey);
      if (cached) return {...cached, notices: [...(cached.notices ?? []), `기기 캐시 조회 시각: ${cached.fetchedAt}`]};
    } catch { /* network request remains available */ }
  }
  const mapped = mapMyHomeComplexResponse(await fetchMyHomeComplexes(apiKeys.myhomeComplex, {brtcCode:region, signguCode:district, pageNo:page, numOfRows:PAGE_SIZE}));
  if (mapped.page !== page) throw new Error('요청한 페이지와 응답 페이지가 다릅니다.');
  const result: HousingPage = {items:mapped.items,page,hasMore:mapped.page * mapped.pageSize < mapped.total,fetchedAt:new Date().toISOString(),errors: mapped.rejectedCount ? [`확인할 수 없는 응답 ${mapped.rejectedCount}건 제외`] : []};
  try { await writeCache(cacheKey,result,TTL); } catch { result.notices = ['기기 캐시 저장 실패']; }
  return result;
}
