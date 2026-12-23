# 나의 가계부 (Next.js + SQLite)

내 컴퓨터에서만 돌아가는 개인 가계부입니다. 가입이 필요 없고, 데이터는 이 폴더의 `budget.db` 파일에 저장됩니다.

## 실행

```bash
npm install      # 처음 한 번
npm run dev      # http://localhost:3000 접속
```

매일 쓸 때는 더 빠른 프로덕션 모드를 권장합니다:

```bash
npm run build
npm start
```

- Node.js 22.13 이상 필요 (내장 `node:sqlite` 사용, 별도 DB 설치 없음)
- `budget.db`가 없으면 첫 실행 때 자동으로 생성됩니다.
- 백업: 서버를 끄고 `budget.db` 파일을 복사해 두면 됩니다.
- `budget.db`는 `.gitignore`에 들어 있어 git에 올라가지 않습니다.

## 온라인 체험판 (GitHub Pages)

포트폴리오에는 서버 없이 도는 체험판이 올라가 있습니다: https://hoon-jang007.github.io/my-arcade/my-budget-local/

- 화면은 같고, 데이터만 SQLite 대신 그 브라우저의 localStorage에 저장합니다 (`lib/localStore.js`).
- 다시 만들기: `npm run build:pages` → 생긴 `out/` 폴더 내용을 포트폴리오의 `my-budget-local/`에 덮어씁니다.
- 체험판 빌드는 `*.pages.js` 파일(`app/page.pages.js`, `app/layout.pages.js`)만 페이지로 씁니다.
- 체험판을 빌드한 뒤 PC용으로 `npm start`를 하려면 먼저 `npm run build`를 다시 실행하세요.

## 파일 구성

- `app/BudgetView.js`: 가계부 화면 (PC용·체험판 공용)
- `app/page.js` + `app/actions.js` + `lib/db.js`: PC용, `budget.db`에 저장
- `app/page.pages.js` + `lib/localStore.js`: 체험판, 브라우저에 저장

## 기능

- 수입/지출 입력 (원화, 금액 자동 콤마, 분류, 메모, 날짜)
- 월별 내역 목록 (날짜별로 묶음), 삭제 (확인 후)
- 이번 달 수입·지출·잔액 요약, 분류별 지출 비율, 카테고리별 원형 차트 (휴대폰에서는 눌러서 보기)
- 최근 12개월 월별 요약 표
