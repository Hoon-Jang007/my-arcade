# 클라우드 가계부 (소스)

수입·지출을 Supabase(클라우드 DB)에 저장하는 원화 가계부입니다. 휴대폰과 PC에서 같은 내역을 봅니다.

- 실행 주소: https://hoon-jang007.github.io/my-arcade/my-budget/
- 기술: Next.js 16 (App Router, 정적 내보내기), React 19, Tailwind CSS 4, Supabase

## 로컬 실행

1. `.env.local` 파일을 만들고 Supabase 값을 넣습니다.

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<프로젝트>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

2. `npm install` 후 `npm run dev` → http://localhost:3000

## 포트폴리오(GitHub Pages)에 다시 올리기

```bash
npm run build:pages          # out/ 폴더에 정적 사이트 생성
# out/ 안의 파일로 저장소 루트의 my-budget/ 폴더를 바꾼 뒤 커밋·푸시
```

## 데이터 테이블

`transactions`: `id`, `type`(income/expense), `amount`, `category`, `memo`, `occurred_on`(날짜), `created_at`

체험판이라 누구나 내역을 보고, 추가하고, 지울 수 있게 열어 두었습니다.
