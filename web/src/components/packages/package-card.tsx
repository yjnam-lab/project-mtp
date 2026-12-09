"use client";

// 패키지 카드(목록·홈·찜·식당 상세 공용)
import Image from "next/image";
import Link from "next/link";
import { SaveButton } from "@/components/site/save-button";
import { formatEuro } from "@/lib/format";
import { arrFr, arrKo, starsText } from "@/lib/labels";
import type { PackageCardData } from "@/lib/packages";
import { track } from "@/lib/track";

/** 사진이 들어오기 전: Noir 글자 블록(큰 구 번호) */
/** 사진(packages.json의 image)이 있으면 사진 + 출처(image_credit), 없으면 글자 블록 */
export function PackageVisual({
  p,
  sample,
  className = "",
}: {
  p: Pick<PackageCardData, "arr" | "image" | "title" | "image_credit">;
  sample: boolean;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-foreground text-background ${className}`}>
      {p.image ? (
        <>
          <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
          {p.image_credit && (
            <span className="absolute right-2 bottom-2 bg-foreground/70 px-1.5 py-0.5 text-[10px] text-background">{p.image_credit}</span>
          )}
        </>
      ) : (
        <div className="flex h-full flex-col justify-between p-5" aria-hidden="true">
          <span className="block h-1 w-8 bg-brand" />
          <span className="text-6xl font-extralight tracking-tight md:text-7xl">{arrFr(p.arr)}</span>
        </div>
      )}
      {sample && (
        <span className="absolute top-3 left-3 inline-flex h-6 items-center bg-background px-2 text-xs font-bold text-foreground">
          예시 패키지
        </span>
      )}
    </div>
  );
}

export function PackageCard({ p, sample }: { p: PackageCardData; sample: boolean }) {
  return (
    <div className="relative h-full bg-background">
      <Link
        href={`/packages/${p.slug}`}
        onClick={() => track("package_click", { id: p.slug })}
        className="group flex h-full flex-col hover:bg-muted"
      >
        <PackageVisual p={p} sample={sample} className="aspect-[16/9]" />
        <div className="flex flex-1 flex-col p-5 md:p-6">
          <p className="text-sm font-bold text-muted-foreground">
            {arrKo(p.arr)} · {p.nights}박{p.stayLabel && <> · {p.stayLabel}</>}
          </p>
          <h3 className="mt-2 text-xl font-bold leading-snug group-hover:text-brand">{p.title}</h3>
          <ul className="mt-4 mb-6 grid gap-1 text-sm">
            {p.dinners.map((d) => (
              <li key={d.slug} className="flex gap-2">
                <span className="w-12 shrink-0 text-brand" aria-label={`${d.stars}스타`}>
                  {starsText(d.stars)}
                </span>
                <span>{d.name}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-end justify-between gap-4 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              {p.maxWalk !== null ? <>숙소에서 식당까지 도보 {p.maxWalk}분 안쪽</> : "식당 옆 숙소"}
            </p>
            <p className="shrink-0 text-right">
              {p.price_from !== null ? (
                <>
                  <span className="block text-xs text-muted-foreground">
                    {p.guests}인 총액{sample && " · 예시"}
                  </span>
                  <span className="text-lg font-bold tabular-nums">{formatEuro(p.price_from)}</span>
                </>
              ) : (
                <span className="text-sm font-bold text-muted-foreground">가격 미정</span>
              )}
            </p>
          </div>
        </div>
      </Link>
      <div className="absolute top-2 right-2 bg-background">
        <SaveButton kind="packages" id={p.slug} name={p.title} />
      </div>
    </div>
  );
}
