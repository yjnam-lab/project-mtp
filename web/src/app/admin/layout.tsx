// 운영 콘솔(플랫폼 운영사 내부 화면, 데모). 메인 메뉴에 노출하지 않고 검색엔진에서도 뺀다
import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { container } from "@/components/page-header";

export const metadata: Metadata = {
  title: { default: "운영 콘솔", template: "%s — 운영 콘솔 — Paris Étoile" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <div className="bg-brand text-brand-foreground">
        <p className={`${container} py-2 text-center text-xs font-bold md:text-sm`}>
          운영사 내부 화면(데모) · 실측이 아닌 값은 &ldquo;예시&rdquo;로 표시합니다
        </p>
      </div>
      <header className="border-b border-border bg-background">
        <div className={`${container} flex h-14 items-center justify-between gap-6`}>
          <p className="font-black tracking-tight">
            Paris Étoile <span className="font-normal text-muted-foreground">Console</span>
          </p>
          <Link href="/" className="text-sm font-bold text-muted-foreground hover:text-foreground">
            여행자 화면으로 ↗
          </Link>
        </div>
        <div className={container}>
          <AdminNav />
        </div>
      </header>
      <main className="w-full flex-1 bg-background">{children}</main>
    </>
  );
}
