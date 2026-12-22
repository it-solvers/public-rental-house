import type { Housing } from '../../models/housing';
export interface FavoriteRefreshResult { refreshed: number; failed: number }
/** Conditional update is atomic: a favorite removed during a request stays removed. */
export async function refreshFavorites(
  snapshot: Housing[],
  fetchLatest: (item: Housing) => Promise<Housing>,
  updateIfPresent: (item: Housing) => Promise<boolean>,
): Promise<FavoriteRefreshResult> {
  let refreshed = 0;
  let failed = 0;
  for (const item of snapshot) {
    try { if (await updateIfPresent(await fetchLatest(item))) refreshed++; }
    catch { failed++; }
  }
  return {refreshed,failed};
}
