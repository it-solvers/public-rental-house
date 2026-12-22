# 구조
App.tsx는 내비게이션과 UI를 연결하고 useHousingApp은 페이지 및 설정 상태를 관리한다. src/features는 화면과 관심 갱신 orchestration, src/components는 공통 UI, src/theme은 색상, src/models는 공통 모델이다. src/services/api는 요청, 청약홈 잠정 매퍼·repository·필터, src/services/storage는 SQLite 저장소·버전별 마이그레이션이다. tests와 test-ui는 Node 단위·SQLite 및 모의 UI 테스트다. 마이홈 매퍼·단지 repository와 청약홈 주택형 매핑은 미구현이다.
