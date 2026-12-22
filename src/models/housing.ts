export type HousingCategory = 'public' | 'supported-private';
export type RecruitmentStatus = 'upcoming' | 'open' | 'closed' | 'unknown';
export interface Housing {
  id: string; source: string; sourceId: string; category: HousingCategory;
  kind?: 'notice' | 'complex';
  noticeId?: string; previousNoticeId?: string; sourceStatus?: string;
  complexId?: string; houseStyle?: string; houseForm?: string; commonArea?: number;
  conversionDepositLimit?: number; complexHouseholds?: number; regionCode?: string; districtCode?: string;
  title: string; provider?: string; operator?: string; supportAgency?: string;
  type?: string; address?: string; region?: string; district?: string;
  deposit?: number; monthlyRent?: number; area?: number; units?: number;
  postedAt?: string; startsAt?: string; endsAt?: string; announcementAt?: string;
  moveInAt?: string; eligibility?: string; guarantee?: string; contact?: string;
  officialUrl?: string; applicationUrl?: string; status: RecruitmentStatus;
}
export interface HousingFilters { query?: string; houseForm?: string; region?: string; district?: string; type?: string; status?: RecruitmentStatus; maxDeposit?: number; maxRent?: number; minArea?: number; maxArea?: number }
export interface Settings { region: string; housingTypes: string[]; theme: 'light' | 'dark' | 'system' }
export interface HousingPage { items: Housing[]; page: number; hasMore: boolean; fetchedAt: string; errors: string[]; notices?: string[] }
