import Link from "next/link";
import { IntroHero } from "@/components/intro-hero";
import { container } from "@/components/page-header";
import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { SearchBox, type SearchItem } from "@/components/site/search-box";
import { PackageCard } from "@/components/packages/package-card";
import { PACKAGES_SAMPLE, getPackages, toCard } from "@/lib/packages";
import { getWebData } from "@/lib/data";
import { formatCount, formatEuro, formatPct } from "@/lib/format";
import { arrFr, arrKo, starsText } from "@/lib/labels";
import { findRestaurant, getRestaurantInfos } from "@/lib/restaurants";

const w = getWebData();
const infos = getRestaurantInfos();

/** 홈에 먼저 보여 줄 식당(수동 선택). 바꿀 때는 slug만 고친다 */
const FEATURED = ["kei", "le-cinq", "arpege", "guy-savoy", "plenitude-cheval-blanc-paris", "pierre-gagnaire"];

/** 대표 미식 지구(패키지가 들어오기 전까지 이 자리를 채움): 별 식당이 많은 순 4곳 */
const TOP_DISTRICTS = [...w.dist].sort((a, b) => b.rest - a.rest).slice(0, 4);
const top4Share = TOP_DISTRICTS.reduce((s, d) => s + d.rest, 0) / w.inv.restaurants;
const medianHotels = (() => {
  const v = infos.map((r) => r.hotels).sort((a, b) => a - b);
  return v[Math.floor(v.length / 2)];
})();

const FACTS = [
  {
    value: formatPct(w.five.share),
    label: "5성 호텔은 이미 별 옆에",
    note: `파리 5성 호텔 ${w.five.n}곳 중 ${w.five.near}곳이 별 식당에서 걸어갈 수 있는 500m 안에 있습니다.`,
  },
  {
    value: `${medianHotels}곳`,
    label: "식당 하나에 4~5성 호텔",
    note: `별 식당 ${w.inv.restaurants}곳의 반경 500m 안 4~5성 호텔 수 중앙값입니다.`,
  },
  {
    value: formatPct(top4Share),
    label: "별이 모인 네 동네",
    note: `별 식당의 ${formatPct(top4Share)}가 ${TOP_DISTRICTS.map((d) => arrKo(d.a)).join("·")}에 모여 있습니다.`,
  },
];

const CRITERIA = [
  { title: "걸어갈 수 있는 거리", body: "식당에서 반경 500m 안의 숙소만 보여 드립니다. 저녁을 마치고 걸어서 돌아오세요." },
  { title: "등급이 확인된 호텔", body: "프랑스 관광청(Atout France) 등급 4성급 이상 호텔을 먼저 보여 드립니다." },
  { title: "가까운 순으로 6곳씩", body: "식당에서 가까운 호텔과 에어비앤비를 6곳씩 보여 드립니다. 평점과 1박 가격을 함께 비교하세요." },
];

