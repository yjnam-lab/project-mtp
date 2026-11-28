"use client";

// 홈 검색창: 식당 이름 + 요리 + 구(한글 검색어 포함). 입력하면 아래에 제안, Enter면 식당 찾기 화면으로
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { arrKo, cuisineKo, starsText } from "@/lib/labels";
import { type Searchable, matchQuery, norm, suggest } from "@/lib/search";
import { track } from "@/lib/track";

export type SearchItem = Searchable & { slug: string; stars: number };

type Option = { id: string; href: string; main: string; sub: string; kind: "restaurant" | "cuisine" | "district" | "all" };

const EXAMPLES = ["일식", "8구", "프랑스 요리", "샹젤리제"];

export function SearchBox({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const options = useMemo<Option[]>(() => {
    if (!q.trim()) return [];
    const sug = suggest(items, q).map((s, i) => ({
      id: `${id}-s${i}`,
      href: `/restaurants?q=${encodeURIComponent(s.query)}`,
      main: s.label,
      sub: `${s.kind === "district" ? "동네" : "요리"} · 별 식당 ${s.count}곳`,
      kind: s.kind,
    }));
    const qn = norm(q);
    const byName = items
      .filter((r) => norm(r.name).includes(qn))
      .slice(0, 5)
      .map((r, i) => ({
        id: `${id}-r${i}`,
        href: `/restaurants/${r.slug}`,
        main: `${r.name} ${starsText(r.stars)}`,
        sub: `${arrKo(r.arr)} ${r.district} · ${cuisineKo(r.cuisine)}`,
        kind: "restaurant" as const,
      }));
    const total = items.filter((r) => matchQuery(r, q)).length;
    const all: Option = {
      id: `${id}-all`,
      href: `/restaurants?q=${encodeURIComponent(q.trim())}`,
      main: total ? `“${q.trim()}” 결과 ${total}곳 모두 보기` : `“${q.trim()}”에 맞는 식당이 없습니다`,
      sub: total ? "식당 찾기에서 지도와 함께" : "전체 식당 보기",
      kind: "all",
    };
    if (!total) all.href = "/restaurants";
    return [...sug, ...byName, all];
  }, [q, items, id]);

  const go = (o: Option) => {
    if (o.kind === "restaurant") track("restaurant_select", { from: "search" });
    setOpen(false);
    router.push(o.href);
  };

  const listId = `${id}-list`;
  const showList = open && options.length > 0;

  return (
    <div className="relative">
      <form
        role="search"
        className="flex bg-background"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && options[active]) go(options[active]);
          else router.push(q.trim() ? `/restaurants?q=${encodeURIComponent(q.trim())}` : "/restaurants");
        }}
      >
        <label htmlFor={`${id}-q`} className="sr-only">
          식당 이름, 요리, 동네로 찾기
        </label>
        <input
          id={`${id}-q`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? options[active]?.id : undefined}
          autoComplete="off"
          value={q}
          placeholder="식당 이름, 요리, 동네로 찾기"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, options.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, -1));
            } else if (e.key === "Escape") {
              setOpen(false);
              setActive(-1);
            }
          }}
          className="h-14 min-w-0 flex-1 bg-background px-5 text-base text-foreground placeholder:text-muted-foreground focus:outline-none md:h-16 md:text-lg"
        />
        <button
          type="submit"
          className="h-14 shrink-0 bg-brand px-6 font-bold text-brand-foreground hover:bg-foreground md:h-16 md:px-8"
        >
          찾기
        </button>
      </form>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="검색 제안"
          className="absolute inset-x-0 top-full z-30 max-h-[50vh] overflow-y-auto border-t border-border bg-background text-foreground shadow-lg"
        >
          {options.map((o, i) => (
            <li
              key={o.id}
              id={o.id}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(o)}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-4 px-5 py-3 ${i === active ? "bg-muted" : ""} ${o.kind === "all" ? "border-t border-border font-bold" : ""}`}
            >
              <span className={o.kind === "restaurant" ? "font-bold" : o.kind === "all" ? "" : "font-bold"}>{o.main}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{o.sub}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70">
        <span>예:</span>
        {EXAMPLES.map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => router.push(`/restaurants?q=${encodeURIComponent(x)}`)}
            className="font-bold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand"
          >
            {x}
          </button>
        ))}
      </p>
    </div>
  );
}
