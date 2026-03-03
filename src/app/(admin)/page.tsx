import type { Metadata } from "next";
import React from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Centro de Comando | Comando",
  description: "Dashboard estratégico da campanha",
};

type MetricCardTone = "gold" | "purple" | "blue" | "green";

const toneStyles: Record<MetricCardTone, string> = {
  gold: "bg-gradient-to-br from-amber-500/10 via-white/[0.03] to-white/[0.02] border-amber-500/10",
  purple:
    "bg-gradient-to-br from-purple-500/10 via-white/[0.03] to-white/[0.02] border-purple-500/10",
  blue: "bg-gradient-to-br from-brand-500/10 via-white/[0.03] to-white/[0.02] border-brand-500/10",
  green:
    "bg-gradient-to-br from-success-500/10 via-white/[0.03] to-white/[0.02] border-success-500/10",
};

function IconUsers() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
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

function IconCrown() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 8l4 4 4-6 4 6 4-4v10H4V8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4 18h16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconPin() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 12.5A2.5 2.5 0 1 0 12 7.5a2.5 2.5 0 0 0 0 5Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function IconTarget() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M21 12a9 9 0 1 1-3.2-6.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12 15a3 3 0 1 0-3-3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M22 5l-8 8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconShield() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 12l1.7 1.7L15 9.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMessage() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 5h16v11H7l-3 3V5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M7 9h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7 12h7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconClock() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 6v6l4 2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconInbox() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 4h16v10l-3 6H7l-3-6V4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4 14h5l1.5 2h3L15 14h5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MetricCard({
  title,
  value,
  sub,
  tone,
  icon,
}: {
  title: string;
  value: string | number;
  sub: string;
  tone: MetricCardTone;
  icon: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 ${toneStyles[tone]}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">{title}</span>
          <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
            {value}
          </h4>
          <div className="mt-2 text-xs text-success-500">{sub}</div>
        </div>
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800 text-gray-800 dark:text-white/90">
          {icon}
        </div>
      </div>
    </div>
  );
}

