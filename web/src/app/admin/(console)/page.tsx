import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, SampleBadge } from "@/components/admin/admin-ui";
import { BusinessModelDiagram } from "@/components/admin/business-model";
import { container } from "@/components/page-header";
import { formatEuroShort, formatPct } from "@/lib/format";
import { MODEL_LABEL, type ModelKpi, model } from "@/lib/model";

export const metadata: Metadata = { title: "개요" };

function fmt(k: ModelKpi, v: number) {
  if (k.unit === "%") return formatPct(v, { digits: v < 0.05 ? 0 : 1 });
  // 평균 결제액처럼 1만 유로 아래는 정수(€1,702), 큰 값은 €128k
  return formatEuroShort(v < 10_000 ? Math.round(v) : v);
}

const DIRECTION = { up: "높을수록 좋음", down: "낮을수록 좋음", hold: "유지" } as const;

export default function AdminOverview() {
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="개요" sample sampleLabel={MODEL_LABEL}>
        비즈니스 모델과 핵심 지표 5개. 실측이 아니라 팀 최종 기준(엑셀 v0.3.3, {model.updated})으로 계산한 목표치입니다. 숫자는{" "}
        <code className="font-mono text-sm">public/data/model.json</code>에서 읽으며, 바뀌면 파일만 바꿉니다.
      </AdminTitle>

      {/* 비즈니스 모델 도식 */}
      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold">비즈니스 모델</h2>
          <Link href="/admin/model" target="_blank" className="text-sm font-bold text-muted-foreground hover:text-foreground">
            캡처용 화면(16:9) ↗
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto border border-border">
          <BusinessModelDiagram className="block w-full min-w-[720px]" />
        </div>
      </section>

      {/* KPI 5개 */}
      <section className="mt-14">
        <h2 className="text-lg font-bold">핵심 지표 5개 · 목표</h2>
        <ul className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
          {model.kpis.map((k) => (
            <li key={k.id} className="flex flex-col bg-background p-6">
              <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-muted-foreground">
                {k.name}
                {k.role && <span className="bg-brand px-1.5 py-0.5 text-[11px] text-brand-foreground">{k.role}</span>}
              </p>
              <p className="mt-4 text-4xl font-bold tracking-tight tabular-nums">{fmt(k, k.target_y1)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                1년차 목표{k.target_y2 !== k.target_y1 && <> · 2년차 {fmt(k, k.target_y2)}</>}
              </p>
              <p className="mt-4 text-sm leading-relaxed">{k.definition}</p>
              <p className="mt-auto pt-4 text-xs leading-relaxed text-muted-foreground">
                {k.target_note} · {DIRECTION[k.direction]}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          측정 전이라 현재값은 없습니다. 전환율은 팀 결정이 아닌 가정입니다.
        </p>
      </section>

      {/* KPI 트리 + 결정 */}
      <section className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold">지표의 연결(KPI 트리)</h2>
          <ol className="mt-4 border-t-2 border-foreground">
            {model.kpi_tree.map((t, i) => {
              const [lhs, rhs] = t.split(" = ");
              return (
                <li key={t} className="grid grid-cols-[2rem_1fr] gap-2 border-b border-border py-4 text-sm">
                  <span className="font-mono text-muted-foreground">0{i + 1}</span>
                  <span>
                    <span className="font-bold">{lhs}</span>
                    {rhs && <span className="text-muted-foreground"> = {rhs}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div>
          <h2 className="flex items-center gap-3 text-lg font-bold">
            팀 결정 <SampleBadge label={`${model.updated} 기준`} />
          </h2>
          <ul className="mt-4 border-t-2 border-foreground">
            {model.decisions.map((d) => (
              <li key={d} className="border-b border-border py-3 text-sm">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
