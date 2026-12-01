"use client";

// 찜: 로그인 없이 이 기기(브라우저 localStorage)에만 저장한다. 서버로 보내지 않는다.
// 같은 기기의 다른 탭과도 맞춘다(storage 이벤트).
import { useSyncExternalStore } from "react";
import { track } from "./track";

export type SavedKind = "restaurants" | "packages";
export type SavedState = Record<SavedKind, string[]>;

const KEY = "paris-etoile.saved.v1";
const EMPTY: SavedState = { restaurants: [], packages: [] };

const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheValue: SavedState = EMPTY;

function read(): SavedState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // 저장소를 못 쓰는 환경(사생활 보호 모드 등): 빈 목록
  }
  if (raw === cacheRaw) return cacheValue;
  cacheRaw = raw;
  try {
    const v = raw ? (JSON.parse(raw) as Partial<SavedState>) : {};
    cacheValue = {
      restaurants: Array.isArray(v.restaurants) ? v.restaurants.filter((s) => typeof s === "string") : [],
      packages: Array.isArray(v.packages) ? v.packages.filter((s) => typeof s === "string") : [],
    };
  } catch {
    cacheValue = EMPTY;
  }
  return cacheValue;
}

function write(next: SavedState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장 실패는 조용히 넘긴다(화면은 그대로)
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** 찜 목록. 서버 렌더와 첫 화면에서는 빈 목록 */
export function useSaved(): SavedState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleSaved(kind: SavedKind, id: string): boolean {
  const cur = read();
  const has = cur[kind].includes(id);
  const list = has ? cur[kind].filter((x) => x !== id) : [...cur[kind], id];
  write({ ...cur, [kind]: list });
  if (!has) track("save", { kind, id });
  return !has;
}

export function clearSaved(kind: SavedKind) {
  write({ ...read(), [kind]: [] });
}