function FunnelRow({
  label,
  valueText,
  percentText,
  tone,
  widthPct,
}: {
  label: string;
  valueText: string;
  percentText: string;
  tone: "gray" | "blue" | "purple" | "amber" | "orange" | "olive";
  widthPct: number;
}) {
  const barTone: Record<typeof tone, string> = {
    gray: "bg-gray-500/70",
    blue: "bg-brand-500/80",
    purple: "bg-purple-500/80",
    amber: "bg-amber-500/80",
    orange: "bg-orange-500/80",
    olive: "bg-yellow-600/80",
  };

  return (
    <div className="grid grid-cols-12 items-center gap-3">
      <div className="col-span-3 text-xs text-gray-500 dark:text-gray-400">
        {label}
      </div>
      <div className="col-span-9">
        <div className="relative h-9 w-full rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
          <div
            className={`absolute inset-y-0 left-0 ${barTone[tone]} rounded-xl`}
            style={{ width: `${Math.max(0, Math.min(100, widthPct))}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-between px-3">
            <div className="text-xs font-medium text-gray-800 dark:text-white/90">
              {valueText}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {percentText}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SimpleGauge({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  const label = v <= 40 ? "FRACO" : v <= 70 ? "MÉDIO" : "FORTE";
  const labelColor =
    v <= 40 ? "text-error-500" : v <= 70 ? "text-warning-500" : "text-success-500";
  const circle = 2 * Math.PI * 86;
  const progress = (v / 100) * (circle * 0.75);
  const offset = circle * 0.875 - progress;

  return (
    <div className="flex items-center justify-center">
      <div className="relative h-[260px] w-[260px]">
        <svg viewBox="0 0 220 220" className="h-full w-full">
          <defs>
            <linearGradient id="ifeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
            </linearGradient>
          </defs>
          <g transform="rotate(135 110 110)">
            <circle
              cx="110"
              cy="110"
              r="86"
              fill="none"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circle}
              strokeDashoffset={circle * 0.25}
            />
            <circle
              cx="110"
              cy="110"
              r="86"
              fill="none"
              stroke="url(#ifeGrad)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={circle}
              strokeDashoffset={offset}
            />
          </g>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-5xl font-bold text-gray-800 dark:text-white/90">
            {v}
          </div>
          <div className={`mt-1 text-sm font-semibold tracking-widest ${labelColor}`}>
            {label}
          </div>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            IFE — Medidor estratégico
          </div>
        </div>
      </div>
    </div>
  );
}

function GrowthMiniLine() {
  const points = "10,30 40,120 80,170 120,175 160,175 200,175 230,175";
  return (
    <div className="mt-4">
      <svg viewBox="0 0 240 190" className="h-[220px] w-full">
        <path d="M10 175 H230" stroke="rgba(148,163,184,0.20)" strokeWidth="2" />
        <path d="M10 30 V175" stroke="rgba(148,163,184,0.10)" strokeWidth="2" />
        <path
          d={`M ${points}`}
          fill="none"
          stroke="#fe98006a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {[{ x: 10, y: 30 }, { x: 40, y: 120 }, { x: 80, y: 170 }, { x: 120, y: 175 }, { x: 160, y: 175 }, { x: 200, y: 175 }, { x: 230, y: 175 }].map(
          (p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill="#ca7900" />
        )}
        {[{ x: 10, t: "qui." }, { x: 40, t: "sex." }, { x: 80, t: "sáb." }, { x: 120, t: "dom." }, { x: 160, t: "seg." }, { x: 200, t: "ter." }, { x: 230, t: "qua." }].map(
          (p, i) => (
            <text
              key={i}
              x={p.x}
              y={186}
              textAnchor="middle"
              fontSize="10"
              fill="rgba(148,163,184,0.75)"
            >
              {p.t}
            </text>
          )
        )}
      </svg>
    </div>
  );
}

function MiniRankRow({
  index,
  name,
  value,
  suffix = "pts",
}: {
  index: number;
  name: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-sm font-semibold text-gray-700 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200">
          {index}
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {name}
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(0, Math.min(100, value))}%`,
                background: "#FE9A00",
              }}
            />
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold text-[#FE9A00]">{value}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{suffix}</div>
        </div>
      </div>
    </div>
  );
}

function QuickShortcut({
  href,
  title,
  desc,
  icon,
}: {
  href: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-gray-200 bg-white p-5 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:bg-white/[0.05]"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-white/90">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
              {title}
            </h4>
            <span className="text-xs text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300">
              →
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{desc}</p>
        </div>
      </div>
    </Link>
  );
}

export default function Ecommerce() {
  // TODO: estes dados devem vir do backend (Nest) com cache
  const campaign = {
    name: "Campanha Demo 2026",
    owner: "Maria Silva",
    area: "Inteligência Territorial",
    dateLabel: "sábado, 21 de fevereiro",
    systemActive: true,
  };

  // META geral
  const supporters = 7;
  const target = 50000;
  const pct = Math.round((supporters / target) * 100);

  // KPIs (mock)
  const totalBase = 312; // cadastrados
  const verified = 128; // telefone/sms
  const engaged = 74; // ação/presença
  const present = 41; // para funil resumido (ex.: presença em evento)
  const qualified = 56; // verif + engajado/presente
  const leadersActive = 19;
  const zonesActive = 8;
  const zonesTotal = 22;
  const messages7d = 1240;
  const pendingRequests = 17;
  const upcomingEvents7d = 4;

  const verifiedPct = totalBase > 0 ? Math.round((verified / totalBase) * 100) : 0;
  const engagedPct = totalBase > 0 ? Math.round((engaged / totalBase) * 100) : 0;
  const presentPct = totalBase > 0 ? Math.round((present / totalBase) * 100) : 0;
  const qualifiedPct = totalBase > 0 ? Math.round((qualified / totalBase) * 100) : 0;

  // Radar pendências (3–5 itens)
  const pendingRadar = [
    { zone: "Zona 03", reason: "Baixa verificação SMS", action: "Disparar lembrete de verificação" },
    { zone: "Zona 07", reason: "Sem presença em evento", action: "Agendar mutirão local" },
    { zone: "Zona 12", reason: "Engajamento em queda", action: "Ativar liderança + checklist de contatos" },
    { zone: "Zona 18", reason: "Materiais pendentes", action: "Enviar kit digital de campanha" },
  ];

  // Ranking
  const topLeaders = [
    { name: "Pedro Oliveira", points: 98 },
    { name: "Ana Paula Costa", points: 88 },
    { name: "Roberto Santos", points: 72 },
    { name: "Fernanda Souza", points: 68 },
    { name: "Luiz Henrique", points: 61 },
  ];

  const topZones = [
    { name: "Zona 03", points: 92 },
    { name: "Zona 12", points: 85 },
    { name: "Zona 07", points: 77 },
    { name: "Zona 18", points: 70 },
    { name: "Zona 05", points: 66 },
  ];

  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      <div className="col-span-12 space-y-6">
        {/* HEADER */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="text-xs font-semibold tracking-wide text-success-500">
                  ● {campaign.systemActive ? "SISTEMA ATIVO" : "SISTEMA PAUSADO"}
                </div>
                <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-semibold text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                  Centro de Comando
                </span>
              </div>

              <h1 className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90 sm:text-3xl">
                {campaign.name}
              </h1>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {campaign.owner} · {campaign.area} — {campaign.dateLabel}
              </p>
            </div>

            <button className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03]">
              Atualizar
            </button>
          </div>

          {/* META */}
          <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Meta de Apoiadores: <span className="font-semibold">{supporters}</span>{" "}
                de <span className="font-semibold">{target.toLocaleString("pt-BR")}</span>
              </div>
              <div className="text-sm font-semibold text-[#c9a962]">{pct}%</div>
            </div>

            <div className="mt-3 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(0, Math.min(100, pct))}%`,
                  background: "#c9a962",
                }}
              />
            </div>
          </div>
        </div>

        {/* KPIs (9 cards) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-3 2xl:grid-cols-4">
          <MetricCard
            tone="gold"
            title="Total Base (cadastrados)"
            value={totalBase.toLocaleString("pt-BR")}
            sub="↗ +12 hoje (mock)"
            icon={<IconUsers />}
          />
          <MetricCard
            tone="purple"
            title="Verificados (SMS)"
            value={`${verified.toLocaleString("pt-BR")} (${verifiedPct}%)`}
            sub="telefone confirmado"
            icon={<IconShield />}
          />
          <MetricCard
            tone="blue"
            title="Engajados"
            value={`${engaged.toLocaleString("pt-BR")} (${engagedPct}%)`}
            sub="ação ou presença"
            icon={<IconTarget />}
          />
          <MetricCard
            tone="green"
            title="Qualificados"
            value={`${qualified.toLocaleString("pt-BR")} (${qualifiedPct}%)`}
            sub="verif + engaj/presente"
            icon={<IconCrown />}
          />

          <MetricCard
            tone="gold"
            title="Lideranças ativas"
            value={leadersActive}
            sub="últimos 7 dias"
            icon={<IconCrown />}
          />
          <MetricCard
            tone="purple"
            title="Zonas ativas"
            value={`${zonesActive} de ${zonesTotal}`}
            sub="cobertura operacional"
            icon={<IconPin />}
          />
          <MetricCard
            tone="blue"
            title="Mensagens enviadas (7d)"
            value={messages7d.toLocaleString("pt-BR")}
            sub="WhatsApp/SMS/E-mail (mock)"
            icon={<IconMessage />}
          />
          <MetricCard
            tone="green"
            title="Solicitações pendentes"
            value={pendingRequests}
            sub="mensagens + materiais"
            icon={<IconInbox />}
          />
          <MetricCard
            tone="gold"
            title="Eventos programados (7d)"
            value={upcomingEvents7d}
            sub="próximos 7 dias"
            icon={<IconClock />}
          />
        </div>

        {/* BLOCO: IFE + Funil resumido */}
        <div className="grid grid-cols-12 gap-4 md:gap-6">
          {/* IFE */}
          <div className="col-span-12 xl:col-span-5">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Índice de Força Eleitoral
                  </h3>
                  <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    IFE — Medidor estratégico
                  </p>
                </div>
                <div className="flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 bg-gray-50 text-[#c9a962] dark:border-gray-800 dark:bg-gray-900">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M13 2L3 14h7l-1 8 12-14h-7l-1-6Z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <SimpleGauge value={79} />

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xl font-semibold text-gray-800 dark:text-white/90">
                    {verifiedPct}%
                  </div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Verificação
                  </div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xl font-semibold text-gray-800 dark:text-white/90">
                    {engagedPct}%
                  </div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Engajamento
                  </div>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xl font-semibold text-gray-800 dark:text-white/90">
                    {zonesActive}
                  </div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Zonas
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Funil resumido */}
          <div className="col-span-12 xl:col-span-7">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Funil Resumido
                  </h3>
                  <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    Verificados, Engajados, Presentes, Qualificados
                  </p>
                </div>
                <Link href="/conversion-funnel" className="text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">
                <button className="text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">
                  Ver todos →
                </button>
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                <FunnelRow
                  label="Verificados"
                  valueText={`${verified.toLocaleString("pt-BR")} de ${totalBase.toLocaleString("pt-BR")}`}
                  percentText={`${verifiedPct}%`}
                  tone="blue"
                  widthPct={verifiedPct}
                />
                <FunnelRow
                  label="Engajados"
                  valueText={`${engaged.toLocaleString("pt-BR")} de ${totalBase.toLocaleString("pt-BR")}`}
                  percentText={`${engagedPct}%`}
                  tone="purple"
                  widthPct={engagedPct}
                />
                <FunnelRow
                  label="Presentes"
                  valueText={`${present.toLocaleString("pt-BR")} de ${totalBase.toLocaleString("pt-BR")}`}
                  percentText={`${presentPct}%`}
                  tone="amber"
                  widthPct={presentPct}
                />
                <FunnelRow
                  label="Qualificados"
                  valueText={`${qualified.toLocaleString("pt-BR")} de ${totalBase.toLocaleString("pt-BR")}`}
                  percentText={`${qualifiedPct}%`}
                  tone="olive"
                  widthPct={qualifiedPct}
                />
              </div>

              <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Dica: esse funil deve ser calculado no backend para manter consistência e cache.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Radar + Crescimento */}
        <div className="grid grid-cols-12 gap-4 md:gap-6">
          {/* Radar pendências */}
          <div className="col-span-12 xl:col-span-5">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Radar de Ações Pendentes
                  </h3>
                  <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    3–5 itens críticos por zona
                  </p>
                </div>
                <button className="text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">
                  Detalhar →
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {pendingRadar.slice(0, 5).map((it, idx) => (
                  <div
                    key={`${it.zone}-${idx}`}
                    className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-gray-800 dark:text-white/90">
                          {it.zone}
                        </div>
                        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Motivo: {it.reason}
                        </div>
                        <div className="mt-2 text-xs font-medium text-success-600 dark:text-success-500">
                          Ação: {it.action}
                        </div>
                      </div>
                      <span className="rounded-full bg-warning-50 px-2 py-1 text-[10px] font-semibold text-warning-700 dark:bg-warning-500/15 dark:text-warning-400">
                        Pendente
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Crescimento */}
          <div className="col-span-12 xl:col-span-7">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Crescimento
                  </h3>
                  <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    Novos apoiadores — últimos 7 dias
                  </p>
                </div>
                <div className="rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-600 dark:bg-success-500/15 dark:text-success-500">
                  +7 esta semana
                </div>
              </div>

              <GrowthMiniLine />
            </div>
          </div>
        </div>

        {/* Ranking resumido + Atalhos rápidos */}
        <div className="grid grid-cols-12 gap-4 md:gap-6">
          {/* Ranking resumido */}
          <div className="col-span-12 xl:col-span-7">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Ranking Resumido
                  </h3>
                  <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    Top 5 zonas e lideranças por score
                  </p>
                </div>
                <Link
                  href="/ranking"
                  className="text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200" 
                >
                <button className="text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">
                  Ver ranking →
                </button>
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <div className="mb-3 text-xs font-semibold tracking-wide text-gray-500 dark:text-gray-400">
                    TOP 5 ZONAS
                  </div>
                  <div className="space-y-3">
                    {topZones.map((z, idx) => (
                      <MiniRankRow
                        key={z.name}
                        index={idx + 1}
                        name={z.name}
                        value={z.points}
                        suffix="pts"
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-3 text-xs font-semibold tracking-wide text-gray-500 dark:text-gray-400">
                    TOP 5 LÍDERES
                  </div>
                  <div className="space-y-3">
                    {topLeaders.map((l, idx) => (
                      <MiniRankRow
                        key={l.name}
                        index={idx + 1}
                        name={l.name}
                        value={l.points}
                        suffix="pts"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Atalhos rápidos */}
          <div className="col-span-12 xl:col-span-5">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    Atalhos Rápidos
                  </h3>
                  <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                    Acesso direto aos módulos
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
                <QuickShortcut
                  href="/line-chart"
                  title="Mapa"
                  desc="Território, zonas e calor"
                  icon={<IconPin />}
                />
                <QuickShortcut
                  href="/messages"
                  title="Mensagens"
                  desc="Disparos, campanhas e templates"
                  icon={<IconMessage />}
                />
                <QuickShortcut
                  href="/materiais"
                  title="Materiais"
                  desc="Kit digital, artes e downloads"
                  icon={<IconInbox />}
                />
                <QuickShortcut
                  href="/calendar"
                  title="Eventos"
                  desc="Agenda, confirmações e presença"
                  icon={<IconClock />}
                />
              </div>

              <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Dica: o resumo do dashboard deve vir pronto da API (Nest), com cache para carregar rápido.
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}