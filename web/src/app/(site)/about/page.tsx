import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = { title: "서비스 소개" };

export default function AboutPage() {
  return (
    <ComingSoon
      en="About"
      title="서비스 소개"
      coming="Paris Étoile이 어떤 서비스인지, 누가 왜 만들었는지 소개합니다."
    />
  );
}
