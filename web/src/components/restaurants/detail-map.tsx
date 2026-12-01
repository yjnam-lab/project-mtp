"use client";

// 식당 상세 지도: 반경 500m 원, 이 식당, 4~5성 호텔, 다른 별 식당, 에어비앤비 분포(150m 칸)
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Map as MlMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { RADIUS_M, gridCellRing } from "@/lib/geo";
import { BRAND, INK, hasWebGL, isCoarsePointer, MAP_STYLE_URL, MAX_BOUNDS, circlePolygon } from "@/lib/map";

export type DetailMapData = {
  center: { lng: number; lat: number; name: string };
  hotels: { lng: number; lat: number; stars: number }[];
  stars: { slug: string; name: string; stars: number; lng: number; lat: number }[];
  grid: { gx: number; gy: number; n: number }[];
};

/** variant="stay": 가운데가 숙소(패키지 상세). 숙소는 검은 점, 식당은 진한 레드 */
export function DetailMap({ data, variant = "restaurant" }: { data: DetailMapData; variant?: "restaurant" | "stay" }) {
  const stay = variant === "stay";
  const router = useRouter();
  const onOpen = (slug: string) => router.push(`/restaurants/${slug}`);
  const boxRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ data, onOpen });
  useEffect(() => {
    latest.current = { data, onOpen };
  });

  useEffect(() => {
    let cancelled = false;
    let map: MlMap | null = null;
    (async () => {
      const maplibregl = (await import("maplibre-gl")).default;
      if (cancelled || !boxRef.current) return;
      if (!hasWebGL()) {
        setFailed(true);
        return;
      }
      const d = latest.current.data;
      try {
        map = new maplibregl.Map({
          container: boxRef.current,
          style: MAP_STYLE_URL,
          center: [d.center.lng, d.center.lat],
          zoom: 14.6,
          minZoom: 11,
          maxBounds: MAX_BOUNDS,
          attributionControl: { compact: true },
          cooperativeGestures: isCoarsePointer(),
        });
      } catch {
        // WebGL을 쓸 수 없는 기기·브라우저
        setFailed(true);
        return;
      }
      const ro = new ResizeObserver(() => map?.resize());
      ro.observe(boxRef.current);
      map.on("remove", () => ro.disconnect());
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      const hover = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 10 });

      map.on("load", () => {
        if (!map) return;
        const maxN = Math.max(1, ...d.grid.map((g) => g.n));
        map.addSource("grid", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: d.grid.map((g) => ({
              type: "Feature",
              properties: { v: g.n / maxN },
              geometry: { type: "Polygon", coordinates: [gridCellRing(g.gx, g.gy)] },
            })),
          },
        });
        map.addLayer({
          id: "grid",
          type: "fill",
          source: "grid",
          paint: { "fill-color": "#6b6b6b", "fill-opacity": ["interpolate", ["linear"], ["get", "v"], 0, 0.06, 1, 0.38] },
        });
        map.addSource("radius", { type: "geojson", data: circlePolygon(d.center.lng, d.center.lat, RADIUS_M) });
        map.addLayer({
          id: "radius-line",
          type: "line",
          source: "radius",
          paint: { "line-color": BRAND, "line-width": 1.5, "line-dasharray": [3, 2] },
        });
        map.addSource("hotels", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: d.hotels.map((h) => ({
              type: "Feature",
              properties: { stars: h.stars },
              geometry: { type: "Point", coordinates: [h.lng, h.lat] },
            })),
          },
        });
        map.addLayer({
          id: "hotels",
          type: "circle",
          source: "hotels",
          paint: {
            "circle-radius": ["match", ["get", "stars"], 5, 5.5, 4.5],
            "circle-color": ["match", ["get", "stars"], 5, INK, "#ffffff"],
            "circle-stroke-color": INK,
            "circle-stroke-width": 1.5,
          },
        });
        map.addSource("stars", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: d.stars.map((s) => ({
              type: "Feature",
              properties: { slug: s.slug, name: s.name, stars: s.stars },
              geometry: { type: "Point", coordinates: [s.lng, s.lat] },
            })),
          },
        });
        map.addLayer({
          id: "stars",
          type: "circle",
          source: "stars",
          paint: {
            "circle-radius": ["match", ["get", "stars"], 3, 7, 2, 6, 5],
            "circle-color": BRAND,
            "circle-opacity": stay ? 1 : 0.55,
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 1.5,
          },
        });
        map.addSource("center", {
          type: "geojson",
          data: { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [d.center.lng, d.center.lat] } },
        });
        map.addLayer({
          id: "center",
          type: "circle",
          source: "center",
          paint: { "circle-radius": 10, "circle-color": stay ? INK : BRAND, "circle-stroke-color": "#ffffff", "circle-stroke-width": 3 },
        });
        setReady(true);
      });

      map.on("mouseenter", "stars", (e) => {
        if (!map) return;
        map.getCanvas().style.cursor = "pointer";
        const f = e.features?.[0];
        if (!f || f.geometry.type !== "Point") return;
        const { name, stars } = f.properties as { name: string; stars: number };
        hover
          .setLngLat(f.geometry.coordinates as [number, number])
          .setText(`${"★".repeat(stars)} ${name}`)
          .addTo(map);
      });
      map.on("mouseleave", "stars", () => {
        if (!map) return;
        map.getCanvas().style.cursor = "";
        hover.remove();
      });
      map.on("click", "stars", (e) => {
        const slug = (e.features?.[0]?.properties as { slug?: string } | undefined)?.slug;
        if (slug) latest.current.onOpen(slug);
      });
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 지도는 처음 한 번만 만든다(variant는 바뀌지 않음)
  }, []);

  return (
    <div className="relative h-full w-full bg-muted">
      <div
        ref={boxRef}
        className="h-full w-full"
        role="region"
        aria-label={
          stay
            ? `${data.center.name}와 패키지 식당 지도. 숙소 반경 500m`
            : `${data.center.name} 주변 지도. 반경 500m 안 호텔과 다른 별 식당`
        }
      />
      {!ready && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted-foreground">
          {failed ? "이 기기에서는 지도를 표시할 수 없습니다. 목록과 외부 지도 링크를 이용해 주세요." : "지도를 불러오는 중…"}
        </p>
      )}
    </div>
  );
}
