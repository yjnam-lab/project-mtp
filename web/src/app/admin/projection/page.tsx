import type { Metadata } from "next";
import { AdminTitle, Slot } from "@/components/admin/admin-ui";
import { container } from "@/components/page-header";
import { projection } from "@/lib/content";
import { formatPct } from "@/lib/format";

export const metadata: Metadata = { title: "매출 전망" };

export default function AdminProjection() {
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="매출 전망" sample={projection.sample}>
        보수·기본·낙관 시나리오(팀 가정). 연도별 전망치는 <code className="font-mono text-sm">public/data/projection.json</code>
        에 들어오면 표와 차트로 보여 줍니다.
      </AdminTitle>
      <div className="mt-10 max-w-3xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-foreground text-left">
              <th className="py-3 pr-6">시나리오</th>
              <th className="py-3 pr-6 text-right">점유율</th>
              <th className="py-3 text-right">수수료율</th>
            </tr>
          </thead>
          <tbody>
            {projection.scenarios.map((s) => (
              <tr key={s.id} className="border-b border-border">
                <td className="py-3 pr-6 font-bold">{s.label}</td>
                <td className="py-3 pr-6 text-right tabular-nums">{formatPct(s.share, { digits: 0 })}</td>
                <td className="py-3 text-right tabular-nums">{formatPct(s.take_rate, { digits: 0 })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-10 max-w-3xl">
        <Slot title="연도별 매출 전망(Baseline Projection)" owner="희경" file="public/data/projection.json · years" />
      </div>
    </div>
  );
}
