"use client";

// 찜 목록: 이 기기(localStorage)에 저장된 식당·패키지
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { PackageCard } from "@/components/packages/package-card";
import { type CardRestaurant, RestaurantCard } from "@/components/restaurants/restaurant-card";
import type { PackageCardData } from "@/lib/packages";
import { type SavedKind, clearSaved, useSaved } from "@/lib/saved";

const noop = () => () => {};
/** 첫 화면(서버 렌더)에서는 false, 브라우저에서 저장소를 읽은 뒤 true */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

const listClass = "grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3";

export function SavedList({
  restaurants,
  packages,
  packagesSample,
}: {
  restaurants: CardRestaurant[];
  packages: PackageCardData[];
  packagesSample: boolean;
}) {
  const hydrated = useHydrated();
  const saved = useSaved();
  // 찜한 순서대로, 데이터에 없는 항목(지워진 식당·패키지)은 건너뜀
  const rs = saved.restaurants.map((s) => restaurants.find((r) => r.slug === s)).filter((r): r is CardRestaurant => !!r);
  const ps = saved.packages.map((s) => packages.find((p) => p.slug === s)).filter((p): p is PackageCardData => !!p);

  if (!hydrated) {
    return <p className="py-16 text-muted-foreground">찜한 목록을 불러오는 중입니다…</p>;
  }

  const clear = (kind: SavedKind, label: string) => {
    if (window.confirm(`찜한 ${label}을 모두 지울까요?`)) clearSaved(kind);
  };

  if (!rs.length && !ps.length) {
    return (
      <div className="border border-dashed border-input p-8 md:p-12">
        <p className="text-xl font-bold">아직 찜한 곳이 없습니다</p>
        <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
          식당이나 패키지 카드의 ☆를 누르면 여기에 모입니다. 가고 싶은 곳을 모아 두었다가 한 번에 사전 신청할 수 있습니다.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/restaurants" className="inline-flex h-11 items-center bg-foreground px-5 text-sm font-bold text-background hover:bg-brand">
            식당 찾기 →
          </Link>
          <Link href="/packages" className="inline-flex h-11 items-center border border-border px-5 text-sm font-bold hover:border-foreground">
            패키지 보기 →
          </Link>
        </div>
      </div>
    );
  }

  const applyHref = `/apply?${new URLSearchParams({
    ...(rs.length ? { restaurant: rs.slice(0, 3).map((r) => r.slug).join(",") } : {}),
    ...(ps.length ? { package: ps[0].slug } : {}),
  })}`;

  return (
    <div className="grid gap-16">
      {/* 사전 신청으로 이어 가기 */}
      <div className="flex flex-col gap-4 bg-foreground p-6 text-background md:flex-row md:items-center md:justify-between md:p-8">
        <div>
          <p className="text-lg font-bold">찜한 곳으로 사전 신청하기</p>
          <p className="mt-1 text-sm text-background/70">
            {rs.length > 3 ? "찜한 식당 중 먼저 고른 3곳" : "찜한 식당"}
            {ps.length ? "과 패키지" : ""}가 양식에 미리 채워집니다. 출시 전 사전 신청 단계입니다. 결제는 없습니다.
          </p>
        </div>
        <Link
          href={applyHref}
          className="inline-flex h-11 shrink-0 items-center justify-center bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-background hover:text-foreground"
        >
          사전 신청하기 →
        </Link>
      </div>

      <section aria-labelledby="saved-restaurants">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="saved-restaurants" className="text-2xl font-bold tracking-tight">
            식당 <span className="tabular-nums text-muted-foreground">{rs.length}</span>
          </h2>
          {rs.length > 0 && (
            <button type="button" onClick={() => clear("restaurants", "식당")} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              모두 지우기
            </button>
          )}
        </div>
        {rs.length ? (
          <ul className={`mt-6 ${listClass}`}>
            {rs.map((r) => (
              <li key={r.slug}>
                <RestaurantCard r={r} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            찜한 식당이 없습니다.{" "}
            <Link href="/restaurants" className="font-bold text-foreground underline underline-offset-4 hover:text-brand">
              식당 찾기
            </Link>
          </p>
        )}
      </section>

      <section aria-labelledby="saved-packages">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="saved-packages" className="text-2xl font-bold tracking-tight">
            패키지 <span className="tabular-nums text-muted-foreground">{ps.length}</span>
          </h2>
          {ps.length > 0 && (
            <button type="button" onClick={() => clear("packages", "패키지")} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              모두 지우기
            </button>
          )}
        </div>
        {ps.length ? (
          <ul className={`mt-6 ${listClass}`}>
            {ps.map((p) => (
              <li key={p.slug}>
                <PackageCard p={p} sample={packagesSample} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">
            찜한 패키지가 없습니다.{" "}
            <Link href="/packages" className="font-bold text-foreground underline underline-offset-4 hover:text-brand">
              패키지 보기
            </Link>
          </p>
        )}
      </section>
    </div>
  );
}
