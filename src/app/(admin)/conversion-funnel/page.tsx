"use client";

import React, { useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

type Period = "7d" | "30d" | "90d";

type ZoneRow = {
  id: string;
  uf: string;
  region: string;
  zone: string;
  verified: number;
  engaged: number;
  present: number;
  qualified: number;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function pct(num: number, den: number) {
  if (!den) return 0;
  return (num / den) * 100;
}

function fmt(n: number) {
  return n.toLocaleString("pt-BR");
}

function rateChip(label: string, valuePct: number) {
  const v = clamp(valuePct, 0, 100);
  const tone =
    v >= 70
      ? "border-success-500/30 bg-success-500/10 text-success-400"
      : v >= 45
      ? "border-warning-500/30 bg-warning-500/10 text-warning-400"
      : "border-error-500/30 bg-error-500/10 text-error-400";

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        tone
      )}
    >
      {label ? <span className="opacity-80">{label}</span> : null}
      <span>{v.toFixed(1)}%</span>
    </span>
  );
}

function chip(text: string) {
  return (
    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">
      {text}
    </span>
  );
}

/** Mock base (pode trocar por API depois) */
function buildMock(period: Period): ZoneRow[] {
  // Base simulada da campanha no DF, com meta total de 8.000 verificados.
  // O período altera levemente os números, mas mantém tudo abaixo da meta.
  const factor = period === "7d" ? 0.72 : period === "30d" ? 1 : 1;

  const rows: ZoneRow[] = [
    {
      id: "df-cei",
      uf: "DF",
      region: "Ceilândia",
      zone: "Zona 01",
      verified: 1450,
      engaged: 1210,
      present: 560,
      qualified: 430,
    },
    {
      id: "df-tag",
      uf: "DF",
      region: "Taguatinga",
      zone: "Zona 02",
      verified: 1180,
      engaged: 990,
      present: 460,
      qualified: 360,
    },
    {
      id: "df-sam",
      uf: "DF",
      region: "Samambaia",
      zone: "Zona 03",
      verified: 1050,
      engaged: 880,
      present: 390,
      qualified: 300,
    },
    {
      id: "df-gam",
      uf: "DF",
      region: "Gama",
      zone: "Zona 04",
      verified: 880,
      engaged: 720,
      present: 330,
      qualified: 260,
    },
    {
      id: "df-pp",
      uf: "DF",
      region: "Plano Piloto",
      zone: "Zona 05",
      verified: 820,
      engaged: 690,
      present: 310,
      qualified: 240,
    },
    {
      id: "df-sob",
      uf: "DF",
      region: "Sobradinho",
      zone: "Zona 06",
      verified: 760,
      engaged: 610,
      present: 270,
      qualified: 210,
    },
    {
      id: "df-gua",
      uf: "DF",
      region: "Guará",
      zone: "Zona 07",
      verified: 680,
      engaged: 540,
      present: 240,
      qualified: 180,
    },
    {
      id: "df-rec",
      uf: "DF",
      region: "Recanto das Emas",
      zone: "Zona 08",
      verified: 610,
      engaged: 490,
      present: 210,
      qualified: 160,
    },
    {
      id: "df-sm",
      uf: "DF",
      region: "Santa Maria",
      zone: "Zona 09",
      verified: 570,
      engaged: 470,
      present: 180,
      qualified: 120,
    },
  ];

  const adjusted = rows.map((r) => ({
    ...r,
    verified: Math.round(r.verified * factor),
    engaged: Math.round(r.engaged * factor),
    present: Math.round(r.present * factor),
    qualified: Math.round(r.qualified * factor),
  }));

  if (period !== "30d") return adjusted;

  return adjusted;
}
export default function FunilConversaoPage() {
  const [period, setPeriod] = useState<Period>("30d");
  const [uf, setUf] = useState<string>("DF");
  const [region, setRegion] = useState<string>("TODAS");
  const [zone, setZone] = useState<string>("TODAS");

  const data = useMemo(() => buildMock(period), [period]);

  const regionsByUf = useMemo(() => {
    const list = data
      .filter((r) => (uf === "TODOS" ? true : r.uf === uf))
      .map((r) => r.region);
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [data, uf]);

  const zonesByRegion = useMemo(() => {
    const base = data.filter((r) => (uf === "TODOS" ? true : r.uf === uf));
    const byRegion =
      region === "TODAS" ? base : base.filter((r) => r.region === region);
    const list = byRegion.map((r) => r.zone);
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [data, uf, region]);

  const filtered = useMemo(() => {
    const byUf = uf === "TODOS" ? data : data.filter((r) => r.uf === uf);
    const byRegion =
      region === "TODAS" ? byUf : byUf.filter((r) => r.region === region);
    const byZone =
      zone === "TODAS" ? byRegion : byRegion.filter((r) => r.zone === zone);
    return byZone;
  }, [data, uf, region, zone]);

  const totals = useMemo(() => {
    const isCampaignTotal = uf === "DF" && region === "TODAS" && zone === "TODAS" && period === "30d";

    const verified = isCampaignTotal ? 8000 : filtered.reduce((acc, r) => acc + r.verified, 0);
    const engaged = isCampaignTotal ? 6600 : filtered.reduce((acc, r) => acc + r.engaged, 0);
    const present = isCampaignTotal ? 3000 : filtered.reduce((acc, r) => acc + r.present, 0);
    const qualified = isCampaignTotal ? 2300 : filtered.reduce((acc, r) => acc + r.qualified, 0);

    const rVe = pct(engaged, verified);
    const rEp = pct(present, engaged);
    const rPq = pct(qualified, present);

    return { verified, engaged, present, qualified, rVe, rEp, rPq };
  }, [filtered, uf, region, zone, period]);

  const rowsSorted = useMemo(() => {
    // ordena por qualificados desc (pode trocar por taxa)
    return [...filtered].sort((a, b) => b.qualified - a.qualified);
  }, [filtered]);

  const funnelMax = Math.max(1, totals.verified);

  return (
    <div className="text-white">
      {/* ✅ remove repetição do título: se o breadcrumb já mostra "Funil de Conversão",
          não repetimos no topo. */}
      <PageBreadcrumb pageTitle="Funil de Conversão" />

      {/* Topo (apenas descrição) */}
      <div className="mb-6">
        <div className="text-sm text-white/70">
          Acompanhe a evolução do funil da campanha no Distrito Federal por região administrativa.
        </div>
      </div>

      {/* Filtros (100% responsivo) */}
      <div className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          <div className="md:col-span-3">
            <div className="text-xs font-semibold text-white/70">UF</div>
            <select
              value={uf}
              onChange={(e) => {
                setUf(e.target.value);
                setRegion("TODAS");
                setZone("TODAS");
              }}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
            >
              <option value="DF">DF</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-semibold text-white/70">Região</div>
            <select
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setZone("TODAS");
              }}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
            >
              <option value="TODAS">Todas</option>
              {regionsByUf.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-semibold text-white/70">Zona</div>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
            >
              <option value="TODAS">Todas</option>
              {zonesByRegion.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <div className="text-xs font-semibold text-white/70">Período</div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
            >
              <option value="7d">7 dias</option>
              <option value="30d">30 dias</option>
              <option value="90d">90 dias</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cards topo */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        {[
          { label: "Verificados", value: totals.verified },
          { label: "Engajados", value: totals.engaged },
          { label: "Presentes", value: totals.present },
          { label: "Qualificados", value: totals.qualified },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div className="text-xs text-gray-500 dark:text-white/60">
              {c.label}
            </div>
            <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {fmt(c.value)}
            </div>
          </div>
        ))}
      </div>

      {/* Barras do funil */}
      <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Funil (barras horizontais)
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
              Comparação relativa com base no total de verificados.
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {rateChip("Engajados/Verificados", totals.rVe)}
            {rateChip("Presentes/Engajados", totals.rEp)}
            {rateChip("Qualificados/Presentes", totals.rPq)}
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {[
            { label: "Verificados", value: totals.verified },
            { label: "Engajados", value: totals.engaged },
            { label: "Presentes", value: totals.present },
            { label: "Qualificados", value: totals.qualified },
          ].map((s) => {
            const w = clamp((s.value / funnelMax) * 100, 0, 100);
            return (
              <div key={s.label}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <div className="font-semibold text-gray-700 dark:text-white/80">
                    {s.label}
                  </div>
                  <div className="text-gray-500 dark:text-white/60">
                    {fmt(s.value)}
                  </div>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-900">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${w}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabela por zona */}
      <div className="mt-5 rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Tabela por zona
          </div>
          <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
            Região do DF, Verificados, Engajados, Presentes, Qualificados e Taxa.
          </div>
        </div>

        {/* Desktop */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 text-left text-gray-500 dark:border-gray-800 dark:text-white/60">
                <tr>
                  <th className="p-4">Zona</th>
                  <th>Verificados</th>
                  <th>Engajados</th>
                  <th>Presentes</th>
                  <th>Qualificados</th>
                  <th className="pr-4 text-right">
                    Taxa (Qualificados/Verificados)
                  </th>
                </tr>
              </thead>
              <tbody>
                {rowsSorted.map((r) => {
                  const rate = pct(r.qualified, r.verified);
                  return (
                    <tr
                      key={r.id}
                      className="border-b border-gray-200 dark:border-gray-800"
                    >
                      <td className="p-4">
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          {r.zone}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {chip(r.uf)}
                          {chip(r.region)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.verified)}
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.engaged)}
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.present)}
                      </td>
                      <td className="whitespace-nowrap text-gray-700 dark:text-white/80">
                        {fmt(r.qualified)}
                      </td>
                      <td className="pr-4 text-right">{rateChip("", rate)}</td>
                    </tr>
                  );
                })}

                {!rowsSorted.length && (
                  <tr>
                    <td
                      className="p-6 text-center text-gray-500 dark:text-white/60"
                      colSpan={6}
                    >
                      Nenhum item para os filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile: cards */}
        <div className="md:hidden p-4 space-y-3">
          {rowsSorted.map((r) => {
            const rate = pct(r.qualified, r.verified);
            return (
              <div
                key={r.id}
                className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                      {r.zone}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {chip(r.uf)}
                      {chip(r.region)}
                    </div>
                  </div>
                  <div className="shrink-0">{rateChip("Taxa", rate)}</div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Verificados
                    </div>
                    <div className="mt-1 font-semibold text-gray-800 dark:text-white/90">
                      {fmt(r.verified)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Engajados
                    </div>
                    <div className="mt-1 font-semibold text-gray-800 dark:text-white/90">
                      {fmt(r.engaged)}
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">
                      Presentes
                    </div>
                    <div className="mt-1 font-semibold text-gray-800 dark:text-white/90">
                      {fmt(r.present)}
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
                </div>
              </div>
            );
          })}

          {!rowsSorted.length && (
            <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60">
              Nenhum item para os filtros selecionados.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}