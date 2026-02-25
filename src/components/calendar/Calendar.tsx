"use client";

import React, { useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { useModal } from "@/hooks/useModal";
import { Modal } from "@/components/ui/modal";

type EventType = "Live" | "Caminhada" | "Reunião" | "Carreata" | "Visita" | "Outro";
type EventStatus = "Agendado" | "Realizado";

type CampaignEvent = {
  id: string;
  title: string;
  type: EventType;
  status: EventStatus;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  mode: "Online" | "Presencial";
  locationLabel: string; // "Online" ou "Rio de Janeiro, RJ"
  confirmations: number;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function formatDatePt(dateISO: string) {
  const [y, m, d] = dateISO.split("-").map((v) => Number(v));
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("pt-BR");
}

function monthShortPt(dateISO: string) {
  const [y, m, d] = dateISO.split("-").map((v) => Number(v));
  const dt = new Date(y, m - 1, d);
  return dt
    .toLocaleString("pt-BR", { month: "short" })
    .replace(".", "")
    .toUpperCase();
}

function day2(dateISO: string) {
  const [, , d] = dateISO.split("-");
  return d;
}

function isFuture(dateISO: string, time: string) {
  const [y, m, d] = dateISO.split("-").map((v) => Number(v));
  const [hh, mm] = time.split(":").map((v) => Number(v));
  const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
  return dt.getTime() >= Date.now();
}

function IconPlus() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconClock() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"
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

function IconDots() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
        fill="currentColor"
      />
      <path
        d="M19 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
        fill="currentColor"
      />
      <path
        d="M5 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
        fill="currentColor"
      />
    </svg>
  );
}

function IconBadgeCalendar() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M7 3v3M17 3v3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M4 8h16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6 5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TypePill({ type }: { type: EventType }) {
  const base =
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border";
  const tone =
    type === "Live"
      ? "border-brand-500/25 bg-brand-500/10 text-brand-200"
      : type === "Caminhada"
      ? "border-success-500/25 bg-success-500/10 text-success-200"
      : type === "Reunião"
      ? "border-warning-500/25 bg-warning-500/10 text-warning-200"
      : "border-gray-500/25 bg-white/5 text-gray-200";
  return <span className={clsx(base, tone)}>{type}</span>;
}

function StatusPill({ status }: { status: EventStatus }) {
  const base =
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border";
  const tone =
    status === "Agendado"
      ? "border-brand-500/25 bg-brand-500/10 text-brand-200"
      : "border-gray-500/25 bg-white/5 text-gray-200";
  return <span className={clsx(base, tone)}>{status}</span>;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
        {label}
      </div>
      {children}
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
        props.className
      )}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={clsx(
        "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
        props.className
      )}
    />
  );
}

