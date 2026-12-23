import type { NextConfig } from "next";

// GitHub Pages용 정적 빌드: `npm run build:pages`
// 결과물(out/)을 포트폴리오 저장소의 my-budget/ 폴더에 넣으면
// https://hoon-jang007.github.io/my-arcade/my-budget/ 에서 열립니다.
const pagesBasePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  // 정적 내보내기에서는 Cache Components·Partial Prefetching을 쓸 수 없음
  cacheComponents: !pagesBasePath,
  partialPrefetching: !pagesBasePath,
  ...(pagesBasePath && {
    output: "export",
    basePath: pagesBasePath,
    trailingSlash: true,
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
