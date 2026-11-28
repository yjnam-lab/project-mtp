import type { Metadata } from "next";
import { AdminTitle, Slot } from "@/components/admin/admin-ui";
import { container } from "@/components/page-header";
import { type Kpi, kpi } from "@/lib/content";
import { formatEuro, formatPct } from "@/lib/format";

export const metadata: Metadata = { title: "개요" };

function fmt(k: Kpi, v: number | null) {
  if (v === null) return "—";
  if (k.unit === "EUR") return formatEuro(v);
  if (k.unit === "ratio") return formatPct(v);
  return v.toLocaleString("en-US");
}

export default function AdminOverview() {
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="개요" sample={kpi.sample}>
        핵심 지표 5개와 목표 대비. 숫자는 <code className="font-mono text-sm">public/data/kpi.json</code>에서 읽습니다. 정의와
        목표치가 확정되면 파일만 바꿉니다.
      </AdminTitle>

      <ul className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-5">
        {kpi.kpis.map((k) => (
          <li key={k.id} className="bg-background p-6">
            <p className="text-sm font-bold text-muted-foreground">{k.label}</p>
            <p className="mt-4 text-4xl font-bold tracking-tight tabular-nums">{fmt(k, k.value)}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              목표 {fmt(k, k.target)}
              {k.value === null && " · 값 대기"}
            </p>
            {k.note && <p className="mt-1 text-xs text-muted-foreground">{k.note}</p>}
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Slot title="비즈니스 모델 도식" owner="현인" file="public/console/business-model.png">
          이미지와 함께 원본 숫자(표)를 받으면 이 자리에 넣습니다.
        </Slot>
        <Slot title="비용 세분화 · 조달 자금 사용처" owner="주연" file="public/data/costs.json">
          항목별 금액과 비율을 받으면 표와 막대로 보여 줍니다.
        </Slot>
      </div>
    </div>
  );
}