export default function EventosPage() {
  const { isOpen, openModal, closeModal } = useModal();

  const [tab, setTab] = useState<"Proximos" | "Realizados" | "Todos">("Proximos");

  const [events, setEvents] = useState<CampaignEvent[]>([
    {
      id: "e1",
      title: "Live: Propostas para Educação",
      type: "Live",
      status: "Agendado",
      date: "2026-02-28",
      time: "17:00",
      mode: "Online",
      locationLabel: "Online",
      confirmations: 42,
    },
    {
      id: "e2",
      title: "Caminhada pela Saúde",
      type: "Caminhada",
      status: "Agendado",
      date: "2026-03-08",
      time: "06:00",
      mode: "Presencial",
      locationLabel: "Rio de Janeiro, RJ",
      confirmations: 0,
    },
    {
      id: "e3",
      title: "Reunião com lideranças regionais",
      type: "Reunião",
      status: "Agendado",
      date: "2026-03-20",
      time: "19:30",
      mode: "Presencial",
      locationLabel: "Taguatinga, DF",
      confirmations: 0,
    },
  ]);

  const stats = useMemo(() => {
    const total = events.length;
    const futuros = events.filter((e) => isFuture(e.date, e.time)).length;
    const realizados = events.filter((e) => e.status === "Realizado").length;
    const conf = events.reduce((acc, e) => acc + (e.confirmations || 0), 0);
    return { total, futuros, realizados, conf };
  }, [events]);

  const nextEvent = useMemo(() => {
    const candidates = events
      .filter((e) => e.status !== "Realizado")
      .filter((e) => isFuture(e.date, e.time))
      .sort((a, b) => {
        const aDt = new Date(`${a.date}T${a.time}:00`).getTime();
        const bDt = new Date(`${b.date}T${b.time}:00`).getTime();
        return aDt - bDt;
      });
    return candidates[0] ?? null;
  }, [events]);

  const filtered = useMemo(() => {
    if (tab === "Todos") return events;
    if (tab === "Realizados") return events.filter((e) => e.status === "Realizado");
    return events.filter((e) => e.status !== "Realizado");
  }, [events, tab]);

  const [form, setForm] = useState<{
    title: string;
    type: EventType;
    status: EventStatus;
    date: string;
    time: string;
    mode: "Online" | "Presencial";
    locationLabel: string;
    confirmations: number;
  }>({
    title: "",
    type: "Outro",
    status: "Agendado",
    date: "",
    time: "19:00",
    mode: "Presencial",
    locationLabel: "",
    confirmations: 0,
  });

  const resetForm = () => {
    setForm({
      title: "",
      type: "Outro",
      status: "Agendado",
      date: "",
      time: "19:00",
      mode: "Presencial",
      locationLabel: "",
      confirmations: 0,
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `e-${Date.now()}`;
    const payload: CampaignEvent = {
      id,
      title: form.title.trim() || "Novo evento",
      type: form.type,
      status: form.status,
      date: form.date,
      time: form.time,
      mode: form.mode,
      locationLabel:
        form.mode === "Online"
          ? "Online"
          : form.locationLabel.trim() || "Local a definir",
      confirmations: Number.isFinite(form.confirmations) ? form.confirmations : 0,
    };
    setEvents((prev) => [payload, ...prev]);
    closeModal();
    resetForm();
    setTab("Proximos");
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Eventos" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
            Eventos
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie os eventos da campanha
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            openModal();
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a962] px-4 py-2.5 text-sm font-semibold text-gray-900 shadow-theme-xs hover:opacity-95"
        >
          <IconPlus />
          Novo Evento
        </button>
      </div>

      {nextEvent ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-sm dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="relative px-6 py-6">
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900/60 via-gray-900/15 to-[#c9a962]/10 dark:from-gray-950/70 dark:via-gray-950/20 dark:to-[#c9a962]/10" />
            <div className="relative flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#c9a962]">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#c9a962]/15">
                  <IconBadgeCalendar />
                </span>
                Próximo Evento
              </div>

              <div className="text-2xl font-semibold text-gray-900 dark:text-white/90">
                {nextEvent.title}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700 dark:text-gray-300">
                <span className="inline-flex items-center gap-2">
                  <IconClock />
                  {formatDatePt(nextEvent.date)} às {nextEvent.time}
                </span>
                <span className="inline-flex items-center gap-2">
                  <IconPin />
                  {nextEvent.locationLabel}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <TypePill type={nextEvent.type} />
                <StatusPill status={nextEvent.status} />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="text-2xl font-semibold text-gray-800 dark:text-white/90">
            {stats.total}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Total de eventos
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="text-2xl font-semibold text-brand-500 dark:text-brand-400">
            {stats.futuros}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Próximos</div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="text-2xl font-semibold text-success-600 dark:text-success-400">
            {stats.realizados}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Realizados</div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="text-2xl font-semibold text-[#c9a962]">
            {stats.conf}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Confirmações
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900">
          {(["Proximos", "Realizados", "Todos"] as const).map((k) => {
            const active = tab === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={clsx(
                  "rounded-lg px-4 py-2 text-sm font-semibold transition",
                  active
                    ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                    : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
                )}
              >
                {k === "Proximos" ? "Próximos" : k}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {filtered.map((e) => (
          <div
            key={e.id}
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-theme-xs dark:border-gray-800 dark:bg-white/[0.03] sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex w-[78px] shrink-0 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 px-3 py-3 text-center dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    {monthShortPt(e.date)}
                  </div>
                  <div className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                    {day2(e.date)}
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <TypePill type={e.type} />
                    <StatusPill status={e.status} />
                  </div>

                  <div className="mt-2 truncate text-base font-semibold text-gray-800 dark:text-white/90">
                    {e.title}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                    <span className="inline-flex items-center gap-2">
                      <IconClock />
                      {e.time}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <IconPin />
                      {e.locationLabel}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                aria-label="Mais opções"
              >
                <IconDots />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-600 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-300">
            Nenhum evento encontrado.
          </div>
        ) : null}
      </div>

      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[760px] p-0">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <div>
              <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
                Novo Evento
              </div>
              <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Cadastre um evento e vincule data, tipo e local.
              </div>
            </div>

            <button
              onClick={closeModal}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>

          <form onSubmit={submit} className="p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field label="Título">
                  <Input
                    value={form.title}
                    onChange={(ev) => setForm((p) => ({ ...p, title: ev.target.value }))}
                    placeholder="Ex: Live: Propostas para Educação"
                    required
                  />
                </Field>
              </div>

              <Field label="Tipo">
                <Select
                  value={form.type}
                  onChange={(ev) =>
                    setForm((p) => ({ ...p, type: ev.target.value as EventType }))
                  }
                >
                  <option value="Live">Live</option>
                  <option value="Caminhada">Caminhada</option>
                  <option value="Reunião">Reunião</option>
                  <option value="Carreata">Carreata</option>
                  <option value="Visita">Visita</option>
                  <option value="Outro">Outro</option>
                </Select>
              </Field>

              <Field label="Status">
                <Select
                  value={form.status}
                  onChange={(ev) =>
                    setForm((p) => ({ ...p, status: ev.target.value as EventStatus }))
                  }
                >
                  <option value="Agendado">Agendado</option>
                  <option value="Realizado">Realizado</option>
                </Select>
              </Field>

              <Field label="Data">
                <Input
                  type="date"
                  value={form.date}
                  onChange={(ev) => setForm((p) => ({ ...p, date: ev.target.value }))}
                  required
                />
              </Field>

              <Field label="Horário">
                <Input
                  type="time"
                  value={form.time}
                  onChange={(ev) => setForm((p) => ({ ...p, time: ev.target.value }))}
                  required
                />
              </Field>

              <Field label="Formato">
                <Select
                  value={form.mode}
                  onChange={(ev) =>
                    setForm((p) => ({ ...p, mode: ev.target.value as "Online" | "Presencial" }))
                  }
                >
                  <option value="Presencial">Presencial</option>
                  <option value="Online">Online</option>
                </Select>
              </Field>

              <Field label="Local">
                <Input
                  value={form.locationLabel}
                  onChange={(ev) =>
                    setForm((p) => ({ ...p, locationLabel: ev.target.value }))
                  }
                  placeholder={form.mode === "Online" ? "Online" : "Ex: Rio de Janeiro, RJ"}
                  disabled={form.mode === "Online"}
                />
              </Field>

              <Field label="Confirmações (opcional)">
                <Input
                  type="number"
                  min={0}
                  value={String(form.confirmations)}
                  onChange={(ev) =>
                    setForm((p) => ({ ...p, confirmations: Number(ev.target.value || 0) }))
                  }
                />
              </Field>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-[#c9a962] px-4 py-2.5 text-sm font-semibold text-gray-900 shadow-theme-xs hover:opacity-95"
              >
                Salvar Evento
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}