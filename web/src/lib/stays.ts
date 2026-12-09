// 에어비앤비 추천 숙소(public/data/stays-airbnb.json, 서버 전용). 식당 이름으로 web.json 식당과 연결(123곳 모두 일치 확인)
// 원자료 좌표는 약 150m 안에서 흐려져 있어 거리·도보는 "약"으로 표시한다. 숙소 이름·사진·호스트 정보는 없다
import raw from "../../public/data/stays-airbnb.json";

export type AirbnbListing = {
  lat: number;
  lon: number;
  arr: number;
  neighbourhood: string;
  room_type: "Entire home/apt" | "Private room" | "Hotel room";
  property_type: string;
  accommodates: number;
  bedrooms: number | null;
  nightly: number;
  rating: number | null;
  reviews: number;
  superhost: boolean;
  tier: string;
};

export type AirbnbByRestaurant = {
  name: string;
  stars: number;
  arr: number;
  lat: number;
  lon: number;
  /** 500m 안 표시 가능 숙소 수 */
  count_500m: number;
  nightly_median_500m: number | null;
  shown: { id: string; distance_m: number; walk_min: number }[];
};

type StaysAirbnbFile = {
  source: string;
  updated: string;
  rule: string;
  display_filters: string;
  location_note: string;
  walk_m_per_min: number;
  counts: { source_rows: number; after_filters: number; listings_in_file: number };
  listings: Record<string, AirbnbListing>;
  by_restaurant: AirbnbByRestaurant[];
};

export const staysAirbnb = raw as unknown as StaysAirbnbFile;

const BY_NAME = new Map(staysAirbnb.by_restaurant.map((r) => [r.name, r]));

export function airbnbForRestaurant(name: string): AirbnbByRestaurant | undefined {
  return BY_NAME.get(name);
}
