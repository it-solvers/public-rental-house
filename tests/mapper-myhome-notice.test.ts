import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapMyHomeNoticeResponse, myHomeNoticeStatus } from '../src/services/api/myhomeNotice';
import { deduplicate } from '../src/services/api/filter';

// Representative actual response fields supplied by the user (서울, 공고 21605).
const base = {
  pblancId:'21605', houseSn:0, sttusNm:'일반공고', pblancNm:'[서울지역본부] 고령자 매입임대주택 예비입주자 모집공고',
  suplyInsttNm:'LH', houseTyNm:'다가구주택', suplyTyNm:'매입임대', beforePblancId:'', rcritPblancDe:'20261124',
  przwnerPresnatnDe:'20270430', suplyHoCo:'', refrnc:'LH 콜센터 : 1600-1004 (평일 : 09:00 ~ 18:00)',
  url:'https://apply.lh.or.kr/lhapply/apply/wt/wrtanc/selectWrtancInfo.do?panId=2015122300021105',
  pcUrl:'https://www.myhome.go.kr/hws/portal/sch/selectRsdtRcritNtcDetailView.do?pblancId=21605',
  hsmpNm:'', brtcNm:'서울특별시', signguNm:'은평구', fullAdres:'', pnu:'', totHshldCo:0, sumSuplyCo:90,
  rentGtn:0, enty:0, prtpay:0, surlus:0, mtRntchrg:0, beginDe:'20261221', endDe:'20261223',
};
const envelope = (item: unknown[], pageNo='1') => ({response:{header:{resultCode:'00'},body:{totalCount:'16',numOfRows:'10',pageNo,item}}});
test('actual MyHome notice fields distinguish unknown rent and populated dates/counts',()=>{
  const result=mapMyHomeNoticeResponse(envelope([base]));
  assert.equal(result.total,16); assert.equal(result.pageSize,10);
  const item=result.items[0];
  assert.equal(item.noticeId,'21605'); assert.equal(item.units,90); assert.equal(item.kind,'notice');
  assert.equal(item.regionCode,'11'); assert.equal(item.districtCode,'380');
  assert.equal(item.deposit,undefined); assert.equal(item.monthlyRent,undefined); assert.equal(item.address,undefined);
  assert.equal(item.startsAt,'2026-12-21'); assert.equal(item.endsAt,'2026-12-23'); assert.equal(item.announcementAt,'2027-04-30');
  assert.equal(item.officialUrl,base.url); assert.equal(item.houseForm,'다가구주택');
  assert.equal(myHomeNoticeStatus(item.sourceStatus,item.startsAt,item.endsAt,'2026-12-23'),'open');
  assert.equal(myHomeNoticeStatus(item.sourceStatus,item.startsAt,item.endsAt,'2026-12-24'),'closed');
});
test('same notice with no house serial preserves separate districts and stable identity',()=>{
  const result=mapMyHomeNoticeResponse(envelope([base,{...base,signguNm:'강동구',sumSuplyCo:10},{...base,signguNm:'금천구',sumSuplyCo:10}]));
  assert.equal(deduplicate(result.items).length,3);
  assert.equal(mapMyHomeNoticeResponse(envelope([{...base,sumSuplyCo:91,rentGtn:500000}])).items[0].id,result.items[0].id);
});
test('invalid rows are rejected, unknown source status does not infer recruitment',()=>{
  const result=mapMyHomeNoticeResponse(envelope([{...base,pblancId:''},{...base,suplyTyNm:'일반민간임대'},{...base,sttusNm:'알 수 없음',beginDe:'20260230'},{...base,suplyTyNm:'공공지원민간임대',beforePblancId:'21604'}]));
  assert.equal(result.rejectedCount,2);
  assert.equal(result.items[0].status,'unknown'); assert.equal(result.items[0].startsAt,undefined);
  assert.equal(result.items[1].category,'supported-private'); assert.equal(result.items[1].previousNoticeId,'21604');
  assert.throws(()=>mapMyHomeNoticeResponse({response:{header:{resultCode:'30'}}}),/인증/);
  assert.throws(()=>mapMyHomeNoticeResponse({response:{header:{resultCode:'00'},body:{item:[]}}}),/형식/);
});

test('public sale response is rejected and purchase payment fields never become rent',()=>{
  const {suplyTyNm,...sale}=base;
  const result=mapMyHomeNoticeResponse(envelope([{...sale,enty:1000000,prtpay:2000000,surlus:3000000,pcUrl:'https://www.myhome.go.kr/hws/portal/sch/selectLttotHouseDetailView.do?pblancId=21605'}]));
  assert.equal(result.items.length,0); assert.equal(result.rejectedCount,1);
});
