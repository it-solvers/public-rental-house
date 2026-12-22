# 테스트 결과 (2026-12-22)

- 최종 `npm run verify`: TypeScript 오류 0, Node 테스트 19개 성공/실패 0/건너뜀 0, Jest UI 테스트 9개 성공/실패 0/건너뜀 0. 인접 프로젝트 node_modules 임시 링크를 사용했으며 독립 설치가 아니다.
- 모의 API 테스트: 공공지원 민간임대 잠정 매핑, 누락·숫자 식별자, 한국 날짜 상태, 보수적 교차출처 중복, HTTP·본문 오류, 키 인코딩, 중복 요청, 페이지/캐시 및 관심 단건 갱신. 실제 API 호출이 아니다.
- Node 내장 SQLite 테스트: 초기 마이그레이션·재실행·실패 롤백·상위 스키마 보호. Expo SQLite와 Android 기기에서의 CRUD/마이그레이션은 미검증이다.
- UI 모의 테스트: 목록 빈 상태/오류/캐시 안내, 필터 초기화 및 다음 페이지, 상세 표시, StrictMode 초기 로딩, 강제 새로고침과 관심 등록 동시성.
- 최종 `CI=1 EXPO_NO_TELEMETRY=1 expo export --platform android --output-dir /private/tmp/public-rental-expo-export-verified2`: 성공. Android JavaScript 번들이며 APK·AAB·기기 실행이 아니다.
- 기존 `npm install`은 DNS ENOTFOUND, 오프라인 설치는 ENOTCACHED; `adb devices`는 소켓 생성 Operation not permitted. 재시도 전 환경 변화 필요.
- 미검증: API 3종 실제 응답·승인 키, 마이홈 Mapper 및 단지조회, 청약홈 주택형, Expo SQLite 기기 CRUD, Android 뒤로가기·접근성·실제 화면, Android APK/AAB, ESLint/포맷/순환참조 및 취약점 검사.
- 독립 QA 수정: 로딩 중 강제 재조회 및 연속 요청, 빠른 관심 토글, 캐시 안내, 날짜 없는 교차출처 중복, 외부 URL 확인. 잔여: 같은 기기의 키 교체 후 최대 5분 기존 캐시 표시 가능(안내 및 강제 새로고침 제공), XML 형식 오류는 세부 코드 분류 없이 응답 오류 처리, 전체 페이지를 대상으로 한 검색은 미구현.

마이홈 재개 검증: `npm run verify` 타입 검사 통과, Node 20개, Jest 9개 통과. 추가된 테스트는 공식 공개 요청변수와 코드 문자열의 보존만 검증하며 응답 매핑 또는 실호출 검증은 아니다.

인증키 분리 및 공식 요청 코드표 반영: 최종 `npm run verify` 타입 검사 통과, Node 22개 및 Jest 9개 통과. 단지 실호출 DNS 실패, 모집공고 키 미설정으로 실호출 미검증.

단지정보 통합: 타입 검사 통과, Node 26개, Jest 12개 통과. 제공된 포털 응답의 실제 구조 기준 모의 검증(48건/10행/1페이지), 다중 주택형, 누락/0, 페이지 검증, 캐시와 검색/상세 테스트. 현 환경의 실호출은 DNS 실패. 단지 금액·면적 단위와 세대수 집계 범위의 공식 정의 및 실제 기기 검증은 대기.

모집공고 통합 재검증: `npm run verify` TypeScript 통과, Node 테스트 32개 및 UI 테스트 14개 통과. 실제 제공 응답 구조를 이용한 모의 매핑·지역별 행·분양 제외·캐시·관심 갱신 검사. `EXPO_NO_DOTENV=1 expo export --platform android --output-dir /private/tmp/public-rental-notice-export` 번들 생성 성공. 실제 API 호출 및 APK·기기 실행은 미검증.

주택유형 선택 검증: `npm run verify` 타입 검사 및 Node 33개, UI 15개 통과. 선택·전체 해제와 미제공 유형 제외를 모의 테스트했다. 실제 기기 실행은 확인하지 못했다.

2026-12-23: 실제 API 호출과 앱의 요청·매퍼 코드를 사용하여 청약홈 공고, 마이홈 공고, 서울 종로구 마이홈 단지 각 첫 20건을 변환했다. 각 20건 변환, 제외 0건. 청약홈 주택형은 HTTP 200과 응답 필드만 확인했으며 조건을 넣어도 전체 건수가 반환되어 공고별 연결을 검증하지 못했다. API 필드의 의미와 단위 전부를 검증한 것은 아니다. `npm run verify`는 타입 검사, Node 33개 및 모의 UI 15개 통과. `adb devices`에서 연결 기기는 없었다.
