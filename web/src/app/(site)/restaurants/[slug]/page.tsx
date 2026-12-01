import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { container } from "@/components/page-header";
import { SaveButton } from "@/components/site/save-button";
import { DetailMap, type DetailMapData } from "@/components/restaurants/detail-map";
import { PackageCard } from "@/components/packages/package-card";
import { stays } from "@/lib/content";
import { PACKAGES_SAMPLE, packagesWithRestaurant, toCard } from "@/lib/packages";
import { formatCount, formatEuro, formatPct } from "@/lib/format";
import { RADIUS_M, directionsUrl, distanceM, osmUrl, walkMinutes } from "@/lib/geo";
import { arrKo, cuisineKo, starsText } from "@/lib/labels";
import {
  type RestaurantDetail,
  getRestaurantDetail,
  getRestaurantInfos,
  isSupplyGap,
  nearestWellSupplied,
} from "@/lib/restaurants";

export function generateStaticParams() {
  return getRestaurantInfos().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/restaurants/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = getRestaurantDetail(slug);
  if (!r) return { title: "식당을 찾을 수 없습니다" };
  return {
    title: `${r.name} ${starsText(r.stars)}`,
    description: `${arrKo(r.arr)} ${r.district}의 미쉐린 ${r.stars}스타 ${cuisineKo(r.cuisine)}. 걸어갈 수 있는 반경 500m 안 4~5성 호텔 ${r.hotels}곳, 주변 에어비앤비 약 ${formatCount(r.airbnb)}곳.`,
  };
}

const approx = (n: number) => (n ? `약 ${formatCount(n)}곳` : "0곳");
const walk = (m: number) => (m < 30 ? "같은 건물·바로 옆" : `도보 ${walkMinutes(m)}분 · ${Math.round(m / 10) * 10}m`);

