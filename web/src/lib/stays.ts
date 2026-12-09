// 추천 숙소 데이터(서버 전용).
// - 에어비앤비: public/data/stays-airbnb.json
// - 호텔 이름: public/data/stays-hotels.json(희경님 목록. 비어 있으면 호텔 카드는 이름 없이)
// 에어비앤비(stays-airbnb.json). 식당 이름으로 web.json 식당과 연결(123곳 모두 일치 확인)
// 원자료 좌표는 약 150m 안에서 흐려져 있어 거리·도보는 "약"으로 표시한다. 숙소 이름·사진·호스트 정보는 없다
import raw from "../../public/data/stays-airbnb.json";
import hotelsRaw from "../../public/data/stays-hotels.json";
import { distanceM } from "./geo";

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

/** 호텔 이름 목록의 한 줄. 필수: name, stars, lat, lon */
export type NamedHotel = {
  name: string;
  stars: number;
  lat: number;
  lon: number;
  address?: string | null;
  rooms?: number | null;
  website?: string | null;
};

type StaysHotelsFile = { source: string | null; updated: string | null; match_m: number; hotels: NamedHotel[] };

export const staysHotels = hotelsRaw as unknown as StaysHotelsFile;

/**
 * web.json 호텔 좌표에 맞는 이름 찾기: match_m 안에서 같은 등급을 먼저, 그다음 가장 가까운 곳.
 * 목록이 비어 있거나 맞는 곳이 없으면 undefined
 */
export function hotelNameAt(lng: number, lat: number, stars: number): NamedHotel | undefined {
  const limit = staysHotels.match_m ?? 60;
  let best: { h: NamedHotel; score: number } | undefined;
  for (const h of staysHotels.hotels) {
    const d = distanceM(lng, lat, h.lon, h.lat);
    if (d > limit) continue;
    const score = d + (h.stars === stars ? 0 : limit); // 등급이 다르면 뒤로
    if (!best || score < best.score) best = { h, score };
  }
  return best?.h;
}

/** 호텔 이름 목록이 들어왔는지 */
export const HOTEL_NAMES_READY = staysHotels.hotels.length > 0;
