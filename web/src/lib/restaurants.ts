// 식당 기준 집계: 식당 주소(slug), 반경 500m 안 4~5성 호텔·에어비앤비·다른 별 식당.
// 서버에서 한 번 계산해 화면에 필요한 부분만 넘긴다.
import { type District, type Restaurant, getRestaurants, getWebData } from "./data";
import { binIndex, fairPrice } from "./diagnose";
import { RADIUS_M, distanceM, gridCellCenter } from "./geo";

/** "Alléno Paris au Pavillon Ledoyen" → "alleno-paris-au-pavillon-ledoyen" */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** 목록·카드용 식당 요약 */
export type RestaurantInfo = Restaurant & {
  slug: string;
  /** 구 이름(Inside Airbnb 표기, 예: Élysée) */
  district: string;
  /** 반경 500m 안 4~5성 숙박시설 수 */
  hotels: number;
  hotels5: number;
  /** 반경 500m 안 에어비앤비 대략 수(전체, 추천 기준 적용 전). 150m 격자 칸 중심 기준 */
  airbnb: number;
  /** 반경 500m 안 다른 별 식당 수 */
  others: number;
};

export type NearbyHotel = { lng: number; lat: number; stars: number; distance: number };
export type NearbyStar = Pick<RestaurantInfo, "slug" | "name" | "stars" | "cuisine" | "lng" | "lat"> & { distance: number };
export type GridNear = { gx: number; gy: number; n: number };

/** 상세 화면용 */
export type RestaurantDetail = RestaurantInfo & {
  nearbyHotels: NearbyHotel[];
  /** 반경 500m 안 다른 별 식당(가까운 순) */
  nearbyStars: NearbyStar[];
  /** 지도에 그릴 격자 칸(반경 조금 바깥까지) */
  grid: GridNear[];
  /** 이 위치의 에어비앤비 1박 추정치(집 전체·2인·침실 1개) */
  priceEstimate: number;
  districtInfo: District | undefined;
};

import { isSupplyGap as isSupplyGapLocal } from "./supply";
export { SUPPLY_GAP_HOTELS, isSupplyGap } from "./supply";

const w = getWebData();
const base = getRestaurants();

function summarize(r: Restaurant): RestaurantInfo {
  const d = w.dist.find((x) => x.a === r.arr);
  let hotels = 0;
  let hotels5 = 0;
  for (const [lng, lat, stars] of w.hotels) {
    if (distanceM(r.lng, r.lat, lng, lat) <= RADIUS_M) {
      hotels += 1;
      if (stars === 5) hotels5 += 1;
    }
  }
  let airbnb = 0;
  for (const [gx, gy, n] of w.grid) {
    const [lng, lat] = gridCellCenter(gx, gy);
    if (distanceM(r.lng, r.lat, lng, lat) <= RADIUS_M) airbnb += n;
  }
  const others = base.filter((o) => o !== r && distanceM(r.lng, r.lat, o.lng, o.lat) <= RADIUS_M).length;
  return { ...r, slug: slugify(r.name), district: d?.name ?? "", hotels, hotels5, airbnb, others };
}

const ALL: RestaurantInfo[] = base.map(summarize);

/** 별 식당 123곳 요약(원본 순서: 별 많은 순) */
export function getRestaurantInfos(): RestaurantInfo[] {
  return ALL;
}

export function findRestaurant(slug: string): RestaurantInfo | undefined {
  return ALL.find((r) => r.slug === slug);
}

export function getRestaurantDetail(slug: string): RestaurantDetail | undefined {
  const r = findRestaurant(slug);
  if (!r) return undefined;
  const nearbyHotels = w.hotels
    .map(([lng, lat, stars]) => ({ lng, lat, stars, distance: distanceM(r.lng, r.lat, lng, lat) }))
    .filter((h) => h.distance <= RADIUS_M)
    .sort((a, b) => a.distance - b.distance);
  const nearbyStars = ALL.filter((o) => o.slug !== r.slug)
    .map((o) => ({
      slug: o.slug,
      name: o.name,
      stars: o.stars,
      cuisine: o.cuisine,
      lng: o.lng,
      lat: o.lat,
      distance: distanceM(r.lng, r.lat, o.lng, o.lat),
    }))
    .filter((o) => o.distance <= RADIUS_M)
    .sort((a, b) => a.distance - b.distance);
  const grid = w.grid
    .filter(([gx, gy]) => {
      const [lng, lat] = gridCellCenter(gx, gy);
      return distanceM(r.lng, r.lat, lng, lat) <= RADIUS_M + 400;
    })
    .map(([gx, gy, n]) => ({ gx, gy, n }));
  const districtInfo = w.dist.find((x) => x.a === r.arr);
  const priceEstimate = fairPrice(w, {
    district: districtInfo?.name ?? "",
    room: "Entire home/apt",
    acc: 2,
    bed: 1,
    bin: binIndex(r.others + 1), // 이 자리에 있는 숙소 기준: 이 식당 자신도 반경 안에 들어감
  });
  return { ...r, nearbyHotels, nearbyStars, grid, priceEstimate, districtInfo };
}

/** 대안으로 권할 만큼 숙소가 충분하다고 보는 4~5성 호텔 수 */
const WELL_SUPPLIED_HOTELS = 10;

/** 공급 공백 식당에서 가장 가까운, 숙소가 충분한 별 식당 */
export function nearestWellSupplied(r: RestaurantInfo): (RestaurantInfo & { distance: number }) | undefined {
  return ALL.filter((o) => o.slug !== r.slug && o.hotels >= WELL_SUPPLIED_HOTELS)
    .map((o) => ({ ...o, distance: distanceM(r.lng, r.lat, o.lng, o.lat) }))
    .sort((a, b) => a.distance - b.distance)[0];
}

/** 공급 공백 식당(4~5성 호텔 부족)과 가장 가까운 4~5성 호텔까지 거리 */
export function getSupplyGaps(): (RestaurantInfo & { nearestHotel: number })[] {
  return ALL.filter(isSupplyGapLocal).map((r) => ({
    ...r,
    nearestHotel: Math.min(...w.hotels.map(([lng, lat]) => distanceM(r.lng, r.lat, lng, lat))),
  }));
}
