// 패키지: packages.json + 식당 데이터를 합쳐 화면에 필요한 값으로 만든다(서버 전용).
import { type PackageItem, packages } from "./content";
import { getWebData } from "./data";
import { RADIUS_M, distanceM, gridCellCenter, walkMinutes } from "./geo";
import { type PriceLine, type StayOptionId, quote, stayOptionFor } from "./pricing";
import { type RestaurantInfo, findRestaurant } from "./restaurants";

export const PACKAGES_SAMPLE = packages.sample;
/** 가격 기준값(예시, 2인 기준) */
export const PRICING = packages.pricing;

export type PackageRestaurant = Pick<RestaurantInfo, "slug" | "name" | "stars" | "cuisine" | "arr" | "lng" | "lat"> & {
  /** 숙소에서 식당까지 직선거리(m) */
  fromStay: number | null;
};

export type PackageView = PackageItem & {
  guests: number;
  /** 들어 있는 별 식당(별 많은 순). 데이터에 없는 slug는 빠진다 */
  dinners: PackageRestaurant[];
  /** 숙소에서 가장 먼 식당까지 도보 분 */
  maxWalk: number | null;
  /** 추천 조합의 숙소 선택지(가격 기준) */
  stayOption: StayOptionId;
  /** 추천 조합 가격 구성과 합계(PRICING으로 계산) */
  breakdown: PriceLine[];
  price_from: number;
};

/** 카드·목록용 요약(클라이언트로 넘김) */
export type PackageCardData = Pick<
  PackageView,
  "slug" | "title" | "subtitle" | "arr" | "nights" | "guests" | "price_from" | "maxWalk" | "image" | "image_credit"
> & {
  stayLabel: string | null;
  dinners: { slug: string; name: string; stars: number }[];
};

function view(p: PackageItem): PackageView {
  const stay = p.stay;
  const dinners = p.restaurants
    .map(findRestaurant)
    .filter((r): r is RestaurantInfo => !!r)
    .map((r) => ({
      slug: r.slug,
      name: r.name,
      stars: r.stars,
      cuisine: r.cuisine,
      arr: r.arr,
      lng: r.lng,
      lat: r.lat,
      fromStay: stay ? distanceM(stay.lng, stay.lat, r.lng, r.lat) : null,
    }))
    .sort((a, b) => b.stars - a.stars);
  const far = dinners.map((d) => d.fromStay).filter((x): x is number => x !== null);
  const stayOption = stayOptionFor(p.stay);
  const q = quote(PRICING, { stay: stayOption, nights: p.nights, dinners });
  return {
    ...p,
    guests: PRICING.guests,
    dinners,
    maxWalk: far.length ? walkMinutes(Math.max(...far)) : null,
    stayOption,
    breakdown: q.lines,
    price_from: q.total,
  };
}

const ALL: PackageView[] = packages.packages.map(view);

export function getPackages(): PackageView[] {
  return ALL;
}

export function findPackage(slug: string): PackageView | undefined {
  return ALL.find((p) => p.slug === slug);
}

export function packagesWithRestaurant(slug: string): PackageView[] {
  return ALL.filter((p) => p.restaurants.includes(slug));
}

export function packagesInArr(arr: number): PackageView[] {
  return ALL.filter((p) => p.arr === arr);
}

export function toCard(p: PackageView): PackageCardData {
  return {
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    arr: p.arr,
    nights: p.nights,
    guests: p.guests,
    price_from: p.price_from,
    maxWalk: p.maxWalk,
    image: p.image,
    image_credit: p.image_credit,
    stayLabel: p.stay?.label ?? null,
    dinners: p.dinners.map(({ slug, name, stars }) => ({ slug, name, stars })),
  };
}

/** 패키지 상세 지도: 숙소 중심 반경 500m, 4~5성 호텔, 패키지 식당, 에어비앤비 분포 */
export function packageMapData(p: PackageView) {
  if (!p.stay) return null;
  const { lng, lat, label } = p.stay;
  const w = getWebData();
  return {
    center: { lng, lat, name: label },
    hotels: w.hotels
      .filter(([x, y]) => distanceM(lng, lat, x, y) <= RADIUS_M)
      .map(([x, y, stars]) => ({ lng: x, lat: y, stars })),
    stars: p.dinners.map(({ slug, name, stars, lng, lat }) => ({ slug, name, stars, lng, lat })),
    grid: w.grid
      .filter(([gx, gy]) => {
        const [x, y] = gridCellCenter(gx, gy);
        return distanceM(lng, lat, x, y) <= RADIUS_M + 400;
      })
      .map(([gx, gy, n]) => ({ gx, gy, n })),
  };
}
