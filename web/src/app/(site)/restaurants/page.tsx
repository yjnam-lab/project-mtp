import type { Metadata } from "next";
import { Suspense } from "react";
import { container, PageHeader } from "@/components/page-header";
import { type FinderRestaurant, FinderFromUrl, RestaurantFinder } from "@/components/restaurants/restaurant-finder";
import { getRestaurantInfos } from "@/lib/restaurants";

export const metadata: Metadata = {
  title: "식당 찾기",
  description: "파리 미쉐린 별 식당 123곳을 지도와 목록으로. 별 등급·요리·동네로 찾고, 걸어갈 수 있는 숙소 규모를 확인하세요.",
};

export default function RestaurantsPage() {
  // 클라이언트로 넘길 부분만 추림
  const data: FinderRestaurant[] = getRestaurantInfos().map((r) => ({
    slug: r.slug,
    name: r.name,
    stars: r.stars,
    arr: r.arr,
    district: r.district,
    cuisine: r.cuisine,
    hotels: r.hotels,
    airbnb: r.airbnb,
    others: r.others,
    lng: r.lng,
    lat: r.lat,
  }));

  return (
    <main className="w-full flex-1">
      <PageHeader en="La table d’abord." title="어느 식탁에 앉고 싶으세요?">
        파리 미쉐린 가이드 2026 별 식당 {data.length}곳. 식당을 고르면 걸어갈 수 있는 반경 500m 안의 숙소를 보여 드립니다.
      </PageHeader>
      <section className={`${container} py-8 md:py-12`}>
        {/* 주소창 필터를 읽는 부분만 요청 시점에 그리고, 그 전에는 전체 목록을 보여 줌 */}
        <Suspense fallback={<RestaurantFinder data={data} />}>
          <FinderFromUrl data={data} />
        </Suspense>
      </section>
      <section className={`${container} pb-16 text-sm leading-relaxed text-muted-foreground`}>
        <ul className="grid gap-1.5 border-t border-border pt-6">
          <li>· &ldquo;4~5성 호텔&rdquo;은 식당에서 직선거리 500m 안의 Atout France 등급 4~5성 숙박시설 수입니다.</li>
          <li>
            · &ldquo;에어비앤비 N곳&rdquo;은 같은 반경 안에서 2인 이상 묵을 수 있고 1박 가격이 있는 에어비앤비 숙소 수입니다(Inside
            Airbnb 파리).
          </li>
          <li>· 식당과 숙소는 예시이며 제휴 관계를 뜻하지 않습니다.</li>
        </ul>
      </section>
    </main>
  );
}
