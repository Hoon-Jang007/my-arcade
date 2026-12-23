// 평소(npm run dev / build / start): 내 PC의 budget.db(SQLite)에 저장하는 앱
// npm run build:pages: 포트폴리오(GitHub Pages)용 온라인 체험판 정적 빌드.
//   *.pages.js 파일만 페이지로 쓰고, 데이터는 브라우저(localStorage)에 저장합니다.
//   결과물(out/)을 포트폴리오 저장소의 my-budget-local/ 폴더에 넣으면
//   https://hoon-jang007.github.io/my-arcade/my-budget-local/ 에서 열립니다.
const pagesBasePath = process.env.PAGES_BASE_PATH;

/** @type {import('next').NextConfig} */
const nextConfig = pagesBasePath
  ? {
      output: "export",
      basePath: pagesBasePath,
      trailingSlash: true,
      pageExtensions: ["pages.js"],
    }
  : {};

export default nextConfig;
