// 식당 카드(목록·홈 공용)
import Link from "next/link";
import { SaveButton } from "@/components/site/save-button";
import { arrKo, cuisineKo, starsText } from "@/lib/labels";
import type { RestaurantInfo } from "@/lib/restaurants";
import { isSupplyGap } from "@/lib/supply";

export type CardRestaurant = Pick<
  RestaurantInfo,
  "slug" | "name" | "stars" | "arr" | "district" | "cuisine" | "hotels" | "airbnb" | "others"
>;

export function RestaurantCard({
  r,
  onHover,
  active,
}: {
  r: CardRestaurant;
  onHover?: (slug: string | null) => void;
  active?: boolean;
}) {
  const gap = isSupplyGap(r);
  return (
    <div className="relative h-full">
      <Link
        href={`/restaurants/${r.slug}`}
        onMouseEnter={onHover ? () => onHover(r.slug) : undefined}
        onMouseLeave={onHover ? () => onHover(null) : undefined}
        onFocus={onHover ? () => onHover(r.slug) : undefined}
        onBlur={onHover ? () => onHover(null) : undefined}
        className={`group block h-full bg-background p-5 transition-colors hover:bg-muted md:p-6 ${active ? "bg-muted" : ""}`}
      >
        <div className="flex items-start justify-between gap-4 pr-9">
          <h3 className="text-lg font-bold leading-snug group-hover:text-brand">{r.name}</h3>
          <span className="shrink-0 text-brand" aria-label={`미쉐린 ${r.stars}스타`}>
            {starsText(r.stars)}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {arrKo(r.arr)} {r.district} · {cuisineKo(r.cuisine)}
        </p>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
          <div>
            <dt className="text-muted-foreground">4~5성 호텔</dt>
            <dd className="mt-0.5 text-base font-bold tabular-nums">{r.hotels}곳</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">주변 에어비앤비</dt>
            <dd className="mt-0.5 text-base font-bold tabular-nums">{r.airbnb ? `약 ${r.airbnb.toLocaleString("en-US")}곳` : "0곳"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">다른 별 식당</dt>
            <dd className="mt-0.5 text-base font-bold tabular-nums">{r.others}곳</dd>
          </div>
        </dl>
        {gap && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand">
            <span className="inline-block h-1.5 w-1.5 bg-brand" aria-hidden="true" />
            추천 숙소 부족
          </p>
        )}
      </Link>
      <div className="absolute top-2 right-2 md:top-3 md:right-3">
        <SaveButton kind="restaurants" id={r.slug} name={r.name} />
      </div>
    </div>
  );
}
