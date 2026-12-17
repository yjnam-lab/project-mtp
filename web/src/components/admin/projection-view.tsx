"use client";

// 매출·손익: 보수·기본·낙관 전환 → 1·2년차 결과, 손익분기, 24개월 월 예약·누적 현금, 조달
import { useState } from "react";
import type { MonthRow, Scenario, ScenarioId } from "@/lib/model";
import { MonthChart } from "./month-chart";

function eurShort(v: number) {
  const a = Math.abs(v);
  const s = a >= 1_000_000 ? `€${Number((a / 1_000_000).toFixed(2))}M` : a >= 10_000 ? `€${Math.round(a / 1000)}k` : `€${Math.round(a).toLocaleString("en-US")}`;
  return v < 0 ? `−${s}` : s;
}
function pct(v: number, digits = 1) {
  return `${Number((v * 100).toFixed(digits))}%`;
}
function n(v: number) {
  return Math.round(v).toLocaleString("en-US");
}

export function ProjectionView({
  scenarios,
  monthly,
  decided,
  baseExtraMonths,
}: {
  scenarios: Scenario[];
  monthly: Record<ScenarioId, MonthRow[]>;
  /** 결정된 조달액(중형 기준) */
  decided: number;
  /** 기본 시나리오: 조달 여유로 24개월 뒤 더 버티는 개월 수 */
  baseExtraMonths: number;
}) {
  const [id, setId] = useState<ScenarioId>("base");
  const s = scenarios.find((x) => x.id === id) ?? scenarios[0];
  const rows = monthly[id];
  const gap = decided - s.funding_needed;
  const fee = (v: number | undefined) => (v === undefined ? null : pct(v));
  const stayFee = fee(s.commission_stay);
  const restFee = fee(s.commission_restaurant);
  const partners = s.partner_restaurants_y1 !== undefined && s.partner_restaurants_y2 !== undefined;

  return (
    <div>
      <div role="group" aria-label="시나리오" className="flex flex-wrap gap-3">
        <div className="inline-flex border border-foreground text-sm font-bold">
          {scenarios.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={id === x.id}
              onClick={() => setId(x.id)}
              className={`h-10 px-5 ${id === x.id ? "bg-foreground text-background" : "hover:bg-muted"}`}
            >
              {x.label}
            </button>
          ))}
        </div>
        <p className="self-center text-sm text-muted-foreground">
          {s.team} 팀 · T1 점유율 1년차 {pct(s.share_y1, 2)} → 2년차 {pct(s.share_y2)} · 수수료{" "}
          {stayFee && restFee && <>숙소 {stayFee} · 식당 {restFee} · </>}
          여행자 {pct(s.guest_fee)}
        </p>
      </div>

      {/* 1·2년차 */}
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[520px] max-w-4xl text-sm">
          <thead>
            <tr className="border-b-2 border-foreground text-left">
              <th className="py-3 pr-4" />
              <th className="py-3 pr-4 text-right">예약(건)</th>
              <th className="py-3 pr-4 text-right">GMV(거래액)</th>
              <th className="py-3 text-right">매출(우리 몫)</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["1년차", s.y1],
                ["2년차", s.y2],
              ] as const
            ).map(([label, y]) => (
              <tr key={label} className="border-b border-border">
                <td className="py-4 pr-4 font-bold">{label}</td>
                <td className="py-4 pr-4 text-right text-lg tabular-nums">{n(y.bookings)}</td>
                <td className="py-4 pr-4 text-right text-lg font-bold tabular-nums">{eurShort(y.gmv)}</td>
                <td className="py-4 text-right text-lg font-bold tabular-nums text-brand">{eurShort(y.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {partners && (
        <p className="mt-3 text-sm">
          제휴 별 식당(엑셀 계획) <b className="tabular-nums">1년차 {s.partner_restaurants_y1}곳 → 2년차 {s.partner_restaurants_y2}곳</b>
        </p>
      )}

      {/* 월 예약 vs 손익분기 */}
      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div>
          <h2 className="text-lg font-bold">월 예약 건수와 손익분기선</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            24개월째 월 {n(s.month24.bookings)}건. 손익분기 월 {n(s.breakeven_bookings_per_month)}건에는{" "}
            {s.breakeven_within_24m ? "24개월 안에 닿습니다" : "24개월 안에 닿지 않습니다"}.
          </p>
          <div className="mt-5">
            <MonthChart
              kind="bar"
              unit="count"
              values={rows.map((r) => r.bookings)}
              refs={[{ value: s.breakeven_bookings_per_month, label: `손익분기 월 ${n(s.breakeven_bookings_per_month)}건`, tone: "brand" }]}
              ariaLabel={`${s.label} 시나리오 24개월 월 예약 건수`}
              tip={rows.map((r) => [`GMV ${eurShort(r.gmv)}`, `매출 ${eurShort(r.revenue)}`, `영업이익 ${eurShort(r.operating_income)}`])}
            />
          </div>
        </div>
        <dl className="grid content-start gap-px self-start border border-border bg-border">
          <div className="bg-background p-5">
            <dt className="text-sm font-bold text-muted-foreground">손익분기 예약 수</dt>
            <dd className="mt-2 text-3xl font-bold tabular-nums">월 {n(s.breakeven_bookings_per_month)}건</dd>
            <dd className="mt-1 text-xs text-muted-foreground">1건당 공헌이익 €{id === "base" ? Math.round(s.contribution_per_booking) : s.contribution_per_booking}로 고정비를 갚는 수</dd>
          </div>
          <div className="bg-background p-5">
            <dt className="text-sm font-bold text-muted-foreground">시장 점유율로 보면</dt>
            <dd className="mt-2 text-sm">
              T1 시장의 <b className="tabular-nums">{pct(s.breakeven_share_t1)}</b>
            </dd>
            <dd className="mt-1 text-sm">
              T1+T2 시장의 <b className="tabular-nums text-brand">{pct(s.breakeven_share_t1t2)}</b>
            </dd>
            <dd className="mt-2 text-xs text-muted-foreground">→ 3년차 T2 확장 후 흑자 구조</dd>
          </div>
          <div className="bg-background p-5">
            <dt className="text-sm font-bold text-muted-foreground">24개월째 월 영업이익</dt>
            <dd className="mt-2 text-2xl font-bold tabular-nums">{eurShort(s.month24.operating_income)}</dd>
          </div>
        </dl>
      </section>

      {/* 누적 현금 */}
      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div>
          <h2 className="text-lg font-bold">누적 현금흐름(J 곡선)과 조달액</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            24개월 동안 가장 깊은 누적 적자 {eurShort(-s.max_cumulative_deficit)}. 필요 조달액은 여기에 예비비를 더한 값입니다.
          </p>
          <div className="mt-5">
            <MonthChart
              kind="line"
              unit="eur"
              values={rows.map((r) => r.cumulative_cash)}
              refs={[
                { value: -s.funding_needed, label: `필요 조달액 ${eurShort(s.funding_needed)}`, tone: "ink" },
                { value: -decided, label: `조달 결정 ${eurShort(decided)}`, tone: "brand" },
              ]}
              ariaLabel={`${s.label} 시나리오 24개월 누적 현금흐름`}
              tip={rows.map((r) => [
                `월 영업이익 ${eurShort(r.operating_income)}`,
                `고정비 ${eurShort(r.fixed_costs)}${r.one_off ? ` · 일회성 ${eurShort(r.one_off)}` : ""}`,
              ])}
            />
          </div>
        </div>
        <dl className="grid content-start gap-px self-start border border-border bg-border">
          <div className="bg-background p-5">
            <dt className="text-sm font-bold text-muted-foreground">필요 조달액</dt>
            <dd className="mt-2 text-3xl font-bold tabular-nums">{eurShort(s.funding_needed)}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">최대 누적 적자 + 예비비</dd>
          </div>
          <div className="bg-background p-5">
            <dt className="text-sm font-bold text-muted-foreground">조달 결정 {eurShort(decided)} 대비</dt>
            <dd className={`mt-2 text-3xl font-bold tabular-nums ${gap < 0 ? "text-brand" : ""}`}>
              {gap >= 0 ? `여유 ${eurShort(gap)}` : `부족 ${eurShort(-gap)}`}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">
              {id === "base"
                ? `24개월 이후 약 ${baseExtraMonths}개월 더 버팀`
                : "조달 결정액은 중형 팀(기본) 기준"}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
