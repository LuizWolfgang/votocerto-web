"use client";

import React, { useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

type Tab = "zones" | "leaders";
type StatusTone = "good" | "mid" | "bad";

type ZoneRankRow = {
  id: string;
  position: number;
  zone: string;
  region: string;
  uf: string;
  score: number; // 0..100
  qualified: number;
  growth7dPct: number; // pode ser negativo
  status: StatusTone;
};

type LeaderRankRow = {
  id: string;
  position: number;
  leader: string;
  zone: string;
  region: string;
  uf: string;
  qualified: number;
  presences: number;
  activityLabel: string; // ex: "hoje", "há 2 dias"
  status: StatusTone;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function fmt(n: number) {
  return n.toLocaleString("pt-BR");
}

function statusBadge(tone: StatusTone) {
  const map = {
    good: "border-success-500/30 bg-success-500/10 text-success-400",
    mid: "border-warning-500/30 bg-warning-500/10 text-warning-400",
    bad: "border-error-500/30 bg-error-500/10 text-error-400",
  } as const;

  const label = {
    good: "Forte",
    mid: "Médio",
    bad: "Fraco",
  } as const;

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        map[tone]
      )}
    >
      {label[tone]}
    </span>
  );
}

function scoreColor(score: number) {
  const v = clamp(score, 0, 100);
  if (v <= 40) return "#f04438";
  if (v <= 70) return "#f79009";
  return "#12b76a";
}

function chip(text: string) {
  return (
    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">
      {text}
    </span>
  );
}

function buildMockZones(): ZoneRankRow[] {
  const rows: Omit<ZoneRankRow, "position">[] = [
    {
      id: "df-z03",
      zone: "Zona 03",
      region: "Águas Claras",
      uf: "DF",
      score: 82,
      qualified: 1500,
      growth7dPct: 8.6,
      status: "good",
    },
    {
      id: "sp-z12",
      zone: "Zona 12",
      region: "Campinas",
      uf: "SP",
      score: 83,
      qualified: 1900,
      growth7dPct: 6.9,
      status: "good",
    },
    {
      id: "sp-z11",
      zone: "Zona 11",
      region: "São Paulo (Capital)",
      uf: "SP",
      score: 76,
      qualified: 6500,
      growth7dPct: 4.2,
      status: "good",
    },
    {
      id: "df-z01",
      zone: "Zona 01",
      region: "Ceilândia",
      uf: "DF",
      score: 74,
      qualified: 1600,
      growth7dPct: 3.4,
      status: "good",
    },
    {
      id: "rj-z22",
      zone: "Zona 22",
      region: "Niterói",
      uf: "RJ",
      score: 72,
      qualified: 1200,
      growth7dPct: 2.1,
      status: "mid",
    },
    {
      id: "df-z02",
      zone: "Zona 02",
      region: "Taguatinga",
      uf: "DF",
      score: 63,
      qualified: 1200,
      growth7dPct: 1.2,
      status: "mid",
    },
    {
      id: "rj-z21",
      zone: "Zona 21",
      region: "Rio de Janeiro (Capital)",
      uf: "RJ",
      score: 58,
      qualified: 3100,
      growth7dPct: -0.8,
      status: "bad",
    },
  ];

  // ordena por score desc, desempate por qualificados
  const sorted = [...rows].sort(
    (a, b) => b.score - a.score || b.qualified - a.qualified
  );
  return sorted.map((r, i) => ({ ...r, position: i + 1 }));
}

