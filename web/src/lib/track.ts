// 측정 이벤트: 이름만 정의하고 기록은 꺼 둔다(이번 범위는 실측 없음).
// 켤 때는 TRACKING_ENABLED를 true로 바꾸고 send()에 저장 방법(분석 도구 등)을 연결한다.

export const TRACKING_ENABLED = false;

export const EVENTS = {
  visit: "visit", // 방문
  restaurant_select: "restaurant_select", // 식당 선택(상세 열기)
  package_click: "package_click", // 패키지 클릭
  save: "save", // 찜
  apply_submit: "apply_submit", // 사전 신청
} as const;

export type EventName = keyof typeof EVENTS;

export function track(name: EventName, props: Record<string, string | number> = {}): void {
  if (!TRACKING_ENABLED) return;
  send(EVENTS[name], props);
}

function send(name: string, props: Record<string, string | number>): void {
  // 연결 전: 아무것도 보내지 않음
  void name;
  void props;
}
