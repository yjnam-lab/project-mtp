import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = { title: "자주 묻는 질문" };

export default function FaqPage() {
  return (
    <ComingSoon
      en="FAQ"
      title="자주 묻는 질문"
      coming="예약과 결제, 식당 예약 대행 여부, 숙소 추천 방식 같은 자주 묻는 질문에 답합니다."
    />
  );
}
