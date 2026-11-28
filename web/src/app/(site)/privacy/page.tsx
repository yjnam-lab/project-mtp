import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = { title: "개인정보 처리방침" };

export default function PrivacyPage() {
  return (
    <ComingSoon
      en="Privacy"
      title="개인정보 처리방침"
      coming="사전 신청 때 받는 정보와 그 쓰임, 보관 기간, 삭제 요청 방법을 안내합니다. 지금은 어떤 개인정보도 저장하지 않습니다."
    />
  );
}
