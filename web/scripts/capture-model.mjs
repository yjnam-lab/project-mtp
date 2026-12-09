// 비즈니스 모델 도식 PNG 다시 만들기: npm run capture:model
// model.json 숫자가 바뀌면 덱용 그림(public/console/business-model.png, 1600×900)을 다시 뽑는다.
// 먼저 개발 서버를 켜 둔다(npm run dev). 다른 주소: npm run capture:model -- http://localhost:3100
// Edge(윈도우) 또는 Chrome(맥·윈도우)을 화면 없이 띄워 /admin/model을 찍는다.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const url = `${base}/admin/model`;
const out = join(root, "public", "console", "business-model.png");

const candidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
];
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error("Edge나 Chrome을 찾지 못했습니다. 브라우저에서 /admin/model을 1600×900 창으로 열어 직접 캡처하세요.");
  process.exit(1);
}

// 서버가 켜져 있는지 먼저 확인
try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
} catch (e) {
  console.error(`${url}에 접속하지 못했습니다(${e.message}). 먼저 npm run dev로 서버를 켜 주세요.`);
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "pe-capture-"));
const before = existsSync(out) ? statSync(out).mtimeMs : 0;
const r = spawnSync(
  browser,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    `--user-data-dir=${profile}`,
    "--virtual-time-budget=8000",
    "--window-size=1600,900",
    `--screenshot=${out}`,
    url,
  ],
  { timeout: 120000, stdio: "ignore" },
);
rmSync(profile, { recursive: true, force: true });

if (existsSync(out) && statSync(out).mtimeMs > before) {
  console.log(`저장했습니다: public/console/business-model.png (1600×900, ${url})`);
} else {
  console.error(`캡처하지 못했습니다${r.error ? `: ${r.error.message}` : ""}. 브라우저에서 ${url}을 직접 캡처하세요.`);
  process.exit(1);
}
