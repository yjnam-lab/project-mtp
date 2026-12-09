// 식당 기준 집계: 식당 주소(slug), 반경 500m 안 4~5성 호텔·에어비앤비·다른 별 식당.
// 서버에서 한 번 계산해 화면에 필요한 부분만 넘긴다.
import { type District, type Restaurant, getRestaurants, getWebData } from "./data";
import { RADIUS_M, distanceM, gridCellCenter, walkMinutes } from "./geo";
import { type AirbnbListing, airbnbForRestaurant, hotelNameAt, staysAirbnb } from "./stays";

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
  /** 반경 500m 안 에어비앤비 수(stays-airbnb.json count_500m: 2인 이상·1박 가격 있는 표시 가능 숙소) */
  airbnb: number;
  /** 반경 500m 안 다른 별 식당 수 */
  others: number;
};

/** 추천 에어비앤비 카드(숙소 이름·사진·호스트 정보 없음). 거리·도보는 대략값 */
export type StayAirbnbCard = Pick<AirbnbListing, "room_type" | "accommodates" | "bedrooms" | "nightly" | "rating" | "reviews" | "arr"> & {
  id: string;
  lng: number;
  lat: number;
  distance: number;
  walk: number;
};

/** 식당당 추천 숙소 최대 수(12/9 결정) */
export const STAYS_PER_RESTAURANT = 6;

export type NearbyHotel = { lng: number; lat: number; stars: number; distance: number };
/** 추천 호텔 카드: 이름 목록(stays-hotels.json)에서 맞는 이름이 있으면 name */
export type StayHotelCard = NearbyHotel & { name: string | null };
export type NearbyStar = Pick<RestaurantInfo, "slug" | "name" | "stars" | "cuisine" | "lng" | "lat"> & { distance: number };
export type GridNear = { gx: number; gy: number; n: number };

/** 상세 화면용 */
export type RestaurantDetail = RestaurantInfo & {
  nearbyHotels: NearbyHotel[];
  /** 반경 500m 안 다른 별 식당(가까운 순) */
  nearbyStars: NearbyStar[];
  /** 지도에 그릴 격자 칸(반경 조금 바깥까지) */
  grid: GridNear[];
  /** 반경 500m 안 에어비앤비 1박 중앙값(표시 가능 숙소, 객실 유형 섞임). 숙소가 없으면 null */
  airbnbMedian: number | null;
  /** 추천 호텔: 4~5성 가까운 순 최대 6곳(이름은 목록에 있을 때만) */
  stayHotels: StayHotelCard[];
  /** 추천 에어비앤비: 가까운 순 최대 6곳 */
  stayAirbnb: StayAirbnbCard[];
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
  const airbnb = airbnbForRestaurant(r.name)?.count_500m ?? 0;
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
  const ab = airbnbForRestaurant(r.name);
  const stayAirbnb: StayAirbnbCard[] = (ab?.shown ?? []).slice(0, STAYS_PER_RESTAURANT).flatMap((s) => {
    const l = staysAirbnb.listings[s.id];
    if (!l) return [];
    return [
      {
        id: s.id,
        room_type: l.room_type,
        accommodates: l.accommodates,
        bedrooms: l.bedrooms,
        nightly: l.nightly,
        rating: l.rating,
        reviews: l.reviews,
        arr: l.arr,
        lng: l.lon,
        lat: l.lat,
        distance: s.distance_m,
        walk: Math.max(1, walkMinutes(s.distance_m)),
      },
    ];
  });
  return {
    ...r,
    nearbyHotels,
    nearbyStars,
    grid,
    airbnbMedian: ab && ab.count_500m > 0 ? ab.nightly_median_500m : null,
    stayHotels: nearbyHotels
      .slice(0, STAYS_PER_RESTAURANT)
      .map((h) => ({ ...h, name: hotelNameAt(h.lng, h.lat, h.stars)?.name ?? null })),
    stayAirbnb,
    districtInfo,
  };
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