function buildMockLeaders(): LeaderRankRow[] {
  const rows: Omit<LeaderRankRow, "position">[] = [
    {
      id: "l-ana",
      leader: "Ana Paula Costa",
      zone: "Zona 12",
      region: "Campinas",
      uf: "SP",
      qualified: 1900,
      presences: 2600,
      activityLabel: "hoje",
      status: "good",
    },
    {
      id: "l-pedro",
      leader: "Pedro Oliveira",
      zone: "Zona 11",
      region: "São Paulo (Capital)",
      uf: "SP",
      qualified: 6500,
      presences: 8800,
      activityLabel: "há 1 dia",
      status: "good",
    },
    {
      id: "l-diego",
      leader: "Diego Ferreira",
      zone: "Zona 03",
      region: "Águas Claras",
      uf: "DF",
      qualified: 1500,
      presences: 1900,
      activityLabel: "há 6 horas",
      status: "good",
    },
    {
      id: "l-rafael",
      leader: "Rafael Martins",
      zone: "Zona 01",
      region: "Ceilândia",
      uf: "DF",
      qualified: 1600,
      presences: 2100,
      activityLabel: "há 2 dias",
      status: "mid",
    },
    {
      id: "l-fernanda",
      leader: "Fernanda Souza",
      zone: "Zona 22",
      region: "Niterói",
      uf: "RJ",
      qualified: 1200,
      presences: 1700,
      activityLabel: "há 12 horas",
      status: "mid",
    },
    {
      id: "l-roberto",
      leader: "Roberto Santos",
      zone: "Zona 21",
      region: "Rio de Janeiro (Capital)",
      uf: "RJ",
      qualified: 3100,
      presences: 4200,
      activityLabel: "há 3 dias",
      status: "bad",
    },
  ];

  // ordena por qualificados desc, desempate por presenças
  const sorted = [...rows].sort(
    (a, b) => b.qualified - a.qualified || b.presences - a.presences
  );
  return sorted.map((r, i) => ({ ...r, position: i + 1 }));
}

