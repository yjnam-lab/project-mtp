// 공급 공백 기준(클라이언트에서도 쓰므로 데이터 파일을 import하지 않는 별도 파일)

/** 반경 500m 안 4~5성 호텔이 이 수보다 적으면 "추천 숙소 부족" */
export const SUPPLY_GAP_HOTELS = 3;

export function isSupplyGap(r: { hotels: number }): boolean {
  return r.hotels < SUPPLY_GAP_HOTELS;
}
