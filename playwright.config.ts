import { defineConfig, devices } from "@playwright/test";

/**
 * 브라우저 확인 — 시험장(`tests/page.html`)을 5197 에 띄워 놓고, 소스를 그대로 불러 돌린다.
 * 돌리기: `npm test` (엔진 하나만: `npx playwright test --project=chromium`)
 */
export default defineConfig({
  testDir: "./tests",
  reporter: [["list"]],
  use: { baseURL: "http://localhost:5197" },
  // 놀이터(`npm run dev`)를 띄워 둔 채로도 돌게 한다 — vite 는 같은 폴더에 서버를 둘 띄우는 것을 막는다.
  webServer: { command: "npx vite --port 5197 --strictPort --bypass-lock", url: "http://localhost:5197/tests/page.html", reuseExistingServer: false },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
});
