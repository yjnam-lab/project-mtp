import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/admin-ui";
import { container } from "@/components/page-header";
import { formatEuroShort, formatPct } from "@/lib/format";
import { model } from "@/lib/model";
import { EVENTS } from "@/lib/track";

export const metadata: Metadata = { title: "퍼널" };

export default function AdminFunnel() {
  const rows = model.funnel_y1_monthly_base;
  // 사람 수 단계와 결과(€)를 나눔: 단계 이름에 "€"가 있으면 결과 줄
  const steps = rows.filter((r) => !r.step.includes("€"));
  const result = rows.find((r) => r.step.includes("€"));
  const first = steps[0]?.value ?? 1;
  const last = steps[steps.length - 1];
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="퍼널" sample sampleLabel="예시(가정)">
        <p className="font-bold text-foreground">방문에서 예약까지 단계별로 남는 사람 수</p>
        <p className="mt-2">
          1년차 월평균, 기본 시나리오. 클릭률 {formatPct(model.assumptions.card_click_rate, { digits: 0 })}·전환율{" "}
          {formatPct(model.assumptions.conversion_rate, { digits: 0 })}은 팀 결정이 아닌 가정이고, 측정을 켜면 실측으로 바뀝니다(
          <code className="font-mono text-sm">model.json · funnel_y1_monthly_base</code>).
        </p>
      </AdminTitle>

      <ol className="mt-10 grid max-w-4xl gap-5">
        {steps.map((s, i) => {
          const ratio = s.value / first;
          return (
            <li key={s.step} className="grid grid-cols-[2rem_1fr] gap-x-4 gap-y-2 text-sm sm:grid-cols-[2rem_15rem_1fr_6rem] sm:items-center">
              <span className="font-mono text-muted-foreground">0{i + 1}</span>
              <span className="font-bold">
                {s.step}
                {s.rate_from_prev !== null && (
                  <span className="ml-2 font-normal text-muted-foreground">
                    앞 단계의 {formatPct(s.rate_from_prev, { digits: 0 })}
                  </span>
                )}
              </span>
              <span className="col-start-2 h-8 bg-muted sm:col-start-auto" title={`${s.step} ${s.value.toLocaleString("en-US")}명`}>
                <span
                  className={`block h-full ${i === steps.length - 1 ? "bg-brand" : "bg-foreground"}`}
                  style={{ width: `${Math.max(ratio * 100, 0.8)}%` }}
                />
              </span>
              <span className="col-start-2 text-lg font-bold tabular-nums sm:col-start-auto sm:text-right">
                {s.value.toLocaleString("en-US")}
              </span>
            </li>
          );
        })}
      </ol>

      {result && last && (
        <div className="mt-10 grid max-w-4xl gap-px border border-border bg-border sm:grid-cols-3">
          <div className="bg-background p-6">
            <p className="text-sm font-bold text-muted-foreground">방문 → 예약 전환율</p>
            <p className="mt-3 text-3xl font-bold tabular-nums">{formatPct(last.value / first)}</p>
          </div>
          <div className="bg-background p-6">
            <p className="text-sm font-bold text-muted-foreground">예약 1건 평균 결제액</p>
            <p className="mt-3 text-3xl font-bold tabular-nums">{formatEuroShort(model.assumptions.package.gmv)}</p>
          </div>
          <div className="bg-background p-6">
            <p className="text-sm font-bold text-muted-foreground">{result.step.replace(" (€)", "")}</p>
            <p className="mt-3 text-3xl font-bold tabular-nums text-brand">{formatEuroShort(result.value)}</p>
            <p className="mt-1 text-xs text-muted-foreground">예약 {last.value}건 × 평균 결제액</p>
          </div>
        </div>
      )}

      <div className="mt-12 max-w-4xl border-t border-border pt-6 text-sm text-muted-foreground">
        <p className="font-bold text-foreground">정의해 둔 측정 이벤트(기록 꺼짐)</p>
        <p className="mt-2 font-mono">{Object.values(EVENTS).join(" · ")}</p>
        <p className="mt-2">
          방문 = visit, 패키지 카드 클릭 = package_click, 예약 = apply_submit(출시 전에는 사전 신청). restaurant_select와 save는 중간
          행동 지표로 함께 봅니다.
        </p>
      </div>
    </div>
  );
}
