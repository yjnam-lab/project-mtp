"use client";

// 미식 지구 상세 지도: 이 구의 별 식당만, 구 범위로 맞춤. 점을 누르면 식당 상세로
import { useRouter } from "next/navigation";
import { type MapRestaurant, RestaurantsMap } from "@/components/restaurants/restaurants-map";

export function DistrictMap({ items, bounds }: { items: MapRestaurant[]; bounds?: [[number, number], [number, number]] }) {
  const router = useRouter();
  return <RestaurantsMap items={items} active={null} bounds={bounds} onOpen={(slug) => router.push(`/restaurants/${slug}`)} />;
}
