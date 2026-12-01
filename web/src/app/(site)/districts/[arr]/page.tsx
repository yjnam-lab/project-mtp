import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DistrictMap } from "@/components/districts/district-map";
import { PackageCard } from "@/components/packages/package-card";
import { container } from "@/components/page-header";
import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { districtBounds, findDistrict, getDistricts } from "@/lib/districts";
import { formatCount, formatEuro, formatPct } from "@/lib/format";
import { arrFr, arrKo } from "@/lib/labels";
import { PACKAGES_SAMPLE, packagesInArr, toCard } from "@/lib/packages";

export function generateStaticParams() {
  return getDistricts().map((d) => ({ arr: String(d.a) }));
}

export async function generateMetadata({ params }: PageProps<"/districts/[arr]">): Promise<Metadata> {
  const { arr } = await params;
  const d = findDistrict(Number(arr));
  if (!d) return { title: "동네를 찾을 수 없습니다" };
  return {
    title: `${arrKo(d.a)} ${d.name} · 미식 지구`,
    description: `${arrKo(d.a)} ${d.name}의 별 식당 ${d.rest}곳. ${d.intro}`,
  };
}

export default async function DistrictPage({ params }: PageProps<"/districts/[arr]">) {
  const { arr } = await params;
  const d = findDistrict(Number(arr));
  if (!d) notFound();

  const all = getDistricts();
  const i = all.findIndex((x) => x.a === d.a);
  const neighbors = [all[i - 1], all[i + 1]].filter(Boolean);
  const pkgs = packagesInArr(d.a);
  const r1 = d.rest - d.r3 - d.r2;
  const facts = [
    { label: "별 식당", value: `${d.rest}곳`, note: `3★ ${d.r3} · 2★ ${d.r2} · 1★ ${r1}` },
    { label: "식당 옆 4~5성 호텔", value: `${d.medianHotels}곳`, note: "식당당 반경 500m, 중앙값" },
    { label: "등급 숙박시설", value: `${formatCount(d.hotels)}곳`, note: `그중 4~5성 ${formatPct(d.hi)}` },
    { label: "에어비앤비 1박", value: formatEuro(d.price), note: `구 전체 ${formatCount(d.n)}곳의 중앙값` },
  ];

  return (
    <main className="w-full flex-1">
      <header className="bg-foreground text-background">
        <div className={`${container} pt-8 pb-12 md:pt-12 md:pb-16`}>
          <nav aria-label="이동 경로" className="text-sm text-background/60">
            <Link href="/districts" className="hover:text-background">
              미식 지구
            </Link>
          </nav>
          <p className="mt-8 text-7xl font-extralight tracking-tight md:text-9xl">{arrFr(d.a)}</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
            {arrKo(d.a)} {d.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-background/70">{d.intro}</p>
        </div>
      </header>

      <section className="border-b border-border">
        <dl className={`${container} grid grid-cols-2 md:grid-cols-4`}>
          {facts.map((f, k) => (
            <div
              key={f.label}
              className={`py-6 md:py-8 ${k % 2 ? "border-l border-border pl-5 md:pl-8" : ""} ${k >= 2 ? "border-t border-border md:border-t-0" : ""} ${k === 2 ? "md:border-l md:pl-8" : ""}`}
            >
              <dt className="text-xs font-bold text-muted-foreground md:text-sm">{f.label}</dt>
              <dd className="mt-2 text-2xl font-bold tracking-tight tabular-nums md:text-4xl">{f.value}</dd>
              <dd className="mt-1 text-xs text-muted-foreground">{f.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${container} grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-xl font-bold">{arrKo(d.a)}의 별 식당</h2>
          <div className="mt-4 h-[360px] md:h-[480px]">
            <DistrictMap
              items={d.restaurants.map(({ slug, name, stars, lng, lat }) => ({ slug, name, stars, lng, lat }))}
              bounds={districtBounds(d.a)}
            />
          </div>
          <Link
            href={`/restaurants?arr=${d.a}`}
            className="mt-4 inline-block text-sm font-bold underline underline-offset-4 hover:text-brand"
          >
            식당 찾기에서 필터와 함께 보기 →
          </Link>
        </div>
        <ul className="grid content-start gap-px border border-border bg-border sm:grid-cols-2">
          {d.restaurants.map((r) => (
            <li key={r.slug}>
              <RestaurantCard r={r} />
            </li>
          ))}
        </ul>
      </section>

      {pkgs.length > 0 && (
        <section className="border-t border-border bg-muted">
          <div className={`${container} py-12 md:py-16`}>
            <h2 className="text-xl font-bold">{arrKo(d.a)} 패키지</h2>
            <ul className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {pkgs.map((p) => (
                <li key={p.slug}>
                  <PackageCard p={toCard(p)} sample={PACKAGES_SAMPLE} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className={`${container} border-t border-border py-12`}>
        <h2 className="text-sm font-bold text-muted-foreground">다른 동네</h2>
        <ul className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-3">
          {neighbors.map((n) => (
            <li key={n.a} className="bg-background">
              <Link href={`/districts/${n.a}`} className="group flex items-baseline justify-between gap-4 p-5 hover:bg-muted">
                <span>
                  <span className="text-2xl font-extralight">{arrFr(n.a)}</span>{" "}
                  <span className="font-bold group-hover:text-brand">{n.name}</span>
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">별 식당 {n.rest}곳</span>
              </Link>
            </li>
          ))}
          <li className="bg-background">
            <Link href="/districts" className="flex h-full items-center justify-between p-5 font-bold hover:bg-muted hover:text-brand">
              미식 지구 모두 보기 <span aria-hidden="true">→</span>
            </Link>
          </li>
        </ul>
        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          · 구 경계와 지도 범위는 숙소 좌표로 추정한 것입니다. · 에어비앤비 1박은 객실 유형·인원을 구분하지 않은 구 전체 중앙값입니다. ·
          식당과 숙소는 예시이며 제휴 관계를 뜻하지 않습니다.
        </p>
      </section>
    </main>
  );
}
