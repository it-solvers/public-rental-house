# 임대주택 찾기 (개발 중)

정부 공식 앱이 아닌 독립적인 Expo 모바일 앱입니다. **아직 전체 서비스가 완성되지 않았습니다.** 공공지원 민간임대는 모의 응답을 이용한 목록·상세·관심 저장 연결을 구현했으나, 해당 전용 API의 공식 세부 스키마 및 실호출 검증이 필요합니다. 마이홈 모집공고·단지와 청약홈 주택형 응답 매핑은 미구현입니다.

## 실행
Node 22.13 이상과 Android SDK가 필요합니다. 인터넷이 가능한 환경에서 `npm install` 후 `.env.example`을 `.env`로 복사하고 각 공공데이터 서비스 사용 승인 및 디코딩 인증키를 설정합니다. `npm run start` 또는 `npm run android`로 실행하고, `npm run verify`로 타입·단위·UI 검사를 실행합니다. API 키는 앱에 포함되면 추출 가능하므로 공개 배포 전에 운영 방안을 검토해야 합니다.

현재 개발 환경에서는 레지스트리 접근이 차단되어 독립 설치를 완료하지 못했습니다. `node_modules`는 이 컴퓨터의 다른 프로젝트를 가리키는 임시 링크입니다. Android JS 번들 생성은 성공했지만 기기 실행·APK/AAB 빌드는 미검증입니다. 데이터 계약, 미완료 및 테스트 결과는 [TASKS.md](TASKS.md), [TEST-REPORT.md](TEST-REPORT.md), [PROGRESS.md](PROGRESS.md)를 확인하세요.
# public-rental-house
# public-rental-house
# public-rental-house
