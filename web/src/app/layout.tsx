import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { cn } from "@/lib/utils";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "먹고 싶은 파리 미쉐린 별 식당부터 고르세요. 걸어갈 수 있는 반경 500m 안의 호텔과 에어비앤비를 찾아 드립니다. 별 식당 123곳, 출시 전 사전 신청 단계.";

export const metadata: Metadata = {
  metadataBase: new URL("https://project-mtp.vercel.app"),
  title: {
    default: "Paris Étoile — 별 식당 옆에서 묵는 파리",
    template: "%s — Paris Étoile",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Paris Étoile",
    locale: "ko_KR",
    title: "Paris Étoile — La table d’abord.",
    description: "먹고 싶은 별 식당부터 고르세요. 숙소는 그 옆에서 찾아 드립니다.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={cn("h-full", "antialiased", geistMono.variable, "font-sans")}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}