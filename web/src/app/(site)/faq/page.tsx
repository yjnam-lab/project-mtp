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
        q: "여행자도 수수료를 내나요?",
        a: "사전 신청과 출시 초기에는 여행자에게 받는 별도 수수료가 없습니다. 수수료는 숙소와 식당에서 받습니다. 여행자가 내는 금액은 숙소와 저녁 가격의 합입니다.",
      },
      {
        q: "식당 예약도 대신 해 주나요?",
        a: "네. 패키지는 숙소와 별 식당 저녁 예약을 하나로 묶은 상품입니다. 출시되면 숙소와 함께 저녁 예약을 잡아 드립니다. 지금은 출시 전이라 예약을 받지 않습니다.",
      },
      {
        q: "패키지 구성을 바꿀 수 있나요?",
        a: "네. 패키지 상세의 “직접 고르기”에서 숙소 유형, 박 수, 저녁을 바꾸면 예상 금액을 바로 볼 수 있습니다.",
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
            별 식당 반경 500m 안의 숙소입니다. 호텔은 프랑스 관광청 등급 4성급 이상, 에어비앤비는 2인 이상 묵을 수 있는 숙소를 가까운
            순으로 보여 드립니다. 자세한 내용은{" "}
            <Link href="/how-we-pick" className={inline}>
              추천 기준
            </Link>
            에 있습니다.
          </>
        ),
      },
      {
        q: "주변에 추천 숙소가 없는 식당도 있나요?",
        a: "있습니다. 불로뉴 숲 안의 식당처럼 주변 500m에 4성급 이상 호텔이 3곳이 안 되는 곳은 “추천 숙소 부족”으로 표시하고, 가까운 다른 별 식당을 함께 보여 드립니다.",
      },
      {
        q: "숙소 가격은 정확한가요?",
        a: "숙소 카드의 1박 가격은 공개 데이터에 올라온 값이고, 패키지 금액은 예시 가격으로 계산했습니다. 날짜와 예약 시점에 따라 실제 가격은 달라집니다.",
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
