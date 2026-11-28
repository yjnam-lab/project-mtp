import type { Metadata } from "next";
import { ComingSoon } from "@/components/site/coming-soon";

export const metadata: Metadata = { title: "찜한 목록" };

export default function SavedPage() {
  return (
    <ComingSoon
      en="Saved"
      title="찜한 목록"
      coming="마음에 드는 식당과 패키지를 로그인 없이 이 기기에 저장해 두고 다시 볼 수 있습니다."
    />
  );
}
