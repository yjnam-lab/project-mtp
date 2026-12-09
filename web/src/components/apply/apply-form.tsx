"use client";

// 사전 신청 양식. 전송은 lib/submit.ts 한 곳에서(지금은 꺼져 있어 저장·전송하지 않음)
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { arrKo, starsText } from "@/lib/labels";
import { type Pricing, type StayOptionId, euro, quote } from "@/lib/pricing";
import { type Searchable, matchQuery } from "@/lib/search";
import { SUBMIT_ENABLED, isEmail, submitForm } from "@/lib/submit";
import { track } from "@/lib/track";

export type ApplyRestaurant = Searchable & { slug: string; stars: number };
export type ApplyPackage = { slug: string; title: string };
export type ApplyOptions = { restaurants: ApplyRestaurant[]; packages: ApplyPackage[]; pricing: Pricing };
/** 패키지 "직접 고르기"에서 넘어온 조합 */
export type ApplyCombo = { stay: StayOptionId; nights: number };

export const MAX_RESTAURANTS = 3;
/** 완료 화면으로 넘기는 요약(이 탭의 sessionStorage) */
export const LAST_APPLY_KEY = "paris-etoile.apply.last";
export type ApplySummary = {
  restaurants: string[];
  package: string | null;
  month: string | null;
  party: string | null;
  /** "5성 호텔 2박 · 저녁 2회 · 예상 €3,200(예시)" */
  combo?: string | null;
  email: string;
  stored: boolean;
};

const MONTHS = [
  ...Array.from({ length: 12 }, (_, i) => ({ value: `2027-${String(i + 1).padStart(2, "0")}`, label: `2027년 ${i + 1}월` })),
  { value: "unknown", label: "아직 모름" },
];
const PARTY = [
  { value: "1", label: "1명" },
  { value: "2", label: "2명" },
  { value: "3-4", label: "3~4명" },
  { value: "5+", label: "5명 이상" },
];

/** 주소의 ?restaurant=a,b&package=x(&stay=hotel5&nights=2) 를 읽어 미리 채운다 */
export function ApplyFormFromUrl({ options }: { options: ApplyOptions }) {
  const sp = useSearchParams();
  const known = new Set(options.restaurants.map((r) => r.slug));
  const rs = (sp.get("restaurant") ?? "")
    .split(",")
    .filter((s) => known.has(s))
    .filter((s, i, a) => a.indexOf(s) === i)
    .slice(0, MAX_RESTAURANTS);
  const pk = sp.get("package");
  const pkg = options.packages.some((p) => p.slug === pk) ? pk : null;
  const st = sp.get("stay");
  const n = Number(sp.get("nights"));
  const pr = options.pricing;
  const combo: ApplyCombo | null =
    pkg && pr.stays.some((o) => o.id === st) && Number.isInteger(n) && n >= pr.nights_min && n <= pr.nights_max
      ? { stay: st as StayOptionId, nights: n }
      : null;
  // 주소가 바뀌면 양식을 새로 시작
  return (
    <ApplyForm
      key={`${rs.join(",")}|${pkg}|${combo?.stay}|${combo?.nights}`}
      options={options}
      initial={{ restaurants: rs, package: pkg, combo }}
    />
  );
}

type Errors = Partial<Record<"email" | "consent", string>>;

