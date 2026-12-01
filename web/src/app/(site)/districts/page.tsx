import type { Metadata } from "next";
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";
import { getWebData } from "@/lib/data";
import { getDistricts, featuredShare } from "@/lib/districts";
import { formatEuro, formatPct } from "@/lib/format";
import { DISTRICT_ALIASES, arrFr, arrKo } from "@/lib/labels";

export const metadata: Metadata = {
  title: "미식 지구",
  description: "별 식당이 모인 파리의 동네. 8·16·7·1구를 중심으로 동네마다 별 식당과 걸어갈 수 있는 숙소 규모를 소개합니다.",
};

export default function DistrictsPage() {
  const list = getDistricts();
  const featured = list.filter((d) => d.featured);
  const rest = list.filter((d) => !d.featured);
  const max = Math.max(...list.map((d) => d.rest));
  const none = getWebData()
    .dist.filter((d) => !d.rest)
    .map((d) => d.a)
    .sort((a, b) => a - b);

  return (
    <main className="w-full flex-1">
      <PageHeader en="Districts" title="별이 모인 동네">
        별 식당의 {formatPct(featuredShare())}가 {featured.map((d) => arrKo(d.a)).join("·")}에 모여 있습니다. 한 동네에 묵으면 여러 식탁이
        걸어갈 거리입니다.
      </PageHeader>

      {/* 대표 4개 구 */}
      <section className={`${container} py-12 md:py-16`}>
        <ul className="grid gap-px border border-border bg-border md:grid-cols-2">
          {featured.map((d) => (
            <li key={d.a} className="bg-background">
              <Link href={`/districts/${d.a}`} className="group flex h-full flex-col p-6 hover:bg-muted md:p-10">
                <p className="text-6xl font-extralight tracking-tight md:text-7xl">
                  {arrFr(d.a)} <span className="text-2xl md:text-3xl">{d.name}</span>
                </p>
                <p className="mt-6 max-w-lg leading-relaxed">{d.intro}</p>
                <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">별 식당</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums">
                      {d.rest}
                      <span className="text-base">곳</span>
                    </dd>
                    <dd className="text-xs text-muted-foreground">3★ {d.r3} · 2★ {d.r2}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">식당 옆 4~5성 호텔</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums">
                      {d.medianHotels}
                      <span className="text-base">곳</span>
                    </dd>
                    <dd className="text-xs text-muted-foreground">식당당 중앙값</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">에어비앤비 1박</dt>
                    <dd className="mt-1 text-2xl font-bold tabular-nums">{formatEuro(d.price)}</dd>
                    <dd className="text-xs text-muted-foreground">구 전체 중앙값</dd>
                  </div>
                </dl>
                <span className="mt-8 font-bold group-hover:text-brand">{arrKo(d.a)} 둘러보기 →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 나머지 구 */}
      <section className="border-t border-border bg-muted">
        <div className={`${container} py-12 md:py-16`}>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">다른 동네</h2>
          <p className="mt-2 text-muted-foreground">별 식당이 있는 구 {list.length}곳 가운데 나머지 {rest.length}곳입니다.</p>
          <ul className="mt-8 border-t border-border">
            {rest.map((d) => (
              <li key={d.a} className="border-b border-border">
                <Link
                  href={`/districts/${d.a}`}
                  className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-4 md:grid-cols-[6rem_14rem_1fr_auto]"
                >
                  <span className="text-3xl font-extralight tracking-tight">{arrFr(d.a)}</span>
                  <span>
                    <span className="font-bold group-hover:text-brand">{d.name}</span>
                    <span className="block text-xs text-muted-foreground">{(DISTRICT_ALIASES[d.a] ?? []).slice(0, 3).join(" · ")}</span>
                  </span>
                  <span className="hidden h-2 bg-background md:block" aria-hidden="true">
                    <span className="block h-full bg-brand" style={{ width: `${(d.rest / max) * 100}%` }} />
                  </span>
                  <span className="text-right text-sm font-bold tabular-nums">
                    별 식당 {d.rest}곳 <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            별 식당이 없는 구({none.join("·")}구)는 목록에 넣지 않았습니다.{" "}
            <Link href="/restaurants" className="font-bold text-foreground underline underline-offset-4 hover:text-brand">
              별 식당 전체를 지도로 보기
            </Link>
          </p>
        </div>
      </section>

      <section className={`${container} py-10 text-sm leading-relaxed text-muted-foreground`}>
        <ul className="grid gap-1.5">
          <li>· 동네 이름은 Inside Airbnb의 구 이름 표기를 따랐습니다.</li>
          <li>· 에어비앤비 1박은 구 안 전체 숙소의 가격 중앙값입니다(객실 유형·인원 구분 없음).</li>
          <li>· 식당 옆 4~5성 호텔은 구 안 별 식당마다 반경 500m 안의 4~5성 숙박시설 수를 센 뒤 가운데 값을 보여 줍니다.</li>
        </ul>
      </section>
    </main>
  );
}
