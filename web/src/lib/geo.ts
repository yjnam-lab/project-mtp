// 거리 계산 공통(진단·식당 화면 함께 사용)

/** 기준 반경(m). 식당에서 걸어갈 수 있는 거리 */
export const RADIUS_M = 500;

/** 걷는 속도(m/분). 직선거리 기준 대략적인 도보 시간에 사용 */
export const WALK_M_PER_MIN = 80;

/** 두 좌표 사이 직선거리(m, 하버사인) */
export function distanceM(lng1: number, lat1: number, lng2: number, lat2: number): number {
  const R = 6371000;
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** 직선거리 → 도보 분(최소 1분) */
export function walkMinutes(m: number): number {
  return Math.max(1, Math.round(m / WALK_M_PER_MIN));
}

/** 150m 격자 칸 → 칸 중심 좌표. 원점: 경도 2.35, 위도 48.86 (초안 그리기 방식과 동일) */
export const GRID_M = 150;
export function gridCellCenter(gx: number, gy: number): [number, number] {
  return [2.35 + ((gx + 0.5) * GRID_M) / 73200, 48.86 + ((gy + 0.5) * GRID_M) / 110574];
}
/** 격자 칸의 네 모서리(지도 그리기용) */
export function gridCellRing(gx: number, gy: number): [number, number][] {
  const x0 = 2.35 + (gx * GRID_M) / 73200;
  const y0 = 48.86 + (gy * GRID_M) / 110574;
  const x1 = x0 + GRID_M / 73200;
  const y1 = y0 + GRID_M / 110574;
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
    [x0, y0],
  ];
}

/** 지도에서 보기(OpenStreetMap) */
export function osmUrl(lng: number, lat: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lng.toFixed(6)}#map=18/${lat.toFixed(6)}/${lng.toFixed(6)}`;
}
/** 길찾기(Google 지도, 좌표만 넘김) */
export function directionsUrl(lng: number, lat: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}`;
}
