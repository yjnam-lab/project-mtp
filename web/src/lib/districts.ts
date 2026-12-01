// 미식 지구: 별 식당이 있는 구(20개 중 16개)의 요약. 서버 전용
import { type District, getWebData } from "./data";
import { DISTRICT_ALIASES, arrKo } from "./labels";
import { type RestaurantInfo, getRestaurantInfos } from "./restaurants";

/** 대표 미식 지구 소개(별 식당이 많은 4개 구). 나머지 구는 데이터로 만든 한 줄 */
const INTRO: Record<number, string> = {
  8: "샹젤리제와 몽테뉴 거리. 파리에서 별이 가장 많이 모인 동네로, 팔라스 호텔 안의 식당이 많습니다.",
  16: "트로카데로와 불로뉴 숲 쪽. 조용한 주거 지역 사이에 별 식당이 흩어져 있고, 숲 안의 식당은 주변 숙소가 적습니다.",
  7: "에펠탑과 앵발리드 주변. 생제르맹 쪽으로 걸어서 이어집니다.",
  1: "루브르와 팔레 루아얄. 작은 구역에 별 식당이 촘촘해 저녁 두세 번을 걸어서 다니기 좋습니다.",
};

export type DistrictView = District & {
  /** 이 구의 별 식당(별 많은 순) */
  restaurants: RestaurantInfo[];
  /** 식당 하나 옆(500m) 4~5성 호텔 수의 중앙값 */
  medianHotels: number;
  intro: string;
  featured: boolean;
};

const median = (v: number[]) => {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

const w = getWebData();
const infos = getRestaurantInfos();
const byRest = [...w.dist].sort((a, b) => b.rest - a.rest || a.a - b.a);
const FEATURED = byRest.slice(0, 4).map((d) => d.a);

function view(d: District): DistrictView {
  const restaurants = infos.filter((r) => r.arr === d.a).sort((a, b) => b.stars - a.stars || b.hotels - a.hotels);
  const aliases = (DISTRICT_ALIASES[d.a] ?? []).slice(0, 2).join("·");
  const top = restaurants[0];
  const intro =
    INTRO[d.a] ??
    `${aliases ? `${aliases} 주변. ` : ""}별 식당 ${d.rest}곳${top ? `, 대표 식당은 ${top.name}(${top.stars}스타)` : ""}입니다.`;
  return {
    ...d,
    restaurants,
    medianHotels: median(restaurants.map((r) => r.hotels)),
    intro,
    featured: FEATURED.includes(d.a),
  };
}

/** 별 식당이 있는 구(별 식당 많은 순) */
const ALL: DistrictView[] = byRest.filter((d) => d.rest > 0).map(view);

export function getDistricts(): DistrictView[] {
  return ALL;
}

export function findDistrict(arr: number): DistrictView | undefined {
  return ALL.find((d) => d.a === arr);
}

/** 대표 4개 구가 차지하는 별 식당 비율 */
export function featuredShare(): number {
  return ALL.filter((d) => d.featured).reduce((s, d) => s + d.rest, 0) / w.inv.restaurants;
}

/** 구 추정 경계의 사각 범위(지도 맞추기용) */
export function districtBounds(arr: number): [[number, number], [number, number]] | undefined {
  const rings = w.polys[String(arr)];
  if (!rings) return undefined;
  const pts = rings.flat();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [
    [Math.min(...xs), Math.min(...ys)],
    [Math.max(...xs), Math.max(...ys)],
  ];
}

export function districtTitle(d: Pick<District, "a" | "name">): string {
  return `${arrKo(d.a)} ${d.name}`;
}
