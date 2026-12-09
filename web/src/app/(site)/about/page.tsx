import type { Metadata } from "next";
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";
import { getWebData } from "@/lib/data";
import { featuredShare, getDistricts } from "@/lib/districts";
import { formatPct } from "@/lib/format";
import { arrKo } from "@/lib/labels";
import { getRestaurantInfos } from "@/lib/restaurants";
import { SITE, orPending } from "@/lib/site";

export const metadata: Metadata = {
  title: "서비스 소개",
  description: "식당이 먼저, 숙소는 그 옆에. 먹고 싶은 별 식당을 고르면 걸어갈 수 있는 숙소와 패키지를 찾아 드립니다.",
};

export default function AboutPage() {
  const w = getWebData();
  const infos = getRestaurantInfos();
  const count = (s: number) => infos.filter((r) => r.stars === s).length;
  const sorted = infos.map((r) => r.hotels).sort((a, b) => a - b);
  const medianHotels = sorted[Math.floor(sorted.length / 2)];
  const top = getDistricts().filter((d) => d.featured);

  const STEPS = [
    {
      title: "식당 고르기",
      body: `파리 별 식당 ${infos.length}곳(3스타 ${count(3)}곳, 2스타 ${count(2)}곳, 1스타 ${count(1)}곳)을 지도와 목록에서 찾습니다. 별 등급, 요리, 구로 좁힐 수 있습니다.`,
      href: "/restaurants",
      link: "식당 찾기",
    },
    {
      title: "식당 옆 숙소 보기",
      body: "식당에서 반경 500m, 걸어서 6분 안팎의 숙소를 보여 드립니다. 4성급 이상 호텔과 에어비앤비를 가까운 순으로 보여 드립니다.",
      href: "/how-we-pick",
      link: "추천 기준",
    },
    {
      title: "사전 신청",
      body: "마음에 드는 식당이나 패키지로 사전 신청을 남기면, 출시 때 가장 먼저 안내해 드립니다.",
      href: "/apply",
      link: "사전 신청",
    },
  ];

  const WHY = [
    `파리 5성 호텔 ${w.five.n}곳 중 ${w.five.near}곳(${formatPct(w.five.share)})이 별 식당 반경 500m 안에 있습니다.`,
    `별 식당 한 곳 주변 500m 안에는 4~5성 호텔이 보통 ${medianHotels}곳(중앙값) 있습니다.`,
    `별 식당의 ${formatPct(featuredShare())}가 ${top.map((d) => d.a).join("·")}구 네 곳에 모여 있습니다. 동네를 잘 고르면 저녁 두세 번을 걸어서 다닐 수 있습니다.`,
  ];

  return (
    <main className="w-full flex-1">
      <PageHeader en="About" title="식당이 먼저, 숙소는 그 옆에.">
        파리 여행을 별 식당 예약 하나로 계획하는 사람이 많습니다. 그런데 숙소를 고르는 화면은 대개 관광지와 공항에서 거리를 잽니다.
        Paris Étoile은 순서를 바꿉니다. 먼저 먹고 싶은 별 식당을 고르면, 그 식당에서 걸어갈 수 있는 숙소와 숙소·식당을 묶은 패키지를
        찾아 드립니다.
      </PageHeader>

      <section className={`${container} py-12 md:py-16`}>
        <h2 className="text-sm font-bold text-muted-foreground">이렇게 씁니다</h2>
        <ol className="mt-6 grid gap-px border border-border bg-border md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex flex-col bg-background p-6 md:p-8">
              <p className="font-mono text-sm text-brand tabular-nums">0{i + 1}</p>
              <p className="mt-3 text-xl font-bold">{s.title}</p>
              <p className="mt-3 leading-relaxed text-muted-foreground">{s.body}</p>
              <Link href={s.href} className="mt-auto pt-6 text-sm font-bold hover:text-brand">
                {s.link} →
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-border bg-muted">
        <div className={`${container} py-12 md:py-16`}>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">왜 식당 옆일까요?</h2>
          <ul className="mt-8 grid max-w-3xl gap-4 text-lg leading-relaxed">
            {WHY.map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-3 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
            이 숫자는 별 식당과 고급 숙소가 함께 모여 있다는 뜻이지, 한쪽이 다른 쪽을 만든다는 뜻은 아닙니다.{" "}
            <Link href="/districts" className="font-bold text-foreground underline underline-offset-4 hover:text-brand">
              {top.map((d) => arrKo(d.a)).join("·")} 미식 지구 보기
            </Link>
          </p>
        </div>
      </section>

      <section className={`${container} grid gap-12 py-12 md:py-16 lg:grid-cols-2`}>
        <div>
          <h2 className="text-xl font-bold">지금은 출시 전입니다</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Paris Étoile은 출시 전 사전 신청 단계의 서비스입니다. 예약과 결제는 아직 제공하지 않습니다. 화면의 식당과 숙소는 예시이며 제휴
            관계를 뜻하지 않습니다. 미쉐린 가이드와도 관계가 없으며, 별 정보는 공개된 미쉐린 가이드 2026 선정 결과를 참고했습니다.
          </p>
          <h2 className="mt-10 text-xl font-bold">어디부터 시작하나요</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            별 식당이 가장 촘촘하게 모인 동네(숙소 반경 500m 안에 별 식당이 6곳 이상인 곳)부터 시작합니다. 이후 별 식당이 3~5곳인 동네로
            넓히고, 그다음 다른 미식 도시로 갑니다.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold">만든 사람들</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">{SITE.team}</p>
          <p className="mt-2 leading-relaxed text-muted-foreground">문의: {orPending(SITE.contactEmail, "연락처 이메일")}</p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm font-bold">
            <Link href="/faq" className="underline underline-offset-4 hover:text-brand">
              자주 묻는 질문 →
            </Link>
            <Link href="/sources" className="underline underline-offset-4 hover:text-brand">
              데이터 출처 →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
