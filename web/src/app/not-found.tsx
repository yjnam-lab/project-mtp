// 없는 주소(404). 여행자 화면과 같은 헤더·하단을 쓴다
import Link from "next/link";
import { container } from "@/components/page-header";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="w-full flex-1 bg-foreground text-background">
        <div className={`${container} py-24 md:py-36`}>
          <p className="font-mono text-sm text-background/60">404</p>
          <h1 className="mt-4 text-5xl font-bold tracking-tight md:text-7xl">Table introuvable.</h1>
          <p className="mt-6 max-w-xl leading-relaxed text-background/70">
            찾으시는 페이지가 없습니다. 주소가 바뀌었거나 아직 열리지 않은 화면일 수 있습니다.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/restaurants"
              className="inline-flex h-12 items-center bg-brand px-6 font-bold text-brand-foreground hover:bg-background hover:text-foreground"
            >
              식당 찾기 →
            </Link>
            <Link href="/" className="inline-flex h-12 items-center border border-background/40 px-6 font-bold hover:border-background">
              홈으로
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
