"use client";

// 식당 찾기: 검색어 + 별 등급 + 요리 + 구 필터, 정렬, 목록과 지도. 필터는 주소(?q=&stars=&cuisine=&arr=&sort=)에 남긴다
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { type CardRestaurant, RestaurantCard } from "@/components/restaurants/restaurant-card";
import { RestaurantsMap } from "@/components/restaurants/restaurants-map";
import { arrKo, cuisineKo } from "@/lib/labels";
import { matchQuery } from "@/lib/search";
import { track } from "@/lib/track";

export type FinderRestaurant = CardRestaurant & { lng: number; lat: number };

export type Filters = { q: string; stars: number[]; cuisine: string; arr: number; sort: Sort };
type Sort = "stars" | "hotels" | "name";

const SORTS: { id: Sort; label: string }[] = [
  { id: "stars", label: "별 많은 순" },
  { id: "hotels", label: "주변 호텔 많은 순" },
  { id: "name", label: "이름 순" },
];

export const EMPTY_FILTERS: Filters = { q: "", stars: [], cuisine: "", arr: 0, sort: "stars" };

export function parseFilters(p: URLSearchParams): Filters {
  const stars = (p.get("stars") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => n >= 1 && n <= 3);
  const arr = Number(p.get("arr") ?? 0);
  const sort = SORTS.some((s) => s.id === p.get("sort")) ? (p.get("sort") as Sort) : "stars";
  return { q: p.get("q") ?? "", stars, cuisine: p.get("cuisine") ?? "", arr: arr >= 1 && arr <= 20 ? arr : 0, sort };
}

function toQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.stars.length) p.set("stars", [...f.stars].sort((a, b) => b - a).join(","));
  if (f.cuisine) p.set("cuisine", f.cuisine);
  if (f.arr) p.set("arr", String(f.arr));
  if (f.sort !== "stars") p.set("sort", f.sort);
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** 주소창 필터를 읽는 부분(Suspense 안에서만 쓴다) */
export function FinderFromUrl({ data }: { data: FinderRestaurant[] }) {
  const params = useSearchParams();
  const key = params.toString();
  return <RestaurantFinder key={key} data={data} initial={parseFilters(params)} />;
}

const selectCls =
  "h-11 w-full appearance-none border border-input bg-background bg-[length:10px] bg-[right_14px_center] bg-no-repeat px-3 pr-9 text-sm font-bold focus:border-foreground focus:outline-none";
const chevron =
  "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 6%22><path d=%22M1 1l4 4 4-4%22 fill=%22none%22 stroke=%22%23111%22 stroke-width=%221.5%22/></svg>')]";

