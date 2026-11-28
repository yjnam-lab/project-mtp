// 여행자 화면 공통 하단
import Link from "next/link";
import { container } from "@/components/page-header";

const LINKS = [
  { href: "/about", label: "서비스 소개" },
  { href: "/faq", label: "자주 묻는 질문" },
  { href: "/apply", label: "사전 신청 안내" },
  { href: "/partners", label: "호텔 파트너" },
  { href: "/privacy", label: "개인정보 처리방침" },
  { href: "/sources", label: "데이터 출처" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className={`${container} grid gap-10 py-14 md:grid-cols-[1fr_2fr] md:py-16`}>
        <div>
          <p className="text-xl font-black tracking-tight">Paris Étoile</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            먹고 싶은 별 식당부터 고르세요.
            <br />
            숙소는 그 옆에서 찾아 드립니다.
          </p>
        </div>
        <div>
          <nav aria-label="안내">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm font-bold sm:grid-cols-3">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-10 grid gap-1.5 text-sm leading-relaxed text-muted-foreground">
            <p>출시 전 사전 신청 단계의 서비스입니다. 예약과 결제는 아직 제공하지 않습니다.</p>
            <p>화면의 식당과 숙소는 예시이며 제휴 관계를 뜻하지 않습니다.</p>
            <p>데이터: 미쉐린 가이드 2026, Inside Airbnb(파리), Atout France 숙박시설 등급 · 인트로 이미지: AI 생성</p>
            <p>KAIST 정보경영프로그램 15기 · IT 기반 비즈니스 혁신 1조</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
