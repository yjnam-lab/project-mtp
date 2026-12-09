import type { Metadata } from "next";
import { container, PageHeader } from "@/components/page-header";
import { SITE, orPending } from "@/lib/site";
import { SUBMIT_ENABLED } from "@/lib/submit";

export const metadata: Metadata = {
  title: "개인정보 처리방침",
  description: "사전 신청과 제휴 문의에서 받는 정보, 이용 목적, 보관 기간, 이용자의 권리.",
};

const SECTIONS: { title: string; items: React.ReactNode[] }[] = [
  {
    title: "수집하는 정보",
    items: [
      "사전 신청: 이메일(필수), 가고 싶은 식당·관심 패키지·패키지에서 고른 숙소 유형과 박 수·여행 시기·인원(선택)",
      "숙소 제휴 문의(호텔): 호텔 이름, 담당자 이름, 업무용 이메일(필수), 등급·객실 수·문의 내용(선택)",
      "숙소 제휴 문의(에어비앤비 호스트): 이름, 이메일(필수), 숙소 수·숙소가 있는 구·문의 내용(선택)",
      "결제 정보, 주민등록번호, 위치 정보는 받지 않습니다.",
    ],
  },
  {
    title: "이용 목적",
    items: ["사전 신청: 서비스 출시 안내", "제휴 문의: 문의에 대한 회신과 제휴 협의"],
  },
  {
    title: "보관 기간과 파기",
    items: [
      `목적을 이루면 바로 파기합니다. 서비스가 출시되지 않으면 ${SITE.retentionUntil}까지 모두 파기합니다.`,
      "삭제를 요청하시면 지체 없이 파기합니다.",
      "파기 방법: 전자 파일은 복구할 수 없는 방법으로 삭제하고, 종이 문서는 만들지 않습니다.",
    ],
  },
  {
    title: "제3자 제공과 처리 위탁",
    items: [
      "제3자에게 제공하지 않습니다.",
      "저장을 켤 때 이메일 발송·저장 서비스를 쓰게 되면, 그 업체와 범위를 이 문서에 먼저 적습니다.",
    ],
  },
  {
    title: "이 기기에 저장되는 정보",
    items: [
      "찜 목록은 브라우저 저장소(localStorage)에만 저장되며 서버로 보내지 않습니다. 브라우저 기록을 지우면 사라집니다.",
      "방문 분석 도구와 광고 쿠키는 쓰지 않습니다.",
      "지도 표시를 위해 외부 지도 서버(OpenFreeMap)에 접속하며, 이때 일반적인 접속 정보가 전달될 수 있습니다.",
    ],
  },
  {
    title: "안전성 확보 조치",
    items: ["정보에 접근할 수 있는 사람을 운영 팀 안의 담당자로 한정하고, 저장 공간은 접근 권한을 설정해 관리합니다."],
  },
  {
    title: "만 14세 미만",
    items: ["만 14세 미만은 사전 신청을 할 수 없습니다."],
  },
  {
    title: "이용자의 권리",
    items: ["언제든 내 정보의 열람, 수정, 삭제, 동의 철회를 요청할 수 있습니다. 아래 연락처로 요청해 주세요."],
  },
  {
    title: "방침의 변경",
    items: ["이 방침을 바꿀 때는 시행 7일 전부터 이 화면에 알립니다."],
  },
  {
    title: "연락처",
    items: [
      `운영: Paris Étoile 프로젝트 팀(${SITE.team})`,
      `개인정보 담당: ${orPending(SITE.privacyOfficer, "담당자 이름")} · ${orPending(SITE.contactEmail, "연락처 이메일")}`,
    ],
  },
];

export default function PrivacyPage() {
  const summary = [
    "사전 신청과 제휴 문의에서 받는 정보는 이메일 등 최소한입니다.",
    "출시 안내와 제휴 회신에만 쓰고, 다른 곳에 넘기지 않습니다.",
    "찜 목록은 서버가 아니라 이 기기에만 저장됩니다.",
  ];

  return (
    <main className="w-full flex-1">
      <PageHeader en="Privacy" title="개인정보 처리방침">
        시행일: {orPending(SITE.privacyEffective, "시행일")}
      </PageHeader>
      <div className={`${container} grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_2fr] lg:gap-20`}>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="inline-flex h-6 items-center border border-foreground px-2 text-xs font-bold">법률 검토 전 초안</p>
          <div className="mt-4 bg-muted p-6">
            <h2 className="font-bold">요약</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-relaxed">
              {summary.map((s) => (
                <li key={s} className="flex gap-3">
                  <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                  {s}
                </li>
              ))}
              {!SUBMIT_ENABLED && (
                <li className="flex gap-3 font-bold">
                  <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                  현재 상태: 시연 단계로, 입력하신 정보는 저장·전송되지 않습니다.
                </li>
              )}
            </ul>
          </div>
        </aside>
        <ol className="grid gap-10">
          {SECTIONS.map((s, i) => (
            <li key={s.title}>
              <h2 className="text-lg font-bold">
                <span className="mr-2 font-mono text-brand tabular-nums">{i + 1}.</span>
                {s.title}
              </h2>
              <ul className="mt-3 grid max-w-3xl gap-2 leading-relaxed text-muted-foreground">
                {s.items.map((it, k) => (
                  <li key={k}>· {it}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
