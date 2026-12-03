import { defineConfig } from "vite";

// `npm run build:demo` — 공개 데모(GitHub Pages)로 올릴 두 화면을 묶는다: 전후 비교(index.html)와 놀이터(playground.html).
export default defineConfig({
  build: { outDir: "dist-demo", emptyOutDir: true, rollupOptions: { input: ["index.html", "playground.html"] } },
});
