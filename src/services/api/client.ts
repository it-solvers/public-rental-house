export class ApiError extends Error {
  constructor(public kind: 'key' | 'network' | 'quota' | 'response' | 'timeout', message: string) { super(message); }
}
type JsonObject = Record<string, unknown>;
function record(value: unknown): JsonObject | undefined { return value && typeof value === 'object' && !Array.isArray(value) ? value as JsonObject : undefined; }
/** Official gateway codes: https://www.data.go.kr/tcs/dss/selectErrCodePopupView.do */
export function checkGatewayError(value: unknown): void {
  const root = record(value), response = record(root?.response), error = record(root?.OpenAPI_ServiceResponse);
  const headers = [record(response?.header), record(root?.header), record(error?.cmmMsgHeader), root];
  for (const header of headers) {
    const code = header?.resultCode ?? header?.returnReasonCode ?? header?.errCode;
    if (typeof code !== 'string' && typeof code !== 'number') continue;
    const normalized = String(code).trim().replace(/^0+/, '') || '0';
    if (normalized === '0') continue;
    if (normalized === '22' || normalized === '23') throw new ApiError('quota', 'API 호출 한도를 초과했습니다.');
    if (['20','30','31','32','33'].includes(normalized)) throw new ApiError('key', 'API 인증 또는 사용 승인을 확인해 주세요.');
    throw new ApiError('response', `API 제공기관 오류 (코드 ${normalized.replace(/[^A-Za-z0-9_-]/g, '').slice(0,16)})`);
  }
}
const inflight = new Map<string, Promise<unknown>>();
export async function requestJson(url: string, params: Record<string, string | number>, key: string): Promise<unknown> {
  if (!key.trim()) throw new ApiError('key', '공공데이터 API 인증키가 설정되지 않았습니다.');
  const query = new URLSearchParams();
  Object.entries(params).forEach(([name, value]) => query.append(name, String(value)));
  query.append('serviceKey', key.trim());
  const address = `${url}?${query}`;
  const current = inflight.get(address);
  if (current) return current;
  const request = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(address, { signal: controller.signal });
      if (response.status === 429) throw new ApiError('quota', 'API 호출 한도를 초과했습니다.');
      if (response.status === 401 || response.status === 403) throw new ApiError('key', 'API 인증 또는 사용 승인을 확인해 주세요.');
      if (!response.ok) throw new ApiError('response', `API 응답 오류 (${response.status})`);
      let payload: unknown;
      try { payload = await response.json() as unknown; } catch { throw new ApiError('response', 'API 응답 형식이 올바르지 않습니다.'); }
      checkGatewayError(payload);
      return payload;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (controller.signal.aborted) throw new ApiError('timeout', 'API 응답 시간이 초과되었습니다.');
      throw new ApiError('network', '네트워크 연결을 확인해 주세요.');
    } finally { clearTimeout(timer); }
  })();
  inflight.set(address, request);
  try { return await request; } finally { inflight.delete(address); }
}
