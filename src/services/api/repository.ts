import { apiKeys } from '../../config/apiKeys';
import type { HousingCategory } from '../../models/housing';
import { readCache, writeCache } from '../storage';
import { fetchMyHomeNotices, fetchSupportedPrivate } from './sources';
import { createHousingRepository, type MyHomeNoticeQuery } from './repository-core';
export type { MyHomeNoticeQuery } from './repository-core';
const load = createHousingRepository({read: readCache, write: writeCache, fetch: fetchSupportedPrivate, fetchPublic: fetchMyHomeNotices, now: () => new Date()});
export function getHousingPage(category: HousingCategory, page: number, force = false, key = category === 'public' ? apiKeys.myhomeNotice : apiKeys.applyhome, query?: MyHomeNoticeQuery) {
  return load(category, page, force, key, query);
}
