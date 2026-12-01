"use client";

// 식당 찾기 지도: 걸러진 별 식당만 표시. 점을 누르면 이름과 "상세 보기"
import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MlMap, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { BRAND, INK, hasWebGL, isCoarsePointer, MAP_STYLE_URL, MAX_BOUNDS, PARIS_BOUNDS } from "@/lib/map";

export type MapRestaurant = { slug: string; name: string; stars: number; lng: number; lat: number };

function toGeo(list: MapRestaurant[], active: string | null): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: list.map((r) => ({
      type: "Feature",
      properties: { slug: r.slug, name: r.name, stars: r.stars, on: r.slug === active ? 1 : 0 },
      geometry: { type: "Point", coordinates: [r.lng, r.lat] },
    })),
  };
}

export function RestaurantsMap({
  items,
  active,
  onOpen,
  bounds = PARIS_BOUNDS,
}: {
  items: MapRestaurant[];
  /** 처음 보여 줄 범위(기본: 파리 전체) */
  bounds?: [[number, number], [number, number]];
  /** 목록에서 마우스를 올린 식당(지도에서 강조) */
  active: string | null;
  onOpen: (slug: string) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ items, active, onOpen });
  const initialBounds = useRef(bounds); // 처음 한 번만 쓴다
  useEffect(() => {
    latest.current = { items, active, onOpen };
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
      try {
        map = new maplibregl.Map({
          container: boxRef.current,
          style: MAP_STYLE_URL,
          bounds: initialBounds.current,
          fitBoundsOptions: { padding: 16 },
          minZoom: 10.5,
          maxBounds: MAX_BOUNDS,
          attributionControl: { compact: true },
          cooperativeGestures: isCoarsePointer(),
        });
      } catch {
        // WebGL을 쓸 수 없는 기기·브라우저
        setFailed(true);
        return;
      }
      mapRef.current = map;
      // 숨겨져 있다가 보이게 되면(휴대폰 목록/지도 전환) 크기를 다시 잡는다
      const ro = new ResizeObserver(() => map?.resize());
      ro.observe(boxRef.current);
      map.on("remove", () => ro.disconnect());
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      let popup: Popup | null = null;

      map.on("load", () => {
        if (!map) return;
        map.addSource("rest", { type: "geojson", data: toGeo(latest.current.items, latest.current.active) });
        map.addLayer({
          id: "rest",
          type: "circle",
          source: "rest",
          paint: {
            "circle-radius": ["case", ["==", ["get", "on"], 1], 10, ["match", ["get", "stars"], 3, 8, 2, 6, 4.5]],
            "circle-color": ["case", ["==", ["get", "on"], 1], INK, BRAND],
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 1.5,
          },
        });
        setReady(true);
      });

      map.on("mouseenter", "rest", () => map && (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "rest", () => map && (map.getCanvas().style.cursor = ""));
      map.on("click", "rest", (e) => {
        if (!map) return;
        const f = e.features?.[0];
        if (!f || f.geometry.type !== "Point") return;
        const { slug, name, stars } = f.properties as { slug: string; name: string; stars: number };
        const box = document.createElement("div");
        box.className = "text-sm";
        const title = document.createElement("p");
        title.className = "font-bold";
        title.textContent = `${name} `;
        const st = document.createElement("span");
        st.style.color = BRAND;
        st.textContent = "★".repeat(stars);
        title.appendChild(st);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mt-1 font-bold underline underline-offset-4";
        btn.textContent = "상세 보기 →";
        btn.onclick = () => latest.current.onOpen(slug);
        box.append(title, btn);
        popup?.remove();
        popup = new maplibregl.Popup({ closeButton: true, offset: 10, maxWidth: "240px" })
          .setLngLat(f.geometry.coordinates as [number, number])
          .setDOMContent(box)
          .addTo(map);
      });
    })();
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    (mapRef.current?.getSource("rest") as GeoJSONSource | undefined)?.setData(toGeo(items, active));
  }, [items, active, ready]);

  return (
    <div className="relative h-full w-full bg-muted">
      <div ref={boxRef} className="h-full w-full" role="region" aria-label="별 식당 지도. 점을 누르면 식당 이름이 보입니다" />
      {!ready && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-muted-foreground">
          {failed ? "이 기기에서는 지도를 표시할 수 없습니다. 목록과 외부 지도 링크를 이용해 주세요." : "지도를 불러오는 중…"}
        </p>
      )}
    </div>
  );
}
