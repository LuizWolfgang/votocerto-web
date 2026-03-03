"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import mapboxgl from "mapbox-gl";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

type Period = "7d" | "30d";
type Layer = "score" | "verified" | "engagement" | "presence";

type ZoneMetrics = {
  verified: number;
  engaged: number;
  present: number;
  qualified: number;
};

type RegionPoint = {
  id: string;
  uf: string;

  regionName: string;
  zoneName: string;

  lat: number;
  lng: number;

  supportersTotal: number;
  supportersActive: number;

  verifiedTotal: number;
  engagementAvg: number;
  presenceTotal: number;

  growthPct: number;
  leadersActive: number;
  ife: number;

  leaderName: string;
  lastActivityLabel: string;
  alerts: string[];
  metrics7d: ZoneMetrics;
  metrics30d: ZoneMetrics;
};

type GeoJSONFeatureCollection = {
  type: "FeatureCollection";
  features: Array<{
    type: "Feature";
    properties: {
      id: string;
      uf: string;
      region: string;
      zone: string;
      ife: number;
      weight: number;
    };
    geometry: {
      type: "Point";
      coordinates: [number, number];
    };
  }>;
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

function badgeTone(ife: number) {
  const v = clamp(ife, 0, 100);
  return v <= 40
    ? "border-error-500/30 bg-error-500/10 text-error-400"
    : v <= 70
    ? "border-warning-500/30 bg-warning-500/10 text-warning-400"
    : "border-success-500/30 bg-success-500/10 text-success-400";
}

function ifeLabel(ife: number) {
  const v = clamp(Math.round(ife), 0, 100);
  return v <= 40 ? "Fraco" : v <= 70 ? "Médio" : "Forte";
}

function heatWeightByLayer(p: RegionPoint, layer: Layer) {
  const score = clamp(p.ife / 100, 0.1, 1);
  const verified = clamp(
    p.verifiedTotal / Math.max(1, p.supportersTotal),
    0.1,
    1
  );
  const engagement = clamp(p.engagementAvg / 100, 0.1, 1);
  const presence = clamp(
    p.presenceTotal / Math.max(1, p.supportersTotal),
    0.1,
    1
  );

  if (layer === "score") return score;
  if (layer === "verified") return verified;
  if (layer === "engagement") return engagement;
  return presence;
}

function layerValue(p: RegionPoint, layer: Layer) {
  if (layer === "score") return Math.round(p.ife);
  if (layer === "verified") return p.verifiedTotal;
  if (layer === "engagement") return p.engagementAvg;
  return p.presenceTotal;
}

function layerValueLabel(p: RegionPoint, layer: Layer) {
  if (layer === "score") return `${Math.round(p.ife)} pts`;
  if (layer === "verified")
    return `${p.verifiedTotal.toLocaleString("pt-BR")} verificados`;
  if (layer === "engagement") return `${p.engagementAvg} engaj. médio`;
  return `${p.presenceTotal.toLocaleString("pt-BR")} presenças`;
}

function layerTitle(layer: Layer) {
  if (layer === "score") return "Score (IFE)";
  if (layer === "verified") return "Base verificada";
  if (layer === "engagement") return "Engajamento";
  return "Presença";
}

function IconChevron() {
  return (
    <svg className="h-4 w-4 opacity-80" viewBox="0 0 24 24" fill="none">
      <path
        d="M7 10l5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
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
  return (
    <div
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        badgeTone(v)
      )}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: strengthColor(v) }}
      />
      IFE {v} · {ifeLabel(v)}
    </div>
  );
}

type SelectOption<T> = { value: T; label: string };

