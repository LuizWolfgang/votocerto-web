"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

type Period = "7d" | "30d" | "90d";

type RegionPoint = {
  id: string;
  uf: string;
  regionName: string;
  lat: number;
  lng: number;
  supportersTotal: number;
  supportersActive: number;
  growthPct: number;
  engagementAvg: number;
  leadersActive: number;
  ife: number;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function strengthColor(ife: number) {
  const v = clamp(ife, 0, 100);
  if (v <= 40) return "#f04438";
  if (v <= 70) return "#f79009";
  return "#12b76a";
}

function heatWeight(ife: number) {
  return clamp(ife / 100, 0.1, 1);
}

function IconPin() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function IconBolt() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M13 2 4 14h7l-1 8 10-14h-7l0-6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M16 11c1.657 0 3-1.567 3-3.5S17.657 4 16 4s-3 1.567-3 3.5S14.343 11 16 11Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 11c1.657 0 3-1.567 3-3.5S9.657 4 8 4 5 5.567 5 7.5 6.343 11 8 11Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M3.5 20c.6-3.3 2.9-5 6-5s5.4 1.7 6 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14.5 15.2c2.4.35 4.1 1.9 4.5 4.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IFEChip({ ife }: { ife: number }) {
  const v = clamp(Math.round(ife), 0, 100);
  const label = v <= 40 ? "Fraco" : v <= 70 ? "Médio" : "Forte";
  const tone =
    v <= 40
      ? "border-error-500/30 bg-error-500/10 text-error-400"
      : v <= 70
      ? "border-warning-500/30 bg-warning-500/10 text-warning-400"
      : "border-success-500/30 bg-success-500/10 text-success-400";

  return (
    <div
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        tone
      )}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: strengthColor(v) }}
      />
      IFE {v} · {label}
    </div>
  );
}

const stateCenters: Record<
  string,
  { name: string; lng: number; lat: number; zoom: number }
