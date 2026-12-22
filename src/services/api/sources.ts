import { requestJson } from './client';

export interface MyHomeParameters {
  pageNo: number;
  numOfRows: number;
  brtcCode?: string;
  signguCode?: string;
  suplyTy?: string;
  lfstsTyAt?: string;
  bassMtRntchrgSe?: string;
}
/** Response mapping requires the official utilization guide and a verified sample. */
export function fetchMyHomeNotices(key: string, params: MyHomeParameters): Promise<unknown> {
  return requestJson('https://apis.data.go.kr/1613000/HWSPR02/rsdtRcritNtcList', Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined)) as Record<string, string | number>, key);
}
export interface MyHomeComplexParameters {
  brtcCode: string;
  signguCode: string;
  pageNo: number;
  numOfRows: number;
}
export function fetchMyHomeComplexes(key: string, params: MyHomeComplexParameters): Promise<unknown> {
  return requestJson('https://apis.data.go.kr/1613000/HWSPR04/rentalHouseGwList', { ...params }, key);
}
export function fetchSupportedPrivate(key: string, page = 1, perPage = 20): Promise<unknown> {
  return requestJson('https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getPblPvtRentLttotPblancDetail', { page, perPage, returnType: 'JSON' }, key);
}
export function fetchSupportedPrivateModels(key: string, houseNo: string, noticeNo: string, page = 1, perPage = 20): Promise<unknown> {
  return requestJson('https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getPblPvtRentLttotPblancMdl', { page, perPage, returnType: 'JSON', 'cond[HOUSE_MANAGE_NO::EQ]': houseNo, 'cond[PBLANC_NO::EQ]': noticeNo }, key);
}
/** Detail lookup parameters use the public data portal condition syntax. */
export function fetchSupportedPrivateById(key: string, houseNo: string, noticeNo: string): Promise<unknown> {
  return requestJson('https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getPblPvtRentLttotPblancDetail', { page: 1, perPage: 20, returnType: 'JSON', 'cond[HOUSE_MANAGE_NO::EQ]': houseNo, 'cond[PBLANC_NO::EQ]': noticeNo }, key);
}