export default function Home() {
  const search: SearchItem[] = infos.map(({ slug, name, stars, cuisine, arr, district }) => ({
    slug,
    name,
    stars,
    cuisine,
    arr,
    district,
  }));
  const featured = FEATURED.map(findRestaurant).filter((r) => r !== undefined);
  const starCounts = [
    { href: "/restaurants", label: "전체", n: w.inv.restaurants },
    { href: "/restaurants?stars=3", label: "★★★", n: w.inv.r3 },
    { href: "/restaurants?stars=2", label: "★★", n: w.inv.r2 },
    { href: "/restaurants?stars=1", label: "★", n: w.inv.r1 },
  ];

  return (
    <main className="w-full flex-1">
      <IntroHero>
        <SearchBox items={search} />
      </IntroHero>

      {/* 01 식당 찾기 */}
      <section className={`${container} py-20 md:py-28`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold text-brand tabular-nums">01 · 식당 찾기</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">어느 식탁에 앉고 싶으세요?</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              미쉐린 가이드 2026 파리 별 식당 {w.inv.restaurants}곳. 식당을 고르면 반경 500m 안의 숙소를 보여 드립니다.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {starCounts.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="inline-flex h-10 items-center gap-1.5 border border-input px-4 text-sm font-bold hover:border-foreground"
                >
                  <span className={s.label === "전체" ? "" : "text-brand"}>{s.label}</span>
                  <span className="tabular-nums">{s.n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <ul className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((r) => (
            <li key={r.slug}>
              <RestaurantCard r={r} />
            </li>
          ))}
        </ul>
        <Link
          href="/restaurants"
          className="mt-8 inline-block border-b-2 border-foreground pb-1 font-bold hover:border-brand hover:text-brand"
        >
          별 식당 {w.inv.restaurants}곳 모두 보기 →
        </Link>
      </section>

      {/* 02 대표 패키지 자리: 패키지가 들어오면(packages.json) 패키지 카드, 그전에는 미식 지구 카드 */}
      <section className="border-t border-border bg-muted">
        <div className={`${container} py-20 md:py-28`}>
          {getPackages().length ? (
            <>
              <p className="text-sm font-bold text-brand tabular-nums">02 · 패키지</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">별 식당의 저녁과 그 옆의 하룻밤</h2>
              {PACKAGES_SAMPLE && (
                <p className="mt-3 text-sm text-muted-foreground">서비스 모습을 보여 드리기 위한 예시 패키지입니다.</p>
              )}
              <ul className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
                {getPackages()
                  .slice(0, 3)
                  .map((p) => (
                    <li key={p.slug}>
                      <PackageCard p={toCard(p)} sample={PACKAGES_SAMPLE} />
                    </li>
                  ))}
              </ul>
              <Link
                href="/packages"
                className="mt-8 inline-block border-b-2 border-foreground pb-1 font-bold hover:border-brand hover:text-brand"
              >
                패키지 모두 보기 →
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-brand tabular-nums">02 · 미식 지구</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">별이 모인 동네</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                별 식당의 {formatPct(top4Share)}가 이 네 동네에 있습니다. 한 동네에 묵으면 여러 식탁이 걸어갈 거리입니다.
              </p>
              <ul className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
                {TOP_DISTRICTS.map((d) => (
                  <li key={d.a} className="bg-background">
                    <Link href={`/districts/${d.a}`} className="group flex h-full flex-col p-6 hover:bg-background/60">
                      <p className="text-5xl font-extralight tracking-tight">
                        {arrFr(d.a)} <span className="text-2xl">{d.name}</span>
                      </p>
                      <p className="mt-6 font-bold">
                        별 식당 {d.rest}곳 <span className="font-normal text-muted-foreground">· 3★ {d.r3}곳</span>
                      </p>
                      <dl className="mt-4 grid gap-1 text-sm text-muted-foreground">
                        <div className="flex justify-between gap-4">
                          <dt>등급 숙박시설</dt>
                          <dd className="tabular-nums text-foreground">{formatCount(d.hotels)}곳</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt>그중 4~5성</dt>
                          <dd className="tabular-nums text-foreground">{formatPct(d.hi)}</dd>
                        </div>
                        <div className="flex justify-between gap-4">
                          <dt>에어비앤비 1박 중앙값</dt>
                          <dd className="tabular-nums text-foreground">{formatEuro(d.price)}</dd>
                        </div>
                      </dl>
                      <p className="mt-5 text-sm text-muted-foreground">
                        {d.top
                          .slice(0, 2)
                          .map(([n, s]) => `${n} ${starsText(s)}`)
                          .join(" · ")}
                      </p>
                      <span className="mt-auto pt-6 text-sm font-bold group-hover:text-brand">이 동네 식당 보기 →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {/* 03 숫자 */}
      <section className="border-y border-border">
        <div className={`${container} grid md:grid-cols-3`}>
          {FACTS.map((f, i) => (
            <div
              key={f.label}
              className={`py-12 ${i === 0 ? "md:pr-10" : "border-t border-border md:border-t-0 md:border-l md:px-10"}`}
            >
              <p className="text-sm font-bold text-muted-foreground">{f.label}</p>
              <p className="mt-3 text-6xl font-bold tracking-tight text-brand tabular-nums">{f.value}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{f.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 04 추천 기준 */}
      <section className={`${container} grid gap-12 py-20 md:grid-cols-[1fr_2fr] md:py-28`}>
        <div>
          <p className="text-sm font-bold text-brand tabular-nums">03 · 추천 기준</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">숙소는 이렇게 고릅니다</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            에어비앤비 숙소 {formatCount(w.inv.listings)}곳과 등급 숙박시설 {formatCount(w.inv.hotels)}곳을 별 식당{" "}
            {w.inv.restaurants}곳 기준으로 다시 묶었습니다.
          </p>
          <Link
            href="/how-we-pick"
            className="mt-8 inline-block border-b-2 border-foreground pb-1 font-bold hover:border-brand hover:text-brand"
          >
            추천 기준 자세히 보기 ↗
          </Link>
        </div>
        <ol className="grid gap-10 md:grid-cols-3">
          {CRITERIA.map((c, i) => (
            <li key={c.title} className="border-t-2 border-foreground pt-6">
              <p className="text-sm font-bold text-brand tabular-nums">0{i + 1}</p>
              <h3 className="mt-2 text-xl font-bold">{c.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{c.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 숙소 파트너 */}
      <section className="border-t border-border">
        <div className={`${container} flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between`}>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">파리에서 숙소를 운영하시나요?</h2>
            <p className="mt-2 text-muted-foreground">식탁을 찾아 파리에 오는 여행자를, 식당 바로 옆 객실로 보내 드립니다.</p>
          </div>
          <Link
            href="/partners"
            className="inline-flex h-12 shrink-0 items-center justify-center border-2 border-foreground px-6 font-bold hover:bg-foreground hover:text-background"
          >
            제휴 안내 →
          </Link>
        </div>
      </section>

      {/* 마무리: 사전 신청 */}
      <section className="bg-foreground text-background">
        <div className={`${container} flex flex-col gap-8 py-20 md:flex-row md:items-end md:justify-between md:py-28`}>
          <div>
            <h2 className="text-6xl font-bold tracking-tight md:text-8xl">On y va&nbsp;?</h2>
            <p className="mt-4 max-w-xl text-lg text-background/70">
              가고 싶은 식탁과 걸어갈 수 있는 숙소, 출시되면 가장 먼저 알려 드릴게요.
            </p>
            <p className="mt-2 text-sm text-background/60">출시 전 사전 신청 단계입니다. 결제는 없습니다.</p>
          </div>
          <Link
            href="/apply"
            className="inline-flex items-center justify-center bg-brand px-8 py-4 text-lg font-bold text-brand-foreground hover:bg-background hover:text-foreground"
          >
            사전 신청하기 →
          </Link>
        </div>
      </section>
    </main>
  );
}
