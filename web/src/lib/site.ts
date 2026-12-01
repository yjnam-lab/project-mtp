// 안내 페이지에 들어가는 운영 정보. 정해지면 이 파일만 고친다.
// 값이 null이면 화면에 "[항목 — 확정 전]"으로 보인다(배포 전에 모두 채울 것).

export const SITE = {
  /** 문의·개인정보 요청을 받을 이메일(팀 공용 주소 권장) */
  contactEmail: "davidn0902@gmail.com" as string | null,
  /** 개인정보 담당자 이름 */
  privacyOfficer: "YJ" as string | null,
  /** 개인정보 처리방침 시행일(예: "2026년 12월 18일") */
  privacyEffective: "2026년 12월 18일" as string | null,
  /** 서비스가 출시되지 않을 때 모든 정보를 파기하는 기한 */
  retentionUntil: "2027년 12월 31일",
  /** 호텔 제휴 문의 회신 기한(영업일) */
  partnerReplyDays: 5,
  team: "KAIST 정보경영프로그램 15기 · IT 기반 비즈니스 혁신 1조",
};

export function orPending(v: string | null, label: string): string {
  return v ?? `[${label} — 확정 전]`;
}
