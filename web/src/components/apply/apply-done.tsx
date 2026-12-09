"use client";

// 사전 신청 완료 화면. 신청 요약은 이 탭의 sessionStorage에서 읽는다(서버로 보내지 않음)
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { container } from "@/components/page-header";
import { SUBMIT_ENABLED } from "@/lib/submit";
import { type ApplySummary, LAST_APPLY_KEY } from "./apply-form";

const noop = () => () => {};
function readRaw(): string | null {
  try {
    return window.sessionStorage.getItem(LAST_APPLY_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): ApplySummary | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ApplySummary;
  } catch {
    return null;
  }
}

const NEXT = [
  { href: "/saved", label: "찜한 목록 보기" },
  { href: "/restaurants", label: "다른 별 식당 둘러보기" },
  { href: "/packages", label: "패키지 보기" },
];

export function ApplyDone() {
  // 서버 렌더에서는 undefined(아직 모름), 브라우저에서는 저장된 요약 또는 null
  const raw = useSyncExternalStore(noop, readRaw, () => undefined);
  const s = raw === undefined ? undefined : parse(raw);
  const stored = s ? s.stored : SUBMIT_ENABLED;

  const rows = s
    ? [
        { k: "식당", v: s.restaurants.length ? s.restaurants.join(", ") : "고르지 않음" },
        { k: "패키지", v: s.package ?? "고르지 않음" },
        ...(s.combo ? [{ k: "고른 조합", v: s.combo }] : []),
        { k: "여행 시기", v: s.month ?? "고르지 않음" },
        { k: "인원", v: s.party ?? "고르지 않음" },
        { k: "이메일", v: s.email },
      ]
    : [];

  return (
    <>
      <header className="bg-foreground text-background">
        <div className={`${container} pt-14 pb-16 md:pt-20 md:pb-24`}>
          <p className="text-6xl font-extralight tracking-tight md:text-8xl">Merci.</p>
          <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">사전 신청을 받았습니다.</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-background/70">
            {stored ? (
              <>
                출시 소식을 {s?.email ? <b className="text-background">{s.email}</b> : "남겨 주신 이메일"}로 가장 먼저 보내 드리겠습니다. 결제나
                예약은 진행되지 않았습니다.
              </>
            ) : (
              "사전 신청 흐름을 확인하셨습니다. 지금은 시연 단계라 입력하신 정보는 저장되지 않았고, 안내 메일도 발송되지 않습니다."
            )}
          </p>
        </div>
      </header>

      <section className={`${container} grid gap-12 py-12 md:py-16 lg:grid-cols-2`}>
        <div>
          <h2 className="text-xl font-bold">신청 내용</h2>
          {s ? (
            <dl className="mt-4 border-t border-border">
              {rows.map((r) => (
                <div key={r.k} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-border py-3">
                  <dt className="text-sm text-muted-foreground">{r.k}</dt>
                  <dd className="font-bold break-all">{r.v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-4 text-muted-foreground">
              {s === undefined ? "신청 내용을 불러오는 중입니다…" : "이 화면에서 보여 드릴 신청 내용이 없습니다."}{" "}
              {s === null && (
                <Link href="/apply" className="font-bold text-foreground underline underline-offset-4 hover:text-brand">
                  사전 신청하기
                </Link>
              )}
            </p>
          )}
        </div>
        <div>
          <h2 className="text-xl font-bold">다음으로</h2>
          <ul className="mt-4 border-t border-border">
            {NEXT.map((n) => (
              <li key={n.href} className="border-b border-border">
                <Link href={n.href} className="flex items-center justify-between py-4 font-bold hover:text-brand">
                  {n.label}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
