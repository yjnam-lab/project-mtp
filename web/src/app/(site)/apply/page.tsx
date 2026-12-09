import type { Metadata } from "next";
import { Suspense } from "react";
import { type ApplyOptions, ApplyForm, ApplyFormFromUrl } from "@/components/apply/apply-form";
import { container, PageHeader } from "@/components/page-header";
import { PRICING, getPackages } from "@/lib/packages";
import { getRestaurantInfos } from "@/lib/restaurants";

export const metadata: Metadata = {
  title: "사전 신청",
  description: "가고 싶은 별 식당을 알려 주세요. 출시 소식을 가장 먼저 알려 드립니다. 출시 전 사전 신청 단계이며 결제는 없습니다.",
};

const NOTES = [
  "출시 전 사전 신청 단계입니다. 결제는 없습니다.",
  "사전 신청과 출시 초기에는 여행자에게 받는 별도 수수료가 없습니다.",
  "이메일은 출시 안내에만 씁니다. 언제든 삭제를 요청할 수 있습니다.",
  "신청은 예약이 아닙니다. 좌석과 객실은 출시 후 따로 확인합니다.",
];

export default function ApplyPage() {
  const options: ApplyOptions = {
    restaurants: getRestaurantInfos().map((r) => ({
      slug: r.slug,
      name: r.name,
      stars: r.stars,
      arr: r.arr,
      district: r.district,
      cuisine: r.cuisine,
    })),
    packages: getPackages().map((p) => ({ slug: p.slug, title: p.title })),
    pricing: PRICING,
  };

  return (
    <main className="w-full flex-1">
      <PageHeader en="Pre-register" title="사전 신청">
        가고 싶은 별 식당을 알려 주세요. 출시 소식을 가장 먼저 알려 드립니다.
      </PageHeader>
      <section className={`${container} grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_2fr] lg:gap-20`}>
        <aside>
          <h2 className="text-sm font-bold text-muted-foreground">사전 신청 안내</h2>
          <ul className="mt-4 grid gap-4 border-t border-border pt-6">
            {NOTES.map((n) => (
              <li key={n} className="flex gap-3 leading-relaxed">
                <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                {n}
              </li>
            ))}
          </ul>
        </aside>
        <div className="max-w-2xl">
          <Suspense fallback={<ApplyForm options={options} />}>
            <ApplyFormFromUrl options={options} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