function SelectDark<T>({
  value,
  onChange,
  options,
  leftIcon,
  label,
  widthClass = "w-[240px]",
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<SelectOption<T>>;
  leftIcon?: React.ReactNode;
  label?: string;
  widthClass?: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(() => {
    const found = options.find((o) => Object.is(o.value, value));
    return found ?? options[0] ?? null;
  }, [options, value]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (btnRef.current?.contains(t)) return;
      if (popRef.current?.contains(t)) return;
      setOpen(false);
      setActiveIndex(-1);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return;

      if (e.key === "Escape") {
        setOpen(false);
        setActiveIndex(-1);
        btnRef.current?.focus();
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) =>
          Math.min(options.length - 1, i < 0 ? 0 : i + 1)
        );
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) =>
          Math.max(0, i < 0 ? options.length - 1 : i - 1)
        );
      }

      if (e.key === "Enter") {
        e.preventDefault();
        const opt = options[activeIndex];
        if (opt) {
          onChange(opt.value);
          setOpen(false);
          setActiveIndex(-1);
          btnRef.current?.focus();
        }
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, activeIndex, options, onChange]);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;

      if (next) {
        const idx = Math.max(
          0,
          options.findIndex((o) => Object.is(o.value, value))
        );
        setActiveIndex(idx);
      } else {
        setActiveIndex(-1);
      }

      return next;
    });
  };

  return (
    <div className={clsx("relative", widthClass)}>
      {label ? (
        <div className="mb-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
          {label}
        </div>
      ) : null}

      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        className={clsx(
          "h-11 w-full rounded-xl border px-3 text-left text-sm font-semibold",
          "flex items-center justify-between gap-3",
          "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
          "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/[0.03]"
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {leftIcon ? (
            <span className="text-gray-500 dark:text-gray-400">{leftIcon}</span>
          ) : null}
          <span className="truncate">{selected?.label ?? "Selecione"}</span>
        </span>

        <span
          className={clsx(
            "text-gray-500 dark:text-gray-400 transition",
            open ? "rotate-180" : "rotate-0"
          )}
        >
          <IconChevron />
        </span>
      </button>

      {open ? (
        <div
          ref={popRef}
          className={clsx(
            "absolute left-0 z-[60] mt-2 w-full overflow-hidden rounded-xl border shadow-2xl",
            "border-gray-200 bg-white",
            "dark:border-gray-800 dark:bg-gray-950"
          )}
        >
          <div className="max-h-64 overflow-auto py-1">
            {options.map((opt, idx) => {
              const isSelected = Object.is(opt.value, value);
              const isActive = idx === activeIndex;

              return (
                <button
                  key={`${idx}-${String(opt.label)}`}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setActiveIndex(-1);
                    btnRef.current?.focus();
                  }}
                  className={clsx(
                    "w-full px-3 py-2 text-left text-sm",
                    "flex items-center justify-between gap-3",
                    isSelected
                      ? "bg-brand-500/10 text-brand-600 dark:text-brand-300"
                      : "text-gray-700 dark:text-gray-200",
                    isActive && !isSelected
                      ? "bg-gray-100 dark:bg-white/[0.06]"
                      : "bg-transparent",
                    "hover:bg-gray-100 dark:hover:bg-white/[0.06]"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected ? (
                    <span className="text-xs opacity-80">Selecionado</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** ✅ DRAWER: agora NUNCA corta (w em vw no mobile + max-w 100vw) */
function Drawer({
  open,
  onClose,
  zone,
}: {
  open: boolean;
  onClose: () => void;
  zone: RegionPoint | null;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      className={clsx(
        "fixed inset-0 z-[9999]",
        open ? "pointer-events-auto" : "pointer-events-none"
      )}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={clsx(
          "absolute inset-0 bg-black/50 transition-opacity",
          open ? "opacity-100" : "opacity-0"
        )}
      />

      <div
        className={clsx(
          // posição + altura
          " absolute right-0 top-24 h-[80dvh]",
          // ✅ largura responsiva que NÃO corta
          "w-[90vw] max-w-[100vw] sm:w-[520px] sm:max-w-[520px]",
          // visual
          "transform bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-950",
          "border-l border-gray-200 dark:border-gray-800",
          "rounded-l-2xl",
          open ? "translate-x-0" : "translate-x-full"
        )}
        style={{
          // ✅ garante que não vai “passar” do lado direito nem com layouts estranhos
          right: 0,
        }}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-gray-200 px-4 py-4 dark:border-gray-800 sm:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Inteligência Territorial
                </div>
                <div className="mt-1 truncate text-lg font-semibold text-gray-800 dark:text-gray-200">
                  {zone ? `${zone.zoneName} · ${zone.regionName}` : "Zona"}
                </div>

                {zone ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <IFEChip ife={zone.ife} />
                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                      UF {zone.uf}
                    </span>
                  </div>
                ) : null}
              </div>

              <button
                onClick={onClose}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Fechar
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
            {!zone ? (
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                Selecione uma zona para ver detalhes.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Líder responsável
                  </div>
                  <div className="mt-1 text-base font-semibold text-gray-800 dark:text-gray-200">
                    {zone.leaderName}
                  </div>
                  <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Última atividade:{" "}
                    <span className="font-semibold text-gray-700 dark:text-gray-200">
                      {zone.lastActivityLabel}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
                  <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Métricas
                  </div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Comparativo 7d x 30d
                  </div>

                  <div className="mt-4 space-y-3">
                    {[
                      { label: "Verificados", k: "verified" as const },
                      { label: "Engajados", k: "engaged" as const },
                      { label: "Presentes", k: "present" as const },
                      { label: "Qualificados", k: "qualified" as const },
                    ].map((row) => (
                      <div
                        key={row.k}
                        className="grid grid-cols-12 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900"
                      >
                        <div className="col-span-5 text-xs font-semibold text-gray-700 dark:text-gray-200">
                          {row.label}
                        </div>
                        <div className="col-span-3 text-right text-xs text-gray-500 dark:text-gray-400">
                          7d
                        </div>
                        <div className="col-span-4 text-right text-sm font-semibold text-gray-800 dark:text-gray-200">
                          {zone.metrics7d[row.k].toLocaleString("pt-BR")}
                        </div>

                        <div className="col-span-5" />
                        <div className="col-span-3 text-right text-xs text-gray-500 dark:text-gray-400">
                          30d
                        </div>
                        <div className="col-span-4 text-right text-sm font-semibold text-gray-800 dark:text-gray-200">
                          {zone.metrics30d[row.k].toLocaleString("pt-BR")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
                  <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Alertas da zona
                  </div>
                  <div className="mt-3 space-y-2">
                    {zone.alerts.length ? (
                      zone.alerts.map((a, i) => (
                        <div
                          key={`${i}-${a}`}
                          className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
                        >
                          {a}
                        </div>
                      ))
                    ) : (
                      <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                        Nenhum alerta no momento.
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                    Solicitar mensagem
                  </button>
                  <button className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                    Solicitar material
                  </button>
                  <button className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800">
                    Criar tarefa
                  </button>
                  <button className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-brand-500/10 px-4 py-3 text-sm font-semibold text-brand-600 hover:bg-brand-500/15 dark:border-gray-800 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/20">
                    Ver apoiadores
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 px-4 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400 sm:px-5">
            Dica: No backend, retorne “zonaId, leader, lastActivity, alerts e
            métricas 7d/30d” já agregadas.
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

const stateCenters: Record<
  string,
  { name: string; lng: number; lat: number; zoom: number }
> = {
  DF: { name: "Distrito Federal", lng: -47.8825, lat: -15.7942, zoom: 10.2 },
  SP: { name: "São Paulo", lng: -46.6333, lat: -23.5505, zoom: 8.3 },
  RJ: { name: "Rio de Janeiro", lng: -43.1729, lat: -22.9068, zoom: 8.6 },
};

function buildMock(period: Period): RegionPoint[] {
  const mul = period === "7d" ? 1 : 1.35;

  const mkMetrics = (
    base: number
  ): { m7: ZoneMetrics; m30: ZoneMetrics } => ({
    m7: {
      verified: Math.round(base * 0.35),
      engaged: Math.round(base * 0.22),
      present: Math.round(base * 0.14),
      qualified: Math.round(base * 0.18),
    },
    m30: {
      verified: Math.round(base * 0.45),
      engaged: Math.round(base * 0.3),
      present: Math.round(base * 0.2),
      qualified: Math.round(base * 0.26),
    },
  });

  const df: RegionPoint[] = [
    (() => {
      const base = Math.round(1200 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "df-ceilandia-z1",
        uf: "DF",
        regionName: "Ceilândia",
        zoneName: "Zona 01",
        lat: -15.8186,
        lng: -48.1044,
        supportersTotal: 12800,
        supportersActive: 8600,
        verifiedTotal: 6400,
        presenceTotal: 2100,
        growthPct: period === "7d" ? 9.4 : 6.2,
        engagementAvg: period === "7d" ? 62 : 58,
        leadersActive: 84,
        ife: period === "7d" ? 74 : 69,
        leaderName: "Rafael Martins",
        lastActivityLabel: "há 2 dias",
        alerts: ["Baixa taxa de verificação SMS", "Faltas em 2 eventos recentes"],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
    (() => {
      const base = Math.round(900 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "df-taguatinga-z2",
        uf: "DF",
        regionName: "Taguatinga",
        zoneName: "Zona 02",
        lat: -15.8324,
        lng: -48.0566,
        supportersTotal: 9800,
        supportersActive: 6900,
        verifiedTotal: 5100,
        presenceTotal: 1600,
        growthPct: period === "7d" ? 6.1 : 4.8,
        engagementAvg: period === "7d" ? 57 : 55,
        leadersActive: 61,
        ife: period === "7d" ? 63 : 60,
        leaderName: "Camila Rocha",
        lastActivityLabel: "ontem",
        alerts: ["Engajamento abaixo do alvo da campanha"],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
    (() => {
      const base = Math.round(700 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "df-aguas-claras-z3",
        uf: "DF",
        regionName: "Águas Claras",
        zoneName: "Zona 03",
        lat: -15.833,
        lng: -48.0316,
        supportersTotal: 6200,
        supportersActive: 5200,
        verifiedTotal: 4800,
        presenceTotal: 1900,
        growthPct: period === "7d" ? 11.8 : 8.2,
        engagementAvg: period === "7d" ? 70 : 66,
        leadersActive: 44,
        ife: period === "7d" ? 82 : 78,
        leaderName: "Diego Ferreira",
        lastActivityLabel: "há 6 horas",
        alerts: [],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
  ];

  const sp: RegionPoint[] = [
    (() => {
      const base = Math.round(2400 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "sp-capital-z1",
        uf: "SP",
        regionName: "São Paulo (Capital)",
        zoneName: "Zona 11",
        lat: -23.5505,
        lng: -46.6333,
        supportersTotal: 52000,
        supportersActive: 36100,
        verifiedTotal: 28400,
        presenceTotal: 8800,
        growthPct: period === "7d" ? 8.3 : 6.1,
        engagementAvg: period === "7d" ? 63 : 60,
        leadersActive: 340,
        ife: period === "7d" ? 76 : 72,
        leaderName: "Pedro Oliveira",
        lastActivityLabel: "há 1 dia",
        alerts: ["Presença baixa na última semana"],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
    (() => {
      const base = Math.round(1100 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "sp-campinas-z2",
        uf: "SP",
        regionName: "Campinas",
        zoneName: "Zona 12",
        lat: -22.9056,
        lng: -47.0608,
        supportersTotal: 13900,
        supportersActive: 10100,
        verifiedTotal: 7900,
        presenceTotal: 2600,
        growthPct: period === "7d" ? 10.4 : 7.6,
        engagementAvg: period === "7d" ? 69 : 65,
        leadersActive: 96,
        ife: period === "7d" ? 83 : 78,
        leaderName: "Ana Paula Costa",
        lastActivityLabel: "hoje",
        alerts: [],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
  ];

  const rj: RegionPoint[] = [
    (() => {
      const base = Math.round(1500 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "rj-capital-z1",
        uf: "RJ",
        regionName: "Rio de Janeiro (Capital)",
        zoneName: "Zona 21",
        lat: -22.9068,
        lng: -43.1729,
        supportersTotal: 28000,
        supportersActive: 16800,
        verifiedTotal: 11000,
        presenceTotal: 4200,
        growthPct: period === "7d" ? 4.8 : 3.5,
        engagementAvg: period === "7d" ? 53 : 51,
        leadersActive: 180,
        ife: period === "7d" ? 58 : 55,
        leaderName: "Roberto Santos",
        lastActivityLabel: "há 3 dias",
        alerts: ["Queda no crescimento da base", "Reforçar verificação via SMS"],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
    (() => {
      const base = Math.round(800 * mul);
      const { m7, m30 } = mkMetrics(base);
      return {
        id: "rj-niteroi-z2",
        uf: "RJ",
        regionName: "Niterói",
        zoneName: "Zona 22",
        lat: -22.8859,
        lng: -43.115,
        supportersTotal: 9100,
        supportersActive: 6500,
        verifiedTotal: 5200,
        presenceTotal: 1700,
        growthPct: period === "7d" ? 7.1 : 5.4,
        engagementAvg: period === "7d" ? 62 : 59,
        leadersActive: 66,
        ife: period === "7d" ? 72 : 67,
        leaderName: "Fernanda Souza",
        lastActivityLabel: "há 12 horas",
        alerts: ["Pendência de material para evento"],
        metrics7d: m7,
        metrics30d: m30,
      };
    })(),
  ];

  return [...df, ...sp, ...rj];
}

export default function MapaTerritorialPage() {
  const MAPBOX_TOKEN =
    "pk.eyJ1IjoibHVpei1hbmRyZTIwMjYiLCJhIjoiY21tMjdyMzVuMDQzcjJybjg2eWV4OWh6MCJ9.gsJxVo1d9LeBPOJPmqus5w";

  const mapRef = useRef<mapboxgl.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const geojsonRef = useRef<GeoJSONFeatureCollection | null>(null);

  const [period, setPeriod] = useState<Period>("7d");
  const [layer, setLayer] = useState<Layer>("score");
  const [uf, setUf] = useState<string>("DF");
  const [region, setRegion] = useState<string>("TODAS");
  const [zone, setZone] = useState<string>("TODAS");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [viewMode, setViewMode] = useState<"map" | "grid">("grid");

  const points = useMemo(() => buildMock(period), [period]);

  const regionsByUf = useMemo(() => {
    const list = points
      .filter((p) => (uf === "TODOS" ? true : p.uf === uf))
      .map((p) => p.regionName);
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [points, uf]);

  const zonesByRegion = useMemo(() => {
    const base = points.filter((p) => (uf === "TODOS" ? true : p.uf === uf));
    const byRegion =
      region === "TODAS" ? base : base.filter((p) => p.regionName === region);
    const list = byRegion.map((p) => p.zoneName);
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [points, uf, region]);

  const filteredPoints = useMemo(() => {
    const byUf = uf === "TODOS" ? points : points.filter((p) => p.uf === uf);
    const byRegion =
      region === "TODAS" ? byUf : byUf.filter((p) => p.regionName === region);
    const byZone =
      zone === "TODAS" ? byRegion : byRegion.filter((p) => p.zoneName === zone);
    return byZone;
  }, [points, uf, region, zone]);

  const selected = useMemo(() => {
    if (!selectedId) return null;
    return points.find((p) => p.id === selectedId) ?? null;
  }, [points, selectedId]);

  const geojson = useMemo<GeoJSONFeatureCollection>(() => {
    return {
      type: "FeatureCollection",
      features: filteredPoints.map((p) => ({
        type: "Feature",
        properties: {
          id: p.id,
          uf: p.uf,
          region: p.regionName,
          zone: p.zoneName,
          ife: p.ife,
          weight: heatWeightByLayer(p, layer),
        },
        geometry: { type: "Point", coordinates: [p.lng, p.lat] },
      })),
    };
  }, [filteredPoints, layer]);

  useEffect(() => {
    geojsonRef.current = geojson;
  }, [geojson]);

  const noToken = !MAPBOX_TOKEN || !MAPBOX_TOKEN.startsWith("pk.");

  useEffect(() => {
    if (viewMode !== "map") {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      return;
    }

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
      map.addSource("zones", {
        type: "geojson",
        data: (geojsonRef.current ?? geojson) as any,
      });

      map.addLayer({
        id: "heat",
        type: "heatmap",
        source: "zones",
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
        source: "zones",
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
        if (id) {
          setSelectedId(id);
          setDrawerOpen(true);
        }
      });

      map.on(
        "mouseenter",
        "points",
        () => (map.getCanvas().style.cursor = "pointer")
      );
      map.on("mouseleave", "points", () => (map.getCanvas().style.cursor = ""));

      requestAnimationFrame(() => map.resize());
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [viewMode, noToken, uf, geojson]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource("zones") as mapboxgl.GeoJSONSource | undefined;
    if (source) source.setData(geojson as any);
  }, [geojson]);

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

  const gridSorted = useMemo(() => {
    return [...filteredPoints].sort(
      (a, b) => layerValue(b, layer) - layerValue(a, layer)
    );
  }, [filteredPoints, layer]);

  const layerOptions: SelectOption<Layer>[] = [
    { value: "score", label: "Score" },
    { value: "verified", label: "Base verificada" },
    { value: "engagement", label: "Engajamento" },
    { value: "presence", label: "Presença" },
  ];

  const ufOptions: SelectOption<string>[] = [
    { value: "DF", label: "DF" },
    { value: "SP", label: "SP" },
    { value: "RJ", label: "RJ" },
    { value: "TODOS", label: "Todos" },
  ];

  const regionOptions: SelectOption<string>[] = [
    { value: "TODAS", label: "Todas" },
    ...regionsByUf.map((r) => ({ value: r, label: r })),
  ];

  const zoneOptions: SelectOption<string>[] = [
    { value: "TODAS", label: "Todas" },
    ...zonesByRegion.map((z) => ({ value: z, label: z })),
  ];

  const periodOptions: SelectOption<Period>[] = [
    { value: "7d", label: "7 dias" },
    { value: "30d", label: "30 dias" },
  ];

  return (
    <div>
      <PageBreadcrumb pageTitle="Mapa Territorial" />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        zone={selected}
      />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] md:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                  Inteligência Territorial — Mapa de calor
                </div>
                <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Filtre a camada, região e zona. Clique em uma zona para abrir
                  o painel.
                </div>
              </div>

              <div
                className={clsx(
                  "inline-flex overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-gray-900",
                  "w-full sm:w-auto"
                )}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={clsx(
                    "flex-1 px-4 py-2 text-sm font-semibold text-center sm:flex-initial",
                    viewMode === "grid"
                      ? "bg-brand-500/10 text-brand-600 dark:text-brand-300"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                  )}
                >
                  Grid
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("map")}
                  className={clsx(
                    "flex-1 px-4 py-2 text-sm font-semibold text-center sm:flex-initial",
                    viewMode === "map"
                      ? "bg-brand-500/10 text-brand-600 dark:text-brand-300"
                      : "text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                  )}
                >
                  Mapa
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <SelectDark
                value={layer}
                onChange={setLayer}
                options={layerOptions}
                leftIcon={<IconBolt />}
                widthClass="w-[260px]"
              />

              <SelectDark
                value={uf}
                onChange={(v) => {
                  setUf(v);
                  setRegion("TODAS");
                  setZone("TODAS");
                  setSelectedId(null);
                }}
                options={ufOptions}
                leftIcon={<IconPin />}
                widthClass="w-[200px]"
              />

              <SelectDark
                value={region}
                onChange={(v) => {
                  setRegion(v);
                  setZone("TODAS");
                  setSelectedId(null);
                }}
                options={regionOptions}
                widthClass="w-[280px]"
              />

              <SelectDark
                value={zone}
                onChange={(v) => {
                  setZone(v);
                  setSelectedId(null);
                }}
                options={zoneOptions}
                widthClass="w-[240px]"
              />

              <SelectDark
                value={period}
                onChange={setPeriod}
                options={periodOptions}
                leftIcon={<IconBolt />}
                widthClass="w-[200px]"
              />
            </div>

            {viewMode === "map" ? (
              <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
                {noToken ? (
                  <div className="flex h-[380px] sm:h-[520px] w-full items-center justify-center bg-gray-950 text-sm text-gray-300">
                    Token do Mapbox inválido/ausente. Cole um token começando com
                    pk.
                  </div>
                ) : (
                  <div
                    ref={containerRef}
                    className="h-[380px] sm:h-[520px] w-full bg-gray-900"
                  />
                )}
              </div>
            ) : (
              <div className="mt-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Visualização em grid por zona · Camada:{" "}
                    <span className="font-semibold text-gray-700 dark:text-gray-200">
                      {layerTitle(layer)}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    {gridSorted.length} zonas
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {gridSorted.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSelectedId(p.id);
                        setDrawerOpen(true);
                      }}
                      className={clsx(
                        "group rounded-2xl border p-4 text-left transition",
                        "border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                            {p.zoneName} · {p.regionName}
                          </div>
                          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            UF {p.uf} · Período {period}
                          </div>
                        </div>

                        <div
                          className={clsx(
                            "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                            badgeTone(p.ife)
                          )}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ background: strengthColor(p.ife) }}
                          />
                          {ifeLabel(p.ife)}
                        </div>
                      </div>

                      <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {layerTitle(layer)}
                        </div>
                        <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-gray-200">
                          {layerValueLabel(p, layer)}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-2">
                          <IconUsers />
                          {p.supportersActive.toLocaleString("pt-BR")} ativos
                        </span>
                        <span
                          className="font-semibold"
                          style={{ color: strengthColor(p.ife) }}
                        >
                          IFE {Math.round(p.ife)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Zonas exibidas
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-gray-200">
                  {filteredPoints.length}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Apoiadores (total)
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-gray-200">
                  {filteredPoints
                    .reduce((acc, p) => acc + p.supportersTotal, 0)
                    .toLocaleString("pt-BR")}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Camada: {layerTitle(layer)}
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-gray-200">
                  {layer === "score"
                    ? `${Math.round(
                        filteredPoints.reduce((acc, p) => acc + p.ife, 0) /
                          Math.max(1, filteredPoints.length)
                      )} pts (média)`
                    : layer === "engagement"
                    ? `${Math.round(
                        filteredPoints.reduce(
                          (acc, p) => acc + p.engagementAvg,
                          0
                        ) / Math.max(1, filteredPoints.length)
                      )} (médio)`
                    : layer === "verified"
                    ? `${filteredPoints
                        .reduce((acc, p) => acc + p.verifiedTotal, 0)
                        .toLocaleString("pt-BR")}`
                    : `${filteredPoints
                        .reduce((acc, p) => acc + p.presenceTotal, 0)
                        .toLocaleString("pt-BR")}`}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="text-lg font-semibold text-gray-800 dark:text-gray-200">
              Ranking Regional
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Top zonas por IFE (clique para abrir detalhes)
            </div>

            <div className="mt-5 space-y-3">
              {ranking.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(r.id);
                    setDrawerOpen(true);
                  }}
                  className={clsx(
                    "w-full rounded-xl border px-4 py-3 text-left transition",
                    selectedId === r.id
                      ? "border-brand-500/30 bg-brand-500/10 dark:border-brand-500/25"
                      : "border-gray-200 bg-gray-50 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {idx + 1}. {r.zoneName} · {r.regionName}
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