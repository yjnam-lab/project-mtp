"use client";

// 숙소 제휴 문의 양식(호텔 · 에어비앤비 호스트). 전송은 lib/submit.ts 한 곳에서(지금은 꺼져 있어 저장·전송하지 않음)
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { SUBMIT_ENABLED, isEmail, submitForm } from "@/lib/submit";

type Field = "hotel" | "name" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

export type PartnerKind = "hotel" | "host";

export function PartnerForm({ replyDays }: { replyDays: number }) {
  const id = useId();
  const [kind, setKind] = useState<PartnerKind>("hotel");
  const [listings, setListings] = useState("");
  const [arr, setArr] = useState("");
  const [hotel, setHotel] = useState("");
  const [stars, setStars] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rooms, setRooms] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [done, setDone] = useState<null | { stored: boolean }>(null);
  const hotelRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const validate = (): Errors => {
    const e: Errors = {};
    if (kind === "hotel" && !hotel.trim()) e.hotel = "호텔 이름을 입력해 주세요.";
    if (!name.trim()) e.name = kind === "hotel" ? "담당자 이름을 입력해 주세요." : "이름을 입력해 주세요.";
    if (!email.trim()) e.email = "이메일을 입력해 주세요.";
    else if (!isEmail(email)) e.email = "이메일 주소를 다시 확인해 주세요.";
    if (!consent) e.consent = "동의해 주셔야 문의를 보낼 수 있습니다.";
    return e;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = (["hotel", "name", "email", "consent"] as Field[]).find((k) => e[k]);
    if (first) return { hotel: hotelRef, name: nameRef, email: emailRef, consent: consentRef }[first].current?.focus();
    setSending(true);
    setSendError(null);
    const num = (v: string) => (v && Number.isFinite(Number(v)) ? Number(v) : null);
    const res = await submitForm(
      "partner",
      kind === "hotel"
        ? { kind, hotel: hotel.trim(), stars: stars || null, name: name.trim(), email: email.trim(), rooms: num(rooms), message: message.trim() }
        : { kind, name: name.trim(), email: email.trim(), listings: num(listings), arr: num(arr), message: message.trim() },
    );
    setSending(false);
    if (!res.ok) return setSendError(res.error);
    setDone({ stored: res.stored });
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  if (done) {
    return (
      <div ref={doneRef} tabIndex={-1} className="bg-foreground p-8 text-background outline-none md:p-10">
        <p className="text-5xl font-extralight tracking-tight">Merci.</p>
        <p className="mt-6 text-2xl font-bold">문의를 받았습니다.</p>
        <p className="mt-3 leading-relaxed text-background/70">
          {done.stored
            ? `영업일 기준 ${replyDays}일 안에 회신드리겠습니다.`
            : "제휴 문의 흐름을 확인하셨습니다. 지금은 시연 단계라 입력하신 정보는 저장되지 않았고, 회신도 발송되지 않습니다."}
        </p>
        <Link href="/restaurants" className="mt-8 inline-block font-bold underline underline-offset-4 hover:text-brand">
          별 식당 둘러보기 →
        </Link>
      </div>
    );
  }

  const label = "block text-sm font-bold";
  const field = "mt-2 h-12 w-full border border-input bg-background px-3 text-base outline-none focus:border-foreground";
  const err = (k: Field) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className="mt-2 text-sm font-bold text-brand">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: Field) => ({
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `${id}-${k}-err` : undefined,
  });
  const req = <span className="text-brand">(필수)</span>;
  const opt = <span className="font-normal text-muted-foreground">(선택)</span>;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-7">
      <fieldset>
        <legend className={label}>숙소 유형 {req}</legend>
        <div className="mt-2 grid grid-cols-2 border border-foreground text-sm font-bold sm:max-w-md">
          {(
            [
              ["hotel", "호텔"],
              ["host", "에어비앤비 호스트"],
            ] as const
          ).map(([k, t]) => (
            <label
              key={k}
              className={`flex h-12 cursor-pointer items-center justify-center gap-2 ${kind === k ? "bg-foreground text-background" : "hover:bg-muted"}`}
            >
              <input
                type="radio"
                name={`${id}-kind`}
                value={k}
                checked={kind === k}
                onChange={() => {
                  setKind(k);
                  setErrors({});
                }}
                className="sr-only"
              />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      {kind === "hotel" && (
      <div className="grid gap-7 sm:grid-cols-[2fr_1fr]">
        <div>
          <label htmlFor={`${id}-hotel`} className={label}>
            호텔 이름 {req}
          </label>
          <input ref={hotelRef} id={`${id}-hotel`} value={hotel} onChange={(e) => setHotel(e.target.value)} autoComplete="organization" className={`${field} ${errors.hotel ? "border-brand" : ""}`} {...a11y("hotel")} />
          {err("hotel")}
        </div>
        <div>
          <label htmlFor={`${id}-stars`} className={label}>
            등급 {opt}
          </label>
          <select id={`${id}-stars`} value={stars} onChange={(e) => setStars(e.target.value)} className={field}>
            <option value="">고르지 않음</option>
            <option value="5">5성</option>
            <option value="4">4성</option>
            <option value="other">기타</option>
          </select>
        </div>
      </div>
      )}
      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className={label}>
            {kind === "hotel" ? "담당자 이름" : "이름"} {req}
          </label>
          <input ref={nameRef} id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${field} ${errors.name ? "border-brand" : ""}`} {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className={label}>
            {kind === "hotel" ? "업무용 이메일" : "이메일"} {req}
          </label>
          <input
            ref={emailRef}
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${field} ${errors.email ? "border-brand" : ""}`}
            {...a11y("email")}
          />
          {err("email")}
        </div>
      </div>
      {kind === "hotel" ? (
        <div className="sm:max-w-[12rem]">
          <label htmlFor={`${id}-rooms`} className={label}>
            객실 수 {opt}
          </label>
          <input id={`${id}-rooms`} type="number" min={1} inputMode="numeric" value={rooms} onChange={(e) => setRooms(e.target.value)} className={field} />
        </div>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 sm:max-w-md">
          <div>
            <label htmlFor={`${id}-listings`} className={label}>
              숙소 수 {opt}
            </label>
            <input id={`${id}-listings`} type="number" min={1} inputMode="numeric" value={listings} onChange={(e) => setListings(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-arr`} className={label}>
              숙소가 있는 구 {opt}
            </label>
            <select id={`${id}-arr`} value={arr} onChange={(e) => setArr(e.target.value)} className={field}>
              <option value="">고르지 않음</option>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}구
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      <div>
        <label htmlFor={`${id}-msg`} className={label}>
          문의 내용 {opt}
        </label>
        <textarea
          id={`${id}-msg`}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="가까운 별 식당, 원하시는 제휴 방식 등을 적어 주세요."
          className="mt-2 w-full border border-input bg-background p-3 text-base outline-none focus:border-foreground"
        />
      </div>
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
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-foreground)]"
            {...a11y("consent")}
          />
          <span className="text-sm">
            <span className="font-bold text-brand">(필수)</span> 제휴 문의 회신을 위해 입력한 정보를 수집·이용하는 데 동의합니다.{" "}
            <Link href="/privacy" target="_blank" className="font-bold underline underline-offset-4 hover:text-brand">
              개인정보 처리방침 보기 ↗
            </Link>
          </span>
        </label>
        {err("consent")}
      </div>
      <div className="border-t border-border pt-7">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex h-14 w-full items-center justify-center bg-foreground px-8 text-lg font-bold text-background hover:bg-brand disabled:opacity-60 sm:w-auto"
        >
          {sending ? "보내는 중…" : "제휴 문의 보내기"}
        </button>
        {sendError && <p className="mt-3 text-sm font-bold text-brand">{sendError}</p>}
        {!SUBMIT_ENABLED && (
          <p className="mt-4 text-sm text-muted-foreground">지금은 시연 단계라 입력하신 정보는 저장되거나 전송되지 않습니다.</p>
        )}
      </div>
    </form>
  );
}
