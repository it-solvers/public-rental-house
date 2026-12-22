# API 및 데이터 상태

- 청약홈 공공지원 민간임대 Detail은 전용 엔드포인트 응답을 매핑하고 페이지/5분 캐시를 적용했다. 실제 응답 20건 매핑을 확인했으나 전체 필드의 공식 의미 대조는 남았다. 빈 값·불명확한 금액·보증 여부는 추정하지 않는다. HTTP 오류와 HTTP 200의 알려진 JSON 오류 코드도 처리한다.
- 청약홈 Mdl 요청 함수는 있으나 전용 응답 필드/단위 공식 명세 확인 전이므로 모델 매핑 및 화면 데이터 연결은 미구현이다.
- 마이홈 공고 HWSPR02와 단지 HWSPR04를 repository와 매퍼에 연결했다. 각각 실제 응답 첫 20건을 매핑했으며 공식 항목별 단위 대조는 남았다. 이름만으로 정정 공고를 삭제하지 않는다.
- 인증키는 EXPO_PUBLIC_DATA_GO_KR_KEY에서 읽으며 앱에 포함되어 추출될 수 있다. 실제 키나 원본 인증 URL은 로그에 남기지 않는다. 같은 기기에서 키 교체 시 기존 캐시가 최대 5분 남을 수 있으며 캐시 표시 및 강제 새로고침을 제공한다.
- 출처: https://www.data.go.kr/data/15108420/openapi.do , https://www.data.go.kr/data/15110581/openapi.do , https://www.data.go.kr/data/15098547/openapi.do . 각 서비스의 활용가이드 및 승인된 키가 필요하다.

## 마이홈 인증키 및 요청 코드표
- `.env`의 `EXPO_PUBLIC_MYHOME_NOTICE_KEY`, `EXPO_PUBLIC_MYHOME_COMPLEX_KEY`를 구분한다. 청약홈은 기존 `EXPO_PUBLIC_DATA_GO_KR_KEY`를 사용한다.
- docs의 260701 요청 파라미터 코드 XLSX 두 파일은 지역·유형 등의 요청 코드표이며 응답 필드나 단지 오퍼레이션 주소는 포함하지 않는다.
- 단지정보 기본 주소에 인증키로 조회를 시도했으나 DNS 해석 실패로 응답을 얻지 못했다. 인증키 자체의 유효성은 미검증이다.

## 단지정보 응답 및 조회 구현
사용자가 포털에서 확인한 실제 경로 `https://apis.data.go.kr/1613000/HWSPR04/rentalHouseGwList` 및 `response.header`, `response.body.item` 응답에 대응했다. `hsmpSn` 단지 번호, `hsmpNm`, `insttNm`, `rnAdres`, 지역 코드/이름, `suplyTyNm`, `styleNm`, `houseTyNm`, `suplyPrvuseAr`, `suplyCmnuseAr`, `bassRentGtn`, `bassMtRntchrg`, `bassCnvrsGtnLmt`, `hshldCo`를 매핑한다. `hshldCo`는 모집 세대수로 사용하지 않는다. 동일 단지·주택형의 서로 다른 조건은 유지한다. 주택형 고유 ID가 없어 복합 식별자는 조건 버전 기준이며 갱신시 식별자가 변경될 수 있다. 금액 원 단위 및 면적 ㎡ 단위 표시는 제공 샘플 기준 잠정 매핑이며 공식 필드 정의와 추가 대조가 필요하다. `competDe`, PNU, 난방, 주차, 엘리베이터 및 건축 형태 관련 미확인 필드와 모집 기간, 반환보증은 매핑하지 않는다. 앱 실호출은 DNS 실패했으며 샘플 기반 검증을 수행했다.

## 마이홈 모집공고
사용자가 제공한 공공임대 모집공고 응답을 바탕으로 pblancId, 지역별 행, 공고명, 공급기관, 유형, 일정과 URL을 매핑했다. 동일 공고번호의 서로 다른 시군구는 보존한다. 0인 임대 금액은 미확인으로 처리한다. 정정·취소 등 원본 상태의 의미는 추가 확인이 필요하므로 일반공고 외에는 접수 상태를 추정하지 않는다. 공공분양 API는 호출하지 않는다. 이 실행 환경의 실 API 및 금액 단위 검증은 남아 있다.
