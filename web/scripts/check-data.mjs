// 데이터 파일 점검: npm run check:data
//   새 파일을 넣기 전에 따로 점검: npm run check:data -- <새 파일이 있는 폴더>
//   (그 폴더에 없는 파일은 지금 쓰는 public/data의 파일로 점검)
// 팀 자료(model.json, stays-hotels.json 등)를 바꾼 뒤 화면이 깨질지 미리 본다.
// - 오류(✗): 화면이 깨지거나 숫자가 틀리게 나오는 문제. 하나라도 있으면 종료 코드 1
// - 경고(!): 화면은 뜨지만 확인이 필요한 것
// 읽기만 하고 파일을 고치지 않는다.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "public", "data");
const candidateDir = process.argv[2] ? resolve(process.argv[2]) : null;
if (candidateDir) console.log(`새 파일 폴더: ${candidateDir} (없는 파일은 public/data 것으로)`);

let errors = 0;
let warnings = 0;
const err = (m) => {
  errors += 1;
  console.log(`  ✗ ${m}`);
};
const warn = (m) => {
  warnings += 1;
  console.log(`  ! ${m}`);
};
const ok = (m) => console.log(`  ✓ ${m}`);
const head = (m) => console.log(`\n■ ${m}`);

function load(name) {
  const fromCandidate = candidateDir && existsSync(join(candidateDir, name));
  const p = fromCandidate ? join(candidateDir, name) : join(dataDir, name);
  if (fromCandidate) console.log(`  · ${name}: 새 파일로 점검`);
  if (!existsSync(p)) {
    err(`${name} 파일이 없습니다`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch (e) {
    err(`${name} JSON 형식 오류: ${e.message}`);
    return null;
  }
}

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const eur = (v) => `€${Math.round(v).toLocaleString("en-US")}`;

/** obj에 keys가 모두 숫자인지. 경로를 붙여 오류를 낸다 */
function needNums(obj, keys, where) {
  if (!obj || typeof obj !== "object") return err(`${where}가 없습니다`), false;
  let good = true;
  for (const k of keys) {
    if (!isNum(obj[k])) {
      err(`${where}.${k}가 숫자가 아닙니다(${JSON.stringify(obj[k])})`);
      good = false;
    }
  }
  return good;
}

function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function distanceM(lng1, lat1, lng2, lat2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const web = load("web.json");
const restNames = new Set((web?.rest ?? []).map((r) => r[0]));
const restSlugs = new Set((web?.rest ?? []).map((r) => slugify(r[0])));

// ───────────────────────── model.json
head("model.json (운영 콘솔 · 비즈니스 모델 도식)");
const m = load("model.json");
if (m) {
  if (typeof m.label !== "string") err("label(화면 배지 문구)이 없습니다");
  if (typeof m.measured !== "boolean") err("measured(실측 여부 true/false)가 없습니다");
  if (!Array.isArray(m.decisions)) err("decisions(팀 결정 목록)가 배열이 아닙니다");

  const a = m.assumptions;
  if (needNums(a?.package, ["gmv", "stay", "dining", "nights", "guests", "nightly", "dinner_per_person_1star"], "assumptions.package")) {
    const p = a.package;
    if (!near(p.stay + p.dining, p.gmv, 0.6)) err(`평균 결제액 ${p.gmv} ≠ 숙박 ${p.stay} + 저녁 ${p.dining}`);
    if (!near(p.nightly * p.nights, p.stay, 0.6)) warn(`숙박 ${p.stay} ≠ 1박 ${p.nightly} × ${p.nights}박`);
    if (!near(p.dinner_per_person_1star * p.guests, p.dining, 0.6)) warn(`저녁 ${p.dining} ≠ 1인 ${p.dinner_per_person_1star} × ${p.guests}인`);
  }
  needNums(a?.commission, ["stay", "restaurant"], "assumptions.commission");
  needNums(a?.commission?.guest, ["conservative", "base", "optimistic"], "assumptions.commission.guest");
  needNums(a, ["cac", "new_customer_share", "payment_refund_rate", "support_cost_per_booking", "conversion_rate", "card_click_rate"], "assumptions");
  needNums(a?.market, ["sam_t1", "sam_t2", "sam_t1_t2"], "assumptions.market");

  // KPI
  if (!Array.isArray(m.kpis) || m.kpis.length === 0) err("kpis가 없습니다");
  else {
    if (m.kpis.length !== 5) warn(`KPI가 ${m.kpis.length}개입니다(화면은 5칸 기준으로 배치)`);
    m.kpis.forEach((k, i) => {
      for (const f of ["id", "name", "unit", "definition", "target_note", "direction"]) if (typeof k[f] !== "string") err(`kpis[${i}].${f}가 없습니다`);
      needNums(k, ["target_y1", "target_y2"], `kpis[${i}](${k.name})`);
      if (!["up", "down", "hold"].includes(k.direction)) err(`kpis[${i}].direction은 up/down/hold 중 하나여야 합니다`);
    });
  }
  if (!Array.isArray(m.kpi_tree)) err("kpi_tree가 배열이 아닙니다");

  // 퍼널
  const fun = m.funnel_y1_monthly_base;
  if (!Array.isArray(fun) || fun.length < 2) err("funnel_y1_monthly_base가 없습니다");
  else {
    fun.forEach((r, i) => {
      if (typeof r.step !== "string") err(`funnel[${i}].step이 없습니다`);
      if (!isNum(r.value)) err(`funnel[${i}].value가 숫자가 아닙니다`);
    });
    const steps = fun.filter((r) => !String(r.step).includes("€"));
    if (steps.length === fun.length) warn("퍼널에 금액 줄(단계 이름에 '€')이 없습니다. 월 GMV 칸이 비어 보입니다");
    for (let i = 1; i < steps.length; i++) {
      if (steps[i].value > steps[i - 1].value) warn(`퍼널 ${steps[i].step}(${steps[i].value})가 앞 단계보다 큽니다`);
    }
  }

  // 시나리오 + 월별
  const ids = ["conservative", "base", "optimistic"];
  for (const id of ids) {
    const s = (m.scenarios ?? []).find((x) => x.id === id);
    if (!s) {
      err(`scenarios에 ${id}가 없습니다`);
      continue;
    }
    if (typeof s.label !== "string" || typeof s.team !== "string") err(`${id}의 label·team이 없습니다`);
    needNums(s, ["share_y1", "share_y2", "guest_fee", "contribution_per_booking", "breakeven_bookings_per_month", "breakeven_share_t1", "breakeven_share_t1t2", "max_cumulative_deficit", "funding_needed"], `scenarios.${id}`);
    needNums(s.y1, ["bookings", "gmv", "revenue"], `scenarios.${id}.y1`);
    needNums(s.y2, ["bookings", "gmv", "revenue"], `scenarios.${id}.y2`);
    needNums(s.month24, ["bookings", "gmv", "revenue", "operating_income"], `scenarios.${id}.month24`);
    if (typeof s.breakeven_within_24m !== "boolean") err(`scenarios.${id}.breakeven_within_24m이 true/false가 아닙니다`);

    const rows = m.monthly?.[id];
    if (!Array.isArray(rows)) {
      err(`monthly.${id}가 없습니다`);
      continue;
    }
    if (rows.length !== 24) warn(`monthly.${id}가 ${rows.length}개월입니다(차트는 있는 만큼 그림, 제목은 24개월)`);
    let prev = 0;
    let minCash = 0;
    rows.forEach((r, i) => {
      needNums(r, ["month", "bookings", "gmv", "revenue", "contribution", "fixed_costs", "one_off", "operating_income", "cumulative_cash"], `monthly.${id}[${i}]`);
      if (isNum(r.cumulative_cash) && isNum(r.operating_income) && !near(prev + r.operating_income, r.cumulative_cash, 2))
        warn(`monthly.${id} ${r.month}월: 누적 현금 ${r.cumulative_cash} ≠ 전월 ${prev} + 영업이익 ${r.operating_income}`);
      prev = r.cumulative_cash;
      minCash = Math.min(minCash, r.cumulative_cash);
    });
    const last = rows[rows.length - 1];
    if (last && s.month24 && !near(last.bookings, s.month24.bookings, 1)) warn(`${id}: 마지막 달 예약 ${last.bookings} ≠ month24 ${s.month24.bookings}`);
    if (isNum(s.max_cumulative_deficit) && !near(-minCash, s.max_cumulative_deficit, 2))
      warn(`${id}: 최대 누적 적자 ${s.max_cumulative_deficit} ≠ 월별 최저 누적 현금 ${-minCash}`);
    if (isNum(s.funding_needed) && s.funding_needed < s.max_cumulative_deficit) warn(`${id}: 필요 조달액이 최대 누적 적자보다 작습니다`);
    const sumY1 = rows.slice(0, 12).reduce((t, r) => t + r.bookings, 0);
    if (s.y1 && rows.length >= 12 && !near(sumY1, s.y1.bookings, Math.max(3, s.y1.bookings * 0.01)))
      warn(`${id}: 1년차 예약 ${s.y1.bookings} ≠ 1~12월 합 ${Math.round(sumY1)}`);
  }

  // 단위 경제성
  for (const id of ["base", "optimistic"]) {
    const u = m.unit_economics?.[id];
    if (!needNums(u, ["package_gmv", "stay", "dining", "stay_commission", "restaurant_commission", "guest_fee", "revenue", "take_rate", "payment_refund", "support", "marketing", "contribution"], `unit_economics.${id}`)) continue;
    if (!near(u.stay_commission + u.restaurant_commission + u.guest_fee, u.revenue, 0.2))
      err(`unit_economics.${id}: 매출 ${u.revenue} ≠ 숙소 수수료 + 식당 수수료 + 여행자 수수료(${(u.stay_commission + u.restaurant_commission + u.guest_fee).toFixed(1)})`);
    if (!near(u.revenue - u.payment_refund - u.support - u.marketing, u.contribution, 0.2))
      err(`unit_economics.${id}: 공헌이익 ${u.contribution} ≠ 매출 − 결제·환불 − 응대 − 마케팅(${(u.revenue - u.payment_refund - u.support - u.marketing).toFixed(1)})`);
    // 시나리오별 수수료율(12/17 추가: 낙관 15%/4%)이 있으면 그것과, 없으면 assumptions.commission과 비교
    const sc = (m.scenarios ?? []).find((x) => x.id === id);
    const stayRate = isNum(sc?.commission_stay) ? sc.commission_stay : a?.commission?.stay;
    const restRate = isNum(sc?.commission_restaurant) ? sc.commission_restaurant : a?.commission?.restaurant;
    if (isNum(stayRate) && !near(u.stay * stayRate, u.stay_commission, 0.2)) warn(`unit_economics.${id}: 숙소 수수료가 숙박비 × ${stayRate}와 다릅니다`);
    if (isNum(restRate) && !near(u.dining * restRate, u.restaurant_commission, 0.2)) warn(`unit_economics.${id}: 식당 수수료가 식사비 × ${restRate}와 다릅니다`);
    if (!near(u.revenue / (u.package_gmv || 1), u.take_rate, 0.002)) warn(`unit_economics.${id}: 실효 수수료율 ${u.take_rate} ≠ 매출 ÷ 결제액`);
  }
  needNums(m.unit_economics?.direct_vs_ota, ["direct", "ota"], "unit_economics.direct_vs_ota");

  // CAC 민감도
  if (!Array.isArray(m.cac_sensitivity) || m.cac_sensitivity.length === 0) err("cac_sensitivity가 없습니다");
  else if (a && !m.cac_sensitivity.some((r) => r.cac === a.cac)) warn(`cac_sensitivity에 결정값 CAC €${a.cac} 줄이 없습니다(굵게 표시할 줄 없음)`);

  // 조달
  const f = m.funding;
  if (needNums(f, ["decided", "needed_base", "buffer", "extra_months", "costs_24m_total", "revenue_24m_total"], "funding")) {
    const uses = f.use_of_proceeds_24m ?? [];
    if (!uses.length) err("funding.use_of_proceeds_24m이 없습니다");
    const share = uses.reduce((t, u) => t + (u.share ?? 0), 0);
    const amount = uses.reduce((t, u) => t + (u.amount ?? 0), 0);
    if (uses.length && !near(share, 1, 0.01)) warn(`사용처 비율 합이 ${(share * 100).toFixed(1)}%입니다(100%가 아님)`);
    if (uses.length && !near(amount, f.costs_24m_total, f.costs_24m_total * 0.01)) warn(`사용처 금액 합 ${eur(amount)} ≠ 24개월 비용 ${eur(f.costs_24m_total)}`);
    const base = (m.scenarios ?? []).find((x) => x.id === "base");
    if (base && !near(base.funding_needed, f.needed_base, 2)) warn(`funding.needed_base ${f.needed_base} ≠ 기본 시나리오 필요 조달액 ${base.funding_needed}`);
  }
  if (!Array.isArray(m.roadmap) || !m.roadmap.length) err("roadmap이 없습니다");
  if (!Array.isArray(m.not_in_model)) warn("not_in_model이 없습니다");

  // 요약
  const base = (m.scenarios ?? []).find((x) => x.id === "base");
  const u = m.unit_economics?.base;
  if (base && u && a?.package) {
    console.log("  ─ 화면에 나올 주요 숫자(기본 시나리오)");
    console.log(`    예약 1건: 결제 €${a.package.gmv} → 숙소 ${eur(u.stay - u.stay_commission)} · 식당 ${eur(u.dining - u.restaurant_commission)} · 우리 매출 ${eur(u.revenue)}(${(u.take_rate * 100).toFixed(1)}%) → 공헌이익 €${u.contribution}`);
    console.log(`    1년차 ${base.y1.bookings.toLocaleString("en-US")}건 · GMV ${eur(base.y1.gmv)} · 매출 ${eur(base.y1.revenue)} / 2년차 ${base.y2.bookings.toLocaleString("en-US")}건 · GMV ${eur(base.y2.gmv)}`);
    console.log(`    손익분기 월 ${base.breakeven_bookings_per_month.toLocaleString("en-US")}건 · 필요 조달 ${eur(base.funding_needed)} vs 결정 ${eur(m.funding?.decided ?? 0)}`);
  }
}

// ───────────────────────── packages.json
head("packages.json (패키지 · 가격 기준값)");
const pk = load("packages.json");
if (pk) {
  const pr = pk.pricing;
  if (!pr) err("pricing이 없습니다");
  else {
    needNums(pr, ["guests", "nights_min", "nights_max"], "pricing");
    const ids = (pr.stays ?? []).map((s) => s.id);
    for (const id of ["airbnb", "hotel4", "hotel5"]) if (!ids.includes(id)) err(`pricing.stays에 ${id}가 없습니다`);
    (pr.stays ?? []).forEach((s, i) => isNum(s.nightly) || err(`pricing.stays[${i}].nightly가 숫자가 아닙니다`));
    needNums(pr.dinner_per_person, ["1", "2", "3"], "pricing.dinner_per_person");
  }
  for (const p of pk.packages ?? []) {
    const missing = (p.restaurants ?? []).filter((s) => !restSlugs.has(s));
    if (missing.length) err(`${p.slug}: 없는 식당 slug ${missing.join(", ")}`);
    if (p.stay && !["hotel", "airbnb"].includes(p.stay.type)) err(`${p.slug}: stay.type은 hotel 또는 airbnb`);
    if (p.stay?.type === "hotel" && ![4, 5].includes(p.stay.stars)) warn(`${p.slug}: 호텔 등급이 4·5가 아니면 4성 가격으로 계산됩니다`);
    if (p.image) {
      if (!existsSync(join(root, "public", p.image.replace(/^\//, "")))) err(`${p.slug}: 사진 파일 ${p.image}가 public 폴더에 없습니다`);
      if (!p.image_credit) warn(`${p.slug}: 사진 출처(image_credit)가 비어 있습니다`);
    }
  }
  ok(`패키지 ${(pk.packages ?? []).length}개, 사진 ${(pk.packages ?? []).filter((p) => p.image).length}개`);
}

// ───────────────────────── stays-airbnb.json
head("stays-airbnb.json (에어비앤비 추천 숙소)");
const ab = load("stays-airbnb.json");
if (ab) {
  const by = ab.by_restaurant ?? [];
  const unmatched = by.filter((r) => !restNames.has(r.name)).map((r) => r.name);
  if (unmatched.length) err(`식당 이름이 web.json과 맞지 않습니다: ${unmatched.join(", ")}`);
  const missingRest = [...restNames].filter((n) => !by.some((r) => r.name === n));
  if (missingRest.length) warn(`파일에 없는 식당 ${missingRest.length}곳(에어비앤비 0곳으로 보임): ${missingRest.slice(0, 5).join(", ")}`);
  let badIds = 0;
  for (const r of by) for (const s of r.shown ?? []) if (!ab.listings?.[s.id]) badIds += 1;
  if (badIds) err(`shown에 있지만 listings에 없는 숙소 id ${badIds}개`);
  ok(`식당 ${by.length}곳 연결, 숙소 ${Object.keys(ab.listings ?? {}).length}곳`);
}

// ───────────────────────── stays-hotels.json
head("stays-hotels.json (호텔 이름 목록)");
const sh = load("stays-hotels.json");
if (sh) {
  const list = sh.hotels ?? [];
  if (!Array.isArray(list)) err("hotels가 배열이 아닙니다");
  else if (list.length === 0) ok("비어 있음 → 호텔 카드는 이름 없이(지금 상태)");
  else {
    list.forEach((h, i) => {
      if (typeof h.name !== "string" || !h.name.trim()) err(`hotels[${i}].name이 없습니다`);
      if (![4, 5].includes(h.stars)) warn(`hotels[${i}](${h.name}) 등급이 ${h.stars}입니다(4·5가 아님)`);
      if (!isNum(h.lat) || !isNum(h.lon)) err(`hotels[${i}](${h.name}) 좌표(lat, lon)가 숫자가 아닙니다`);
      else if (h.lat < 48.8 || h.lat > 48.91 || h.lon < 2.22 || h.lon > 2.47) warn(`hotels[${i}](${h.name}) 좌표가 파리 밖입니다(위도·경도가 바뀌었는지 확인)`);
    });
    // web.json 호텔 중 이름이 붙는 비율
    const limit = sh.match_m ?? 60;
    const hotels = web?.hotels ?? [];
    let named = 0;
    for (const [lng, lat] of hotels) if (list.some((h) => isNum(h.lat) && distanceM(lng, lat, h.lon, h.lat) <= limit)) named += 1;
    ok(`이름 ${list.length}곳 → web.json 4~5성 ${hotels.length}곳 중 ${named}곳에 이름이 붙음(${limit}m 안)`);
    if (hotels.length && named / hotels.length < 0.3) warn("이름이 붙는 호텔이 30% 미만입니다. 좌표 단위(위도·경도 순서)나 match_m을 확인하세요");
  }
}

console.log(`\n결과: 오류 ${errors}개, 경고 ${warnings}개${errors ? " → 화면에 넣기 전에 오류를 고치세요" : warnings ? " → 화면은 뜹니다. 경고를 확인하세요" : " → 그대로 써도 됩니다"}`);
process.exit(errors ? 1 : 0);
