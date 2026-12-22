import type { Housing, HousingFilters } from '../../models/housing';

export function filterHousing(items: Housing[], filter: HousingFilters): Housing[] {
  return items.filter(item => {
    if (filter.query && !`${item.title} ${item.address ?? ''} ${item.provider ?? ''}`.toLowerCase().includes(filter.query.trim().toLowerCase())) return false;
    if (filter.region && !item.address?.includes(filter.region) && item.region !== filter.region) return false;
    if (filter.district && !item.address?.includes(filter.district) && item.district !== filter.district) return false;
    if (filter.type && item.type !== filter.type) return false;
    if (filter.houseForm && item.houseForm !== filter.houseForm) return false;
    if (filter.status && item.status !== filter.status) return false;
    if (filter.maxDeposit !== undefined && (item.deposit === undefined || item.deposit > filter.maxDeposit)) return false;
    if (filter.maxRent !== undefined && (item.monthlyRent === undefined || item.monthlyRent > filter.maxRent)) return false;
    if (filter.minArea !== undefined && (item.area === undefined || item.area < filter.minArea)) return false;
    if (filter.maxArea !== undefined && (item.area === undefined || item.area > filter.maxArea)) return false;
    return true;
  });
}
/** Cross-source merge requires an identical official URL, title, category and notice date. */
export function deduplicate(items: Housing[]): Housing[] {
  const result: Housing[] = [];
  const normalize = (s: string) => s.trim().replace(/\s+/g, ' ');
  const validDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0,10) === s;
  for (const item of items) {
    const duplicate = result.some(previous => {
      if (previous.source === item.source) return previous.sourceId === item.sourceId;
      return !!item.officialUrl && !!previous.officialUrl && !!item.postedAt && !!previous.postedAt &&
        item.officialUrl === previous.officialUrl && item.category === previous.category &&
        normalize(item.title) === normalize(previous.title) && item.postedAt === previous.postedAt &&
        validDate(item.startsAt) && validDate(previous.startsAt) && validDate(item.endsAt) && validDate(previous.endsAt) &&
        item.startsAt === previous.startsAt && item.endsAt === previous.endsAt;
    });
    if (!duplicate) result.push(item);
  }
  return result;
}
