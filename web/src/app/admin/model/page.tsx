// 캡처용 비즈니스 모델 도식: 콘솔 띠·탭 없이 화면 가득 16:9. 1600×900 창으로 캡처하면 덱에 그대로 쓸 수 있다
import type { Metadata } from "next";
import { BusinessModelDiagram } from "@/components/admin/business-model";

export const metadata: Metadata = { title: "비즈니스 모델 도식" };

export default function ModelCapture() {
  return (
    <main className="flex h-screen w-full items-center justify-center bg-white">
      {/* 개발 서버의 Next.js 표시(N 버튼)가 캡처에 찍히지 않게 이 화면에서만 숨김 */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      <BusinessModelDiagram className="block h-full max-h-screen w-full" />
    </main>
  );
}
