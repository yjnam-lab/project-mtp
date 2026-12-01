import type { Metadata } from "next";
import { ApplyDone } from "@/components/apply/apply-done";

export const metadata: Metadata = {
  title: "사전 신청 완료",
  robots: { index: false },
};

export default function ApplyDonePage() {
  return (
    <main className="w-full flex-1">
      <ApplyDone />
    </main>
  );
}
