// GitHub Pages(포트폴리오 my-arcade/my-budget/)용 정적 빌드
import { spawnSync } from "node:child_process";

const result = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, PAGES_BASE_PATH: "/my-arcade/my-budget" },
});
process.exit(result.status ?? 1);
