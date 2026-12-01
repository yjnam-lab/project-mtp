"use client";

// 찜 버튼(식당·패키지 공용). 이 기기에만 저장된다.
import { type SavedKind, toggleSaved, useSaved } from "@/lib/saved";

export function SaveButton({
  kind,
  id,
  name,
  variant = "icon",
  tone = "light",
}: {
  kind: SavedKind;
  id: string;
  /** 화면 읽기 프로그램용 이름 */
  name: string;
  /** icon: 카드 모서리의 작은 정사각형, label: 글자가 있는 버튼 */
  variant?: "icon" | "label";
  /** dark: 검은 머리말 위 */
  tone?: "light" | "dark";
}) {
  const saved = useSaved()[kind].includes(id);
  const label = saved ? `${name} 찜 해제` : `${name} 찜하기`;

  const icon = (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.8l2.75 6.1 6.65.6-5.03 4.4 1.5 6.5L12 17l-5.87 3.4 1.5-6.5L2.6 9.5l6.65-.6z"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="miter"
      />
    </svg>
  );

  if (variant === "label") {
    const base =
      tone === "dark"
        ? "border-background/40 hover:border-background"
        : "border-border hover:border-foreground";
    return (
      <button
        type="button"
        aria-pressed={saved}
        aria-label={label}
        onClick={() => toggleSaved(kind, id)}
        className={`inline-flex h-11 items-center gap-2 border px-5 text-sm font-bold ${base} ${saved ? "text-brand" : ""}`}
      >
        {icon}
        <span aria-hidden="true">{saved ? "찜함" : "찜하기"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      title={saved ? "찜 해제" : "찜하기 · 이 기기에 저장됩니다"}
      onClick={() => toggleSaved(kind, id)}
      className={`inline-flex h-11 w-11 items-center justify-center hover:text-brand ${saved ? "text-brand" : "text-muted-foreground"}`}
    >
      {icon}
    </button>
  );
}
