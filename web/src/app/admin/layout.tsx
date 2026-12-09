// 운영 콘솔 공통: 검색엔진 차단과 제목 형식. 화면 틀(띠·탭)은 (console)/layout.tsx, 캡처용 /admin/model은 틀 없이
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "운영 콘솔", template: "%s — 운영 콘솔 — Paris Étoile" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
