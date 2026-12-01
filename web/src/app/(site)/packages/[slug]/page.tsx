import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PackageCard, PackageVisual } from "@/components/packages/package-card";
import { container } from "@/components/page-header";
import { DetailMap } from "@/components/restaurants/detail-map";
import { SaveButton } from "@/components/site/save-button";
import { formatEuro } from "@/lib/format";
import { walkMinutes } from "@/lib/geo";
import { arrKo, cuisineKo, starsText } from "@/lib/labels";
import { PACKAGES_SAMPLE, findPackage, getPackages, packageMapData, toCard } from "@/lib/packages";

export function generateStaticParams() {
  return getPackages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/packages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = findPackage(slug);
  if (!p) return { title: "패키지를 찾을 수 없습니다" };
  return { title: p.title, description: p.subtitle ?? p.summary };
}

const BASIS = { estimate: "추정치", example: "예시" } as const;

export default async function PackagePage({ params }: PageProps<"/packages/[slug]">) {
  const { slug } = await params;
  const p = findPackage(slug);
  if (!p) notFound();

  const map = packageMapData(p);
  const others = getPackages().filter((o) => o.slug !== p.slug);
  const applyHref = `/apply?${new URLSearchParams({ package: p.slug, restaurant: p.dinners.slice(0, 3).map((d) => d.slug).join(",") })}`;
  const facts = [
    { label: "일정", value: `${p.nights}박`, note: `${p.guests}인 기준` },
    { label: "별 식당 저녁", value: `${p.dinners.length}곳`, note: p.dinners.map((d) => starsText(d.stars)).join(" · ") },
    { label: "숙소에서 식당까지", value: p.maxWalk !== null ? `도보 ${p.maxWalk}분` : "—", note: "가장 먼 식당 기준" },
    {
      label: `${p.guests}인 총액`,
      value: p.price_from !== null ? formatEuro(p.price_from) : "가격 미정",
      note: PACKAGES_SAMPLE ? "예시 가격" : "숙소 + 저녁",
    },
  ];

  return (
    <main className="w-full flex-1">
      {/* 머리말 */}
      <header className="bg-foreground text-background">
        <div className={`${container} grid gap-10 pt-8 pb-12 md:pt-12 md:pb-16 lg:grid-cols-[3fr_2fr] lg:items-end`}>
          <div>
            <nav aria-label="이동 경로" className="text-sm text-background/60">
              <Link href="/packages" className="hover:text-background">
                패키지
              </Link>
              <span aria-hidden="true"> / </span>
              <Link href={`/districts/${p.arr}`} className="hover:text-background">
                {arrKo(p.arr)}
              </Link>
            </nav>
            {PACKAGES_SAMPLE && (
              <p className="mt-8 inline-flex h-6 items-center bg-background px-2 text-xs font-bold text-foreground">예시 패키지</p>
            )}
            <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">{p.title}</h1>
            {p.subtitle && <p className="mt-4 text-lg text-background/70">{p.subtitle}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <SaveButton kind="packages" id={p.slug} name={p.title} variant="label" tone="dark" />
              <Link
                href={applyHref}
                className="inline-flex h-11 items-center bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-background hover:text-foreground"
              >
                이 패키지로 사전 신청 →
              </Link>
            </div>
          </div>
          <PackageVisual p={p} sample={false} className={`aspect-[4/3] border border-background/20 ${p.image ? "" : "hidden lg:block"}`} />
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

      {/* 소개 + 지도 */}
      <section className={`${container} grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}>
        <div>
          <h2 className="text-xl font-bold">어떤 여행인가요</h2>
          <p className="mt-4 text-lg leading-relaxed">{p.summary}</p>

          <h3 className="mt-10 text-lg font-bold">저녁을 먹을 별 식당</h3>
          <ul className="mt-4 border-t border-border">
            {p.dinners.map((d) => (
              <li key={d.slug} className="border-b border-border">
                <Link href={`/restaurants/${d.slug}`} className="group flex items-baseline justify-between gap-4 py-3">
                  <span>
                    <span className="font-bold group-hover:text-brand">{d.name}</span>{" "}
                    <span className="text-sm text-brand">{starsText(d.stars)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {arrKo(d.arr)} · {cuisineKo(d.cuisine)}
                    </span>
                  </span>
                  {d.fromStay !== null && (
                    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                      숙소에서 도보 {walkMinutes(d.fromStay)}분 · {Math.round(d.fromStay / 10) * 10}m
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {p.stay && (
            <>
              <h3 className="mt-10 text-lg font-bold">숙소</h3>
              <p className="mt-2 leading-relaxed">
                {p.stay.label}
                {p.stay.type === "airbnb" ? " · 추천 기준을 충족한 숙소" : ""}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {PACKAGES_SAMPLE
                  ? "예시 패키지라 숙소 이름은 넣지 않았습니다. 지도의 위치는 실제 등급 숙박시설·숙소 밀집 지역의 좌표입니다."
                  : "숙소 이름과 객실 정보는 사전 신청하신 분께 출시 때 안내해 드립니다."}
              </p>
            </>
          )}
        </div>
        {map && (
          <div>
            <h2 className="text-xl font-bold">숙소에서 반경 500m</h2>
            <div className="mt-4 h-[420px] md:h-[520px]">
              <DetailMap data={map} variant="stay" />
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full border-2 border-white bg-foreground outline outline-1 outline-foreground" />
                숙소
              </li>
              <li className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
                패키지 식당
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
                <span className="inline-block h-3 w-3 bg-[#6b6b6b]/40" />
                에어비앤비 분포
              </li>
            </ul>
          </div>
        )}
      </section>

      {/* 일정 */}
      {p.itinerary?.length ? (
        <section className="border-t border-border bg-muted">
          <div className={`${container} py-12 md:py-16`}>
            <h2 className="text-xl font-bold">일정 예시</h2>
            <ol className={`mt-6 grid gap-px bg-border sm:grid-cols-2 ${p.itinerary.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
              {p.itinerary.map((it) => (
                <li key={it.day} className="bg-background p-6">
                  <p className="font-mono text-sm text-brand">{it.day}</p>
                  <p className="mt-2 font-bold">{it.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* 가격 + 포함 */}
      <section className={`${container} grid gap-12 py-12 md:py-16 lg:grid-cols-2`}>
        <div>
          <h2 className="text-xl font-bold">가격 구성 ({p.guests}인 기준)</h2>
          {p.breakdown?.length ? (
            <table className="mt-4 w-full text-sm">
              <tbody>
                {p.breakdown.map((b) => (
                  <tr key={b.label} className="border-b border-border">
                    <td className="py-3 pr-4">
                      {b.label}
                      <span className="ml-2 inline-flex h-5 items-center border border-border px-1.5 text-[11px] text-muted-foreground">
                        {BASIS[b.basis]}
                      </span>
                    </td>
                    <td className="py-3 text-right font-bold tabular-nums">{formatEuro(b.amount)}</td>
                  </tr>
                ))}
              </tbody>
              {p.price_from !== null && (
                <tfoot>
                  <tr>
                    <th scope="row" className="pt-4 text-left font-bold">
                      합계
                    </th>
                    <td className="pt-4 text-right text-2xl font-bold tabular-nums">{formatEuro(p.price_from)}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          ) : (
            <p className="mt-4 text-muted-foreground">가격은 출시 때 안내해 드립니다.</p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            추정치는 Inside Airbnb 파리 숙소로 학습한 가격 모델의 값이고, 예시는 화면을 보여 드리기 위한 값입니다. 실제 가격은 날짜와 예약
            시점에 따라 달라집니다.
          </p>
        </div>
        <div className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {p.includes?.length ? (
            <div>
              <h2 className="text-xl font-bold">포함</h2>
              <ul className="mt-4 grid gap-2 text-sm">
                {p.includes.map((x) => (
                  <li key={x} className="flex gap-2">
                    <span className="text-brand" aria-hidden="true">
                      ✓
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {p.excludes?.length ? (
            <div>
              <h2 className="text-xl font-bold">불포함</h2>
              <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
                {p.excludes.map((x) => (
                  <li key={x} className="flex gap-2">
                    <span aria-hidden="true">—</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* 사전 신청 */}
      <section className="bg-foreground text-background">
        <div className={`${container} flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between md:py-20`}>
          <div>
            <h2 className="max-w-2xl text-2xl font-bold leading-snug tracking-tight md:text-3xl">
              이 패키지가 출시되면 가장 먼저 알려 드릴게요.
            </h2>
            <p className="mt-3 text-sm text-background/60">
              출시 전 사전 신청 단계입니다. 결제는 없으며, 이메일은 출시 안내에만 씁니다.
            </p>
          </div>
          <Link
            href={applyHref}
            className="inline-flex shrink-0 items-center justify-center bg-brand px-8 py-4 text-lg font-bold text-brand-foreground hover:bg-background hover:text-foreground"
          >
            사전 신청하기 →
          </Link>
        </div>
      </section>

      {/* 다른 패키지 */}
      {others.length > 0 && (
        <section className={`${container} py-12 md:py-16`}>
          <h2 className="text-xl font-bold">다른 패키지</h2>
          <ul className={`mt-6 grid gap-px border border-border bg-border sm:grid-cols-2 ${others.length >= 3 ? "lg:grid-cols-3" : ""}`}>
            {others.slice(0, 3).map((o) => (
              <li key={o.slug}>
                <PackageCard p={toCard(o)} sample={PACKAGES_SAMPLE} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`${container} pb-10 text-sm leading-relaxed text-muted-foreground`}>
        <ul className="grid gap-1.5">
          <li>· 식당 예약을 패키지에 포함할지는 검토하고 있으며, 출시 때 패키지마다 안내합니다.</li>
          <li>· 거리와 도보 시간은 숙소 좌표에서 잰 직선거리 기준입니다(분당 80m).</li>
          <li>· 식당과 숙소는 예시이며 제휴 관계를 뜻하지 않습니다.</li>
        </ul>
      </section>
    </main>
  );
}
