import type { Metadata } from "next";
import Link from "next/link";
import { container, PageHeader } from "@/components/page-header";
import { SITE, orPending } from "@/lib/site";

export const metadata: Metadata = {
  title: "자주 묻는 질문",
  description: "예약과 결제, 사전 신청, 숙소 추천 기준, 데이터와 개인정보에 대한 질문과 답.",
};

type QA = { q: string; a: React.ReactNode };

const inline = "font-bold text-foreground underline underline-offset-4 hover:text-brand";

const GROUPS: { title: string; items: QA[] }[] = [
  {
    title: "서비스",
    items: [
      {
        q: "지금 예약할 수 있나요?",
        a: "아직은 아닙니다. 출시 전 사전 신청 단계라 예약과 결제는 제공하지 않습니다. 사전 신청을 남기시면 출시 때 안내해 드립니다.",
      },
      {
        q: "사전 신청에 돈이 드나요?",
        a: "들지 않습니다. 결제 정보도 받지 않습니다. 사전 신청은 출시 소식을 받겠다는 표시일 뿐, 예약이나 구매 약속이 아닙니다.",
      },
      {
        q: "식당 예약도 대신 해 주나요?",
        a: "별 식당은 좌석이 적고 예약 정책이 식당마다 다릅니다. 패키지에 식당 예약을 포함할지 검토하고 있으며, 패키지마다 따로 안내할 예정입니다.",
      },
      {
        q: "화면에 나오는 식당과 숙소는 제휴처인가요?",
        a: "아닙니다. 지금 화면의 식당과 숙소는 예시이며 제휴 관계를 뜻하지 않습니다.",
      },
    ],
  },
  {
    title: "추천 기준",
    items: [
      {
        q: "“반경 500m”는 어느 정도 거리인가요?",
        a: "식당에서 직선거리 500m, 걸어서 6분 안팎입니다. 실제 걷는 길은 이보다 조금 길 수 있습니다.",
      },
      {
        q: "어떤 숙소를 추천하나요?",
        a: (
          <>
            4~5성 등급을 받은 호텔과, 같은 조건의 숙소와 비교해 가격과 후기가 기준을 충족한 에어비앤비입니다. 자세한 내용은{" "}
            <Link href="/how-we-pick" className={inline}>
              추천 기준
            </Link>
            에 있습니다.
          </>
        ),
      },
      {
        q: "주변에 추천 숙소가 없는 식당도 있나요?",
        a: "있습니다. 불로뉴 숲 안의 식당처럼 주변 500m에 4~5성 호텔이 3곳이 안 되는 곳은 “추천 숙소 부족”으로 표시하고, 가까운 다른 별 식당을 함께 보여 드립니다.",
      },
      {
        q: "숙소 가격은 정확한가요?",
        a: "화면의 1박 가격은 공개 데이터로 계산한 추정치입니다. 날짜와 예약 시점에 따라 실제 가격은 달라집니다.",
      },
    ],
  },
  {
    title: "데이터와 개인정보",
    items: [
      {
        q: "별 식당 정보는 어디서 오나요?",
        a: (
          <>
            미쉐린 가이드 2026 파리 선정 결과(별 식당 123곳)를 참고했습니다. 숙소는 Inside Airbnb 파리 데이터와 프랑스 관광청(Atout
            France)의 숙박시설 등급 자료를 썼습니다.{" "}
            <Link href="/sources" className={inline}>
              데이터 출처
            </Link>
            에서 자세히 볼 수 있습니다.
          </>
        ),
      },
      {
        q: "찜한 목록은 어디에 저장되나요?",
        a: "지금 쓰시는 기기(브라우저)에만 저장됩니다. 로그인이 없어 다른 기기에서는 보이지 않고, 브라우저 기록을 지우면 함께 사라집니다.",
      },
      {
        q: "사전 신청 정보는 어떻게 쓰이나요?",
        a: (
          <>
            출시 안내를 보내는 데만 씁니다. 자세한 내용은{" "}
            <Link href="/privacy" className={inline}>
              개인정보 처리방침
            </Link>
            에 있습니다.
          </>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main className="w-full flex-1">
      <PageHeader en="FAQ" title="자주 묻는 질문" />
      <div className={`${container} grid gap-14 py-12 md:py-16`}>
        {GROUPS.map((g) => (
          <section key={g.title} className="grid gap-6 lg:grid-cols-[1fr_3fr]">
            <h2 className="text-xl font-bold">{g.title}</h2>
            <div className="border-t border-foreground">
              {g.items.map((it) => (
                <details key={it.q} className="group border-b border-border">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold hover:text-brand [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="mr-2 text-brand">Q.</span>
                      {it.q}
                    </span>
                    <span className="shrink-0 text-2xl font-light transition-transform group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <div className="max-w-3xl pb-6 pl-7 leading-relaxed text-muted-foreground">{it.a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="flex flex-col gap-4 bg-muted p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <p className="font-bold">
            찾는 답이 없나요? {orPending(SITE.contactEmail, "연락처 이메일")}로 문의해 주세요.
          </p>
          <Link
            href="/apply"
            className="inline-flex h-11 shrink-0 items-center justify-center bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-foreground"
          >
            사전 신청 →
          </Link>
        </div>
      </div>
    </main>
  );
}
