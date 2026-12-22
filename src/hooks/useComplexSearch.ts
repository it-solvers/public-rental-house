import { useRef, useState } from 'react';
import type { HousingPage } from '../models/housing';
import { getComplexPage } from '../services/api/complexRepository';
import { deduplicate } from '../services/api/filter';

export function useComplexSearch() {
  const [regionCode,setRegionCode] = useState('');
  const [districtCode,setDistrictCode] = useState('');
  const [data,setData] = useState<HousingPage>();
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState<string>();
  const generation = useRef(0);
  const pending = useRef(false);
  function reset() {generation.current++;pending.current=false;setLoading(false);setData(undefined);setError(undefined);}
  function onRegionChange(code:string) {reset();setRegionCode(code);setDistrictCode('');}
  function onDistrictChange(code:string) {reset();setDistrictCode(code);}
  async function load(more = false, force = false) {
    if (pending.current || (more && !data?.hasMore)) return;
    const request = ++generation.current;
    pending.current = true;setLoading(true);setError(undefined);
    try {
      const result = await getComplexPage(regionCode,districtCode,more ? (data?.page ?? 0)+1 : 1,force);
      if (request === generation.current) setData({...result,items:deduplicate(more ? [...(data?.items ?? []),...result.items] : result.items)});
    } catch (e) {if(request === generation.current)setError(e instanceof Error ? e.message : '단지 조회 실패');}
    finally {if(request === generation.current){pending.current=false;setLoading(false);}}
  }
  return {regionCode,districtCode,onRegionChange,onDistrictChange,items:data?.items ?? [],loading,error:error || data?.errors.join('\n') || undefined,notice:data?.notices?.join('\n'),hasMore:!!data?.hasMore,onSearch:()=>void load(),onRefresh:()=>void load(false,true),onMore:()=>void load(true)};
}
