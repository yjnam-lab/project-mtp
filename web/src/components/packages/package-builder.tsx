"use client";

// 패키지 상세 "직접 고르기": 숙소 유형, 박 수, 저녁(패키지 식당 넣고 빼기) → 예상 금액.
// 기준값은 packages.json → pricing(예시, 2인 기준). 추천 조합에서 시작한다
import Link from "next/link";
import { useState } from "react";
import { type Pricing, type StayOptionId, euro, quote } from "@/lib/pricing";
import { starsText } from "@/lib/labels";

export type BuilderDinner = { slug: string; name: string; stars: number };

export function PackageBuilder({
  slug,
  pricing,
  dinners,
  defaultStay,
  defaultNights,
}: {
  slug: string;
  pricing: Pricing;
  dinners: BuilderDinner[];
  defaultStay: StayOptionId;
  defaultNights: number;
}) {
  const [stay, setStay] = useState<StayOptionId>(defaultStay);
  const [nights, setNights] = useState(defaultNights);
  const [picked, setPicked] = useState<string[]>(dinners.map((d) => d.slug));

  const chosen = dinners.filter((d) => picked.includes(d.slug));
  const q = quote(pricing, { stay, nights, dinners: chosen });
  const isDefault = stay === defaultStay && nights === defaultNights && picked.length === dinners.length;
  const g = pricing.guests;

  const toggle = (s: string) =>
    setPicked((cur) => (cur.includes(s) ? (cur.length > 1 ? cur.filter((x) => x !== s) : cur) : [...cur, s]));

  const applyHref = `/apply?${new URLSearchParams({
    package: slug,
    restaurant: chosen
      .slice(0, 3)
      .map((d) => d.slug)
      .join(","),
    stay,
    nights: String(nights),
  })}`;

  return (
    <div className="border-2 border-foreground">
      <div className="border-b border-border p-6 md:p-8">
        <p className="text-sm font-bold text-brand">직접 고르기</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">숙소와 박 수, 저녁을 바꿔 보세요</h2>
        <p className="mt-2 text-sm text-muted-foreground">추천 조합에서 시작합니다. 바꾸면 예상 금액이 바로 바뀝니다.</p>
      </div>

      <div className="grid gap-8 p-6 md:p-8 xl:grid-cols-2">
        <div className="grid content-start gap-8">
          {/* 숙소 */}
          <fieldset>
            <legend className="text-sm font-bold">숙소</legend>
            <div className="mt-3 grid gap-2">
              {pricing.stays.map((o) => (
                <label
                  key={o.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 border px-4 py-3 text-sm ${
                    stay === o.id ? "border-foreground bg-foreground text-background" : "border-input hover:border-foreground"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name={`stay-${slug}`}
                      value={o.id}
                      checked={stay === o.id}
                      onChange={() => setStay(o.id)}
                      className="accent-[#d0102b]"
                    />
                    <span className="font-bold">{o.label}</span>
                    {o.id === defaultStay && (
                      <span className={`text-xs ${stay === o.id ? "text-background/70" : "text-muted-foreground"}`}>추천</span>
                    )}
                  </span>
                  <span className="tabular-nums">1박 {euro(o.nightly)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* 박 수 */}
          <div>
            <p className="text-sm font-bold" id={`nights-${slug}`}>
              박 수
            </p>
            <div className="mt-3 inline-flex items-center border border-foreground" role="group" aria-labelledby={`nights-${slug}`}>
              <button
                type="button"
                aria-label="1박 줄이기"
                onClick={() => setNights((n) => Math.max(pricing.nights_min, n - 1))}
                disabled={nights <= pricing.nights_min}
                className="h-11 w-11 text-lg font-bold hover:bg-muted disabled:text-muted-foreground disabled:hover:bg-transparent"
              >
                −
              </button>
              <output className="w-16 text-center font-bold tabular-nums" aria-live="polite">
                {nights}박
              </output>
              <button
                type="button"
                aria-label="1박 늘리기"
                onClick={() => setNights((n) => Math.min(pricing.nights_max, n + 1))}
                disabled={nights >= pricing.nights_max}
                className="h-11 w-11 text-lg font-bold hover:bg-muted disabled:text-muted-foreground disabled:hover:bg-transparent"
              >
                +
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {pricing.nights_min}~{pricing.nights_max}박
            </p>
          </div>

          {/* 저녁 */}
          <fieldset>
            <legend className="text-sm font-bold">별 식당 저녁</legend>
            <div className="mt-3 grid gap-2">
              {dinners.map((d) => {
                const on = picked.includes(d.slug);
                const per = pricing.dinner_per_person[String(d.stars) as "1" | "2" | "3"];
                return (
                  <label
                    key={d.slug}
                    className={`flex cursor-pointer items-center justify-between gap-3 border px-4 py-3 text-sm ${
                      on ? "border-foreground" : "border-input text-muted-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggle(d.slug)}
                        disabled={on && picked.length === 1}
                        className="accent-[#d0102b]"
                      />
                      <span className={on ? "font-bold" : ""}>{d.name}</span>
                      <span className="text-brand">{starsText(d.stars)}</span>
                    </span>
                    <span className="tabular-nums">
                      {g}인 {euro(per * g)}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">저녁은 최소 1곳. 가격은 식당의 별 등급으로 정해집니다.</p>
          </fieldset>
        </div>

        {/* 결과 */}
        <div className="flex flex-col bg-muted p-6">
          <p className="text-sm font-bold text-muted-foreground">
            예상 금액 · {g}인 기준 <span className="ml-1 border border-foreground px-1.5 text-[11px] text-foreground">예시</span>
          </p>
          <p className="mt-2 text-5xl font-bold tracking-tight tabular-nums" aria-live="polite">
            {euro(q.total)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            숙소 {euro(q.stay)} + 저녁 {euro(q.dining)}
          </p>
          <table className="mt-6 w-full text-sm">
            <tbody>
              {q.lines.map((l) => (
                <tr key={l.label} className="border-b border-border">
                  <td className="py-2.5 pr-4">{l.label}</td>
                  <td className="py-2.5 text-right font-bold tabular-nums">{euro(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {stay !== defaultStay && (
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              숙소 위치는 추천 조합 기준입니다. 숙소 유형을 바꾸면 같은 동네의 다른 숙소로 안내해 드립니다.
            </p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            예시 가격입니다. 실제 가격은 날짜와 숙소, 식당 메뉴에 따라 달라집니다. 사전 신청과 출시 초기에는 여행자에게 받는 별도 수수료가
            없습니다.
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
            <Link
              href={applyHref}
              className="inline-flex h-11 items-center bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-foreground"
            >
              이 조합으로 사전 신청 →
            </Link>
            {!isDefault && (
              <button
                type="button"
                onClick={() => {
                  setStay(defaultStay);
                  setNights(defaultNights);
                  setPicked(dinners.map((d) => d.slug));
                }}
                className="text-sm font-bold underline underline-offset-4 hover:text-brand"
              >
                추천 조합으로 되돌리기
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