export default function RankingPage() {
  const [tab, setTab] = useState<Tab>("zones");

  // (opcional) filtros simples para manter padrão do site
  const [uf, setUf] = useState<string>("TODOS");
  const [query, setQuery] = useState("");

  const zones = useMemo(() => buildMockZones(), []);
  const leaders = useMemo(() => buildMockLeaders(), []);

  const zonesFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return zones.filter((r) => {
      const byUf = uf === "TODOS" ? true : r.uf === uf;
      const byQ =
        !q ||
        r.zone.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q) ||
        r.uf.toLowerCase().includes(q);
      return byUf && byQ;
    });
  }, [zones, uf, query]);

  const leadersFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leaders.filter((r) => {
      const byUf = uf === "TODOS" ? true : r.uf === uf;
      const byQ =
        !q ||
        r.leader.toLowerCase().includes(q) ||
        r.zone.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q) ||
        r.uf.toLowerCase().includes(q);
      return byUf && byQ;
    });
  }, [leaders, uf, query]);

  return (
    <div className="text-white">
      <PageBreadcrumb pageTitle="Ranking" />

      {/* Topo */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          
          <div className="text-sm text-gray-500 dark:text-white/60">
            Compare desempenho por zonas e líderes.
          </div>
        </div>
      </div>

      {/* Abas + filtros (responsivo) */}
      <div className="mb-5 grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="grid grid-cols-2">
              <button
                type="button"
                onClick={() => setTab("zones")}
                className={clsx(
                  "px-3 py-2 text-sm font-semibold",
                  tab === "zones"
                    ? "bg-amber-500/15 text-amber-300"
                    : "text-gray-600 hover:bg-gray-50 dark:text-white/70 dark:hover:bg-white/[0.03]"
                )}
              >
                Zonas
              </button>
              <button
                type="button"
                onClick={() => setTab("leaders")}
                className={clsx(
                  "px-3 py-2 text-sm font-semibold",
                  tab === "leaders"
                    ? "bg-amber-500/15 text-amber-300"
                    : "text-gray-600 hover:bg-gray-50 dark:text-white/70 dark:hover:bg-white/[0.03]"
                )}
              >
                Líderes
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === "zones"
                  ? "Buscar zona, região ou UF..."
                  : "Buscar líder, zona, região ou UF..."
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
            />
          </div>

          <div>
            <select
              value={uf}
              onChange={(e) => setUf(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
            >
              <option value="TODOS">UF: Todas</option>
              <option value="DF">DF</option>
              <option value="SP">SP</option>
              <option value="RJ">RJ</option>
            </select>
          </div>
        </div>
      </div>

      {/* ===== ZONAS ===== */}
      {tab === "zones" ? (
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
            <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Ranking — Zonas
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
              Posição, Zona, Score, Qualificados, Cresc. 7d e Status.
            </div>
          </div>

          {/* Desktop/Tablet */}
          <div className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200 text-left text-gray-500 dark:border-gray-800 dark:text-white/60">
                  <tr>
                    <th className="p-4">Posição</th>
                    <th>Zona</th>
                    <th>Score</th>
                    <th>Qualificados</th>
                    <th>Cresc. 7d</th>
                    <th className="pr-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {zonesFiltered.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-gray-200 dark:border-gray-800"
                    >
                      <td className="p-4 font-semibold text-gray-800 dark:text-white/90">
                        #{r.position}
                      </td>
                      <td>
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          {r.zone}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {chip(r.uf)}
                          {chip(r.region)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className="font-semibold"
                          style={{ color: scoreColor(r.score) }}
                        >
                          {r.score}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.qualified)}
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={clsx(
                            "font-semibold",
                            r.growth7dPct >= 0
                              ? "text-success-500"
                              : "text-error-500"
                          )}
                        >
                          {r.growth7dPct >= 0 ? "↑" : "↓"}{" "}
                          {Math.abs(r.growth7dPct).toFixed(1)}%
                        </span>
                      </td>
                      <td className="pr-4 text-right">{statusBadge(r.status)}</td>
                    </tr>
                  ))}

                  {!zonesFiltered.length && (
                    <tr>
                      <td
                        className="p-6 text-center text-gray-500 dark:text-white/60"
                        colSpan={6}
                      >
                        Nenhum item encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile */}
          <div className="md:hidden p-4 space-y-3">
            {zonesFiltered.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Posição
                    </div>
                    <div className="mt-1 text-sm font-semibold text-gray-800 dark:text-white/90">
                      #{r.position} · {r.zone}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {chip(r.uf)}
                      {chip(r.region)}
                    </div>
                  </div>
                  <div className="shrink-0">{statusBadge(r.status)}</div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Score
                    </div>
                    <div
                      className="mt-1 font-semibold"
                      style={{ color: scoreColor(r.score) }}
                    >
                      {r.score}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Qualificados
                    </div>
                    <div className="mt-1 font-semibold text-gray-800 dark:text-white/90">
                      {fmt(r.qualified)}
                    </div>
                  </div>
                  <div className="col-span-2 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Cresc. 7d
                    </div>
                    <div
                      className={clsx(
                        "mt-1 font-semibold",
                        r.growth7dPct >= 0
                          ? "text-success-500"
                          : "text-error-500"
                      )}
                    >
                      {r.growth7dPct >= 0 ? "↑" : "↓"}{" "}
                      {Math.abs(r.growth7dPct).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!zonesFiltered.length && (
              <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60">
                Nenhum item encontrado.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ===== LÍDERES ===== */
        <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
            <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Ranking — Líderes
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
              Posição, Líder, Zona, Qualificados, Presenças, Atividade e Status.
            </div>
          </div>

          {/* Desktop/Tablet */}
          <div className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200 text-left text-gray-500 dark:border-gray-800 dark:text-white/60">
                  <tr>
                    <th className="p-4">Posição</th>
                    <th>Líder</th>
                    <th>Zona</th>
                    <th>Qualificados</th>
                    <th>Presenças</th>
                    <th>Atividade</th>
                    <th className="pr-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leadersFiltered.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-gray-200 dark:border-gray-800"
                    >
                      <td className="p-4 font-semibold text-gray-800 dark:text-white/90">
                        #{r.position}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          {r.leader}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {chip(r.uf)}
                          {chip(r.region)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          {r.zone}
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.qualified)}
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.presences)}
                      </td>
                      <td className="whitespace-nowrap text-gray-600 dark:text-white/70">
                        {r.activityLabel}
                      </td>
                      <td className="pr-4 text-right">{statusBadge(r.status)}</td>
                    </tr>
                  ))}

                  {!leadersFiltered.length && (
                    <tr>
                      <td
                        className="p-6 text-center text-gray-500 dark:text-white/60"
                        colSpan={7}
                      >
                        Nenhum item encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile */}
          <div className="md:hidden p-4 space-y-3">
            {leadersFiltered.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Posição
                    </div>
                    <div className="mt-1 truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                      #{r.position} · {r.leader}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {chip(r.uf)}
                      {chip(r.region)}
                      {chip(r.zone)}
                    </div>
                  </div>
                  <div className="shrink-0">{statusBadge(r.status)}</div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Qualificados
                    </div>
                    <div className="mt-1 font-semibold text-gray-800 dark:text-white/90">
                      {fmt(r.qualified)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Presenças
                    </div>
                    <div className="mt-1 font-semibold text-gray-800 dark:text-white/90">
                      {fmt(r.presences)}
                    </div>
                  </div>
                  <div className="col-span-2 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Atividade
                    </div>
                    <div className="mt-1 font-semibold text-gray-700 dark:text-white/80">
                      {r.activityLabel}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {!leadersFiltered.length && (
              <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60">
                Nenhum item encontrado.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}