// 운영 콘솔 숫자의 단일 출처: public/data/model.json(12/17 수지님 최종 기준 = 희경님 엑셀 v0.3.3).
// 숫자가 바뀌면 파일만 바꾼다. 화면 코드에 숫자를 직접 쓰지 않는다.
import raw from "../../public/data/model.json";

export type ScenarioId = "conservative" | "base" | "optimistic";

export type ModelKpi = {
  id: string;
  name: string;
  role?: string;
  unit: string;
  definition: string;
  formula: string;
  target_y1: number;
  target_y2: number;
  target_note: string;
  direction: "up" | "down" | "hold";
};

export type YearResult = { bookings: number; gmv: number; revenue: number };

export type Scenario = {
  id: ScenarioId;
  label: string;
  team: string;
  share_y1: number;
  share_y2: number;
  guest_fee: number;
  y1: YearResult;
  y2: YearResult;
  month24: YearResult & { operating_income: number };
  contribution_per_booking: number;
  breakeven_bookings_per_month: number;
  breakeven_share_t1: number;
  breakeven_share_t1t2: number;
  breakeven_within_24m: boolean;
  max_cumulative_deficit: number;
  funding_needed: number;
  /** 제휴 별 식당 수(엑셀 계획). 12/17 추가, 없을 수 있음 */
  partner_restaurants_y1?: number;
  partner_restaurants_y2?: number;
  /** 시나리오별 수수료율(숙소·식당). 12/17 추가, 없으면 assumptions.commission */
  commission_stay?: number;
  commission_restaurant?: number;
};

export type MonthRow = {
  month: number;
  bookings: number;
  gmv: number;
  revenue: number;
  contribution: number;
  fixed_costs: number;
  one_off: number;
  operating_income: number;
  cumulative_cash: number;
};

export type UnitEconomics = {
  package_gmv: number;
  stay: number;
  dining: number;
  stay_commission: number;
  restaurant_commission: number;
  guest_fee: number;
  revenue: number;
  take_rate: number;
  payment_refund: number;
  support: number;
  marketing: number;
  contribution: number;
};

export type CacRow = {
  cac: number;
  marketing_per_booking: number;
  contribution_per_booking: number;
  breakeven_bookings_per_month: number | null;
  breakeven_share_t1: number | null;
  breakeven_share_t1t2: number | null;
};

export type Model = {
  basis: string;
  updated: string;
  measured: boolean;
  label: string;
  decisions: string[];
  assumptions: {
    package: {
      gmv: number;
      stay: number;
      dining: number;
      nights: number;
      guests: number;
      nightly: number;
      /** 키 이름은 옛 기준(1★) 그대로. 12/17부터 값은 별 등급 평균 저녁 1인 가격 */
      dinner_per_person_1star: number;
    };
    commission: { stay: number; restaurant: number; guest: Record<ScenarioId, number> };
    cac: number;
    new_customer_share: number;
    payment_refund_rate: number;
    support_cost_per_booking: number;
    conversion_rate: number;
    card_click_rate: number;
    market: { sam_t1: number; sam_t2: number; sam_t1_t2: number; t1_listings: number; note: string };
  };
  kpis: ModelKpi[];
  kpi_tree: string[];
  funnel_y1_monthly_base: { step: string; value: number; rate_from_prev: number | null }[];
  scenarios: Scenario[];
  monthly: Record<ScenarioId, MonthRow[]>;
  unit_economics: { base: UnitEconomics; optimistic: UnitEconomics; direct_vs_ota: { direct: number; ota: number } };
  cac_sensitivity: CacRow[];
  funding: {
    decided: number;
    needed_base: number;
    buffer: number;
    extra_months: number;
    reserve_rate: number;
    use_of_proceeds_24m: { label: string; amount: number; share: number }[];
    costs_24m_total: number;
    revenue_24m_total: number;
  };
  roadmap: { stage: string; area: string; status: string }[];
  not_in_model: string[];
};

export const model = raw as unknown as Model;

/** 화면 배지 문구(실측이 아니면 model.json label, 예: "추정 · 12/17 팀 기준") */
export const MODEL_LABEL = model.measured ? "실측" : model.label;

export function scenario(id: ScenarioId): Scenario {
  return model.scenarios.find((s) => s.id === id) ?? model.scenarios[0];
}

/** 예약 1건의 돈 나눔(도식·단위 경제성 공용). 숙소·식당에 가는 돈 = 결제액 − 수수료 */
export function bookingSplit(u: UnitEconomics = model.unit_economics.base) {
  return {
    paid: u.package_gmv + u.guest_fee,
    toStay: u.stay - u.stay_commission,
    toRestaurant: u.dining - u.restaurant_commission,
    revenue: u.revenue,
  };
}
