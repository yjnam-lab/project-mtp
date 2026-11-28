import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "패키지",
  description: "별 식당의 저녁과 걸어갈 수 있는 숙소를 묶은 파리 미식 여행 패키지.",
};

export default function PackagesPage() {
  return (
    <ComingSoon
      en="Packages"
      title="패키지"
      coming="별 식당의 저녁과 걸어갈 수 있는 숙소를 하나로 묶은 미식 여행 패키지가 들어옵니다."
      details={["지구별 패키지 3~5개", "포함된 식당과 숙소, 1박 기준 가격", "패키지별 사전 신청"]}
    />
  );
}
