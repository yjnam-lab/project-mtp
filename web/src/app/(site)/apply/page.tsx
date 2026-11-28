import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = {
  title: "사전 신청",
  description: "출시 전 사전 신청 단계입니다. 결제는 없습니다.",
};

export default function ApplyPage() {
  return (
    <ComingSoon
      en="Pre-register"
      title="사전 신청"
      coming="출시 전 사전 신청 단계입니다. 결제는 없으며, 이메일은 출시 안내에만 씁니다."
      details={["가고 싶은 식당과 여행 시기 고르기", "이메일 남기기(출시 안내용)", "신청 완료 안내"]}
    />
  );
}
