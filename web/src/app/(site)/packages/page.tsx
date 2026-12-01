import type { Metadata } from "next";
import Link from "next/link";
import { PackageCard } from "@/components/packages/package-card";
import { container, PageHeader } from "@/components/page-header";
import { PACKAGES_SAMPLE, getPackages, toCard } from "@/lib/packages";

export const metadata: Metadata = {
  title: "패키지",
  description: "별 식당의 저녁과 걸어갈 수 있는 숙소를 묶은 파리 미식 여행 패키지.",
};

const HOW = [
  { title: "별 식당이 모인 동네", body: "걸어서 닿는 거리에 별 식당이 두세 곳 있는 동네를 고릅니다." },
  { title: "모든 식당에서 걸어서", body: "숙소는 패키지의 모든 식당에서 반경 500m, 걸어서 6분 안팎입니다." },
  { title: "숙소와 저녁을 한 번에", body: "가격은 숙소와 저녁 코스를 합친 기준 인원 총액으로 보여 드립니다." },
];

export default function PackagesPage() {
  const list = getPackages();

  return (
    <main className="w-full flex-1">
      <PageHeader en="Packages" title="별 식당의 저녁과 그 옆의 숙소">
        저녁 두세 번을 정하고, 모든 식당에서 걸어갈 수 있는 숙소를 묶었습니다.
      </PageHeader>

      <section className={`${container} py-12 md:py-16`}>
        {PACKAGES_SAMPLE && (
          <p className="mb-8 border-l-2 border-brand pl-4 text-sm leading-relaxed text-muted-foreground">
            지금 보이는 패키지는 서비스 모습을 보여 드리기 위한 <b className="text-foreground">예시</b>입니다. 숙소 이름은 넣지 않았고,
            가격은 예시 값과 공개 데이터 기반 추정치를 더한 것입니다. 식당과 숙소는 제휴 관계를 뜻하지 않습니다.
          </p>
        )}
        {list.length ? (
          <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <li key={p.slug}>
                <PackageCard p={toCard(p)} sample={PACKAGES_SAMPLE} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="border border-dashed border-input p-8 md:p-12">
            <p className="text-xl font-bold">패키지를 준비하고 있습니다</p>
            <p className="mt-3 text-muted-foreground">그동안 먹고 싶은 별 식당부터 골라 보세요. 식당마다 걸어갈 수 있는 숙소를 보여 드립니다.</p>
            <Link href="/restaurants" className="mt-6 inline-flex h-11 items-center bg-foreground px-5 text-sm font-bold text-background hover:bg-brand">
              식당 찾기 →
            </Link>
          </div>
        )}
      </section>

      <section className="border-t border-border bg-muted">
        <div className={`${container} py-16 md:py-20`}>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">패키지는 이렇게 만듭니다</h2>
          <ol className="mt-8 grid gap-px bg-border md:grid-cols-3">
            {HOW.map((h, i) => (
              <li key={h.title} className="bg-background p-6">
                <p className="font-mono text-sm text-brand tabular-nums">0{i + 1}</p>
                <p className="mt-3 text-lg font-bold">{h.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{h.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-bold">
            <Link href="/restaurants" className="underline underline-offset-4 hover:text-brand">
              원하는 식당부터 직접 고르기 →
            </Link>
            <Link href="/how-we-pick" className="underline underline-offset-4 hover:text-brand">
              숙소 추천 기준 →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
