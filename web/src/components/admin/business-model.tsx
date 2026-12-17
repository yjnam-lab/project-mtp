// 비즈니스 모델 도식(1600×900, 16:9). 운영 콘솔 개요 맨 위와 캡처용 /admin/model에서 같이 쓴다.
// 숫자는 모두 model.json(assumptions, unit_economics)에서 계산. Noir 규칙: 흑백 + 레드 하나, 직각
import { MODEL_LABEL, bookingSplit, model } from "@/lib/model";

const INK = "#111111";
const MUTED = "#6b6b6b";
const LINE = "#d9d9d9";
const BRAND = "#d0102b";

const W = 1600;
const H = 900;

function eur(v: number, digits = 0) {
  return `€${v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}
function pct(v: number) {
  return `${Math.round(v * 1000) / 10}%`;
}
/** €424.8처럼 소수가 있으면 한 자리, 없으면 정수 */
function eurAuto(v: number) {
  return eur(v, Number.isInteger(v) ? 0 : 1);
}

function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  dark,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  dark?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={dark ? INK : "#ffffff"} stroke={INK} strokeWidth={2} />
      <text x={x + 28} y={y + (sub ? h / 2 - 6 : h / 2)} dy="0.35em" fontSize={30} fontWeight={800} fill={dark ? "#fff" : INK}>
        {title}
      </text>
      {sub && (
        <text x={x + 28} y={y + h / 2 + 30} dy="0.35em" fontSize={19} fill={dark ? "#bdbdbd" : MUTED}>
          {sub}
        </text>
      )}
    </g>
  );
}

/** 참여자 아래 "얻는 것" 한 줄 */
function Gain({ x, y, who, text }: { x: number; y: number; who: string; text: string }) {
  return (
    <text x={x} y={y} fontSize={19} fill={INK}>
      <tspan fontWeight={800} fill={BRAND}>
        +{" "}
      </tspan>
      <tspan fontWeight={700}>{who}</tspan>
      <tspan fill={MUTED}> {text}</tspan>
    </text>
  );
}

export function BusinessModelDiagram({ className }: { className?: string }) {
  const a = model.assumptions;
  const u = model.unit_economics.base;
  const s = bookingSplit(u);
  const guestFee = a.commission.guest.base;
  // 키 이름은 옛 기준(1★) 그대로지만, 12/17부터 값은 별 등급 평균 저녁 1인 가격
  const dinnerAvg = a.package.dinner_per_person_1star;

  // 배치
  const traveler = { x: 80, y: 440, w: 300, h: 150 };
  const pe = { x: 640, y: 400, w: 320, h: 230 };
  const hotel = { x: 1220, y: 300, w: 300, h: 104 };
  const host = { x: 1220, y: 424, w: 300, h: 104 };
  const rest = { x: 1220, y: 640, w: 300, h: 120 };
  const peR = pe.x + pe.w;
  const elbowX = 1110;
  const stayMidY = (hotel.y + host.y + host.h) / 2;
  const restMidY = rest.y + rest.h / 2;

  const steps = ["별 식당 선택", "500m 안 숙소 추천", "숙소 + 저녁 묶음 예약"];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`비즈니스 모델: 여행자가 ${eur(s.paid)}를 결제하면 숙소에 ${eur(s.toStay)}, 식당에 ${eur(
        s.toRestaurant,
      )}, Paris Étoile 매출 ${eur(s.revenue, 1)}`}
      className={className}
      style={{ fontFamily: "inherit" }}
    >
      <defs>
        <marker id="bm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={INK} />
        </marker>
      </defs>
      <rect width={W} height={H} fill="#ffffff" />

      {/* 머리말 */}
      <text x={80} y={92} fontSize={26} fontWeight={300} fill={MUTED} letterSpacing={1}>
        Business Model
      </text>
      <text x={80} y={146} fontSize={44} fontWeight={800} fill={INK}>
        별 식당을 고르면, 그 옆 숙소와 저녁을 한 번에
      </text>
      <text x={W - 80} y={92} fontSize={18} fontWeight={700} fill={INK} textAnchor="end">
        예약 1건 기준 · {MODEL_LABEL}
      </text>

      {/* 서비스 흐름 */}
      <line x1={80} x2={W - 80} y1={196} y2={196} stroke={INK} strokeWidth={2} />
      {steps.map((t, i) => {
        const cw = (W - 160) / 3;
        const x = 80 + cw * i;
        return (
          <g key={t}>
            <text x={x} y={238} fontSize={18} fontWeight={800} fill={BRAND} className="tabular-nums">
              0{i + 1}
            </text>
            <text x={x + 40} y={238} fontSize={22} fontWeight={700} fill={INK}>
              {t}
            </text>
            {i < 2 && (
              <text x={x + cw - 40} y={238} fontSize={22} fill={MUTED}>
                →
              </text>
            )}
          </g>
        );
      })}
      <line x1={80} x2={W - 80} y1={264} y2={264} stroke={LINE} strokeWidth={1} />

      {/* 참여자 */}
      <Box {...traveler} title="여행자" sub="미식 여행 2인" />
      <rect x={pe.x} y={pe.y} width={pe.w} height={pe.h} fill={INK} />
      <text x={pe.x + 28} y={pe.y + 56} fontSize={32} fontWeight={800} fill="#fff">
        Paris Étoile
      </text>
      <text x={pe.x + 28} y={pe.y + 98} fontSize={19} fill="#bdbdbd">
        우리 매출(예약 1건)
      </text>
      <text x={pe.x + 28} y={pe.y + 168} fontSize={64} fontWeight={800} fill={BRAND} className="tabular-nums">
        {eur(s.revenue, 1)}
      </text>
      <text x={pe.x + 28} y={pe.y + 206} fontSize={19} fill="#bdbdbd">
        실효 수수료율 {pct(u.take_rate)}
      </text>
      <Box {...hotel} title="4성급 이상 호텔" />
      <Box {...host} title="에어비앤비 호스트" />
      <Box {...rest} title="별 식당" sub="저녁(별 등급 평균)" />
      {/* 숙소 묶음 괄호 */}
      <path
        d={`M${hotel.x - 16},${hotel.y} H${hotel.x - 26} V${host.y + host.h} H${hotel.x - 16}`}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />

      {/* 돈 흐름: 여행자 → Paris Étoile */}
      <line
        x1={traveler.x + traveler.w}
        x2={pe.x - 4}
        y1={traveler.y + traveler.h / 2}
        y2={traveler.y + traveler.h / 2}
        stroke={INK}
        strokeWidth={3}
        markerEnd="url(#bm-arrow)"
      />
      <text x={(traveler.x + traveler.w + pe.x) / 2} y={traveler.y + traveler.h / 2 - 22} textAnchor="middle" fontSize={34} fontWeight={800} fill={INK} className="tabular-nums">
        {eur(s.paid)}
      </text>
      <text x={(traveler.x + traveler.w + pe.x) / 2} y={traveler.y + traveler.h / 2 + 38} textAnchor="middle" fontSize={17} fill={MUTED}>
        숙박 {eur(u.stay)} + 저녁 {eur(u.dining)}
      </text>
      <text x={(traveler.x + traveler.w + pe.x) / 2} y={traveler.y + traveler.h / 2 + 62} textAnchor="middle" fontSize={17} fill={MUTED}>
        여행자 수수료 {pct(guestFee)}
      </text>

      {/* Paris Étoile → 숙소 */}
      <path
        d={`M${peR},${pe.y + 60} H${elbowX} V${stayMidY} H${hotel.x - 30}`}
        fill="none"
        stroke={INK}
        strokeWidth={3}
        markerEnd="url(#bm-arrow)"
      />
      <text x={peR + 24} y={pe.y + 44} fontSize={30} fontWeight={800} fill={INK} className="tabular-nums">
        {eur(s.toStay)}
      </text>
      <text x={peR + 24} y={pe.y + 92} fontSize={16} fill={MUTED}>
        숙박비의 {pct(a.commission.stay)} 차감
      </text>

      {/* Paris Étoile → 식당 */}
      <path
        d={`M${peR},${pe.y + pe.h - 40} H${elbowX} V${restMidY} H${rest.x - 4}`}
        fill="none"
        stroke={INK}
        strokeWidth={3}
        markerEnd="url(#bm-arrow)"
      />
      <text x={peR + 24} y={pe.y + pe.h - 58} fontSize={30} fontWeight={800} fill={INK} className="tabular-nums">
        {eur(s.toRestaurant)}
      </text>
      <text x={peR + 24} y={pe.y + pe.h - 10} fontSize={16} fill={MUTED}>
        식사비의 {pct(a.commission.restaurant)} 차감
      </text>

      {/* 얻는 것 */}
      <Gain x={traveler.x} y={traveler.y + traveler.h + 44} who="여행자" text="식당 옆 숙소를 한 번에" />
      <Gain x={hotel.x - 26} y={host.y + host.h + 40} who="숙소" text="낮은 수수료, 객단가 높은 손님" />
      <Gain x={rest.x} y={rest.y + rest.h + 40} who="식당" text="해외 미식 여행객 유입" />

      {/* 바닥글 */}
      <line x1={80} x2={W - 80} y1={846} y2={846} stroke={LINE} strokeWidth={1} />
      <text x={80} y={876} fontSize={16} fill={MUTED}>
        예약 1건 평균: {a.package.nights}박(1박 {eurAuto(a.package.nightly)}) + {a.package.guests}인 저녁(별 등급 평균, 1인 {eurAuto(dinnerAvg)}).
        수수료 숙소·호텔 {pct(a.commission.stay)} · 식당 {pct(a.commission.restaurant)} · 여행자 {pct(guestFee)}(기본 시나리오)
      </text>
    </svg>
  );
}
