import { apiKeys } from '../../config/apiKeys';
import type { Housing } from '../../models/housing';
import { fetchSupportedPrivateById, fetchMyHomeNotices } from './sources';
import { mapMyHomeNoticeResponse } from './myhomeNotice';
import { myHomeProvinces, getMyHomeDistricts } from '../../constants/myhomeCodes';
import { mapSupportedPrivateResponse } from './mappers';
/** Unavailable or missing records are errors, not evidence of cancellation. No storage writes occur here. */
export async function refreshFavorite(item: Housing, key = item.source === '마이홈' ? apiKeys.myhomeNotice : apiKeys.applyhome): Promise<Housing> {
  if (item.source === '마이홈' && item.kind !== 'complex') {
    const region = item.regionCode ?? myHomeProvinces.find(option => option.label === item.region)?.code;
    const district = item.districtCode ?? (region ? getMyHomeDistricts(region).find(option => option.label === item.district)?.code : undefined);
    if (!region || !district) throw new Error('공고의 지역 코드가 확인되지 않아 최신 조회를 진행할 수 없습니다.');
    // The list operation does not document a notice-id lookup. Limit the search to the known district.
    for (let page = 1; page <= 10; page++) {
      const result = mapMyHomeNoticeResponse(await fetchMyHomeNotices(key, {brtcCode:region,signguCode:district,pageNo:page,numOfRows:20}));
      if (result.page !== page) throw new Error('요청한 페이지와 응답 페이지가 다릅니다.');
      const match = result.items.find(next => next.id === item.id);
      if (match) return match;
      if (result.page * result.pageSize >= result.total) break;
    }
    throw new Error('최신 공고를 찾지 못했습니다. 기존 관심 공고를 유지합니다.');
  }
  if (item.source !== '청약홈' || item.category !== 'supported-private') throw new Error('이 공고의 개별 최신 조회는 아직 지원하지 않습니다.');
  const parts = item.sourceId.split(':');
  if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error('공고 식별자가 올바르지 않습니다.');
  const result = mapSupportedPrivateResponse(await fetchSupportedPrivateById(key, parts[0], parts[1]));
  const match = result.items.find(next => next.sourceId === item.sourceId);
  if (!match) throw new Error('최신 공고를 찾지 못했습니다. 기존 관심 공고를 유지합니다.');
  return { ...item, ...Object.fromEntries(Object.entries(match).filter(([, value]) => value !== undefined)) } as Housing;
}
