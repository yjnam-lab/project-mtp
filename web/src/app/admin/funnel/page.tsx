import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/admin-ui";
import { container } from "@/components/page-header";
import { funnel } from "@/lib/content";
import { EVENTS } from "@/lib/track";

export const metadata: Metadata = { title: "퍼널" };

export default function AdminFunnel() {
  const first = funnel.steps[0]?.value ?? null;
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="퍼널" sample={funnel.sample}>
        <p className="font-bold text-foreground">방문에서 사전 신청까지 단계별로 남는 사람 수</p>
        <p className="mt-2">
          방문 → 식당 선택 → 패키지 클릭 → 사전 신청. 측정은 아직 꺼 두었고, 켜기 전에는 예시 값을 씁니다(
          <code className="font-mono text-sm">public/data/funnel.json</code>).
        </p>
      </AdminTitle>
      <ol className="mt-10 grid max-w-3xl gap-4">
        {funnel.steps.map((s, i) => {
          const ratio = s.value !== null && first ? s.value / first : null;
          return (
            <li key={s.id} className="grid grid-cols-[2rem_8rem_1fr_5rem] items-center gap-4 text-sm">
              <span className="font-mono text-muted-foreground">0{i + 1}</span>
              <span className="font-bold">{s.label}</span>
              <span className="h-8 bg-muted">
                {ratio !== null && <span className="block h-full bg-foreground" style={{ width: `${ratio * 100}%` }} />}
              </span>
              <span className="text-right tabular-nums text-muted-foreground">
                {s.value === null ? "값 대기" : s.value.toLocaleString("en-US")}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-12 max-w-3xl border-t border-border pt-6 text-sm text-muted-foreground">
        <p className="font-bold text-foreground">정의해 둔 측정 이벤트(기록 꺼짐)</p>
        <p className="mt-2 font-mono">{Object.values(EVENTS).join(" · ")}</p>
      </div>
    </div>
  );
}
