// "준비 중" 화면: 무엇이 들어올지 한 줄 + 지금 볼 수 있는 화면으로 가는 길
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";

export type NextLink = { href: string; label: string; body: string };

/** 아직 준비 중인 화면에서 기본으로 보여 줄 "지금 볼 수 있는 화면" */
export const DEFAULT_NEXT: NextLink[] = [
  { href: "/restaurants", label: "식당 찾기", body: "파리 별 식당 123곳을 지도와 목록으로 찾아보세요." },
  { href: "/restaurants?stars=3", label: "3스타 식당 9곳", body: "가장 높은 별을 받은 식당과 그 옆의 숙소 규모." },
  { href: "/restaurants/le-cinq", label: "Le Cinq 둘러보기", body: "식당 상세 화면의 예시. 반경 500m 안 숙소를 확인하세요." },
];

export function ComingSoon({
  en,
  title,
  coming,
  details,
  next = DEFAULT_NEXT,
}: {
  en: string;
  title: string;
  /** 이 화면에 들어올 내용 한 줄 */
  coming: string;
  /** 들어올 내용의 구성(선택) */
  details?: string[];
  next?: NextLink[];
}) {
  return (
    <main className="w-full flex-1">
      <PageHeader en={en} title={title}>
        {coming}
      </PageHeader>

      <section className={`${container} grid gap-12 py-16 md:grid-cols-[1fr_2fr] md:gap-16 md:py-24`}>
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-bold">
            <span className="inline-block h-2 w-2 bg-brand" aria-hidden="true" />
            준비 중인 화면입니다
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            출시 전에 차례로 열립니다. 그동안 아래 화면을 먼저 둘러보세요.
          </p>
          {details && (
            <ul className="mt-8 grid gap-3 border-t border-border pt-6 text-sm">
              {details.map((d, i) => (
                <li key={d} className="flex gap-3">
                  <span className="font-mono text-muted-foreground tabular-nums">0{i + 1}</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="text-sm font-bold text-muted-foreground">지금 볼 수 있는 화면</h2>
          <ul className="mt-4 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {next.map((n) => (
              <li key={n.href} className="bg-background">
                <Link href={n.href} className="group flex h-full flex-col justify-between gap-6 p-6 hover:bg-muted">
                  <div>
                    <p className="text-lg font-bold group-hover:text-brand">{n.label}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
                  </div>
                  <span className="text-sm font-bold" aria-hidden="true">
                    바로 가기 →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
