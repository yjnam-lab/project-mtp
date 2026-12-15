// 식당 옆 추천 숙소 두 줄: 4성급 이상 호텔(이름은 stays-hotels.json에 있을 때만) / 에어비앤비(stays-airbnb.json). 가까운 순 최대 6곳씩.
// 숙소 이름·실제 사진은 쓰지 않는다(규칙). 사진 자리는 AI 생성 예시 사진(web/public/stays/)
import Image from "next/image";
import { formatEuro } from "@/lib/format";
import { walkMinutes } from "@/lib/geo";
import type { StayAirbnbCard, StayHotelCard } from "@/lib/restaurants";
import { assignStayPhotos, hotelPhotoId } from "@/lib/stay-photos";

const ROOM: Record<StayAirbnbCard["room_type"], string> = {
  "Entire home/apt": "집 전체",
  "Private room": "개인실",
  "Hotel room": "호텔 객실",
};

/** 숙소 예시 사진(4:3, 잘라 채움) + 왼쪽 아래 "예시 이미지" 표시. 배정 규칙은 lib/stay-photos.ts */
function Photo({ src }: { src: string }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
      <Image src={src} alt="" fill sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
      <span className="absolute bottom-1.5 left-1.5 bg-foreground/70 px-1.5 py-0.5 text-[10px] text-background">예시 이미지</span>
    </div>
  );
}

function Row({ title, sub, children, note }: { title: string; sub: string; children: React.ReactNode; note: string }) {
  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-sm text-muted-foreground">{sub}</p>
      </div>
      {children}
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{note}</p>
    </div>
  );
}

const grid = "mt-4 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-6";

export function StayCards({
  hotels,
  hotelCount,
  airbnb,
  airbnbCount,
}: {
  hotels: StayHotelCard[];
  hotelCount: number;
  airbnb: StayAirbnbCard[];
  airbnbCount: number;
}) {
  const hotelPhotos = assignStayPhotos(
    hotels.map((h) => ({ kind: h.stars >= 5 ? "hotel5" : "hotel4", id: hotelPhotoId(h.lng, h.lat) })),
  );
  const airbnbPhotos = assignStayPhotos(airbnb.map((a) => ({ kind: "apt", id: a.id })));
  return (
    <>
      <Row
        title="4성급 이상 호텔"
        sub={hotelCount ? `가까운 순 · 500m 안 ${hotelCount}곳 중 ${hotels.length}곳` : "가까운 순"}
        note={
          hotels.some((h) => h.name)
            ? "객실 가격은 출시 때 공개합니다. 호텔은 예시이며 제휴 관계를 뜻하지 않습니다."
            : "호텔 이름과 객실 가격은 출시 때 공개합니다. 지금은 위치와 등급만 보여 드립니다."
        }
      >
        {hotels.length ? (
          <ul className={grid}>
            {hotels.map((h, i) => (
              <li key={`${h.lng}-${h.lat}-${i}`} className="bg-background">
                <Photo src={hotelPhotos[i]} />
                <div className="p-4">
                  {h.name ? (
                    <>
                      <p className="font-bold leading-snug">{h.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{h.stars}성 호텔</p>
                    </>
                  ) : (
                    <p className="font-bold">{h.stars}성 호텔</p>
                  )}
                  <p className="mt-1 text-sm text-muted-foreground tabular-nums">직선 {Math.round(h.distance / 10) * 10}m</p>
                  <p className="text-sm text-muted-foreground tabular-nums">걸어서 약 {Math.max(1, walkMinutes(h.distance))}분</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 border border-border bg-background p-5 text-sm text-muted-foreground">
            반경 500m 안에 4성급 이상 호텔이 없습니다.
          </p>
        )}
      </Row>

      {airbnb.length > 0 && (
        <Row
          title="에어비앤비"
          sub={`가까운 순 · 500m 안 ${airbnbCount.toLocaleString("en-US")}곳 중 ${airbnb.length}곳`}
          note="숙소 이름과 사진은 출시 때 보여 드립니다. 위치는 원자료에서 약 150m 안으로 흐려져 있어 거리와 걷는 시간은 대략값입니다."
        >
          <ul className={grid}>
            {airbnb.map((a, i) => (
              <li key={a.id} className="bg-background">
                <Photo src={airbnbPhotos[i]} />
                <div className="p-4">
                  <p className="font-bold">{ROOM[a.room_type]}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    최대 {a.accommodates}인 · {a.bedrooms ? `침실 ${a.bedrooms}` : "원룸"}
                  </p>
                  <p className="mt-2 text-lg font-bold tabular-nums">1박 {formatEuro(a.nightly)}</p>
                  <p className="mt-1 text-sm tabular-nums">
                    {a.rating !== null ? (
                      <>
                        <span className="text-brand">★</span>
                        {a.rating.toFixed(2)} · 후기 {a.reviews.toLocaleString("en-US")}개
                      </>
                    ) : (
                      <span className="text-muted-foreground">아직 평점 없음</span>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground">걸어서 약 {a.walk}분</p>
                </div>
              </li>
            ))}
          </ul>
        </Row>
      )}
    </>
  );
}
