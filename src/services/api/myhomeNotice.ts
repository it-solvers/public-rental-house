import type { Housing, RecruitmentStatus } from '../../models/housing';
import { myHomeSupplyTypes, myHomeProvinces } from '../../constants/myhomeCodes';
import { ApiError, checkGatewayError } from './client';
import { recruitmentStatus } from './mappers';

type JsonRow = Record<string, unknown>;
const object = (value: unknown): JsonRow | undefined => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as JsonRow : undefined;
const text = (value: unknown): string | undefined => typeof value === 'string' && value.trim() ? value.trim() : undefined;
function count(value: unknown): number | undefined {
  const candidate = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
  return typeof candidate === 'number' && Number.isSafeInteger(candidate) && candidate >= 0 ? candidate : undefined;
}
function date(value: unknown): string | undefined {
  const s = text(value);
  if (!s || !/^\d{8}$/.test(s)) return undefined;
  const iso = `${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6)}`;
  const parsed = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === iso ? iso : undefined;
}
function positive(value: unknown): number | undefined {
  const n = count(value);
  return n !== undefined && n > 0 ? n : undefined;
}
export function myHomeNoticeStatus(sourceStatus?: string, startsAt?: string, endsAt?: string, today?: string): RecruitmentStatus {
  return sourceStatus === '일반공고' ? recruitmentStatus(startsAt, endsAt, today) : 'unknown';
}
function mapRow(value: unknown): Housing | undefined {
  const row = object(value);
  if (!row) return undefined;
  const noticeId = text(row.pblancId), title = text(row.pblancNm), type = text(row.suplyTyNm);
  if (!noticeId || !title || !type || !myHomeSupplyTypes.some(option => option.label === type)) return undefined;
  const region = text(row.brtcNm), district = text(row.signguNm), address = text(row.fullAdres);
  const houseForm = text(row.houseTyNm), houseSn = positive(row.houseSn);
  const provinces = myHomeProvinces.filter(option => option.label === region);
  const province = provinces.length === 1 ? provinces[0] : undefined;
  const districts = province?.districts.filter(option => option.label === district) ?? [];
  // One pblancId may include many districts, even with houseSn=0. Do not use mutable rent or dates in the key.
  const sourceId = JSON.stringify([noticeId, region, district, houseSn, text(row.hsmpNm), address, text(row.pnu), type, houseForm]);
  const startsAt = date(row.beginDe), endsAt = date(row.endDe), sourceStatus = text(row.sttusNm);
  return {
    id: `myhome:notice:${sourceId}`, source: '마이홈', sourceId, kind: 'notice',
    category: type === '공공지원민간임대' ? 'supported-private' : 'public',
    noticeId, previousNoticeId: text(row.beforePblancId), sourceStatus,
    title, provider: text(row.suplyInsttNm), type, houseForm, region, district, address,
    regionCode: province?.code, districtCode: districts.length === 1 ? districts[0].code : undefined,
    postedAt: date(row.rcritPblancDe), startsAt, endsAt, announcementAt: date(row.przwnerPresnatnDe),
    units: positive(row.sumSuplyCo), deposit: positive(row.rentGtn), monthlyRent: positive(row.mtRntchrg),
    contact: text(row.refrnc), officialUrl: text(row.url) ?? text(row.pcUrl) ?? text(row.mobileUrl),
    status: myHomeNoticeStatus(sourceStatus, startsAt, endsAt),
  };
}
export function mapMyHomeNoticeResponse(payload: unknown): {items: Housing[]; total: number; page: number; pageSize: number; rawCount: number; rejectedCount: number} {
  checkGatewayError(payload);
  const root = object(payload), response = object(root?.response), header = object(response?.header), body = object(response?.body);
  const total = count(body?.totalCount), page = positive(body?.pageNo), pageSize = positive(body?.numOfRows);
  if (header?.resultCode !== '00' || total === undefined || !page || !pageSize || !Array.isArray(body?.item)) {
    throw new ApiError('response', '마이홈 모집공고 응답 형식이 올바르지 않습니다.');
  }
  const items = body.item.map(mapRow).filter((item): item is Housing => item !== undefined);
  return {items, total, page, pageSize, rawCount: body.item.length, rejectedCount: body.item.length - items.length};
}
