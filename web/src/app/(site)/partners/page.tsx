import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "호텔 파트너",
  description: "별 식당을 찾아 파리에 오는 여행자를 식당 바로 옆 객실로 연결합니다.",
};

export default function PartnersPage() {
  return (
    <ComingSoon
      en="Partners"
      title="호텔을 운영하시나요?"
      coming="식탁을 찾아 파리에 오는 여행자를 식당 바로 옆 객실로 보내 드립니다. 제휴 안내와 문의 양식이 들어옵니다."
      details={["식당 기준 위치 추천이라는 새 판매 채널", "객단가가 높은 미식 여행자", "제휴 문의 양식"]}
    />
  );
}
