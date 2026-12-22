import type { Housing } from '../../models/housing';
import { ApiError, checkGatewayError } from './client';

type Row = Record<string, unknown>;

function record(value: unknown): Row | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Row : undefined;
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function identifier(value: unknown): string | undefined {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) return String(value);
  const candidate = text(value);
  return candidate && /^\d+$/.test(candidate) ? candidate : undefined;
}

function nonNegativeNumber(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : undefined;
  // The observed API returns numeric amounts/areas; blanks must not become zero.
  return undefined;
}

function pageInteger(value: unknown): number | undefined {
  const candidate = typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : value;
  return typeof candidate === 'number' && Number.isSafeInteger(candidate) && candidate >= 0 ? candidate : undefined;
}

function mapRow(value: unknown): Housing | undefined {
  const row = record(value);
  if (!row) return undefined;
  const complexId = identifier(row.hsmpSn);
  const title = text(row.hsmpNm);
  if (!complexId || !title) return undefined;

  const type = text(row.suplyTyNm);
  const houseStyle = text(row.styleNm);
  const area = nonNegativeNumber(row.suplyPrvuseAr);
  const commonArea = nonNegativeNumber(row.suplyCmnuseAr);
  const houseForm = text(row.houseTyNm);
  const deposit = nonNegativeNumber(row.bassRentGtn);
  const monthlyRent = nonNegativeNumber(row.bassMtRntchrg);
  const conversionDepositLimit = nonNegativeNumber(row.bassCnvrsGtnLmt);
  // The response has a complex serial number, but no unique row ID. The composite
  // preserves rows that share a style yet differ in area or rental conditions.
  // Prices can change, so this identity identifies an observed row version rather
  // than a guaranteed permanent housing-model identity.
  const sourceId = JSON.stringify([
    complexId, type, houseStyle, houseForm, area, commonArea, deposit, monthlyRent, conversionDepositLimit,
  ]);
  return {
    id: `myhome:complex:${sourceId}`,
    source: '마이홈', sourceId,
    category: type === '공공지원민간임대' ? 'supported-private' : 'public',
    kind: 'complex', complexId, title, provider: text(row.insttNm),
    region: text(row.brtcNm), district: text(row.signguNm),
    regionCode: text(row.brtcCode), districtCode: text(row.signguCode),
    address: text(row.rnAdres), type, houseStyle, houseForm, area, commonArea,
    complexHouseholds: pageInteger(row.hshldCo), deposit, monthlyRent, conversionDepositLimit,
    status: 'unknown',
  };
}

export function mapMyHomeComplexResponse(payload: unknown): {
  items: Housing[]; total: number; page: number; pageSize: number; rawCount: number; rejectedCount: number;
} {
  checkGatewayError(payload);
  const root = record(payload);
  const response = record(root?.response);
  const header = record(response?.header);
  const body = record(response?.body);
  const total = pageInteger(body?.totalCount);
  const page = pageInteger(body?.pageNo);
  const pageSize = pageInteger(body?.numOfRows);
  if (header?.resultCode !== '00' || !body || !Array.isArray(body.item) || total === undefined || page === undefined || page < 1 || pageSize === undefined || pageSize < 1) {
    throw new ApiError('response', '마이홈 단지정보 응답 형식이 올바르지 않습니다.');
  }
  const items = body.item.map(mapRow).filter((item): item is Housing => item !== undefined);
  return { items, total, page, pageSize, rawCount: body.item.length, rejectedCount: body.item.length - items.length };
}