export function ApplyForm({
  options,
  initial = { restaurants: [], package: null, combo: null },
}: {
  options: ApplyOptions;
  initial?: { restaurants: string[]; package: string | null; combo: ApplyCombo | null };
}) {
  const router = useRouter();
  const id = useId();
  const [restaurants, setRestaurants] = useState<string[]>(initial.restaurants);
  const [pkg, setPkg] = useState<string>(initial.package ?? "");
  const [combo, setCombo] = useState<ApplyCombo | null>(initial.combo);
  const [month, setMonth] = useState("");
  const [party, setParty] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const bySlug = useMemo(() => new Map(options.restaurants.map((r) => [r.slug, r])), [options.restaurants]);
  // 고른 조합 요약: 숙소·박 수는 패키지에서, 저녁은 지금 고른 식당 기준
  const comboText = (() => {
    if (!combo) return null;
    const dinners = restaurants.flatMap((s) => {
      const r = bySlug.get(s);
      return r ? [{ name: r.name, stars: r.stars }] : [];
    });
    const q = quote(options.pricing, { stay: combo.stay, nights: combo.nights, dinners });
    const stayLabel = options.pricing.stays.find((o) => o.id === combo.stay)?.label ?? "";
    const dinnerText = dinners.length ? `저녁 ${dinners.length}회` : "저녁 미포함";
    return `${stayLabel} ${combo.nights}박 · ${dinnerText} · 예상 ${euro(q.total)}(예시)`;
  })();

  const validate = (): Errors => {
    const e: Errors = {};
    if (!email.trim()) e.email = "이메일 주소를 입력해 주세요.";
    else if (!isEmail(email)) e.email = "이메일 주소를 다시 확인해 주세요.";
    if (!consent) e.consent = "동의해 주셔야 신청할 수 있습니다.";
    return e;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (e.email) return emailRef.current?.focus();
    if (e.consent) return consentRef.current?.focus();
    setSending(true);
    setSendError(null);
    const res = await submitForm("apply", {
      restaurants,
      package: pkg || null,
      month: month || null,
      party: party || null,
      combo,
      email: email.trim(),
    });
    setSending(false);
    if (!res.ok) {
      setSendError(res.error);
      return;
    }
    track("apply_submit", { restaurants: restaurants.length, package: pkg ? 1 : 0 });
    const summary: ApplySummary = {
      restaurants: restaurants.map((s) => bySlug.get(s)?.name ?? s),
      package: options.packages.find((p) => p.slug === pkg)?.title ?? null,
      month: MONTHS.find((m) => m.value === month)?.label ?? null,
      party: PARTY.find((p) => p.value === party)?.label ?? null,
      combo: comboText,
      email: email.trim(),
      stored: res.stored,
    };
    try {
      window.sessionStorage.setItem(LAST_APPLY_KEY, JSON.stringify(summary));
    } catch {
      // 저장소를 못 쓰면 완료 화면은 요약 없이 보인다
    }
    router.push("/apply/done");
  };

  const label = "block text-sm font-bold";
  const field = "mt-2 h-12 w-full border border-input bg-background px-3 text-base outline-none focus:border-foreground";

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      {/* 식당 */}
      <RestaurantPicker
        items={options.restaurants}
        selected={restaurants}
        bySlug={bySlug}
        onAdd={(s) => setRestaurants((cur) => (cur.length >= MAX_RESTAURANTS || cur.includes(s) ? cur : [...cur, s]))}
        onRemove={(s) => setRestaurants((cur) => cur.filter((x) => x !== s))}
      />

      {/* 패키지 */}
      {options.packages.length > 0 && (
        <div>
          <label htmlFor={`${id}-pkg`} className={label}>
            관심 패키지 <span className="font-normal text-muted-foreground">(선택)</span>
          </label>
          <select
            id={`${id}-pkg`}
            value={pkg}
            onChange={(e) => {
              setPkg(e.target.value);
              setCombo(null); // 패키지를 바꾸면 넘어온 조합은 지운다
            }}
            className={field}
          >
            <option value="">고르지 않음</option>
            {options.packages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
          {comboText && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border border-foreground bg-muted px-4 py-3 text-sm">
              <p>
                <span className="font-bold">선택한 조합:</span> {comboText}
              </p>
              <button type="button" onClick={() => setCombo(null)} className="font-bold underline underline-offset-4 hover:text-brand">
                지우기
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-8 sm:grid-cols-2">
        {/* 여행 시기 */}
        <div>
          <label htmlFor={`${id}-month`} className={label}>
            여행 시기 <span className="font-normal text-muted-foreground">(선택)</span>
          </label>
          <select id={`${id}-month`} value={month} onChange={(e) => setMonth(e.target.value)} className={field}>
            <option value="">고르지 않음</option>
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* 인원 */}
        <fieldset>
          <legend className={label}>
            인원 <span className="font-normal text-muted-foreground">(선택)</span>
          </legend>
          <div className="mt-2 grid grid-cols-4 gap-px border border-input bg-input">
            {PARTY.map((p) => (
              <label
                key={p.value}
                className={`flex h-[46px] cursor-pointer items-center justify-center text-sm font-bold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-foreground ${party === p.value ? "bg-foreground text-background" : "bg-background hover:bg-muted"}`}
              >
                <input
                  type="radio"
                  name={`${id}-party`}
                  value={p.value}
                  checked={party === p.value}
                  onChange={() => setParty(p.value)}
                  onClick={() => party === p.value && setParty("")}
                  className="sr-only"
                />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* 이메일 */}
      <div>
        <label htmlFor={`${id}-email`} className={label}>
          이메일 <span className="text-brand">(필수)</span>
        </label>
        <input
          ref={emailRef}
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => errors.email && setErrors((x) => ({ ...x, email: validate().email }))}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${id}-email-err` : `${id}-email-help`}
          placeholder="name@example.com"
          className={`${field} ${errors.email ? "border-brand" : ""}`}
        />
        {errors.email ? (
          <p id={`${id}-email-err`} className="mt-2 text-sm font-bold text-brand">
            {errors.email}
          </p>
        ) : (
          <p id={`${id}-email-help`} className="mt-2 text-sm text-muted-foreground">
            출시 안내에만 씁니다.
          </p>
        )}
      </div>

      {/* 동의 */}
      <div>
        <label className="flex cursor-pointer gap-3 leading-relaxed">
          <input
            ref={consentRef}
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (e.target.checked) setErrors((x) => ({ ...x, consent: undefined }));
            }}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${id}-consent-err` : undefined}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-foreground)]"
          />
          <span className="text-sm">
            <span className="font-bold text-brand">(필수)</span> 만 14세 이상이며, 출시 안내를 위해 이메일과 신청 내용을 수집·이용하는 데
            동의합니다.{" "}
            <Link href="/privacy" target="_blank" className="font-bold underline underline-offset-4 hover:text-brand">
              개인정보 처리방침 보기 ↗
            </Link>
          </span>
        </label>
        {errors.consent && (
          <p id={`${id}-consent-err`} className="mt-2 text-sm font-bold text-brand">
            {errors.consent}
          </p>
        )}
      </div>

      <div className="border-t border-border pt-8">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex h-14 w-full items-center justify-center bg-brand px-8 text-lg font-bold text-brand-foreground hover:bg-foreground disabled:opacity-60 sm:w-auto"
        >
          {sending ? "보내는 중…" : "사전 신청하기"}
        </button>
        {sendError && <p className="mt-3 text-sm font-bold text-brand">{sendError}</p>}
        <p className="mt-4 text-sm text-muted-foreground">출시 전 사전 신청 단계입니다. 결제는 없습니다.</p>
        <p className="mt-1 text-sm text-muted-foreground">사전 신청과 출시 초기에는 여행자에게 받는 별도 수수료가 없습니다.</p>
        {!SUBMIT_ENABLED && (
          <p className="mt-1 text-sm text-muted-foreground">지금은 시연 단계라 입력하신 정보는 저장되거나 전송되지 않습니다.</p>
        )}
      </div>
    </form>
  );
}

