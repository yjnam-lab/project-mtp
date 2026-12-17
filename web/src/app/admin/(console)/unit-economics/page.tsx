import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/admin-ui";
import { UnitEconomicsView } from "@/components/admin/unit-economics";
import { container } from "@/components/page-header";
import { formatPct } from "@/lib/format";
import { MODEL_LABEL, model } from "@/lib/model";

export const metadata: Metadata = { title: "단위 경제성" };

function eur(v: number) {
  return `${v < 0 ? "−" : ""}€${Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 1 })}`;
}

export default function AdminUnitEconomics() {
  const a = model.assumptions;
  const ue = model.unit_economics;
  // 덱(최종)은 기본 시나리오 공헌이익을 정수(€95)로 씀. 직접 계약 막대와 CAC 결정값 줄도 같은 값이라 정수로
  const dvo = { direct: Math.round(ue.direct_vs_ota.direct), ota: ue.direct_vs_ota.ota };
  const maxDvo = Math.max(dvo.direct, dvo.ota);
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="단위 경제성" sample sampleLabel={MODEL_LABEL}>
        예약 1건(평균 결제액 {eur(a.package.gmv)} = {a.package.nights}박 + {a.package.guests}인 저녁, 별 등급 평균)에서 누구에게 얼마가 가고, 우리에게
        얼마가 남는지. 숫자는 <code className="font-mono text-sm">model.json · unit_economics</code>.
      </AdminTitle>

      <div className="mt-10">
        <UnitEconomicsView
          base={ue.base}
          optimistic={ue.optimistic}
          rates={{
            guest: { base: a.commission.guest.base, optimistic: a.commission.guest.optimistic },
            paymentRefund: a.payment_refund_rate,
            cac: a.cac,
            newShare: a.new_customer_share,
          }}
        />
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-2 [&>*]:min-w-0">
        {/* 직접 계약 vs OTA */}
        <section>
          <h2 className="text-lg font-bold">직접 계약 vs OTA 제휴</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            예약 1건당 공헌이익. 숙소와 직접 계약해야 수수료 {formatPct(a.commission.stay, { digits: 0 })}를 온전히 받습니다.
          </p>
          <ul className="mt-6 grid gap-4">
            {(
              [
                ["직접 계약", dvo.direct, true],
                ["OTA 제휴 링크", dvo.ota, false],
              ] as const
            ).map(([label, v, hi]) => (
              <li key={label} className="grid grid-cols-[7rem_1fr_4.5rem] items-center gap-3 text-sm">
                <span className="font-bold">{label}</span>
                <span className="h-8 bg-muted">
                  <span className={`block h-full ${hi ? "bg-brand" : "bg-[#b8b8b8]"}`} style={{ width: `${(v / maxDvo) * 100}%` }} />
                </span>
                <span className="text-right text-lg font-bold tabular-nums">{eur(v)}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* CAC 민감도 */}
        <section>
          <h2 className="text-lg font-bold">CAC(고객 1명 얻는 비용) 민감도</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            신규 고객 비율 {formatPct(a.new_customer_share, { digits: 0 })} 기준. CAC가 오르면 손익분기 예약 수가 늘어납니다.
          </p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[460px] text-sm">
              <thead>
                <tr className="border-b-2 border-foreground text-left">
                  <th className="py-3 pr-4">CAC</th>
                  <th className="py-3 pr-4 text-right">1건당 마케팅</th>
                  <th className="py-3 pr-4 text-right">1건당 공헌이익</th>
                  <th className="py-3 text-right">손익분기(월)</th>
                </tr>
              </thead>
              <tbody>
                {model.cac_sensitivity.map((r) => (
                  <tr key={r.cac} className={`border-b border-border ${r.cac === a.cac ? "font-bold" : ""}`}>
                    <td className="py-3 pr-4 tabular-nums">
                      {eur(r.cac)}
                      {r.cac === a.cac && <span className="ml-2 text-xs text-muted-foreground">결정값</span>}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">{eur(r.marketing_per_booking)}</td>
                    <td className={`py-3 pr-4 text-right tabular-nums ${r.contribution_per_booking < 0 ? "text-brand" : ""}`}>
                      {eur(r.cac === a.cac ? Math.round(r.contribution_per_booking) : r.contribution_per_booking)}
                    </td>
                    <td className="py-3 text-right tabular-nums">
                      {r.breakeven_bookings_per_month === null ? (
                        <span className="text-brand">팔수록 손해</span>
                      ) : (
                        <>
                          {r.breakeven_bookings_per_month.toLocaleString("en-US")}건
                          {r.breakeven_share_t1t2 !== null && (
                            <span className="block text-xs font-normal text-muted-foreground">
                              T1+T2 시장의 {formatPct(r.breakeven_share_t1t2)}
                            </span>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
