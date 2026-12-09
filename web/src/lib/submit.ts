// 양식 전송(사전 신청, 숙소 제휴 문의)을 한 곳에 모은다.
// 지금은 시연 단계라 꺼 두었다: 입력한 정보는 저장·전송되지 않는다.
// 켤 때: SUBMIT_ENABLED를 true로 바꾸고 send()에 저장 방법(예: 폼 서비스, DB)을 연결한다.
// 켜면 화면의 "시연 단계" 안내가 자동으로 사라지고 완료 화면 문장이 바뀐다.
// 켜기 전에 개인정보 처리방침 4번(처리 위탁)에 저장·발송 업체를 적는다.

export const SUBMIT_ENABLED = false;

export type ApplyForm = {
  restaurants: string[]; // 식당 slug, 최대 3곳
  package: string | null; // 패키지 slug
  month: string | null; // "2027-05" 또는 "unknown"
  party: string | null; // "1" | "2" | "3-4" | "5+"
  /** 패키지 "직접 고르기"에서 넘어온 조합(숙소 유형, 박 수). 없으면 null */
  combo: { stay: string; nights: number } | null;
  email: string;
};

export type PartnerForm =
  | {
      kind: "hotel";
      hotel: string;
      stars: string | null; // "4" | "5" | "other"
      name: string;
      email: string;
      rooms: number | null;
      message: string;
    }
  | {
      kind: "host";
      name: string;
      email: string;
      listings: number | null;
      arr: number | null; // 구
      message: string;
    };

export type SubmitResult = { ok: true; stored: boolean } | { ok: false; error: string };

export async function submitForm(kind: "apply", data: ApplyForm): Promise<SubmitResult>;
export async function submitForm(kind: "partner", data: PartnerForm): Promise<SubmitResult>;
export async function submitForm(kind: "apply" | "partner", data: ApplyForm | PartnerForm): Promise<SubmitResult> {
  if (!SUBMIT_ENABLED) return { ok: true, stored: false };
  try {
    await send(kind, data);
    return { ok: true, stored: true };
  } catch {
    return { ok: false, error: "전송하지 못했습니다. 잠시 뒤 다시 시도해 주세요." };
  }
}

async function send(kind: string, data: unknown): Promise<void> {
  // 연결 전: 아무것도 보내지 않음
  void kind;
  void data;
}

/** 이메일 형식 확인(간단한 규칙: 이름@도메인.끝) */
export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}