/** 식당 고르기(최대 3곳): 이름·요리·구로 찾아서 추가 */
function RestaurantPicker({
  items,
  selected,
  bySlug,
  onAdd,
  onRemove,
}: {
  items: ApplyRestaurant[];
  selected: string[];
  bySlug: Map<string, ApplyRestaurant>;
  onAdd: (slug: string) => void;
  onRemove: (slug: string) => void;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const full = selected.length >= MAX_RESTAURANTS;
  const results = useMemo(
    () => (q.trim() ? items.filter((r) => !selected.includes(r.slug) && matchQuery(r, q)).slice(0, 6) : []),
    [q, items, selected],
  );
  const pick = (slug: string) => {
    onAdd(slug);
    setQ("");
    setActive(0);
  };

  return (
    <div>
      <label htmlFor={`${id}-q`} className="block text-sm font-bold">
        가고 싶은 식당 <span className="font-normal text-muted-foreground">(선택, 최대 {MAX_RESTAURANTS}곳)</span>
      </label>
      {selected.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="고른 식당">
          {selected.map((s) => {
            const r = bySlug.get(s);
            if (!r) return null;
            return (
              <li key={s} className="inline-flex h-10 items-center gap-2 border border-foreground pl-3 text-sm font-bold">
                <span className="text-brand">{starsText(r.stars)}</span>
                {r.name}
                <button
                  type="button"
                  onClick={() => onRemove(s)}
                  aria-label={`${r.name} 빼기`}
                  className="inline-flex h-full w-9 items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="relative">
        <input
          id={`${id}-q`}
          type="text"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={results.length ? `${id}-o${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          disabled={full}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (!results.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => (a + 1) % results.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => (a - 1 + results.length) % results.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              pick(results[active].slug);
            } else if (e.key === "Escape") {
              setQ("");
            }
          }}
          placeholder={full ? `${MAX_RESTAURANTS}곳을 모두 골랐습니다` : "식당 이름, 요리, 구로 찾기 (예: Kei, 일식, 8구)"}
          className="mt-2 h-12 w-full border border-input bg-background px-3 text-base outline-none focus:border-foreground disabled:bg-muted"
        />
        {results.length > 0 && (
          <ul id={`${id}-list`} role="listbox" className="absolute top-full right-0 left-0 z-20 border border-t-0 border-foreground bg-background">
            {results.map((r, i) => (
              <li
                key={r.slug}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(r.slug)}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-baseline justify-between gap-4 px-3 py-2.5 ${i === active ? "bg-muted" : ""}`}
              >
                <span className="font-bold">
                  {r.name} <span className="text-sm text-brand">{starsText(r.stars)}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{arrKo(r.arr)}</span>
              </li>
            ))}
          </ul>
        )}
        {q.trim() && !results.length && (
          <p className="mt-2 text-sm text-muted-foreground">“{q.trim()}”에 맞는 별 식당이 없습니다.</p>
        )}
      </div>
    </div>
  );
}
