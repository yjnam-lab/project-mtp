// 운영 콘솔(플랫폼 운영사 내부 화면, 데모) 화면 틀: 빨간 띠 + 탭. 메인 메뉴에 노출하지 않는다
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { container } from "@/components/page-header";

export default function ConsoleLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <div className="bg-brand text-brand-foreground">
        <p className={`${container} py-2 text-center text-xs font-bold md:text-sm`}>
          운영사 내부 화면(데모) · 실측이 아닌 값은 &ldquo;추정&rdquo;·&ldquo;예시&rdquo;로 표시합니다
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
