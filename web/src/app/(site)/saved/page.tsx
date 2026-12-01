import type { Metadata } from "next";
import { container, PageHeader } from "@/components/page-header";
import type { CardRestaurant } from "@/components/restaurants/restaurant-card";
import { SavedList } from "@/components/site/saved-list";
import { PACKAGES_SAMPLE, getPackages, toCard } from "@/lib/packages";
import { getRestaurantInfos } from "@/lib/restaurants";

export const metadata: Metadata = {
  title: "찜한 목록",
  description: "찜한 별 식당과 패키지. 로그인 없이 이 기기에 저장됩니다.",
  robots: { index: false },
};

export default function SavedPage() {
  const restaurants: CardRestaurant[] = getRestaurantInfos().map((r) => ({
    slug: r.slug,
    name: r.name,
    stars: r.stars,
    arr: r.arr,
    district: r.district,
    cuisine: r.cuisine,
    hotels: r.hotels,
    airbnb: r.airbnb,
    others: r.others,
  }));

  return (
    <main className="w-full flex-1">
      <PageHeader en="Saved" title="찜한 목록">
        이 기기에 저장됩니다. 로그인이 없어 다른 기기에서는 보이지 않고, 브라우저 기록을 지우면 함께 사라집니다.
      </PageHeader>
      <div className={`${container} py-12 md:py-16`}>
        <SavedList restaurants={restaurants} packages={getPackages().map(toCard)} packagesSample={PACKAGES_SAMPLE} />
      </div>
    </main>
  );
}
