// ESM 과 CommonJS 를 따로 컴파일한다(타입 선언도 함께). 묶지 않는다.
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
for (const format of ["esm", "cjs"]) {
  execFileSync("npx", ["tsc", "-p", `tsconfig.${format}.json`], { stdio: "inherit", shell: process.platform === "win32" });
}
// 패키지는 "type": "module" 이라, CommonJS 쪽 폴더에는 그 폴더만의 표시가 필요하다.
writeFileSync("dist/cjs/package.json", '{ "type": "commonjs" }\n');
