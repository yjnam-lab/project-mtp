import type { Metadata } from "next";
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";
import { getWebData } from "@/lib/data";
import { formatPct } from "@/lib/format";
import { RADIUS_M, WALK_M_PER_MIN } from "@/lib/geo";
import { STAYS_PER_RESTAURANT, SUPPLY_GAP_HOTELS, getRestaurantInfos, isSupplyGap } from "@/lib/restaurants";

export const metadata: Metadata = {
  title: "추천 기준",
  description: "식당에서 걸어갈 수 있는 곳만 고릅니다. 반경 500m, 4성급 이상 호텔과 에어비앤비, 가까운 순으로 6곳씩.",
};

export default function HowWePickPage() {
  const w = getWebData();
  const infos = getRestaurantInfos();
  const gaps = infos.filter(isSupplyGap);
  const sorted = infos.map((r) => r.hotels).sort((a, b) => a - b);
  const medianHotels = sorted[Math.floor(sorted.length / 2)];
  const minutes = Math.round(RADIUS_M / WALK_M_PER_MIN);

  const RULES = [
    {
      big: `${RADIUS_M}m`,
      title: `반경 ${RADIUS_M}m`,
      body: `식당에서 직선거리 ${RADIUS_M}m, 걸어서 ${minutes}분 안팎. 저녁을 마치고 걸어서 돌아올 수 있는 거리입니다.`,
      note: `별 식당 하나 옆에는 4~5성 호텔이 보통 ${medianHotels}곳(중앙값) 있습니다.`,
    },
    {
      big: "4★+",
      title: "호텔은 4성급 이상",
      body: "프랑스 관광청(Atout France) 등급 4성급 이상 호텔을 추천합니다.",
      note: `파리 5성 호텔의 ${formatPct(w.five.share)}가 별 식당 ${RADIUS_M}m 안에 있습니다.`,
    },
    {
      big: `${STAYS_PER_RESTAURANT}`,
      title: `가까운 순으로 ${STAYS_PER_RESTAURANT}곳씩`,
      body: `호텔과 에어비앤비를 식당에서 가까운 순으로 최대 ${STAYS_PER_RESTAURANT}곳씩 보여 드립니다. 에어비앤비는 2인 이상 묵을 수 있고 1박 가격이 있는 숙소만 셉니다.`,
      note: "평점과 후기는 카드에 함께 보여 드리지만, 추천 순서에는 쓰지 않습니다.",
    },
  ];

  return (
    <main className="w-full flex-1">
      <PageHeader en="How we pick" title="식당에서 걸어갈 수 있는 곳만 고릅니다.">
        먹고 싶은 별 식당을 먼저 고르면, 그 식당을 기준으로 숙소를 찾습니다. 기준은 세 가지입니다.
      </PageHeader>

      <section className={`${container} py-12 md:py-16`}>
        <ol className="grid gap-px border border-border bg-border md:grid-cols-3">
          {RULES.map((r, i) => (
            <li key={r.title} className="flex flex-col bg-background p-6 md:p-8">
              <p className="font-mono text-sm text-brand tabular-nums">0{i + 1}</p>
              <p className="mt-6 text-5xl font-extralight tracking-tight md:text-6xl" aria-hidden="true">
                {r.big}
              </p>
              <h2 className="mt-6 text-xl font-bold">{r.title}</h2>
              <p className="mt-3 leading-relaxed">{r.body}</p>
              <p className="mt-auto pt-6 text-sm leading-relaxed text-muted-foreground">{r.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border bg-muted">
        <div className={`${container} grid gap-10 py-12 md:py-16 lg:grid-cols-2`}>
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-bold text-brand">
              <span className="inline-block h-2 w-2 bg-brand" aria-hidden="true" />
              추천 숙소 부족
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">숙소가 부족한 곳은 그렇다고 알려 드립니다</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              주변 {RADIUS_M}m에 4성급 이상 호텔이 {SUPPLY_GAP_HOTELS}곳 미만이면 &ldquo;추천 숙소 부족&rdquo;으로 표시하고, 가까운 대안 식당을 함께
              보여 드립니다. 지금 {gaps.length}곳이 해당합니다.
            </p>
          </div>
          <ul className="grid content-start gap-px bg-border sm:grid-cols-2">
            {gaps.map((r) => (
              <li key={r.slug} className="bg-background">
                <Link
                  href={`/restaurants/${r.slug}`}
                  className="flex h-full items-baseline justify-between gap-3 p-5 font-bold hover:text-brand"
                >
                  {r.name}
                  <span className="shrink-0 text-sm font-normal text-muted-foreground tabular-nums">호텔 {r.hotels}곳</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${container} py-12 md:py-16`}>
        <h2 className="text-xl font-bold">한계</h2>
        <ul className="mt-4 grid max-w-3xl gap-2 leading-relaxed text-muted-foreground">
          <li>· 직선거리라 실제 걷는 길은 더 길 수 있습니다.</li>
          <li>· 1박 가격은 공개 데이터에 올라온 값이며, 날짜와 예약 시점에 따라 달라집니다.</li>
          <li>· 별 식당과 고급 숙소가 함께 모여 있다는 관찰이며, 한쪽이 다른 쪽의 원인이라는 뜻은 아닙니다.</li>
        </ul>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-bold">
          <Link href="/restaurants" className="underline underline-offset-4 hover:text-brand">
            식당 찾기 →
          </Link>
          <Link href="/sources" className="underline underline-offset-4 hover:text-brand">
            데이터 출처 →
          </Link>
        </div>
      </section>
    </main>
  );
}
