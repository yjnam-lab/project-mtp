import type { Metadata } from "next";
import { AdminTitle, Slot } from "@/components/admin/admin-ui";
import { container } from "@/components/page-header";

export const metadata: Metadata = { title: "패키지·지구" };

export default function AdminPackages() {
  return (
    <div className={`${container} py-10 md:py-14`}>
      <AdminTitle title="패키지·지구">패키지별 성과와 구별 지도. 패키지 설계가 확정되면 채웁니다.</AdminTitle>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Slot title="패키지별 성과" file="public/data/packages.json">
          패키지 3~5개의 조회·찜·사전 신청 수(측정 전에는 예시).
        </Slot>
        <Slot title="구별 지도" file="web.json · dist, polys">
          1차 버전 동네 탐색 지도(별 식당 수, 클러스터 숙소 비중, 1박 가격, 추정 연매출)를 옮겨 옵니다.
        </Slot>
      </div>
    </div>
  );
}
