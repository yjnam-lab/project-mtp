// 화면 숫자 표기

/** 0.4176 → "41.8%", sign이면 "+41.8%" */
export function formatPct(ratio: number, { digits = 1, sign = false } = {}): string {
  const s = `${(ratio * 100).toFixed(digits)}%`;
  return sign && ratio > 0 ? `+${s}` : s;
}

/** 31974 → "€31,974" */
export function formatEuro(value: number): string {
  return `€${Math.round(value).toLocaleString("en-US")}`;
}

/** 35058 → "35,058" */
export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

/** 1549859 → "€1.55M", 150235 → "€150k", 98.3 → "€98.3" (소수 한 자리까지) */
export function formatEuroShort(value: number): string {
  const sign = value < 0 ? "−" : "";
  const v = Math.abs(value);
  // 유효숫자 3자리: €1.55M, €15.5M, €155M (끝의 0은 지움: €1.5M)
  if (v >= 1_000_000) {
    const m = v / 1_000_000;
    const d = m >= 100 ? 0 : m >= 10 ? 1 : 2;
    return `${sign}€${Number(m.toFixed(d))}M`;
  }
  if (v >= 10_000) return `${sign}€${Math.round(v / 1000)}k`;
  if (Number.isInteger(v)) return `${sign}€${v.toLocaleString("en-US")}`;
  return `${sign}€${v.toLocaleString("en-US", { maximumFractionDigits: 1 })}`;
}
