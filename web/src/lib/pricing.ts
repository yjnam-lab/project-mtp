// 패키지 가격(다이내믹 프라이싱 데모). 기준값은 public/data/packages.json → pricing 한 곳(모두 예시, 2인 기준).
// 서버(추천 조합 가격)와 브라우저(직접 고르기)에서 같이 쓰는 순수 함수만 둔다
export type StayOptionId = "airbnb" | "hotel4" | "hotel5";

export type Pricing = {
  guests: number;
  nights_min: number;
  nights_max: number;
  stays: { id: StayOptionId; label: string; nightly: number; note?: string }[];
  /** 별 등급별 저녁 1인 가격 */
  dinner_per_person: Record<"1" | "2" | "3", number>;
  /** 등급별 근거 메모(예: 평균값) */
  dinner_note?: Partial<Record<"1" | "2" | "3", string>>;
};

export type PriceLine = { label: string; amount: number; kind: "stay" | "dinner" };

export type Quote = { lines: PriceLine[]; stay: number; dining: number; total: number };

/** 1박·1인 가격처럼 소수가 있을 수 있는 금액: €251.5 */
export function euro(v: number): string {
  return `€${v.toLocaleString("en-US", { maximumFractionDigits: 1 })}`;
}

export function stayOptionFor(stay: { type: "hotel" | "airbnb"; stars: number | null } | undefined): StayOptionId {
  if (!stay || stay.type === "airbnb") return "airbnb";
  return stay.stars === 5 ? "hotel5" : "hotel4";
}

export function quote(
  pricing: Pricing,
  choice: { stay: StayOptionId; nights: number; dinners: { name: string; stars: number }[] },
): Quote {
  const g = pricing.guests;
  const opt = pricing.stays.find((s) => s.id === choice.stay) ?? pricing.stays[0];
  const stay = opt.nightly * choice.nights;
  const lines: PriceLine[] = [
    {
      label: `${opt.label} ${choice.nights}박 (1박 ${euro(opt.nightly)}${opt.note ? `, ${opt.note}` : ""})`,
      amount: stay,
      kind: "stay",
    },
  ];
  let dining = 0;
  for (const d of choice.dinners) {
    const key = String(d.stars) as "1" | "2" | "3";
    const per = pricing.dinner_per_person[key];
    const note = pricing.dinner_note?.[key];
    dining += per * g;
    lines.push({ label: `${d.name} 저녁 ${g}인 (1인 ${euro(per)}${note ? `, ${note}` : ""})`, amount: per * g, kind: "dinner" });
  }
  return { lines, stay, dining, total: stay + dining };
}
