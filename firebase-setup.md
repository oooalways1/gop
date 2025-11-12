# Firebase 설정 가이드

## 1. Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. "프로젝트 추가" 클릭
3. 프로젝트 이름: `multiplication-game` (또는 원하는 이름)
4. Google Analytics는 선택사항
5. 프로젝트 생성 완료

## 2. Realtime Database 설정

1. Firebase Console에서 "Realtime Database" 선택
2. "데이터베이스 만들기" 클릭
3. 위치: `asia-northeast3` (서울) 또는 `us-central1` 선택
4. 보안 규칙: "테스트 모드에서 시작" 선택
5. 데이터베이스 생성 완료

## 3. 웹 앱 등록

1. Firebase Console에서 "웹" 아이콘 클릭
2. 앱 닉네임: `multiplication-game-web`
3. "Firebase Hosting도 설정" 체크 (선택사항)
4. 앱 등록 완료

## 4. 설정 정보 복사

웹 앱 등록 후 나타나는 설정 정보를 복사하여 `script.js` 파일의 `firebaseConfig` 객체에 붙여넣기:

```javascript
const firebaseConfig = {
    apiKey: "실제_API_키",
    authDomain: "실제_도메인",
    databaseURL: "실제_데이터베이스_URL",
    projectId: "실제_프로젝트_ID",
    storageBucket: "실제_스토리지_버킷",
    messagingSenderId: "실제_메시징_센더_ID",
    appId: "실제_앱_ID"
};
```

## 5. 보안 규칙 설정

Realtime Database > 규칙 탭에서 다음 규칙 설정:

```json
{
  "rules": {
    "players": {
      "$playerId": {
        ".read": true,
        ".write": true,
        ".validate": "newData.hasChildren(['id', 'name', 'totalScore', 'maxStreak'])"
      }
    }
  }
}
```

## 6. 호스팅 (선택사항)

Firebase Hosting을 사용하여 웹사이트 배포:

1. Firebase CLI 설치: `npm install -g firebase-tools`
2. 로그인: `firebase login`
3. 프로젝트 초기화: `firebase init hosting`
4. 배포: `firebase deploy`

## 7. 테스트

1. `index.html` 파일을 브라우저에서 열기
2. 닉네임 입력 후 게임 플레이
3. Firebase Console에서 데이터 확인

## 주의사항

- API 키는 공개되어도 되지만, 보안 규칙을 적절히 설정해야 함
- 실제 운영 시에는 보안 규칙을 더 엄격하게 설정 권장
- 사용자 인증을 추가하면 더 안전한 서비스 가능
