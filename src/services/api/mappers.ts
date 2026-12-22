import type { Housing, RecruitmentStatus } from '../../models/housing';
import { ApiError } from './client';

type Row = Record<string, unknown>;
const text = (v: unknown): string | undefined => typeof v === 'string' && v.trim() ? v.trim() : typeof v === 'number' && Number.isFinite(v) ? String(v) : undefined;
const object = (v: unknown): Row | undefined => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Row : undefined;
const isoDate = (v: unknown): string | undefined => { const s = text(v); if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return undefined; const d = new Date(`${s}T00:00:00Z`); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0,10) === s ? s : undefined; };
export function recruitmentStatus(start?: string, end?: string, today = new Date().toLocaleDateString('en-CA', {timeZone:'Asia/Seoul'})): RecruitmentStatus {
  if (!start || !end || start > end) return 'unknown';
  return today < start ? 'upcoming' : today > end ? 'closed' : 'open';
}
/** Dedicated public-supported-private endpoint only. Fields shared with the official portal description; unknown monetary units are not mapped. */
export function mapSupportedPrivateResponse(payload: unknown): {items: Housing[]; total?: number; rawCount: number; rejectedCount: number} {
  const data = object(payload);
  if (!data || !Array.isArray(data.data)) throw new ApiError('response', '청약홈 응답 형식이 올바르지 않습니다.');
  const items = data.data.map((value): Housing | undefined => {
    const row = object(value); if (!row) return;
    const house = typeof row.HOUSE_MANAGE_NO === 'string' ? text(row.HOUSE_MANAGE_NO) : undefined, notice = typeof row.PBLANC_NO === 'string' ? text(row.PBLANC_NO) : undefined, title = text(row.HOUSE_NM);
    if (!house || !notice || !title) return;
    const start = isoDate(row.SUBSCRPT_RCEPT_BGNDE), end = isoDate(row.SUBSCRPT_RCEPT_ENDDE);
    const sourceId = `${house}:${notice}`;
    return {id:`applyhome:${sourceId}`, source:'청약홈', sourceId, category:'supported-private', title,
      operator:text(row.BSNS_MBY_NM), type:text(row.HOUSE_SECD_NM), address:text(row.HSSPLY_ADRES),
      contact:text(row.MDHS_TELNO), postedAt:isoDate(row.RCRIT_PBLANC_DE), startsAt:start, endsAt:end,
      announcementAt:isoDate(row.PRZWNER_PRESNATN_DE), applicationUrl:text(row.HMPG_ADRES), status:recruitmentStatus(start,end)};
  }).filter((item): item is Housing => !!item);
  const total = typeof data.totalCount === 'number' && Number.isFinite(data.totalCount) && data.totalCount >= 0 ? data.totalCount : undefined;
  return {items,total,rawCount:data.data.length,rejectedCount:data.data.length-items.length};
}