export function RestaurantFinder({ data, initial = EMPTY_FILTERS }: { data: FinderRestaurant[]; initial?: Filters }) {
  const router = useRouter();
  const pathname = usePathname();
  const [f, setF] = useState<Filters>(initial);
  const [qDraft, setQDraft] = useState(initial.q);
  const [hover, setHover] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");

  const apply = (next: Filters) => {
    setF(next);
    router.replace(`${pathname}${toQuery(next)}`, { scroll: false });
  };

  const cuisines = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of data) m.set(r.cuisine, (m.get(r.cuisine) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [data]);
  const arrs = useMemo(() => {
    const m = new Map<number, { n: number; name: string }>();
    for (const r of data) m.set(r.arr, { n: (m.get(r.arr)?.n ?? 0) + 1, name: r.district });
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [data]);
  const starCount = (s: number) => data.filter((r) => r.stars === s).length;

  const list = useMemo(() => {
    const out = data.filter(
      (r) =>
        (!f.stars.length || f.stars.includes(r.stars)) &&
        (!f.cuisine || r.cuisine === f.cuisine) &&
        (!f.arr || r.arr === f.arr) &&
        matchQuery(r, f.q),
    );
    if (f.sort === "hotels") out.sort((a, b) => b.hotels - a.hotels || b.stars - a.stars);
    else if (f.sort === "name") out.sort((a, b) => a.name.localeCompare(b.name, "fr"));
    else out.sort((a, b) => b.stars - a.stars || b.hotels - a.hotels);
    return out;
  }, [data, f]);

  const filtered = f.q || f.stars.length || f.cuisine || f.arr;
  const toggleStar = (s: number) =>
    apply({ ...f, stars: f.stars.includes(s) ? f.stars.filter((x) => x !== s) : [...f.stars, s] });
  const open = (slug: string) => {
    track("restaurant_select", { slug, from: "map" });
    router.push(`/restaurants/${slug}`);
  };

  return (
    <div>
      {/* 필터 */}
      <div className="grid gap-4 border-b border-border pb-6">
        <form
          role="search"
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            apply({ ...f, q: qDraft });
          }}
        >
          <label htmlFor="finder-q" className="sr-only">
            식당 이름, 요리, 동네로 찾기
          </label>
          <input
            id="finder-q"
            type="search"
            value={qDraft}
            onChange={(e) => {
              setQDraft(e.target.value);
              if (!e.target.value) apply({ ...f, q: "" });
            }}
            placeholder="식당 이름, 요리, 동네 (예: 일식, 8구)"
            className="h-12 min-w-0 flex-1 border border-foreground bg-background px-4 text-base focus:outline-none focus:ring-2 focus:ring-foreground"
          />
          <button type="submit" className="h-12 shrink-0 bg-foreground px-6 font-bold text-background hover:bg-brand">
            찾기
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="별 등급">
          <button
            type="button"
            onClick={() => apply({ ...f, stars: [] })}
            aria-pressed={!f.stars.length}
            className="h-10 border border-input px-4 text-sm font-bold aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
          >
            전체 {data.length}
          </button>
          {[3, 2, 1].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleStar(s)}
              aria-pressed={f.stars.includes(s)}
              className="h-10 border border-input px-4 text-sm font-bold aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              <span className="text-brand">{"★".repeat(s)}</span> {starCount(s)}곳
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:max-w-3xl">
          <div>
            <label htmlFor="finder-cuisine" className="mb-1 block text-xs font-bold text-muted-foreground">
              요리
            </label>
            <select
              id="finder-cuisine"
              value={f.cuisine}
              onChange={(e) => apply({ ...f, cuisine: e.target.value })}
              className={`${selectCls} ${chevron}`}
            >
              <option value="">전체</option>
              {cuisines.map(([c, n]) => (
                <option key={c} value={c}>
                  {cuisineKo(c)} ({n})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="finder-arr" className="mb-1 block text-xs font-bold text-muted-foreground">
              구
            </label>
            <select
              id="finder-arr"
              value={f.arr || ""}
              onChange={(e) => apply({ ...f, arr: Number(e.target.value) || 0 })}
              className={`${selectCls} ${chevron}`}
            >
              <option value="">전체</option>
              {arrs.map(([a, { n, name }]) => (
                <option key={a} value={a}>
                  {arrKo(a)} {name} ({n})
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="finder-sort" className="mb-1 block text-xs font-bold text-muted-foreground">
              정렬
            </label>
            <select
              id="finder-sort"
              value={f.sort}
              onChange={(e) => apply({ ...f, sort: e.target.value as Sort })}
              className={`${selectCls} ${chevron}`}
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 결과 수 + 휴대폰 보기 전환 */}
      <div className="flex items-center justify-between gap-4 py-4">
        <p className="text-sm" aria-live="polite">
          <b className="tabular-nums">{list.length}</b>곳
          {filtered ? (
            <button
              type="button"
              onClick={() => {
                setQDraft("");
                apply(EMPTY_FILTERS);
              }}
              className="ml-3 font-bold text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              조건 지우기
            </button>
          ) : null}
        </p>
        <div className="flex lg:hidden" role="group" aria-label="보기 방식">
          {(["list", "map"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className="h-10 border border-input px-4 text-sm font-bold aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {v === "list" ? "목록" : "지도"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {/* 목록 */}
        <div className={view === "map" ? "hidden lg:block" : ""}>
          {list.length ? (
            <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
              {list.map((r) => (
                <li key={r.slug}>
                  <RestaurantCard r={r} onHover={setHover} active={hover === r.slug} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="border border-border p-10 text-center">
              <p className="text-lg font-bold">조건에 맞는 별 식당이 없습니다</p>
              <p className="mt-2 text-sm text-muted-foreground">
                검색어를 줄이거나 다른 조건으로 찾아보세요. 예: &ldquo;일식&rdquo;, &ldquo;8구&rdquo;, &ldquo;프랑스 요리&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setQDraft("");
                  apply(EMPTY_FILTERS);
                }}
                className="mt-6 inline-flex h-11 items-center bg-foreground px-6 font-bold text-background hover:bg-brand"
              >
                전체 {data.length}곳 보기
              </button>
            </div>
          )}
        </div>

        {/* 지도 */}
        <div className={view === "list" ? "hidden lg:block" : ""}>
          <div className="h-[70vh] min-h-[420px] lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)] lg:max-h-[760px]">
            <RestaurantsMap items={list} active={hover} onOpen={open} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            점을 누르면 식당 이름이 보입니다. 지도: OpenFreeMap © OpenMapTiles, © OpenStreetMap contributors
          </p>
        </div>
      </div>
    </div>
  );
}
