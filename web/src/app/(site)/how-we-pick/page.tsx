import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "추천 기준",
  description: "별 식당 옆 숙소를 고르는 방법.",
};

export default function HowWePickPage() {
  return (
    <ComingSoon
      en="How we pick"
      title="추천 기준"
      coming="식당 옆 숙소를 어떤 기준으로 고르는지, 그 근거가 된 데이터와 함께 설명합니다."
      details={["걸어갈 수 있는 거리: 식당에서 반경 500m", "등급이 확인된 4~5성 호텔", "같은 조건 숙소와 비교해 가격이 합리적인 에어비앤비"]}
    />
  );
}
