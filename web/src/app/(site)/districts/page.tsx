import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "미식 지구",
  description: "별 식당이 모인 파리의 동네를 소개합니다.",
};

export default function DistrictsPage() {
  return (
    <ComingSoon
      en="Districts"
      title="미식 지구"
      coming="별 식당이 모인 동네(8·16·7·1구 등)를 지도와 함께 소개합니다."
      details={["동네별 별 식당과 대표 식당", "걸어갈 수 있는 숙소 규모와 1박 가격대", "동네에서 바로 식당 고르기"]}
      next={[
        { href: "/restaurants?arr=8", label: "8구 Élysée", body: "별 식당 30곳. 파리에서 별이 가장 많이 모인 동네." },
        { href: "/restaurants?arr=16", label: "16구 Passy", body: "별 식당 15곳. 트로카데로와 불로뉴 숲 쪽." },
        { href: "/restaurants?arr=7", label: "7구 Palais-Bourbon", body: "별 식당 14곳. 에펠탑과 앵발리드 주변." },
      ]}
    />
  );
}
