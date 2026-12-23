# 에이전트 작업 현황

| 작업 ID | 역할 | 실제 에이전트 ID | 상태 | 수정 범위 | 검증/장애 |
|---|---|---|---|---|---|
| P0-A | 현황 조사 | /root/audit | 검증 완료 | 읽기 전용 | 기존 앱 없음 |
| P0-B | QA 조사 | /root/tests_audit | 검증 완료 | 읽기 전용 | 기존 테스트 없음 |
| DATA-01 | DATA | /root/audit | 통합 대기 | src/services/api, src/services/storage, tests/data* | 요청·저장소 작성; 매핑·실호출 미완료 |
| UI-01 | UI | /root/tests_audit | 통합 대기 | src/features, src/components, src/theme | LEAD 통합 및 타입 검사; UI 실행 미검증 |
| QA-01 | QA | /root/tests_audit | 결과 회수 | 읽기 전용 | 핵심 결함 기록, 일부 수정; 재검증 필요 |

실제 서브 에이전트는 최대 두 개를 동시 사용했으며 중첩 생성하지 않았다. 사용량 수치는 확인되지 않았다.

| 작업 ID | 역할 | 실제 에이전트 ID | 상태 | 수정 범위 | 마지막 확인 / 검증 |
|---|---|---|---|---|---|
| DATA-02 | A / DATA | /root/mapper | 실행 중 | src/services/api, src/services/storage, tests/data*, tests/mapper* | 매퍼·페이지·중복·캐시·repository 구현 위임 |
| UI-02 | B / UI | /root/ui | 실행 중 | src/features, src/components, src/theme, tests/ui* | 목록·상세·필터 UI 구현 위임 |

## 재개 작업 결과 (2026-12-22)

| 작업 ID | 역할 | 실제 에이전트 ID | 상태 | 수정 범위 | 검증/장애 |
|---|---|---|---|---|---|
| DATA-02~05 | A / DATA | /root/mapper | 통합 대기 | src/services/api, src/services/storage, tests/data*, tests/mapper* | 잠정 청약홈 매핑·페이징·캐시·마이그레이션; 모의 및 Node SQLite 통과 |
| DATA-06~10 | A / DATA | /root/mapper | 통합 대기 | src/services/api, tests/data*, tests/mapper* | 공식 가이드 미확보; 오류 코드·안전한 중복·식별자 개선 |
| UI-02~06 | B / UI | /root/ui | 통합 대기 | src/features, src/components, test-ui | FlatList, 필터·상세 상태, UI 테스트; 실제 기기 미검증 |
| QA-02~07 | A/B / QA | /root/ui, /root/mapper | 결과 회수 | 읽기 전용 및 test-ui/hook.test.js | 독립 검토와 경쟁 조건 테스트, 남은 사항 TASKS 참조 |

최종 통합 검사는 LEAD가 별도 실행했다. 실제 서브 에이전트 최대 동시 2개를 준수했으며 사용량 수치는 제공되지 않았다.

| 작업 ID | 역할 | 실제 에이전트 ID | 상태 | 수정 범위 | 검증/장애 |
|---|---|---|---|---|---|
| MYHOME-01 | DATA 조사 | /root/myhome_docs | 외부 조건 대기 | 읽기 전용 | docs/api/ 부재, 포털 첨부 링크 미확보 |
| MYHOME-02 | DATA | /root/codes | 검증 완료 | src/constants/myhomeCodes.ts, tests/myhome-codes.test.ts | 공식 요청 코드표 16 시도·256 시군구, 단위 2개 통과 |

| 작업 ID | 역할 | 실제 에이전트 ID | 상태 | 수정 범위 | 검증/장애 |
|---|---|---|---|---|---|
| COMPLEX-01 | DATA | /root/complex_mapper | 검증 완료 | src/services/api/myhomeComplex.ts, tests/myhome-complex.test.ts | 사용자 제공 실제 응답 매핑 |
| COMPLEX-02 | UI | /root/complex_ui | 검증 완료 | src/features/screens.tsx, src/components/ui.tsx, test-ui/complex.test.js | 단지 화면 및 상세 구분 |

