// 팀 자료가 들어오는 데이터 파일(web/public/data/*.json) 타입과 읽기.
// 숫자는 화면 코드가 아니라 이 파일들에서 읽는다. 팀원이 숫자를 주면 파일만 바꾼다.
import costsRaw from "../../public/data/costs.json";
import funnelRaw from "../../public/data/funnel.json";
import kpiRaw from "../../public/data/kpi.json";
import packagesRaw from "../../public/data/packages.json";
import projectionRaw from "../../public/data/projection.json";
import staysRaw from "../../public/data/stays.json";

/** 추천 에어비앤비(좌표 기준, 실제 숙소 이름·사진 없음) */
export type StayAirbnb = {
  lng: number;
  lat: number;
  price: number; // 1박(€)
  room: "Entire home/apt" | "Private room" | "Hotel room";
  accommodates: number;
  bedrooms: number;
  rating: number | null;
  reviews: number | null;
  arr: number;
  /** 추천 기준 충족 여부 */
  pick: boolean;
};

/** 호텔(Atout France 등급 숙박시설) */
export type StayHotel = {
  name: string;
  stars: number;
  lng: number;
  lat: number;
  address: string | null;
  rooms: number | null;
  website: string | null;
};

export type StaysFile = { sample: boolean; updated: string | null; airbnb: StayAirbnb[]; hotels: StayHotel[] };

export type PackageItem = {
  slug: string;
  title: string;
  arr: number;
  restaurants: string[]; // 식당 slug
  nights: number;
  price_from: number | null;
  summary: string;
  image: string | null;
};
export type PackagesFile = { sample: boolean; packages: PackageItem[] };

export type Kpi = {
  id: string;
  label: string;
  unit: "EUR" | "ratio" | "count";
  value: number | null;
  target: number | null;
  note: string;
};
export type KpiFile = { sample: boolean; period: string | null; kpis: Kpi[] };
export type FunnelFile = { sample: boolean; steps: { id: string; label: string; value: number | null }[] };
export type ProjectionFile = {
  sample: boolean;
  scenarios: { id: string; label: string; share: number; take_rate: number }[];
  years: { year: number; low: number | null; base: number | null; high: number | null }[];
};
export type CostsFile = {
  sample: boolean;
  items: { label: string; amount: number }[];
  use_of_proceeds: { label: string; share: number }[];
};

export const stays = staysRaw as unknown as StaysFile;
export const packages = packagesRaw as unknown as PackagesFile;
export const kpi = kpiRaw as unknown as KpiFile;
export const funnel = funnelRaw as unknown as FunnelFile;
export const projection = projectionRaw as unknown as ProjectionFile;
export const costs = costsRaw as unknown as CostsFile;
