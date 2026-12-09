import type { Metadata } from "next";
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";
import { PartnerForm } from "@/components/partners/partner-form";
import { formatPct } from "@/lib/format";
import { arrKo, starsText } from "@/lib/labels";
import { getSupplyGaps } from "@/lib/restaurants";
import { SITE } from "@/lib/site";
import { getWebData } from "@/lib/data";
import { model } from "@/lib/model";

export const metadata: Metadata = {
  title: "숙소 파트너",
  description: "별 식당을 먼저 고른 여행자에게 그 식당 옆 숙소를 추천합니다. 4성급 이상 호텔과 에어비앤비 호스트를 위한 판매 채널.",
};

/** 에어비앤비에서 수수료를 호스트가 모두 내는 방식의 호스트 수수료(공개 안내 기준, 대략값) */
const AIRBNB_HOST_ONLY_FEE = "약 15.5%";

const HOTEL_VALUES = [
  {
    title: "식당 기준의 위치 추천",
    body: "여행자는 “파리 호텔”이 아니라 “Kei 옆 호텔”을 찾습니다. 별 식당 반경 500m 안에 있다는 것 자체가 추천 이유가 됩니다.",
  },
  {
    title: "객단가 높은 미식 여행자",
    body: "별 식당 저녁을 중심으로 여행을 계획하는 사람들입니다. 고급 숙소와 잘 맞습니다.",
  },
  {
    title: "OTA보다 낮은 중개 수수료",
    body: "온라인 여행사 수수료(보통 15~30%)보다 낮은 조건을 목표로 합니다. 구체적인 조건은 제휴 협의 때 안내합니다.",
  },
];

export default function PartnersPage() {
  const w = getWebData();
  const gaps = getSupplyGaps();
  const fee = formatPct(model.assumptions.commission.stay, { digits: 0 });
  const HOST_VALUES = [
    {
      title: `수수료 ${fee}`,
      body: `숙박비의 ${fee}만 받습니다. 에어비앤비에서 수수료를 호스트가 모두 내는 방식(${AIRBNB_HOST_ONLY_FEE})보다 낮습니다.`,
    },
    {
      title: "저녁을 위해 오는 손님",
      body: "별 식당 저녁을 중심으로 여행을 계획하는 손님입니다. 식당 옆이라는 위치가 그대로 예약 이유가 됩니다.",
    },
    {
      title: "따로 검증 절차 없이 위치로",
      body: "별 식당 반경 500m 안의 숙소라면 함께할 수 있습니다. 2인 이상 묵을 수 있는 숙소를 찾습니다.",
    },
  ];
  const valueList = (items: { title: string; body: string }[]) => (
    <ol className="mt-6 grid gap-px border border-border bg-border md:grid-cols-3">
      {items.map((v, i) => (
        <li key={v.title} className="bg-background p-6 md:p-8">
          <p className="font-mono text-sm text-brand tabular-nums">0{i + 1}</p>
          <p className="mt-3 text-xl font-bold">{v.title}</p>
          <p className="mt-3 leading-relaxed text-muted-foreground">{v.body}</p>
        </li>
      ))}
    </ol>
  );

  return (
    <main className="w-full flex-1">
      <PageHeader en="For hotels & hosts" title="별 식당을 찾는 여행자가 숙소를 찾습니다.">
        Paris Étoile은 식당을 먼저 고른 여행자에게 그 식당 옆 숙소를 추천합니다. 4성급 이상 호텔과 에어비앤비 호스트 모두 함께할 수
        있습니다.
      </PageHeader>

      <section className={`${container} py-12 md:py-16`}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">호텔에게 드리는 것</h2>
          <p className="text-sm text-muted-foreground">대상: 파리 별 식당 반경 500m 안의 4성급 이상 호텔</p>
        </div>
        {valueList(HOTEL_VALUES)}
        <p className="mt-6 text-sm text-muted-foreground">
          파리 5성 호텔 {w.five.n}곳 중 {w.five.near}곳({formatPct(w.five.share)})이 이미 별 식당 반경 500m 안에 있습니다.
        </p>

        <div className="mt-16 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">호스트에게 드리는 것</h2>
          <p className="text-sm text-muted-foreground">대상: 파리 별 식당 반경 500m 안, 2인 이상 숙소의 에어비앤비 호스트</p>
        </div>
        {valueList(HOST_VALUES)}
        <p className="mt-6 text-sm text-muted-foreground">
          에어비앤비 수수료 방식과 비율은 에어비앤비의 공개 안내 기준이며, 바뀔 수 있습니다.
        </p>
      </section>

      <section className="border-t border-border bg-muted">
        <div className={`${container} grid gap-10 py-12 md:py-16 lg:grid-cols-[2fr_3fr]`}>
          <div>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">이런 숙소를 찾습니다</h2>
            <ul className="mt-6 grid gap-3 leading-relaxed">
              <li className="flex gap-3">
                <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                파리 별 식당 반경 500m 안의 4성급 이상 호텔
              </li>
              <li className="flex gap-3">
                <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                같은 반경 안, 2인 이상 묵을 수 있는 에어비앤비 숙소
              </li>
              <li className="flex gap-3">
                <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                주변에 추천 숙소가 부족한 별 식당 근처의 숙소
              </li>
            </ul>
          </div>
          <div className="bg-background p-6 md:p-8">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-brand">
              <span className="inline-block h-2 w-2 bg-brand" aria-hidden="true" />
              추천 숙소가 부족한 별 식당 {gaps.length}곳
            </p>
            <p className="mt-3 text-lg font-bold leading-snug">
              500m 밖이라도 가장 가까운 숙소라면, 이 식당을 찾는 손님에게 우선 소개합니다.
            </p>
            <ul className="mt-6 border-t border-border">
              {gaps.map((r) => (
                <li key={r.slug} className="border-b border-border">
                  <Link href={`/restaurants/${r.slug}`} className="group flex items-baseline justify-between gap-4 py-3">
                    <span>
                      <span className="font-bold group-hover:text-brand">{r.name}</span>{" "}
                      <span className="text-sm text-brand">{starsText(r.stars)}</span>
                      <span className="block text-xs text-muted-foreground">
                        {arrKo(r.arr)} {r.district} · 반경 500m 안 4성급 이상 호텔 {r.hotels}곳
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-sm text-muted-foreground tabular-nums">
                      가장 가까운 4성급 이상
                      <span className="block font-bold text-foreground">{(r.nearestHotel / 1000).toFixed(1)}km</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="contact" className={`${container} grid scroll-mt-20 gap-10 py-12 md:py-16 lg:grid-cols-[1fr_2fr] lg:gap-20`}>
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">제휴 문의</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            숙소 정보와 연락처를 남겨 주시면 영업일 기준 {SITE.partnerReplyDays}일 안에 회신드리겠습니다.
          </p>
          <p className="mt-6 border-l-2 border-brand pl-4 text-sm leading-relaxed text-muted-foreground">
            가격은 각 숙소가 정합니다. Paris Étoile은 다른 판매 채널보다 낮은 가격을 요구하지 않습니다.
          </p>
        </div>
        <div className="max-w-2xl">
          <PartnerForm replyDays={SITE.partnerReplyDays} />
        </div>
      </section>
    </main>
  );
}
