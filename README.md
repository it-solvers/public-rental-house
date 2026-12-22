# 임대주택 찾기 (개발 중)

정부 공식 앱이 아닌 독립적인 Expo 모바일 앱입니다. 마이홈 모집공고·단지와 청약홈 공공지원 민간임대의 목록·상세 및 관심 저장을 제공합니다. 세 API의 실제 응답을 앱 매퍼로 변환했지만, 청약홈 주택형 상세 연결, 일부 필드의 공식 단위 확인 및 Android 기기 검증이 남아 있어 전체 개발 완료 상태는 아닙니다.

## 실행
Node 22.13 이상과 Android SDK가 필요합니다. 인터넷이 가능한 환경에서 `npm install` 후 `.env.example`을 `.env`로 복사하고 각 공공데이터 서비스 사용 승인 및 디코딩 인증키를 설정합니다. `npm run start` 또는 `npm run android`로 실행하고, `npm run verify`로 타입·단위·UI 검사를 실행합니다. API 키는 앱에 포함되면 추출 가능하므로 공개 배포 전에 운영 방안을 검토해야 합니다.

Android JS 번들 생성은 성공했지만 기기 실행·APK/AAB 빌드는 미검증입니다. 데이터 계약, 미완료 및 테스트 결과는 [TASKS.md](TASKS.md), [TEST-REPORT.md](TEST-REPORT.md), [PROGRESS.md](PROGRESS.md)를 확인하세요.
