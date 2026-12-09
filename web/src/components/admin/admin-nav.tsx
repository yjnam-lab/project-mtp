"use client";

// 운영 콘솔 탭
import Link from "next/link";
import { usePathname } from "next/navigation";

export const ADMIN_TABS = [
  { href: "/admin", label: "개요" },
  { href: "/admin/funnel", label: "퍼널" },
  { href: "/admin/unit-economics", label: "단위 경제성" },
  { href: "/admin/supply", label: "공급" },
  { href: "/admin/projection", label: "매출·손익" },
  { href: "/admin/insights", label: "인사이트" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="운영 콘솔 메뉴" className="-mb-px flex gap-6 overflow-x-auto text-sm font-bold">
      {ADMIN_TABS.map((t) => {
        const cur = path === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={cur ? "page" : undefined}
            className={`shrink-0 border-b-2 py-3 ${cur ? "border-brand" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
