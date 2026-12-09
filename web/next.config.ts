import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 1차 버전 주소 → 새 주소(임시 이동)
  async redirects() {
    return [
      { source: "/explore", destination: "/districts", permanent: false },
      { source: "/evidence", destination: "/admin/insights", permanent: false },
      // 운영 콘솔 "패키지·지구" 탭 → "단위 경제성"(12/9 결정)
      { source: "/admin/packages", destination: "/admin/unit-economics", permanent: false },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