| 작업 ID | 역할 | 실제 에이전트 ID | 상태 | 수정 범위 | 검증/장애 |
|---|---|---|---|---|---|
| NOTICE-01 | DATA | /root/notice_data | 결과 회수 | MyHome mapper/repository, 데이터 테스트 | 사용자 제공 실제 응답 |
| NOTICE-02 | UI | /root/notice_ui | 검증 완료 | 화면/카드/notice UI 테스트 | 공식 조건 검색 및 지역별 정보 |

NOTICE-01 에이전트는 사용량 제한으로 종료되었으며 LEAD가 현재 소스를 검토하고 통합 검사를 수행했다.

## 2026-12-23 재검증

| 역할 | 실제 에이전트 ID | 범위 및 결과 |
|---|---|---|
| DATA | /root/data | API 서비스·데이터 테스트 검토, Node 모의 테스트 33개 통과. 청약홈 주택형 필드·조건의 공식 근거 부족으로 연결 보류. |
| UI | /root/ui | 화면·컴포넌트·훅 검토, 현재 불러온 항목만 필터링한다는 안내 개선. 모의 UI 테스트 15개 통과. |
| LEAD | /root | 실제 API 세 종류의 응답을 앱 요청·매퍼로 각각 20건씩 변환(제외 0건). 통합 검사 및 문서 갱신. |

서브 에이전트는 최대 2개 동시 실행했고 중첩 생성하지 않았다. 실제 API 검증은 기기 UI 검증이나 모든 필드의 공식 의미 검증과 다르다.

## 2026-12-23 첨부 이미지 기준 홈 화면

- LEAD(`/root`) 단독 작업, 서브 에이전트 위임 없음.
- `ReferenceHome.tsx`로 홈 화면 분리. 첨부 이미지의 배너·가이드·지도·썸네일을 로컬 이미지 영역으로 표시하고 검색·공고·더보기·가이드는 네이티브 컴포넌트로 구현.
- 모집공고 및 상태는 기존 API 데이터 사용. 인기 콘텐츠는 첨부 이미지 미리보기이며 지도는 정적 참고 이미지. 기존 탭 기능과 이름 유지.
- 검증: TypeScript 검사 및 Expo 웹 내보내기 통과. API 실호출 및 기기 시각 검증은 이번 작업에서 수행하지 않음.
- 기존 모의 UI 테스트 15개 중 13개 통과, 상세 화면 관련 2개 실패. 수정하지 않은 상세 화면은 라벨과 값을 분리해 렌더링하지만 기존 테스트는 `소재지: …`, `전용면적: …` 형태의 단일 Text를 찾고 있음.

## 2026-12-23 나머지 탭 스타일 통일 및 별도 에뮬레이터 실행

- LEAD(`/root`) 단독 작업, 위임 없음. 공공임대·민간지원·관심주택·설정 및 단지검색·상세 화면의 제목, 여백, 입력 필드, 구분선, 버튼을 홈 화면과 통일.
- 공고는 구분선 목록과 모집 상태·관심 버튼으로 표시. 설정은 관심 조건·화면 설정·이용 안내·기록 관리로 구분. 기존 검색·저장 콜백 유지.
- 기존 상세 화면 UI 테스트의 단일 텍스트 검색을 접근성 행 라벨 검색으로 수정. 모의 UI 테스트 6개 모음 15개 모두 통과, TypeScript 및 웹 내보내기 통과.
- 기존 `emulator-5554`(PK_Phone)는 유지. 동일 AVD의 별도 읽기 전용 실행은 에뮬레이터의 인스턴스 잠금으로 실패해 종료되었고, 별도 `PK_Tablet`을 `emulator-5556`으로 실행. 새 기기에만 캐시된 Expo Go 58 설치, 별도 Metro 포트 8082 연결.
- 새 Android 에뮬레이터의 앱 실행·공공임대 화면 실제 렌더링을 스크린샷으로 확인. 별도의 API 응답 정확성 검증은 수행하지 않음.
## 2026-12-23 홈 상단 광고 제거

- LEAD(`/root`) 단독 작업, 서브 에이전트 위임 없음.
- `ReferenceHome.tsx`에서 최상단 휴대폰안심 광고 이미지 렌더링 제거. 검색 영역이 화면 상단에 표시됨.
- 검증: TypeScript 검사 통과, 모의 UI 테스트 6개 모음 15개 통과. API 실호출 및 기기 시각 검증은 수행하지 않음.

