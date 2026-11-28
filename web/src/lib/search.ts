// 식당 검색: 이름 + 요리 + 구. 한글 검색어("일식", "8구", "프랑스 요리", "샹젤리제")도 찾는다.
// 외부 서비스 없이 123곳 안에서만 찾는다(홈 검색창과 식당 찾기 화면이 같은 규칙을 쓴다).
import { CUISINE_GROUPS, CUISINES, DISTRICT_ALIASES, arrKo, cuisineKo } from "./labels";

export type Searchable = { name: string; cuisine: string; arr: number; district: string };

/** 대소문자·악센트·공백·기호를 없앤 비교용 문자열 */
export function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC") // 한글 음절을 다시 합침(NFD는 "구"를 자모로 나눔)
    .toLowerCase()
    .replace(/[\s'’\-_.·,()&]+/g, "");
}

/** "8", "8구", "8e", "8eme", "1er", "8arr" → 8 */
function parseArr(q: string): number | undefined {
  const m = norm(q).match(/^(\d{1,2})(구|e|er|eme|arr|arrondissement)?$/);
  if (!m) return undefined;
  const a = Number(m[1]);
  return a >= 1 && a <= 20 ? a : undefined;
}

/** strict: 검색어가 낱말을 품는 경우("일식당" ⊃ "일식")는 빼고 본다. 여러 낱말 검색어를 통째로 볼 때 쓴다 */
let strict = false;
function hits(qn: string, word: string): boolean {
  const w = norm(word);
  return (
    w.length > 0 && (w.startsWith(qn) || (!strict && qn.length >= 2 && qn.includes(w)) || (qn.length >= 2 && w.includes(qn)))
  );
}

/** 검색어 하나(낱말 하나)가 식당과 맞는지 */
function matchToken(r: Searchable, token: string): boolean {
  const qn = norm(token);
  if (!qn) return true;
  const a = parseArr(token);
  if (a !== undefined) return r.arr === a;
  if (norm(r.name).includes(qn)) return true;
  const c = CUISINES[r.cuisine];
  if (hits(qn, r.cuisine) || (c && (hits(qn, c.ko) || c.aliases.some((x) => hits(qn, x))))) return true;
  if (CUISINE_GROUPS.some((g) => g.cuisines.includes(r.cuisine) && (hits(qn, g.ko) || g.aliases.some((x) => hits(qn, x)))))
    return true;
  if (qn.length >= 2 && (hits(qn, r.district) || (DISTRICT_ALIASES[r.arr] ?? []).some((x) => hits(qn, x)))) return true;
  return false;
}

/** 검색어 전체가 맞는지. 통째로 먼저 보고, 안 맞으면 낱말마다(모두 맞아야 함) 본다. 예: "8구 일식" */
export function matchQuery(r: Searchable, q: string): boolean {
  const t = q.trim();
  if (!t) return true;
  const parts = t.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return matchToken(r, t);
  // 여러 낱말: "프랑스 요리"처럼 한 덩어리 이름이면 통째로, 아니면("8구 일식") 낱말마다 모두 맞아야 함
  strict = true;
  const whole = matchToken(r, t);
  strict = false;
  return whole || parts.every((p) => matchToken(r, p));
}

export type Suggestion = { kind: "cuisine" | "district"; label: string; query: string; count: number };

/** 검색창 아래 제안(요리·구). 식당 이름 결과와 따로 보여 준다 */
export function suggest(list: Searchable[], q: string): Suggestion[] {
  const qn = norm(q);
  if (!qn) return [];
  const out: Suggestion[] = [];
  const a = parseArr(q);
  const arrs = new Set<number>();
  if (a !== undefined) arrs.add(a);
  else if (qn.length >= 2) {
    for (const r of list) {
      if (hits(qn, r.district) || (DISTRICT_ALIASES[r.arr] ?? []).some((x) => hits(qn, x))) arrs.add(r.arr);
    }
  }
  for (const arr of [...arrs].sort((x, y) => x - y)) {
    const n = list.filter((r) => r.arr === arr);
    if (n.length) out.push({ kind: "district", label: `${arrKo(arr)} ${n[0].district}`, query: arrKo(arr), count: n.length });
  }
  for (const g of CUISINE_GROUPS) {
    if (hits(qn, g.ko) || g.aliases.some((x) => hits(qn, x))) {
      out.push({ kind: "cuisine", label: g.ko, query: g.ko, count: list.filter((r) => g.cuisines.includes(r.cuisine)).length });
    }
  }
  for (const [key, c] of Object.entries(CUISINES)) {
    if (hits(qn, key) || hits(qn, c.ko) || c.aliases.some((x) => hits(qn, x))) {
      const n = list.filter((r) => r.cuisine === key).length;
      if (n) out.push({ kind: "cuisine", label: cuisineKo(key), query: c.ko, count: n });
    }
  }
  return out.slice(0, 4);
}
