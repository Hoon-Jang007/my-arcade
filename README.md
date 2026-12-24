# my-arcade

코드를 모르는 직장인이 **Claude Code(AI)와 함께** 만든 웹 게임과 3D 작품 모음입니다.
모든 작품은 설치 없이 브라우저에서 HTML 파일을 열면 바로 실행되고, 휴대폰에서도 터치로 조작할 수 있습니다.

바로 실행해 보기: https://hoon-jang007.github.io/my-arcade/

첫 화면(`index.html`)에서 작품 카드를 눌러 실행하거나, 아래 표의 파일을 직접 열어 보세요.

## 작품

| 작품 | 종류 | 파일 | 한 줄 소개 |
| --- | --- | --- | --- |
| 벽돌깨기 | 2D 게임 | [`my-arcade/game.html`](my-arcade/game.html) | 패들로 공을 튕겨 6줄 × 10개의 벽돌을 깨는 고전 아케이드 게임 |
| Valley Drone | 3D 게임 | [`3D-Game/index.html`](3D-Game/index.html) | 산맥 사이 계곡을 드론으로 날며 점점 작아지는 링을 통과하는 비행 게임 |
| 우리 집 3D 투어 | 3D 월드 | [`3D_RPG/home-3d.html`](3D_RPG/home-3d.html) | 거실·주방·안방·작은방·욕실을 가구까지 배치한 3D 아파트 모형 |
| 우리 집 3D (1단계) | 3D 월드 | [`3D_RPG/world.html`](3D_RPG/world.html) | 위 투어의 기본 구조판: 바닥·벽·창문·문·조명만 있는 버전 |
| 클라우드 가계부 | 웹 앱 | [`my-budget/`](https://hoon-jang007.github.io/my-arcade/my-budget/) | 수입·지출을 Supabase 클라우드 DB에 저장하는 휴대폰용 가계부 (체험판) |
| 나의 가계부 (SQLite) | 웹 앱 | [`my-budget-local/`](https://hoon-jang007.github.io/my-arcade/my-budget-local/) | 내 PC의 SQLite 파일에 저장하는 개인 가계부. 온라인 체험판은 브라우저에 저장 |
| HPM 캐비닛 IO 구성 3D | 업무 도구 | [`HPM/index.html`](HPM/index.html) | IO 캐비닛 5면, IOP 슬롯 225개를 3D로 보고 슬롯별 정비이력을 기록 |
| 토마토마켓 | 웹 서비스 | [사이트 열기](https://tomato-market-woad.vercel.app) | 이메일 회원가입·로그인, 상품 등록·수정·삭제, 토스페이먼츠 테스트 결제를 갖춘 동네 중고거래 서비스 |

### 벽돌깨기

- 목숨 5개, 벽돌을 깰수록 공이 빨라집니다. 위쪽 줄일수록 점수가 높습니다(10~60점).
- 조작: `←` `→` 또는 마우스로 패들 이동, `Space` 또는 클릭으로 발사·일시정지
- 휴대폰: 손가락으로 끌어 패들 이동, 화면을 눌러 발사, 일시정지 버튼으로 멈춤
- 기술: HTML Canvas, JavaScript · 자세한 규칙은 [`my-arcade/NOTES.md`](my-arcade/NOTES.md)

### Valley Drone

- 링을 통과할 때마다 다음 링이 5%씩 작아집니다.
- 링 가운데 과녁을 맞히면 천둥번개가 치고 드론이 5%씩 작아집니다.
- 링 중심을 통과해 **PERFECT!**가 뜨면 화면 전체가 한 번 반짝이고 종소리가 납니다.
- 그래픽: 산·하늘이 비치는 반사 강물, 지층이 보이는 암벽, 침엽수·활엽수·바위, 빛 번짐(블룸)과 렌즈 비네트로 실사 느낌
- 배경음악: 음악 파일 없이 Web Audio로 직접 합성한 웅장하고 경쾌한 곡(현악·금관·팀파니·드럼, D장조 132BPM)
- 조작: `↑` `↓` 전진·후진, `←` `→` 좌우 이동, `A` `D` 상승·하강, `Space` 발사, `M` 음악 켜기/끄기
- 휴대폰: 화면 아래 방향 버튼(왼쪽)과 상승·하강·발사 버튼(오른쪽)으로 조종. 가로 화면 추천
- 주소 끝에 `#play`를 붙이면 시작 화면 없이 바로 비행합니다.
- 기술: Three.js, 절차적 지형 생성, Sky·Water 효과, 후처리(블룸), Web Audio 음악 합성 · 자세한 설명은 [`3D-Game/plan.md`](3D-Game/plan.md)

### 우리 집 3D 투어

- 가로 12m × 세로 9m 아파트를 3D로 둘러봅니다. 대리석·무늬목·벽지 무늬는 그림 파일 없이 캔버스로 직접 그렸습니다.
- 조작: 마우스 왼쪽 드래그로 회전, 휠로 확대·축소, 오른쪽 드래그로 이동
- 휴대폰: 한 손가락으로 회전, 두 손가락으로 확대·축소·이동. 방 버튼은 화면 아래 막대에 있음
- 왼쪽 방 버튼이나 숫자 키(`0` 전체, `1`~`5` 각 방)로 카메라가 그 방으로 이동합니다.
- 기술: Three.js, OrbitControls, RoomEnvironment · 계획서는 [`3D_RPG/PLAN.md`](3D_RPG/PLAN.md)

### 클라우드 가계부

- 수입·지출을 적으면 Supabase에 저장돼 휴대폰과 PC에서 같은 내역을 봅니다. 월별 잔액, 카테고리별 지출, 날짜별 내역을 보여줍니다.
- 누구나 써 볼 수 있는 체험판입니다. 실제 개인 정보는 적지 마세요.
- 기술: Next.js, Supabase, Tailwind CSS · 소스와 다시 빌드하는 방법은 [`my-budget-supabase/README.md`](my-budget-supabase/README.md)

### 나의 가계부 (SQLite)

- 가입 없이 쓰는 개인 가계부. 내 PC에서 실행하면 데이터가 `budget.db`(SQLite) 파일 하나에 저장됩니다.
- 월별 수입·지출·잔액, 분류별 지출 막대와 원형 차트, 날짜별 내역, 최근 12개월 요약
- 온라인 체험판(`my-budget-local/`)은 같은 화면을 쓰고, 데이터는 그 브라우저(localStorage)에만 저장됩니다. 휴대폰에서도 바로 쓸 수 있습니다.
- 기술: Next.js, Node 내장 SQLite(`node:sqlite`), 서버 액션 · 소스와 실행 방법은 [`my-budget-sqlite/README.md`](my-budget-sqlite/README.md)

### HPM 캐비닛 IO 구성 3D

- 캐비닛을 고르고 슬롯을 누르면 해당 카드로 이동하고 정비이력이 열립니다.
- 휴대폰: 한 손가락으로 회전, 두 손가락으로 확대·축소. 3D에서 카드를 누르면 아래 상세·정비이력으로 내려갑니다.
- 온라인(GitHub Pages)에서는 정비이력이 그 브라우저에만 저장되고, 엑셀로 내보내고 불러올 수 있습니다.
- 정비이력을 로컬 DB와 엑셀 파일에 저장하려면 Node.js 서버로 실행합니다.

```bash
cd HPM
npm install
node server.js   # 또는 start.bat → http://localhost:8080
```

서버 없이 열면 정비이력은 그 브라우저에만 저장됩니다.

### 토마토마켓

- 동네 기반 중고거래 웹 서비스. 상품 목록(사진·가격·판매 상태·등록 시간), 상세, 등록·수정·삭제를 할 수 있습니다.
- 이메일·비밀번호로 가입하고 로그인하면 내 상품에만 수정·삭제 버튼이 보입니다. 판매자 이름은 계정 이메일로 자동 입력됩니다.
- Supabase RLS로 조회는 누구나, 등록은 로그인한 사람만, 수정·삭제는 본인 상품만 가능하게 데이터베이스를 잠갔습니다.
- 토스페이먼츠 테스트 결제: 상품 상세의 구매하기 → 주문서형 결제위젯 → 서버에서 주문 금액 검증 후 결제 승인(confirm) → 주문 번호·상품명·금액 완료 화면. 결제 금액은 DB가 상품 가격으로 정해 위조할 수 없습니다. 테스트 결제라 실제로 돈이 빠져나가지 않습니다.
- 결제가 완료되면 같은 DB 트랜잭션에서 상품이 판매완료로 바뀌어 다시 팔리지 않습니다. 두 사람이 동시에 결제하거나 그사이 상품이 팔렸으면 승인된 결제를 토스 취소 API로 바로 취소합니다. 끝나지 않은 결제대기 주문은 하루가 지나면 자동으로 지워집니다(pg_cron).
- 크롬으로 26개 항목(둘러보기·회원·상품·결제·휴대폰 화면)을 테스트해 찾은 문제를 고치고, 실제 사이트에서 결제를 끝까지 다시 확인했습니다.
- GitHub `main`에 푸시하면 Vercel에 자동으로 배포됩니다. 실제 서비스라 가입할 때 평소 쓰는 비밀번호는 넣지 마세요.
- 기술: Next.js 16, Supabase(인증·DB·RLS), 토스페이먼츠 결제위젯 v2, Tailwind CSS, Vercel · 사이트: https://tomato-market-woad.vercel.app

## 실행 방법

1. 저장소를 내려받거나 `git clone https://github.com/Hoon-Jang007/my-arcade.git`
2. `index.html`을 Chrome이나 Edge로 엽니다.
3. 3D 작품은 Three.js를 인터넷(CDN)에서 불러오므로 **인터넷 연결이 필요**합니다.
   파일을 직접 열었을 때 3D 화면이 뜨지 않으면 로컬 서버로 여세요. 예: `npx serve .`

## 폴더 구조

```
index.html, style.css, script.js   포트폴리오 첫 화면 (소개 · 작품 · 방명록)
my-arcade/                         벽돌깨기
3D-Game/                           Valley Drone
3D_RPG/                            우리 집 3D 투어
HPM/                               HPM 캐비닛 3D + 정비이력 서버
my-budget/                         클라우드 가계부 (빌드된 사이트)
my-budget-supabase/                클라우드 가계부 소스 코드 (Next.js)
my-budget-local/                   나의 가계부 온라인 체험판 (빌드된 사이트)
my-budget-sqlite/                  나의 가계부 소스 코드 (Next.js + SQLite)
tomato-market/                     토마토마켓 카드 이미지 (사이트는 Vercel에서 실행)
first-test/                        자기소개 페이지와 첫 실습 페이지
```

방명록은 서버 없이 방문자의 브라우저(localStorage)에 저장됩니다.

---

Claude Code와 함께 배우는 중 · 2026