> = {
  DF: { name: "Distrito Federal", lng: -47.8825, lat: -15.7942, zoom: 10.2 },
};
function buildMock(period: Period): RegionPoint[] {
  // Dados simulados da campanha no Distrito Federal.
  // Meta geral: 8.000 apoiadores. Todos os pontos ficam abaixo da meta.
  const factor = period === "7d" ? 0.72 : period === "30d" ? 1 : 1;

  const df: RegionPoint[] = [
    {
      id: "df-ceilandia",
      uf: "DF",
      regionName: "Ceilândia",
      lat: -15.8186,
      lng: -48.1044,
      supportersTotal: 1450,
      supportersActive: 1120,
      growthPct: period === "7d" ? 8.4 : period === "30d" ? 6.2 : 4.8,
      engagementAvg: period === "7d" ? 76 : period === "30d" ? 72 : 68,
      leadersActive: 21,
      ife: period === "7d" ? 92 : period === "30d" ? 88 : 84,
    },
    {
      id: "df-taguatinga",
      uf: "DF",
      regionName: "Taguatinga",
      lat: -15.8324,
      lng: -48.0566,
      supportersTotal: 1180,
      supportersActive: 930,
      growthPct: period === "7d" ? 7.1 : period === "30d" ? 5.4 : 4.1,
      engagementAvg: period === "7d" ? 72 : period === "30d" ? 69 : 65,
      leadersActive: 16,
      ife: period === "7d" ? 88 : period === "30d" ? 84 : 80,
    },
    {
      id: "df-samambaia",
      uf: "DF",
      regionName: "Samambaia",
      lat: -15.8754,
      lng: -48.0853,
      supportersTotal: 1050,
      supportersActive: 810,
      growthPct: period === "7d" ? 6.5 : period === "30d" ? 4.9 : 3.7,
      engagementAvg: period === "7d" ? 69 : period === "30d" ? 66 : 62,
      leadersActive: 13,
      ife: period === "7d" ? 84 : period === "30d" ? 80 : 76,
    },
    {
      id: "df-gama",
      uf: "DF",
      regionName: "Gama",
      lat: -16.0207,
      lng: -48.0617,
      supportersTotal: 880,
      supportersActive: 680,
      growthPct: period === "7d" ? 5.2 : period === "30d" ? 4.0 : 3.1,
      engagementAvg: period === "7d" ? 65 : period === "30d" ? 62 : 59,
      leadersActive: 10,
      ife: period === "7d" ? 79 : period === "30d" ? 75 : 72,
    },
    {
      id: "df-plano-piloto",
      uf: "DF",
      regionName: "Plano Piloto",
      lat: -15.7939,
      lng: -47.8828,
      supportersTotal: 820,
      supportersActive: 640,
      growthPct: period === "7d" ? 4.8 : period === "30d" ? 3.6 : 2.8,
      engagementAvg: period === "7d" ? 63 : period === "30d" ? 60 : 57,
      leadersActive: 9,
      ife: period === "7d" ? 75 : period === "30d" ? 72 : 68,
    },
    {
      id: "df-sobradinho",
      uf: "DF",
      regionName: "Sobradinho",
      lat: -15.6506,
      lng: -47.7922,
      supportersTotal: 760,
      supportersActive: 590,
      growthPct: period === "7d" ? 3.9 : period === "30d" ? 3.0 : 2.4,
      engagementAvg: period === "7d" ? 60 : period === "30d" ? 57 : 54,
      leadersActive: 9,
      ife: period === "7d" ? 69 : period === "30d" ? 66 : 62,
    },
    {
      id: "df-guara",
      uf: "DF",
      regionName: "Guará",
      lat: -15.8235,
      lng: -47.9788,
      supportersTotal: 680,
      supportersActive: 520,
      growthPct: period === "7d" ? 3.1 : period === "30d" ? 2.4 : 1.9,
      engagementAvg: period === "7d" ? 57 : period === "30d" ? 54 : 51,
      leadersActive: 8,
      ife: period === "7d" ? 64 : period === "30d" ? 61 : 58,
    },
    {
      id: "df-recanto",
      uf: "DF",
      regionName: "Recanto das Emas",
      lat: -15.9022,
      lng: -48.0625,
      supportersTotal: 610,
      supportersActive: 470,
      growthPct: period === "7d" ? 2.6 : period === "30d" ? 2.0 : 1.5,
      engagementAvg: period === "7d" ? 54 : period === "30d" ? 51 : 48,
      leadersActive: 7,
      ife: period === "7d" ? 58 : period === "30d" ? 55 : 52,
    },
    {
      id: "df-santa-maria",
      uf: "DF",
      regionName: "Santa Maria",
      lat: -16.0071,
      lng: -47.9871,
      supportersTotal: 570,
      supportersActive: 430,
      growthPct: period === "7d" ? 1.8 : period === "30d" ? 1.2 : 0.8,
      engagementAvg: period === "7d" ? 49 : period === "30d" ? 46 : 43,
      leadersActive: 6,
      ife: period === "7d" ? 51 : period === "30d" ? 48 : 45,
    },
  ];

  return df.map((p) => ({
    ...p,
    supportersTotal: Math.round(p.supportersTotal * factor),
    supportersActive: Math.round(p.supportersActive * factor),
  }));
}
export default function MapaTerritorialPage() {
  const MAPBOX_TOKEN =
    "pk.eyJ1IjoibHVpei1hbmRyZTIwMjYiLCJhIjoiY21tMjdyMzVuMDQzcjJybjg2eWV4OWh6MCJ9.gsJxVo1d9LeBPOJPmqus5w";

  const mapRef = useRef<mapboxgl.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  const [period, setPeriod] = useState<Period>("30d");
  const [uf, setUf] = useState<string>("DF");
  const [region, setRegion] = useState<string>("TODAS");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const points = useMemo(() => buildMock(period), [period]);

  const regionsByUf = useMemo(() => {
    const list = points
      .filter((p) => (uf === "TODOS" ? true : p.uf === uf))
      .map((p) => p.regionName);
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [points, uf]);

  const filteredPoints = useMemo(() => {
    const byUf = uf === "TODOS" ? points : points.filter((p) => p.uf === uf);
    if (region === "TODAS") return byUf;
    return byUf.filter((p) => p.regionName === region);
  }, [points, uf, region]);

  const selected = useMemo(() => {
    if (!selectedId) return null;
    return points.find((p) => p.id === selectedId) ?? null;
  }, [points, selectedId]);

  const geojson = useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: filteredPoints.map((p) => ({
        type: "Feature" as const,
        properties: {
          id: p.id,
          uf: p.uf,
          name: p.regionName,
          ife: p.ife,
          weight: heatWeight(p.ife),
          supporters: p.supportersTotal,
          active: p.supportersActive,
          growth: p.growthPct,
          leaders: p.leadersActive,
          engagement: p.engagementAvg,
        },
        geometry: {
          type: "Point" as const,
          coordinates: [p.lng, p.lat],
        },
      })),
    };
  }, [filteredPoints]);

  
