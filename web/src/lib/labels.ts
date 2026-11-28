// 화면 표기용 이름(요리·구)과 한글 검색어

/** 미쉐린 요리 분류(영문 원본) → 한글 표기와 검색어 */
export const CUISINES: Record<string, { ko: string; aliases: string[] }> = {
  "Modern Cuisine": { ko: "모던 요리", aliases: ["모던", "모던 프렌치", "현대 요리", "modern"] },
  Creative: { ko: "창작 요리", aliases: ["창작", "크리에이티브", "creative"] },
  Japanese: { ko: "일식", aliases: ["일본", "일본 요리", "일식당", "스시", "japanese"] },
  "Classic Cuisine": { ko: "클래식 요리", aliases: ["클래식", "클래식 프렌치", "classic"] },
  "Traditional Cuisine": { ko: "전통 요리", aliases: ["전통", "전통 프렌치", "traditional"] },
  Italian: { ko: "이탈리아 요리", aliases: ["이탈리아", "이탈리안", "이태리", "italian"] },
  "Fish and Seafood": { ko: "해산물 요리", aliases: ["해산물", "생선", "seafood", "fish"] },
  Chinese: { ko: "중식", aliases: ["중국", "중국 요리", "chinese"] },
  Greek: { ko: "그리스 요리", aliases: ["그리스", "greek"] },
  Mexican: { ko: "멕시코 요리", aliases: ["멕시코", "멕시칸", "mexican"] },
};

/** 여러 요리를 묶은 검색어(예: "프랑스 요리"는 모던·클래식·전통) */
export const CUISINE_GROUPS: { ko: string; aliases: string[]; cuisines: string[] }[] = [
  {
    ko: "프랑스 요리",
    aliases: ["프랑스", "프렌치", "불란서", "french"],
    cuisines: ["Modern Cuisine", "Classic Cuisine", "Traditional Cuisine"],
  },
];

export function cuisineKo(c: string): string {
  return CUISINES[c]?.ko ?? c;
}

/** 구 번호 → 한글 별칭(관광지·동네 이름으로도 찾을 수 있게) */
export const DISTRICT_ALIASES: Record<number, string[]> = {
  1: ["루브르", "튈르리", "레알"],
  2: ["증권거래소", "부르스"],
  3: ["마레", "탕플"],
  4: ["마레", "시청", "노트르담", "생루이섬"],
  5: ["라탱", "카르티에 라탱", "팡테옹"],
  6: ["생제르맹", "뤽상부르", "생제르맹데프레"],
  7: ["에펠탑", "앵발리드", "오르세"],
  8: ["샹젤리제", "개선문", "엘리제"],
  9: ["오페라"],
  10: ["생마르탱", "북역", "동역"],
  11: ["바스티유", "오베르캄프"],
  12: ["베르시", "리옹역"],
  13: ["차이나타운", "이탈리 광장"],
  14: ["몽파르나스"],
  15: ["보지라르"],
  16: ["파시", "트로카데로", "불로뉴 숲"],
  17: ["바티뇰", "몽소"],
  18: ["몽마르트르", "몽마르트"],
  19: ["뷔트쇼몽", "라빌레트"],
  20: ["벨빌", "페르라셰즈"],
};

/** 8 → "8구" */
export function arrKo(a: number): string {
  return `${a}구`;
}
/** 8 → "8e", 1 → "1er" (프랑스식 구 번호) */
export function arrFr(a: number): string {
  return a === 1 ? "1er" : `${a}e`;
}

/** 별 개수 → "★★★" */
export function starsText(n: number): string {
  return "★".repeat(n);
}
