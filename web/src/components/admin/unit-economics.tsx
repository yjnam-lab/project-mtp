"use client";

// 단위 경제성: 예약 1건의 돈 흐름(결제액 나눔 → 매출에서 비용을 빼 공헌이익). 기본·낙관 전환
// 수수료율은 시나리오마다 다르므로(엑셀 v0.3.3: 기본 12%/3%, 낙관 15%/4%) unit_economics 값에서 계산한다
import { useState } from "react";
import type { UnitEconomics } from "@/lib/model";

const BRAND = "#d0102b";
const INK = "#111111";
const GREY = "#b8b8b8";
const MUTED = "#6b6b6b";
const GRID = "#e5e5e5";

function eur(v: number) {
  const s = Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 1 });
  return `${v < 0 ? "−" : ""}€${s}`;
}
function pct(v: number) {
  return `${Math.round(v * 1000) / 10}%`;
}

type Mode = "base" | "optimistic";

export function UnitEconomicsView({
  base,
  optimistic,
  rates,
}: {
  base: UnitEconomics;
  optimistic: UnitEconomics;
  /** guest: 여행자 수수료율(model.json assumptions.commission.guest). 금액 기준이 결제액이 아니라 직접 씀 */
  rates: { guest: { base: number; optimistic: number }; paymentRefund: number; cac: number; newShare: number };
}) {
  const [mode, setMode] = useState<Mode>("base");
  const u = mode === "base" ? base : optimistic;
  const paid = u.package_gmv + u.guest_fee;
  const toStay = u.stay - u.stay_commission;
  const toRest = u.dining - u.restaurant_commission;
  const rateOf = (x: UnitEconomics) => ({
    stay: x.stay_commission / x.stay,
    restaurant: x.restaurant_commission / x.dining,
  });
  const r = rateOf(u);
  // 덱(최종)은 기본 시나리오 공헌이익을 정수(€95)로 씀. 데이터(95.22)는 그대로, 표기만 맞춤
  const contribution = mode === "base" ? Math.round(u.contribution) : u.contribution;
  const label = (x: UnitEconomics, guest: number) => {
    const k = rateOf(x);
    return `숙소 ${pct(k.stay)} · 식당 ${pct(k.restaurant)} · 여행자 ${pct(guest)}`;
  };

  const split = [
    { label: "숙소에 지급", value: toStay, color: "#5c5c5c", note: `숙박비 ${eur(u.stay)} − 수수료 ${pct(r.stay)}` },
    { label: "식당에 지급", value: toRest, color: GREY, note: `식사비 ${eur(u.dining)} − 수수료 ${pct(r.restaurant)}` },
    { label: "우리 매출", value: u.revenue, color: BRAND, note: `실효 수수료율 ${pct(u.take_rate)}` },
  ];

  // 매출 → 공헌이익 폭포
  const steps = [
    { label: "매출", value: u.revenue, kind: "total" as const },
    { label: "결제·환불", value: -u.payment_refund, kind: "minus" as const, note: `결제액의 ${pct(rates.paymentRefund)}` },
    { label: "고객 응대", value: -u.support, kind: "minus" as const, note: "예약 1건당" },
    {
      label: "마케팅",
      value: -u.marketing,
      kind: "minus" as const,
      note: `CAC €${rates.cac} × 신규 ${pct(rates.newShare)}`,
    },
    { label: "공헌이익", value: contribution, kind: "result" as const },
  ];

  return (
    <div>
      <div role="group" aria-label="시나리오" className="inline-flex max-w-full flex-wrap border border-foreground text-sm font-bold">
        {(
          [
            ["base", `기본 (${label(base, rates.guest.base)})`],
            ["optimistic", `낙관 (${label(optimistic, rates.guest.optimistic)})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className={`min-h-10 px-4 py-2 text-left ${mode === id ? "bg-foreground text-background" : "hover:bg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. 결제액 나눔 */}
      <section className="mt-10">
        <h2 className="text-lg font-bold">
          여행자가 내는 {eur(paid)}는 이렇게 나뉩니다
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          숙박 {eur(u.stay)} + 저녁 {eur(u.dining)}
          {u.guest_fee > 0 && <> + 여행자 수수료 {eur(u.guest_fee)}</>}
          {mode === "optimistic" && <> · 낙관은 엑셀대로 패키지 평균 결제액도 {eur(u.package_gmv)}로 다릅니다</>}
        </p>
        <div className="mt-5 flex h-14 w-full gap-[2px]" role="img" aria-label={split.map((s) => `${s.label} ${eur(s.value)}`).join(", ")}>
          {split.map((s) => (
            <div
              key={s.label}
              title={`${s.label} ${eur(s.value)} (${pct(s.value / paid)})`}
              style={{ width: `${(s.value / paid) * 100}%`, background: s.color }}
            />
          ))}
        </div>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {split.map((s) => (
            <li key={s.label} className="border-t-2 pt-3" style={{ borderColor: s.color }}>
              <p className="text-sm font-bold text-muted-foreground">{s.label}</p>
              <p className={`mt-1 text-2xl font-bold tabular-nums ${s.color === BRAND ? "text-brand" : ""}`}>{eur(s.value)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {pct(s.value / paid)} · {s.note}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. 매출 → 공헌이익 */}
      <section className="mt-14">
        <h2 className="text-lg font-bold">매출 {eur(u.revenue)}에서 변동비를 빼면 1건당 {eur(contribution)}이 남습니다</h2>
        <p className="mt-1 text-sm text-muted-foreground">공헌이익 = 고정비(인건비·사무실 등)를 갚는 데 쓰는 돈</p>
        <Waterfall steps={steps} />
      </section>
    </div>
  );
}

function Waterfall({
  steps,
}: {
  steps: { label: string; value: number; kind: "total" | "minus" | "result"; note?: string }[];
}) {
  const W = 720;
  const H = 300;
  const m = { top: 32, right: 8, bottom: 52, left: 8 };
  const max = Math.max(...steps.map((s) => (s.kind === "minus" ? 0 : s.value)));
  const h = H - m.top - m.bottom;
  const y = (v: number) => m.top + h - (v / max) * h;
  const band = (W - m.left - m.right) / steps.length;
  const barW = Math.min(64, band * 0.5);
  // 빼는 항목은 앞 막대 끝에서 시작(누적), 합계·결과는 0에서 시작
  const bars = steps.reduce<((typeof steps)[number] & { from: number; to: number })[]>((acc, s) => {
    const prev = acc.length ? acc[acc.length - 1].to : 0;
    const from = s.kind === "minus" ? prev : 0;
    const to = s.kind === "minus" ? prev + s.value : s.value;
    return [...acc, { ...s, from, to }];
  }, []);
  return (
    <div className="mt-6 max-w-3xl">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={steps.map((s) => `${s.label} ${eur(s.value)}`).join(", ")} className="block w-full">
        <line x1={m.left} x2={W - m.right} y1={y(0)} y2={y(0)} stroke={INK} />
        {bars.map((b, i) => {
          const cx = m.left + band * i + band / 2;
          const top = y(Math.max(b.from, b.to));
          const bottom = y(Math.min(b.from, b.to));
          const fill = b.kind === "result" ? BRAND : b.kind === "total" ? INK : GREY;
          const next = bars[i + 1];
          return (
            <g key={b.label}>
              <title>{`${b.label} ${eur(b.value)}${b.note ? ` (${b.note})` : ""}`}</title>
              <rect x={cx - barW / 2} y={top} width={barW} height={Math.max(1, bottom - top)} fill={fill} />
              {next && (
                <line
                  x1={cx + barW / 2}
                  x2={cx + band - barW / 2}
                  y1={y(b.to)}
                  y2={y(b.to)}
                  stroke={GRID}
                  strokeDasharray="3 3"
                />
              )}
              <text x={cx} y={top - 10} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK} className="tabular-nums">
                {eur(b.value)}
              </text>
              <text x={cx} y={H - m.bottom + 22} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
                {b.label}
              </text>
              {b.note && (
                <text x={cx} y={H - m.bottom + 40} textAnchor="middle" fontSize={11} fill={MUTED}>
                  {b.note}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
