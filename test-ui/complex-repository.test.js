import {getComplexPage} from '../src/services/api/complexRepository';
import {fetchMyHomeComplexes} from '../src/services/api/sources';
import {readCache,writeCache} from '../src/services/storage';
jest.mock('../src/services/api/sources',()=>({fetchMyHomeComplexes:jest.fn()}));
jest.mock('../src/services/storage',()=>({readCache:jest.fn(),writeCache:jest.fn()}));
const response={response:{header:{resultCode:'00'},body:{totalCount:'48',numOfRows:'10',pageNo:'1',item:[{hsmpSn:31870122,hsmpNm:'진천 단지',suplyTyNm:'매입임대',styleNm:'23',suplyPrvuseAr:23.92,bassRentGtn:9225000}]}}};
beforeEach(()=>{jest.clearAllMocks();readCache.mockResolvedValue(undefined);writeCache.mockResolvedValue(undefined);fetchMyHomeComplexes.mockResolvedValue(response);});
test('complex page maps observed rows and uses returned page size; cache and forced refresh are distinct',async()=>{
 const page=await getComplexPage('43','750',1);
 expect(page.items[0].kind).toBe('complex');expect(page.hasMore).toBe(true);
 expect(writeCache).toHaveBeenCalledWith('myhome:complex:43:750:1:20',page,900000);
 readCache.mockResolvedValue(page);
 expect((await getComplexPage('43','750',1)).notices[0]).toContain('기기 캐시');
 expect(fetchMyHomeComplexes).toHaveBeenCalledTimes(1);
 await getComplexPage('43','750',1,true);expect(fetchMyHomeComplexes).toHaveBeenCalledTimes(2);
 await expect(getComplexPage('43','750',2,true)).rejects.toThrow('응답 페이지');
});