const noToken = !MAPBOX_TOKEN || !MAPBOX_TOKEN.startsWith("pk.");

  useEffect(() => {
    if (noToken) return;
    if (!containerRef.current) return;
    if (mapRef.current) return;
    if (!mapboxgl.supported()) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;

    const baseCenter =
      uf === "TODOS" ? stateCenters.DF : stateCenters[uf] ?? stateCenters.DF;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [baseCenter.lng, baseCenter.lat],
      zoom: baseCenter.zoom,
      attributionControl: false,
    });

    mapRef.current = map;

    map.addControl(
      new mapboxgl.NavigationControl({ visualizePitch: true }),
      "top-right"
    );

    map.on("load", () => {
      map.addSource("regions", {
        type: "geojson",
        data: geojson as any,
      });

      map.addLayer({
        id: "heat",
        type: "heatmap",
        source: "regions",
        paint: {
          "heatmap-weight": ["get", "weight"],
          "heatmap-intensity": 1.1,
          "heatmap-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            7,
            18,
            9,
            28,
            11,
            38,
          ],
          "heatmap-opacity": 0.55,
          "heatmap-color": [
            "interpolate",
            ["linear"],
            ["heatmap-density"],
            0,
            "rgba(0,0,0,0)",
            0.2,
            "rgba(18,183,106,0.25)",
            0.45,
            "rgba(247,144,9,0.35)",
            0.7,
            "rgba(240,68,56,0.45)",
            1,
            "rgba(240,68,56,0.75)",
          ],
        },
      });

      map.addLayer({
        id: "points",
        type: "circle",
        source: "regions",
        paint: {
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            7,
            6,
            9,
            10,
            11,
            14,
          ],
          "circle-color": [
            "case",
            ["<=", ["get", "ife"], 40],
            "#f04438",
            ["<=", ["get", "ife"], 70],
            "#f79009",
            "#12b76a",
          ],
          "circle-stroke-color": "rgba(255,255,255,0.35)",
          "circle-stroke-width": 1,
          "circle-opacity": 0.95,
        },
      });

      map.on("click", "points", (e) => {
        const f = e.features?.[0];
        const id = (f?.properties as any)?.id as string | undefined;
        if (id) setSelectedId(id);
      });

      map.on("mouseenter", "points", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "points", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [noToken, MAPBOX_TOKEN, geojson, uf]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource("regions") as mapboxgl.GeoJSONSource | undefined;
    if (source) source.setData(geojson as any);
  }, [geojson]);

  useEffect(() => {
    if (region !== "TODAS") {
      const rp = points.find(
        (p) => p.uf === uf && p.regionName === region
      );
      if (rp) setSelectedId(rp.id);
    } else {
      setSelectedId(null);
    }
  }, [region, uf, points]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const center =
      uf === "TODOS" ? stateCenters.DF : stateCenters[uf] ?? stateCenters.DF;

    map.easeTo({
      center: [center.lng, center.lat],
      zoom: center.zoom,
      duration: 650,
    });
  }, [uf]);

  const ranking = useMemo(() => {
    return [...filteredPoints].sort((a, b) => b.ife - a.ife).slice(0, 5);
  }, [filteredPoints]);

  return (
    <div>
      <PageBreadcrumb pageTitle="Mapa Territorial" />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] md:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  Mapa de Calor por Região
                </div>
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Mapa territorial da campanha no Distrito Federal. Selecione uma região e clique em um ponto para ver detalhes.
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                  <IconPin />
                  <span className="font-medium">UF</span>
                  <select
                    value={uf}
                    onChange={(e) => {
                      const next = e.target.value;
                      setUf(next);
                      setRegion("TODAS");
                      setSelectedId(null);
                    }}
                    className="bg-transparent text-sm outline-none"
                  >
                    <option value="DF">DF</option>
                  </select>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                  <span className="font-medium">Região</span>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="bg-transparent text-sm outline-none"
                    disabled={false}
                  >
                    <option value="TODAS">Todas</option>
                    {regionsByUf.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                  <IconBolt />
                  <span className="font-medium">Período</span>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value as Period)}
                    className="bg-transparent text-sm outline-none"
                  >
                    <option value="7d">7 dias</option>
                    <option value="30d">30 dias</option>
                    <option value="90d">90 dias</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
              {noToken ? (
                <div className="flex h-[520px] w-full items-center justify-center bg-gray-950 text-sm text-gray-300">
                  Token do Mapbox inválido/ausente. Cole um token começando com pk.
                </div>
              ) : (
                <div ref={containerRef} className="h-[520px] w-full bg-gray-900" />
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Regiões exibidas
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                  {filteredPoints.length}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Apoiadores (total)
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                  {filteredPoints
                    .reduce((acc, p) => acc + p.supportersTotal, 0)
                    .toLocaleString("pt-BR")}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Apoiadores (ativos)
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                  {filteredPoints
                    .reduce((acc, p) => acc + p.supportersActive, 0)
                    .toLocaleString("pt-BR")}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 space-y-4 xl:col-span-4 md:space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Detalhes da Região
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Clique em um ponto no mapa.
            </div>

            {selected ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-base font-semibold text-gray-800 dark:text-white/90">
                      {selected.regionName}
                    </div>
                    <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      UF: {selected.uf} · Período: {period}
                    </div>
                  </div>
                  <IFEChip ife={selected.ife} />
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <IconUsers />
                      Apoiadores (total)
                    </div>
                    <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
                      {selected.supportersTotal.toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <IconUsers />
                      Apoiadores (ativos)
                    </div>
                    <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
                      {selected.supportersActive.toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Crescimento
                    </div>
                    <div
                      className={clsx(
                        "mt-1 text-lg font-semibold",
                        selected.growthPct >= 0
                          ? "text-success-500"
                          : "text-error-500"
                      )}
                    >
                      {selected.growthPct >= 0 ? "↑" : "↓"}{" "}
                      {Math.abs(selected.growthPct).toFixed(1)}%
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Engajamento médio
                    </div>
                    <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
                      {selected.engagementAvg}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Lideranças ativas
                    </div>
                    <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
                      {selected.leadersActive}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="mt-2 inline-flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  Exportar dados da região
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                Selecione uma região no mapa para visualizar as métricas.
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Ranking Regional
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Top regiões por IFE
            </div>

            <div className="mt-5 space-y-3">
              {ranking.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={clsx(
                    "w-full rounded-xl border px-4 py-3 text-left transition",
                    selectedId === r.id
                      ? "border-brand-500/30 bg-brand-500/10 dark:border-brand-500/25"
                      : "border-gray-200 bg-gray-50 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                        {idx + 1}. {r.regionName}
                      </div>
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {r.supportersActive.toLocaleString("pt-BR")} ativos ·{" "}
                        {r.supportersTotal.toLocaleString("pt-BR")} total
                      </div>
                    </div>
                    <div
                      className="text-sm font-semibold"
                      style={{ color: strengthColor(r.ife) }}
                    >
                      {Math.round(r.ife)}
                    </div>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${clamp(r.ife, 0, 100)}%`,
                        background: "#c9a962",
                      }}
                    />
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Comparativo entre regiões
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}