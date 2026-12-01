import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, Slot } from "@/components/admin/admin-ui";
import { container } from "@/components/page-header";
import { arrKo, starsText } from "@/lib/labels";
import { SUPPLY_GAP_HOTELS, getRestaurantInfos, isSupplyGap } from "@/lib/restaurants";

export const metadata: Metadata = { title: "공급" };

export default function AdminSupply() {
  const all = getRestaurantInfos();
  const low = [...all].sort((a, b) => a.hotels - b.hotels || a.airbnb - b.airbnb).slice(0, 12);
  const gaps = all.filter(isSupplyGap).length;
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="공급">
        식당 기준 반경 500m 안 숙소가 적은 곳(공급 공백). 4~5성 호텔이 {SUPPLY_GAP_HOTELS}곳보다 적은 식당은 여행자 화면에
        &ldquo;추천 숙소 부족&rdquo;으로 보입니다. 지금 {gaps}곳. 실제 데이터 기준입니다.
      </AdminTitle>
      <div className="mt-10 max-w-4xl overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b-2 border-foreground text-left">
              <th className="py-3 pr-4">식당</th>
              <th className="py-3 pr-4">구</th>
              <th className="py-3 pr-4 text-right">4~5성 호텔</th>
              <th className="py-3 pr-4 text-right">에어비앤비(약, 전체)</th>
              <th className="py-3 text-right">상태</th>
            </tr>
          </thead>
          <tbody>
            {low.map((r) => (
              <tr key={r.slug} className="border-b border-border">
                <td className="py-3 pr-4">
                  <Link href={`/restaurants/${r.slug}`} className="font-bold hover:text-brand">
                    {r.name}
                  </Link>{" "}
                  <span className="text-brand">{starsText(r.stars)}</span>
                </td>
                <td className="py-3 pr-4">{arrKo(r.arr)}</td>
                <td className="py-3 pr-4 text-right tabular-nums">{r.hotels}</td>
                <td className="py-3 pr-4 text-right tabular-nums">{r.airbnb.toLocaleString("en-US")}</td>
                <td className="py-3 text-right font-bold">{isSupplyGap(r) ? <span className="text-brand">부족</span> : "보통"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-8 flex max-w-4xl flex-col gap-4 bg-foreground p-6 text-background md:flex-row md:items-center md:justify-between">
        <p className="leading-relaxed">
          공백 식당 {gaps}곳 근처 호텔을 모집합니다. 여행자에게 보이는 호텔 파트너 화면에 이 목록이 그대로 나갑니다.
        </p>
        <Link
          href="/partners#contact"
          className="inline-flex h-11 shrink-0 items-center bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-background hover:text-foreground"
        >
          호텔 파트너 화면 →
        </Link>
      </div>
      <div className="mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
        <Slot title="공급 공백 지도" file="web.json · rest, hotels, grid">
          식당별 숙소 수를 지도에 표시합니다. 공백 식당에서 호텔 파트너 화면으로 연결합니다.
        </Slot>
        <Slot title="호텔 보완 효과" file="팀 자료 대기">
          호텔 제휴로 공백 식당이 얼마나 줄어드는지(공급 커버리지, 호텔 비중).
        </Slot>
      </div>
    </div>
  );
}
