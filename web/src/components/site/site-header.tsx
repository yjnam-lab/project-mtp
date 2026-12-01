"use client";

// 여행자 화면 공통 헤더: 메인 메뉴 4개 + 오른쪽 보조(호텔 파트너 · 사전 신청)
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { container } from "@/components/page-header";

export const MAIN_NAV = [
  { href: "/restaurants", label: "식당 찾기" },
  { href: "/packages", label: "패키지" },
  { href: "/districts", label: "미식 지구" },
  { href: "/how-we-pick", label: "추천 기준" },
];

function isCurrent(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`);
}

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // 주소가 바뀌면 모바일 메뉴를 닫는다(렌더 중 비교, effect 없이)
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 bg-foreground text-background">
      <div className={`${container} flex h-16 items-center gap-8`}>
        <Link href="/" className="text-xl font-black tracking-tight hover:text-brand">
          Paris Étoile
        </Link>
        <nav aria-label="주 메뉴" className="hidden flex-1 gap-7 text-[15px] font-bold lg:flex">
          {MAIN_NAV.map((n) => {
            const cur = isCurrent(path, n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={cur ? "page" : undefined}
                className={cur ? "border-b-2 border-brand pb-0.5" : "text-background/70 hover:text-background"}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-5 lg:ml-0">
          <Link
            href="/saved"
            aria-label="찜한 목록"
            title="찜한 목록"
            aria-current={isCurrent(path, "/saved") ? "page" : undefined}
            className="-mx-2 inline-flex h-11 w-11 items-center justify-center text-background/70 hover:text-background aria-[current=page]:text-brand"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 2.8l2.75 6.1 6.65.6-5.03 4.4 1.5 6.5L12 17l-5.87 3.4 1.5-6.5L2.6 9.5l6.65-.6z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </Link>
          <Link
            href="/partners"
            aria-current={isCurrent(path, "/partners") ? "page" : undefined}
            className="hidden text-sm font-bold text-background/70 hover:text-background lg:inline"
          >
            호텔 파트너
          </Link>
          <Link
            href="/apply"
            className="inline-flex h-10 items-center bg-brand px-4 text-sm font-bold text-brand-foreground hover:bg-background hover:text-foreground"
          >
            사전 신청
          </Link>
          <button
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" stroke="currentColor" strokeWidth="2">
              {open ? (
                <path d="M4 4l14 14M18 4L4 18" />
              ) : (
                <path d="M2 6h18M2 11h18M2 16h18" />
              )}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="주 메뉴" className="border-t border-background/15 lg:hidden">
          <ul className={`${container} grid py-2`}>
            {[...MAIN_NAV, { href: "/partners", label: "호텔 파트너" }, { href: "/saved", label: "찜한 목록" }].map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isCurrent(path, n.href) ? "page" : undefined}
                  className="flex h-12 items-center justify-between border-b border-background/10 text-base font-bold aria-[current=page]:underline aria-[current=page]:decoration-brand aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
                >
                  {n.label}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