export default async function RestaurantPage({ params }: PageProps<"/restaurants/[slug]">) {
  const { slug } = await params;
  const r = getRestaurantDetail(slug);
  if (!r) notFound();

  const gap = isSupplyGap(r);
  const alt = gap ? nearestWellSupplied(r) : undefined;
  const d = r.districtInfo;
  const nearestHotel = r.nearbyHotels[0];
  const mapData: DetailMapData = {
    center: { lng: r.lng, lat: r.lat, name: r.name },
    hotels: r.nearbyHotels.map(({ lng, lat, stars }) => ({ lng, lat, stars })),
    stars: r.nearbyStars.map(({ slug, name, stars, lng, lat }) => ({ slug, name, stars, lng, lat })),
    grid: r.grid,
  };
  // 팀 데이터(stays.json)가 들어오면 반경 안 추천 숙소를 카드로 보여 준다
  const near = <T extends { lng: number; lat: number }>(x: T) => distanceM(r.lng, r.lat, x.lng, x.lat) <= RADIUS_M;
  const pickedAirbnb = stays.airbnb.filter((a) => a.pick && near(a));
  const namedHotels = stays.hotels.filter(near);
  const relatedPackages = packagesWithRestaurant(r.slug);

  const facts = [
    { label: "4~5성 호텔", value: `${r.hotels}곳`, note: `그중 5성 ${r.hotels5}곳` },
    { label: "주변 에어비앤비(전체)", value: approx(r.airbnb), note: "추천 기준 적용 전" },
    { label: "다른 별 식당", value: `${r.others}곳`, note: "같은 반경 안" },
    r.airbnb
      ? { label: "에어비앤비 1박 추정", value: formatEuro(r.priceEstimate), note: "집 전체·2인 기준, 추정치" }
      : { label: "에어비앤비 1박 추정", value: "—", note: "주변에 숙소가 없어 추정하지 않음" },
  ];

  return (
    <main className="w-full flex-1">
      {/* 머리말 */}
      <header className="bg-foreground text-background">
        <div className={`${container} pt-8 pb-12 md:pt-12 md:pb-16`}>
          <nav aria-label="이동 경로" className="text-sm text-background/60">
            <Link href="/restaurants" className="hover:text-background">
              식당 찾기
            </Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/restaurants?arr=${r.arr}`} className="hover:text-background">
              {arrKo(r.arr)} {r.district}
            </Link>
          </nav>
          <p className="mt-8 text-2xl tracking-widest text-brand" aria-label={`미쉐린 ${r.stars}스타`}>
            {starsText(r.stars)}
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-7xl">{r.name}</h1>
          <p className="mt-4 text-background/70">
            {arrKo(r.arr)} {r.district} · {cuisineKo(r.cuisine)} · 미쉐린 가이드 2026 {r.stars}스타
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SaveButton kind="restaurants" id={r.slug} name={r.name} variant="label" tone="dark" />
            <a
              href={osmUrl(r.lng, r.lat)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center border border-background/40 px-5 text-sm font-bold hover:border-background"
            >
              지도에서 보기 ↗
            </a>
            <a
              href={directionsUrl(r.lng, r.lat)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center border border-background/40 px-5 text-sm font-bold hover:border-background"
            >
              길찾기 ↗
            </a>
            <Link
              href={`/apply?restaurant=${r.slug}`}
              className="inline-flex h-11 items-center bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-background hover:text-foreground"
            >
              이 식당으로 사전 신청 →
            </Link>
          </div>
          <p className="mt-3 text-xs text-background/50">외부 지도는 식당 좌표로 열립니다(OpenStreetMap, Google 지도).</p>
        </div>
      </header>

      {/* 핵심 숫자 */}
      <section className="border-b border-border">
        <dl className={`${container} grid grid-cols-2 md:grid-cols-4`}>
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={`py-6 md:py-8 ${i % 2 ? "border-l border-border pl-5 md:pl-8" : ""} ${i >= 2 ? "border-t border-border md:border-t-0" : ""} ${i === 2 ? "md:border-l md:pl-8" : ""}`}
            >
              <dt className="text-xs font-bold text-muted-foreground md:text-sm">{f.label}</dt>
              <dd className="mt-2 text-2xl font-bold tracking-tight tabular-nums md:text-4xl">{f.value}</dd>
              <dd className="mt-1 text-xs text-muted-foreground">{f.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 지도 + 주변 */}
      <section className={`${container} grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]`}>
        <div>
          <h2 className="text-xl font-bold">반경 500m, 걸어서 6분 안팎</h2>
          <div className="mt-4 h-[420px] md:h-[520px]">
            <DetailMap data={mapData} />
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-full border-2 border-white bg-brand outline outline-1 outline-brand" />
              {r.name}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px] border-foreground bg-foreground" />
              5성 호텔
            </li>
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px] border-foreground bg-white" />
              4성 호텔
            </li>
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand/55" />
              다른 별 식당
            </li>
            <li className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 bg-[#6b6b6b]/40" />
              에어비앤비 분포(150m 칸, 진할수록 많음)
            </li>
          </ul>
        </div>

        <aside className="grid content-start gap-8">
          <div>
            <h2 className="text-xl font-bold">주변 별 식당</h2>
            {r.nearbyStars.length ? (
              <ul className="mt-4 border-t border-border">
                {r.nearbyStars.slice(0, 6).map((s) => (
                  <li key={s.slug} className="border-b border-border">
                    <Link href={`/restaurants/${s.slug}`} className="group flex items-baseline justify-between gap-4 py-3">
                      <span>
                        <span className="font-bold group-hover:text-brand">{s.name}</span>{" "}
                        <span className="text-sm text-brand">{starsText(s.stars)}</span>
                        <span className="block text-xs text-muted-foreground">{cuisineKo(s.cuisine)}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{walk(s.distance)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
                반경 500m 안에 다른 별 식당이 없습니다.
              </p>
            )}
            {r.nearbyStars.length > 6 && (
              <p className="mt-2 text-xs text-muted-foreground">외 {r.nearbyStars.length - 6}곳은 지도에서 확인하세요.</p>
            )}
          </div>

          {d && (
            <div className="bg-muted p-6">
              <p className="text-sm font-bold text-muted-foreground">이 식당이 있는 미식 지구</p>
              <p className="mt-2 text-3xl font-extralight tracking-tight">
                {arrKo(d.a)} <span className="text-xl">{d.name}</span>
              </p>
              <dl className="mt-4 grid gap-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">별 식당</dt>
                  <dd className="font-bold tabular-nums">
                    {d.rest}곳 (3★ {d.r3})
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">등급 숙박시설 · 4~5성 비율</dt>
                  <dd className="font-bold tabular-nums">
                    {formatCount(d.hotels)}곳 · {formatPct(d.hi)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">에어비앤비 1박 중앙값</dt>
                  <dd className="font-bold tabular-nums">{formatEuro(d.price)}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
                <Link href={`/restaurants?arr=${d.a}`} className="border-b-2 border-foreground pb-0.5 hover:border-brand hover:text-brand">
                  {arrKo(d.a)} 별 식당 {d.rest}곳 보기 →
                </Link>
                <Link href={`/districts/${d.a}`} className="border-b-2 border-foreground pb-0.5 hover:border-brand hover:text-brand">
                  {arrKo(d.a)} 미식 지구 소개 →
                </Link>
              </div>
            </div>
          )}
        </aside>
      </section>

      {/* 식당 옆 숙소 */}
      <section className="border-t border-border bg-muted">
        <div className={`${container} py-14 md:py-20`}>
          <p className="text-sm font-bold text-brand">식당 옆 숙소</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">{r.name}에서 걸어갈 수 있는 숙소</h2>
          <p className="mt-3 text-muted-foreground">
            반경 500m 안 · 4~5성 호텔 {r.hotels}곳 · 주변 에어비앤비 {approx(r.airbnb)}(전체) · 다른 별 식당{" "}
            {r.others}곳
          </p>

          {gap ? (
            <SupplyGap r={r} alt={alt} />
          ) : pickedAirbnb.length || namedHotels.length ? (
            <ul className="mt-8 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
              {namedHotels.slice(0, 4).map((h) => (
                <li key={`${h.name}-${h.lng}`} className="bg-background p-6">
                  <p className="text-xs font-bold text-muted-foreground">호텔 · {h.stars}성</p>
                  <p className="mt-2 text-lg font-bold">{h.name}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {r.name}까지 {walk(distanceM(r.lng, r.lat, h.lng, h.lat))}
                  </p>
                </li>
              ))}
              {pickedAirbnb.slice(0, 4).map((a, i) => (
                <li key={`a-${i}`} className="bg-background p-6">
                  <p className="text-xs font-bold text-muted-foreground">
                    에어비앤비 · {a.room === "Entire home/apt" ? "집 전체" : a.room === "Private room" ? "개인실" : "호텔 객실"}
                  </p>
                  <p className="mt-2 text-lg font-bold tabular-nums">{formatEuro(a.price)} / 1박</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {r.name}까지 {walk(distanceM(r.lng, r.lat, a.lng, a.lat))} · 최대 {a.accommodates}명
                  </p>
                  <p className="mt-2 text-xs font-bold">같은 조건 숙소보다 합리적</p>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <div className="mt-8 grid gap-px bg-border md:grid-cols-2">
                <div className="bg-background p-6 md:p-8">
                  <p className="text-sm font-bold text-muted-foreground">호텔 · Atout France 4~5성</p>
                  <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{r.hotels}곳</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    5성 {r.hotels5}곳 · 4성 {r.hotels - r.hotels5}곳
                    {nearestHotel && <> · 가장 가까운 곳 {walk(nearestHotel.distance)}</>}
                  </p>
                </div>
                <div className="bg-background p-6 md:p-8">
                  <p className="text-sm font-bold text-muted-foreground">에어비앤비 · 전체 숙소(추천 기준 적용 전)</p>
                  <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">약 {formatCount(r.airbnb)}곳</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    이 위치 집 전체·2인 1박 추정 {formatEuro(r.priceEstimate)} (같은 구·같은 조건 숙소로 계산한 추정치)
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-4 border border-dashed border-input bg-background p-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-bold">추천 숙소 목록을 준비하고 있습니다</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    출시되면 이 자리에서 호텔 이름과 가격, 추천 기준을 충족한 에어비앤비를 보여 드립니다.
                  </p>
                </div>
                <Link
                  href="/how-we-pick"
                  className="shrink-0 text-sm font-bold underline underline-offset-4 hover:text-brand"
                >
                  추천 기준 보기 →
                </Link>
              </div>
            </>
          )}

          {/* 패키지 자리 */}
          <div className="mt-10 border-t border-border pt-8">
            <h3 className="text-lg font-bold">이 식당이 들어간 패키지</h3>
            {relatedPackages.length ? (
              <ul className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-2">
                {relatedPackages.map((p) => (
                  <li key={p.slug}>
                    <PackageCard p={toCard(p)} sample={PACKAGES_SAMPLE} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                별 식당의 저녁과 그 옆의 숙소를 묶은 패키지를 준비하고 있습니다.{" "}
                <Link href="/packages" className="font-bold text-foreground underline underline-offset-4 hover:text-brand">
                  패키지 안내
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 사전 신청 */}
      <section className="bg-foreground text-background">
        <div className={`${container} flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between md:py-20`}>
          <div>
            <h2 className="max-w-2xl text-2xl font-bold leading-snug tracking-tight md:text-3xl">
              {r.name}의 저녁과 걸어갈 수 있는 숙소, 출시되면 가장 먼저 알려 드릴게요.
            </h2>
            <p className="mt-3 text-sm text-background/60">
              출시 전 사전 신청 단계입니다. 결제는 없으며, 이메일은 출시 안내에만 씁니다.
            </p>
          </div>
          <Link
            href={`/apply?restaurant=${r.slug}`}
            className="inline-flex shrink-0 items-center justify-center bg-brand px-8 py-4 text-lg font-bold text-brand-foreground hover:bg-background hover:text-foreground"
          >
            사전 신청하기 →
          </Link>
        </div>
      </section>

      <section className={`${container} py-10 text-sm leading-relaxed text-muted-foreground`}>
        <ul className="grid gap-1.5">
          <li>· 거리와 도보 시간은 식당 좌표에서 잰 직선거리 기준입니다(분당 80m).</li>
          <li>
            · 주변 에어비앤비 수는 반경 안 전체 숙소를 150m 격자 칸 중심 기준으로 센 대략적인 값입니다(숙소가 1~2곳인 칸은 원자료에서
            빠져 있어 실제보다 조금 적을 수 있습니다). 추천 숙소 수가 아닙니다.
          </li>
          <li>· 1박 추정치는 Inside Airbnb 파리 숙소로 학습한 가격 모델의 추정치이며, 실제 가격과 다를 수 있습니다.</li>
          <li>· 식당과 숙소는 예시이며 제휴 관계를 뜻하지 않습니다.</li>
        </ul>
      </section>
    </main>
  );
}

function SupplyGap({ r, alt }: { r: RestaurantDetail; alt: ReturnType<typeof nearestWellSupplied> }) {
  return (
    <div className="mt-8 grid gap-px bg-border md:grid-cols-[2fr_3fr]">
      <div className="bg-background p-6 md:p-8">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-brand">
          <span className="inline-block h-2 w-2 bg-brand" aria-hidden="true" />
          추천 숙소 부족
        </p>
        <p className="mt-3 text-lg font-bold leading-snug">
          {r.name} 근처에는 걸어갈 수 있는 4~5성 호텔이 {r.hotels ? `${r.hotels}곳뿐입니다` : "없습니다"}.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {r.airbnb === 0
            ? "숲이나 공원 안처럼 주변에 숙소가 거의 없는 곳입니다. 택시나 대중교통으로 오가는 일정을 권합니다."
            : r.airbnb < 100
              ? `주변 에어비앤비도 약 ${formatCount(r.airbnb)}곳으로 적은 편입니다. 택시나 대중교통으로 오가는 일정도 함께 고려해 보세요.`
              : `주변 에어비앤비는 약 ${formatCount(r.airbnb)}곳(전체) 있습니다. 출시되면 추천 기준을 충족한 곳을 골라 보여 드립니다.`}
        </p>
      </div>
      {alt && (
        <div className="bg-background p-6 md:p-8">
          <p className="text-sm font-bold text-muted-foreground">대신 이렇게 묵어 보세요</p>
          <p className="mt-3 leading-relaxed">
            가장 가까운, 숙소가 충분한 별 식당은{" "}
            <Link href={`/restaurants/${alt.slug}`} className="font-bold underline underline-offset-4 hover:text-brand">
              {alt.name} {starsText(alt.stars)}
            </Link>
            입니다(직선 {(alt.distance / 1000).toFixed(1)}km). 반경 500m 안에 4~5성 호텔 {alt.hotels}곳, 에어비앤비 약{" "}
            {formatCount(alt.airbnb)}곳이 있습니다.
          </p>
          <Link
            href={`/restaurants?arr=${alt.arr}`}
            className="mt-5 inline-block text-sm font-bold underline underline-offset-4 hover:text-brand"
          >
            {arrKo(alt.arr)} 별 식당 둘러보기 →
          </Link>
        </div>
      )}
    </div>
  );
}
