import type { Metadata } from "next";
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";
import { getWebData } from "@/lib/data";
import { formatCount } from "@/lib/format";

export const metadata: Metadata = {
  title: "데이터 출처",
  description: "Paris Étoile이 쓰는 데이터의 출처와 정의.",
};

export default function SourcesPage() {
  const { inv } = getWebData();
  const rows = [
    {
      t: "미쉐린 가이드 2026 · 파리 별 식당",
      d: `${inv.restaurants}곳(3★ ${inv.r3} · 2★ ${inv.r2} · 1★ ${inv.r1}). 식당 이름, 별, 요리 분류, 좌표를 씁니다. 식당 정보는 예시이며 미쉐린 또는 식당과의 제휴를 뜻하지 않습니다.`,
    },
    {
      t: "Atout France · 등급 숙박시설",
      d: `프랑스 관광청 등급 숙박시설 ${formatCount(inv.hotels)}곳(좌표 있는 곳 ${formatCount(inv.hotels_geo)}곳). 식당 화면의 "4~5성 호텔"은 이 가운데 4~5성 숙박시설입니다.`,
    },
    {
      t: "Inside Airbnb · 파리 숙소",
      d: `에어비앤비 숙소 ${formatCount(inv.listings)}곳. 식당 화면의 "주변 에어비앤비 약 N곳"은 150m 격자 칸으로 센 대략적인 전체 숙소 수이며, 추천 숙소 수가 아닙니다. 실제 숙소의 이름과 사진은 쓰지 않습니다.`,
    },
    {
      t: "반경과 도보 시간",
      d: "식당 좌표에서 직선거리 500m를 걸어갈 수 있는 거리로 봅니다. 도보 시간은 직선거리를 분당 80m로 나눈 대략적인 값입니다.",
    },
    {
      t: "구 경계",
      d: "숙소 좌표로 추정한 경계입니다(불로뉴·뱅센 숲 제외). 공식 경계를 확보하면 교체할 예정입니다.",
    },
    {
      t: "배경 지도",
      d: "OpenFreeMap © OpenMapTiles, © OpenStreetMap contributors.",
    },
    { t: "이미지", d: "홈 인트로 이미지는 AI로 생성했습니다." },
  ];

  return (
    <main className="w-full flex-1">
      <PageHeader en="Sources" title="데이터 출처">
        화면의 숫자와 지도는 아래 공개 데이터로 만들었습니다. 별 식당과 숙소 가격은 함께 나타나는 관계이며, 한쪽이 다른
        쪽을 만든다는 뜻은 아닙니다.
      </PageHeader>
      <section className={`${container} py-16 md:py-24`}>
        <dl className="grid max-w-4xl gap-px bg-border">
          {rows.map((r) => (
            <div key={r.t} className="grid gap-2 bg-background py-6 md:grid-cols-[280px_1fr] md:gap-8">
              <dt className="font-bold">{r.t}</dt>
              <dd className="leading-relaxed text-muted-foreground">{r.d}</dd>
            </div>
          ))}
        </dl>
        <Link
          href="/restaurants"
          className="mt-12 inline-block border-b-2 border-foreground pb-1 font-bold hover:border-brand hover:text-brand"
        >
          식당 찾기로 가기 →
        </Link>
      </section>
    </main>
  );
}
