// 식당 상세 추천 숙소 카드의 예시 사진(web/public/stays/, AI 생성)
// 배정 규칙: 유형(5성 · 4성 · 에어비앤비)별 묶음에서 숙소 id의 해시로 기본 사진을 정하고,
// 같은 식당 안에서 이미 쓴 사진이면 다음 빈 사진으로 넘긴다. 묶음을 다 쓰면 다시 처음부터.
// 호텔은 id가 없어 좌표(경도,위도 소수 5자리)를 id로 쓴다.

export type StayPhotoKind = "hotel5" | "hotel4" | "apt";

export const STAY_PHOTOS: Record<StayPhotoKind, string[]> = {
  hotel5: ["/stays/hotel5-1.jpg", "/stays/hotel5-2.jpg", "/stays/hotel5-3.jpg"],
  hotel4: ["/stays/hotel4-1.jpg", "/stays/hotel4-2.jpg", "/stays/hotel4-3.jpg"],
  apt: ["/stays/apt-1.jpg", "/stays/apt-2.jpg", "/stays/apt-3.jpg", "/stays/apt-4.jpg"],
};

/** FNV-1a 32비트 해시: 같은 id면 언제나 같은 값 */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function hotelPhotoId(lng: number, lat: number): string {
  return `${lng.toFixed(5)},${lat.toFixed(5)}`;
}

/** 한 식당의 숙소 목록(가까운 순)에 사진을 배정. items는 [유형, id] */
export function assignStayPhotos(items: { kind: StayPhotoKind; id: string }[]): string[] {
  const used: Record<StayPhotoKind, Set<number>> = { hotel5: new Set(), hotel4: new Set(), apt: new Set() };
  return items.map(({ kind, id }) => {
    const list = STAY_PHOTOS[kind];
    const u = used[kind];
    if (u.size >= list.length) u.clear();
    let i = hash(id) % list.length;
    while (u.has(i)) i = (i + 1) % list.length;
    u.add(i);
    return list[i];
  });
}
