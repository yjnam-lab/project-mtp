import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/admin-ui";
import { ProjectionView } from "@/components/admin/projection-view";
import { container } from "@/components/page-header";
import { formatEuroShort, formatPct } from "@/lib/format";
import { MODEL_LABEL, model } from "@/lib/model";

export const metadata: Metadata = { title: "매출·손익" };

export default function AdminProjection() {
  const f = model.funding;
  const uses = [...f.use_of_proceeds_24m].sort((a, b) => b.amount - a.amount);
  const maxUse = uses[0]?.amount ?? 1;
  const mk = model.assumptions.market;
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="매출·손익" sample sampleLabel={MODEL_LABEL}>
        보수·기본·낙관 시나리오별 1·2년차 거래액과 매출, 24개월 손익과 조달. 시장(SAM)은 T1 숙박 + 식사 연{" "}
        {formatEuroShort(mk.sam_t1)}({mk.note}). 숫자는 <code className="font-mono text-sm">model.json · scenarios, monthly, funding</code>.
      </AdminTitle>

      <div className="mt-10">
        <ProjectionView scenarios={model.scenarios} monthly={model.monthly} decided={f.decided} baseExtraMonths={f.extra_months} />
      </div>

      {/* 조달 자금 사용처 */}
      <section className="mt-16 max-w-4xl">
        <h2 className="text-lg font-bold">조달 자금 사용처(24개월, 기본 시나리오)</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          24개월 비용 {formatEuroShort(f.costs_24m_total)} · 같은 기간 매출 {formatEuroShort(f.revenue_24m_total)}
        </p>
        <ul className="mt-6 grid gap-3">
          {uses.map((u, i) => (
            <li key={u.label} className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-[16rem_1fr_7rem] sm:items-center sm:gap-4">
              <span className="font-bold">{u.label}</span>
              <span className="h-6 bg-muted">
                <span
                  className={`block h-full ${i === 0 ? "bg-foreground" : "bg-[#b8b8b8]"}`}
                  style={{ width: `${(u.amount / maxUse) * 100}%` }}
                />
              </span>
              <span className="tabular-nums sm:text-right">
                <b>{formatPct(u.share, { digits: 0 })}</b> <span className="text-muted-foreground">{formatEuroShort(u.amount)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 확장 로드맵 */}
      <section className="mt-16">
        <h2 className="text-lg font-bold">확장 로드맵</h2>
        <ol className="mt-6 grid gap-px border border-border bg-border md:grid-cols-3">
          {model.roadmap.map((r, i) => (
            <li key={r.stage} className="bg-background p-6">
              <p className="font-mono text-sm text-brand">0{i + 1}</p>
              <p className="mt-2 text-xl font-bold">{r.stage}</p>
              <p className="mt-3 text-sm font-bold">{r.area}</p>
              <p className="mt-2 text-sm text-muted-foreground">{r.status}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 max-w-4xl border-t border-border pt-6 text-sm">
        <p className="font-bold">모델에 아직 없는 것</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          {model.not_in_model.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          시나리오(엑셀 v0.3.3):{" "}
          {model.scenarios
            .map(
              (s) =>
                `${s.label} ${s.team} 팀 · 2년차 점유율 ${formatPct(s.share_y2, { digits: s.share_y2 * 100 < 2 ? 1 : 0 })}` +
                (s.commission_stay !== undefined && s.commission_restaurant !== undefined
                  ? ` · 수수료 ${formatPct(s.commission_stay, { digits: 0 })}/${formatPct(s.commission_restaurant, { digits: 0 })}`
                  : "") +
                (s.guest_fee > 0 ? ` + 여행자 ${formatPct(s.guest_fee, { digits: 0 })}` : ""),
            )
            .join(" / ")}
          . 수수료는 숙소/식당, 보수·낙관은 패키지 평균 결제액도 기본과 다릅니다.
        </p>
      </section>
    </div>
  );
}
