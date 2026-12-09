"use client";

// 24개월 차트(단일 계열): 막대(월 예약) 또는 선(누적 현금). 기준선(손익분기·조달액)을 함께 그린다.
// 월 띠 전체가 hover 영역, 툴팁은 HTML. 레드는 기준선 하나에만
import { useState } from "react";

const BRAND = "#d0102b";
const INK = "#111111";
const GREY = "#b8b8b8";
const GRID = "#e5e5e5";
const MUTED = "#6b6b6b";

export type RefLine = { value: number; label: string; tone: "brand" | "ink" };

export function MonthChart({
  values,
  kind,
  refs = [],
  unit,
  ariaLabel,
  tip,
}: {
  values: number[];
  kind: "bar" | "line";
  refs?: RefLine[];
  /** 축·툴팁 숫자 형식 */
  unit: "count" | "eur";
  ariaLabel: string;
  /** 툴팁 추가 줄(월 index별) */
  tip?: string[][];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 760;
  const H = 300;
  const m = { top: 20, right: 12, bottom: 30, left: 64 };
  const all = [...values, ...refs.map((r) => r.value), 0];
  const rawMax = Math.max(...all);
  const rawMin = Math.min(...all);
  const step = niceStep((rawMax - rawMin) / 4);
  // 기준선 라벨이 축 끝에 붙지 않게 위아래로 조금 여유
  const max = Math.ceil((rawMax + (rawMax > 0 ? step * 0.2 : 0)) / step) * step;
  const min = Math.floor((rawMin - (rawMin < 0 ? step * 0.2 : 0)) / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + 1e-9; t += step) ticks.push(t);
  const h = H - m.top - m.bottom;
  const w = W - m.left - m.right;
  const y = (v: number) => m.top + ((max - v) / (max - min || 1)) * h;
  const band = w / values.length;
  const cx = (i: number) => m.left + band * i + band / 2;
  const barW = Math.min(16, band * 0.6);

  const fmt = (v: number) => {
    if (unit === "count") return Math.round(v).toLocaleString("en-US");
    const a = Math.abs(v);
    const s = a >= 1_000_000 ? `€${Number((a / 1_000_000).toFixed(2))}M` : a >= 1000 ? `€${Math.round(a / 1000)}k` : `€${Math.round(a)}`;
    return v < 0 ? `−${s}` : s;
  };

  const path = values.map((v, i) => `${i ? "L" : "M"}${cx(i)},${y(v)}`).join(" ");

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="block w-full">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={W - m.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? INK : GRID} />
            <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={12} fill={MUTED} className="tabular-nums">
              {fmt(t)}
            </text>
          </g>
        ))}
        {values.map((_, i) =>
          (i + 1) % 6 === 0 || i === 0 ? (
            <text key={i} x={cx(i)} y={H - 8} textAnchor="middle" fontSize={12} fill={MUTED} className="tabular-nums">
              {i + 1}월
            </text>
          ) : null,
        )}

        {/* hover 띠 */}
        {hover !== null && <rect x={m.left + band * hover} y={m.top} width={band} height={h} fill="#f4f4f4" />}

        {kind === "bar" &&
          values.map((v, i) => (
            <rect
              key={i}
              x={cx(i) - barW / 2}
              y={Math.min(y(v), y(0))}
              width={barW}
              height={Math.abs(y(0) - y(v))}
              fill={hover === i ? "#5c5c5c" : GREY}
            />
          ))}
        {kind === "line" && (
          <>
            <path d={path} fill="none" stroke={INK} strokeWidth={2} />
            {hover !== null && <circle cx={cx(hover)} cy={y(values[hover])} r={5} fill={INK} stroke="#fff" strokeWidth={2} />}
          </>
        )}

        {refs.map((r) => (
          <g key={r.label}>
            <line
              x1={m.left}
              x2={W - m.right}
              y1={y(r.value)}
              y2={y(r.value)}
              stroke={r.tone === "brand" ? BRAND : INK}
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <text
              x={W - m.right}
              y={y(r.value) + (r.value < 0 ? 18 : -8)}
              textAnchor="end"
              fontSize={13}
              fontWeight={700}
              fill={r.tone === "brand" ? BRAND : INK}
            >
              {r.label}
            </text>
          </g>
        ))}

        {values.map((_, i) => (
          <rect
            key={i}
            x={m.left + band * i}
            y={m.top}
            width={band}
            height={h}
            fill="transparent"
            tabIndex={0}
            aria-label={`${i + 1}월 ${fmt(values[i])}`}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            className="outline-none"
          />
        ))}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-max max-w-[220px] border border-foreground bg-background px-3 py-2 text-xs leading-relaxed"
          style={{
            left: `${(cx(hover) / W) * 100}%`,
            transform: hover > values.length / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
          }}
        >
          <p className="font-bold">
            {hover + 1}월 · {fmt(values[hover])}
          </p>
          {tip?.[hover]?.map((t) => (
            <p key={t} className="text-muted-foreground">
              {t}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function niceStep(raw: number) {
  if (raw <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
