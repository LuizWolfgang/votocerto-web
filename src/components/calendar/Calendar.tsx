"use client";

import React, { useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { useModal } from "@/hooks/useModal";
import { Modal } from "@/components/ui/modal";
import { CalendarIcon } from "lucide-react";

<<<<<<< HEAD
type EventType = "Live" | "Caminhada" | "Reunião" | "Visita";
type EventStatus = "Próximo" | "Realizado";

type ParticipantStatus = "Confirmado" | "Presente" | "Ausente";
type Funnel = "Verificado" | "Engajado" | "Presente" | "Qualificado";

type Participant = {
  id: string;
  name: string;
  phone: string;
  funnel: Funnel;
  status: ParticipantStatus;
};
=======
type EventType = "Live" | "Caminhada" | "Reunião" | "Carreata" | "Visita" | "Outro";
type EventStatus = "Agendado" | "Realizado";
>>>>>>> origin/HEAD

type CampaignEvent = {
  id: string;
  title: string;
<<<<<<< HEAD

  uf: string;
  region: string;
  zone: string;

  dateTime: string; // "YYYY-MM-DDTHH:mm" (input datetime-local)
  type: EventType;
  status: EventStatus;

  confirmed: number; // mock
  present: number; // mock

  locationLabel: string; // ex: "Rio de Janeiro, RJ" ou "Online"
  participants: Participant[];
=======
  type: EventType;
  status: EventStatus;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  mode: "Online" | "Presencial";
  locationLabel: string; // "Online" ou "Rio de Janeiro, RJ"
  confirmations: number;
>>>>>>> origin/HEAD
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

<<<<<<< HEAD
function formatDateBadge(dateTime: string) {
  // dateTime "YYYY-MM-DDTHH:mm"
  const d = new Date(dateTime);
  const months = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  const mm = months[d.getMonth()] ?? "---";
  const dd = String(d.getDate()).padStart(2, "0");
  return { mm, dd };
}

function formatDateTimeBR(dateTime: string) {
  const d = new Date(dateTime);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} às ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

function chip(text: string, tone: "neutral" | "brand" | "soft" = "neutral") {
  const map = {
    neutral: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
    brand: "bg-brand-500/10 text-brand-500 dark:text-brand-300",
    soft: "bg-white/10 text-white/90 border border-white/10",
  };
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", map[tone])}>
      {text}
    </span>
  );
}

function statusPill(s: EventStatus) {
  return s === "Próximo" ? chip("Agendado", "brand") : chip("Realizado", "neutral");
}

function typePill(t: EventType) {
  if (t === "Live") return chip("Live", "brand");
  if (t === "Caminhada") return chip("Caminhada", "brand");
  if (t === "Reunião") return chip("Reunião", "brand");
  return chip("Visita", "brand");
}

function participantBadge(status: ParticipantStatus) {
  const map = {
    Confirmado: "border-warning-500/30 bg-warning-500/10 text-warning-400",
    Presente: "border-success-500/30 bg-success-500/10 text-success-400",
    Ausente: "border-error-500/30 bg-error-500/10 text-error-400",
  } as const;

  return (
    <span className={clsx("inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold", map[status])}>
      {status}
    </span>
  );
}

function IconClock() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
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

function IconCalendar() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M7 3v3M17 3v3M4 8h16M6 6h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function buildMockEvents(): CampaignEvent[] {
  return [
    {
      id: "ev-1",
      title: "Live: Propostas para Educação",
      uf: "DF",
      region: "Brasília",
      zone: "Zona 01",
      dateTime: "2026-02-28T17:00",
      type: "Live",
      status: "Próximo",
      confirmed: 28,
      present: 0,
      locationLabel: "Online",
      participants: [
        { id: "p1", name: "Rafael Martins", phone: "(61) 9 9999-1111", funnel: "Qualificado", status: "Confirmado" },
        { id: "p2", name: "Camila Rocha", phone: "(61) 9 9999-2222", funnel: "Engajado", status: "Confirmado" },
        { id: "p3", name: "Diego Ferreira", phone: "(61) 9 9999-3333", funnel: "Presente", status: "Ausente" },
      ],
    },
    {
      id: "ev-2",
      title: "Caminhada pela Saúde",
      uf: "RJ",
      region: "Rio de Janeiro",
      zone: "Zona 21",
      dateTime: "2026-03-08T06:00",
      type: "Caminhada",
      status: "Próximo",
      confirmed: 14,
      present: 0,
      locationLabel: "Rio de Janeiro, RJ",
      participants: [
        { id: "p4", name: "Fernanda Souza", phone: "(21) 9 9999-4444", funnel: "Verificado", status: "Confirmado" },
        { id: "p5", name: "Roberto Santos", phone: "(21) 9 9999-5555", funnel: "Engajado", status: "Confirmado" },
      ],
    },
    {
      id: "ev-3",
      title: "Reunião com lideranças locais",
      uf: "SP",
      region: "São Paulo (Capital)",
      zone: "Zona 11",
      dateTime: "2026-02-10T19:30",
      type: "Reunião",
      status: "Realizado",
      confirmed: 18,
      present: 13,
      locationLabel: "São Paulo, SP",
      participants: [
        { id: "p6", name: "Ana Paula Costa", phone: "(11) 9 9999-6666", funnel: "Qualificado", status: "Presente" },
        { id: "p7", name: "Pedro Oliveira", phone: "(11) 9 9999-7777", funnel: "Engajado", status: "Presente" },
        { id: "p8", name: "Lucas Almeida", phone: "(11) 9 9999-8888", funnel: "Verificado", status: "Ausente" },
      ],
    },
  ];
}

export default function EventosPage() {
  const [events, setEvents] = useState<CampaignEvent[]>(() => buildMockEvents());

  // Abas da tela (igual imagem)
  const [tab, setTab] = useState<"Próximos" | "Realizados" | "Todos">("Próximos");

  // Modais
  const createModal = useModal();
  const detailsModal = useModal();

  const [selected, setSelected] = useState<CampaignEvent | null>(null);

  // Form do modal (criar/editar)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [uf, setUf] = useState("DF");
  const [region, setRegion] = useState("Brasília");
  const [zone, setZone] = useState("Zona 01");
  const [dateTime, setDateTime] = useState("");
  const [type, setType] = useState<EventType>("Live");
  const [locationLabel, setLocationLabel] = useState("Online");
  const [confirmed, setConfirmed] = useState<number>(10);
  const [present, setPresent] = useState<number>(0);
  const [status, setStatus] = useState<EventStatus>("Próximo");

  const nextEvent = useMemo(() => {
    const upcoming = events
      .filter((e) => e.status === "Próximo")
      .slice()
      .sort((a, b) => +new Date(a.dateTime) - +new Date(b.dateTime));
    return upcoming[0] ?? null;
  }, [events]);

  const stats = useMemo(() => {
    const total = events.length;
    const upcoming = events.filter((e) => e.status === "Próximo").length;
    const done = events.filter((e) => e.status === "Realizado").length;
    const confirmations = events.reduce((acc, e) => acc + (e.confirmed || 0), 0);
    return { total, upcoming, done, confirmations };
  }, [events]);

  const filtered = useMemo(() => {
    if (tab === "Todos") return events.slice().sort((a, b) => +new Date(b.dateTime) - +new Date(a.dateTime));
    if (tab === "Próximos")
      return events
        .filter((e) => e.status === "Próximo")
        .slice()
        .sort((a, b) => +new Date(a.dateTime) - +new Date(b.dateTime));
    return events
      .filter((e) => e.status === "Realizado")
      .slice()
      .sort((a, b) => +new Date(b.dateTime) - +new Date(a.dateTime));
  }, [events, tab]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setUf("DF");
    setRegion("Brasília");
    setZone("Zona 01");
    setDateTime("");
    setType("Live");
    setLocationLabel("Online");
    setConfirmed(10);
    setPresent(0);
    setStatus("Próximo");
  }

  function openCreate() {
    resetForm();
    createModal.openModal();
  }

  function openEdit(e: CampaignEvent) {
    setEditingId(e.id);
    setTitle(e.title);
    setUf(e.uf);
    setRegion(e.region);
    setZone(e.zone);
    setDateTime(e.dateTime);
    setType(e.type);
    setLocationLabel(e.locationLabel);
    setConfirmed(e.confirmed);
    setPresent(e.present);
    setStatus(e.status);
    createModal.openModal();
  }

  function saveEvent() {
    if (!title.trim()) return;

    if (!dateTime) return;

    if (editingId) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === editingId
            ? {
                ...e,
                title: title.trim(),
                uf,
                region,
                zone,
                dateTime,
                type,
                locationLabel,
                confirmed: Math.max(0, Number(confirmed) || 0),
                present: Math.max(0, Number(present) || 0),
                status,
              }
            : e
        )
      );
    } else {
      const newEvent: CampaignEvent = {
        id: String(Date.now()),
        title: title.trim(),
        uf,
        region,
        zone,
        dateTime,
        type,
        locationLabel,
        confirmed: Math.max(0, Number(confirmed) || 0),
        present: Math.max(0, Number(present) || 0),
        status,
        participants: [
          { id: "np1", name: "Participante 1", phone: "(00) 0 0000-0000", funnel: "Verificado", status: "Confirmado" },
          { id: "np2", name: "Participante 2", phone: "(00) 0 0000-0000", funnel: "Engajado", status: "Confirmado" },
        ],
      };
      setEvents((prev) => [newEvent, ...prev]);
    }

    createModal.closeModal();
    resetForm();
  }

  function openDetails(e: CampaignEvent) {
    setSelected(e);
    detailsModal.openModal();
  }

  function openCheckin(e: CampaignEvent) {
    // aqui você pode trocar por router.push(`/events/${e.id}/checkin`) se quiser.
    alert(`Abrir Check-in (mock) do evento: ${e.title}`);
  }

  return (
    <div>
      {/* <PageBreadcrumb pageTitle="Eventos" /> */}

      {/* Topo */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {/* <div className="text-xl font-semibold text-gray-800 dark:text-white/90">Eventos</div> */}
          <div className="text-sm text-gray-500 dark:text-gray-400">Gerencie os eventos da campanha</div>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-warning-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-warning-300 sm:w-auto"
        >
          <span className="text-lg leading-none">+</span>
=======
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
>>>>>>> origin/HEAD
          Novo Evento
        </button>
      </div>

<<<<<<< HEAD
      {/* Card: Próximo evento (igual imagem) */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-theme-xs dark:border-gray-800">
        <div className="flex items-center gap-2 text-sm font-semibold text-warning-300">
          <IconCalendar />
          Próximo Evento
        </div>

        {nextEvent ? (
          <div className="mt-3">
            <div className="text-2xl font-semibold text-white/90">{nextEvent.title}</div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-300">
              <span className="inline-flex items-center gap-2">
                <IconClock />
                {formatDateTimeBR(nextEvent.dateTime)}
              </span>
              <span className="inline-flex items-center gap-2">
                <IconPin />
                {nextEvent.locationLabel}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {typePill(nextEvent.type)}
              {statusPill(nextEvent.status)}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                onClick={() => openDetails(nextEvent)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/90 hover:bg-white/10 sm:w-auto"
              >
                Ver detalhes
              </button>
              <button
                onClick={() => openEdit(nextEvent)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/90 hover:bg-white/10 sm:w-auto"
              >
                Editar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-gray-300">
            Nenhum evento próximo encontrado.
          </div>
        )}
      </div>

      {/* Cards métricas (igual imagem) */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total de eventos", value: stats.total },
          { label: "Próximos", value: stats.upcoming, tone: "brand" as const },
          { label: "Realizados", value: stats.done, tone: "success" as const },
          { label: "Confirmações", value: stats.confirmations, tone: "warning" as const },
        ].map((c, i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div
              className={clsx(
                "text-2xl font-semibold",
                c.tone === "brand"
                  ? "text-brand-500"
                  : c.tone === "success"
                  ? "text-success-400"
                  : c.tone === "warning"
                  ? "text-warning-400"
                  : "text-gray-800 dark:text-white/90"
              )}
            >
              {c.value}
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Abas: Próximos / Realizados / Todos (igual imagem) */}
      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="grid grid-cols-3">
          {(["Próximos", "Realizados", "Todos"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={clsx(
                "px-3 py-2 text-sm font-semibold",
                tab === k
                  ? "bg-brand-500/10 text-brand-600 dark:text-brand-300"
                  : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/[0.03]"
              )}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de eventos (cards) */}
      <div className="mt-4 space-y-3">
        {filtered.map((e) => {
          const badge = formatDateBadge(e.dateTime);

          return (
            <div
              key={e.id}
              className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-4">
                  {/* Data box */}
                  <div className="shrink-0 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-center dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">{badge.mm}</div>
                    <div className="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{badge.dd}</div>
                  </div>

                  {/* Infos */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {typePill(e.type)}
                      {statusPill(e.status)}
                    </div>

                    <div className="mt-2 truncate text-base font-semibold text-gray-800 dark:text-white/90">
                      {e.title}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center gap-2">
                        <IconClock />
                        {new Date(e.dateTime).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <IconPin />
                        {e.locationLabel}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        {chip(`${e.zone} · ${e.uf}`, "neutral")}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                      <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="text-xs text-gray-500 dark:text-gray-400">Confirmados</div>
                        <div className="font-semibold text-gray-800 dark:text-white/90">{e.confirmed}</div>
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="text-xs text-gray-500 dark:text-gray-400">Presentes</div>
                        <div className="font-semibold text-gray-800 dark:text-white/90">{e.present}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ações */}
                <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    onClick={() => openDetails(e)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/[0.03] sm:w-auto"
                  >
                    Ver detalhes
                  </button>
                  <button
                    onClick={() => openEdit(e)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/[0.03] sm:w-auto"
                  >
                    Editar
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {!filtered.length && (
          <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
            Nenhum evento nesta aba.
          </div>
        )}
      </div>

      {/* ===================== MODAL: CRIAR/EDITAR ===================== */}
      <Modal
        isOpen={createModal.isOpen}
        onClose={() => {
          createModal.closeModal();
          resetForm();
        }}
        className="max-w-[820px] p-6 lg:p-10"
      >
        <div className="flex max-h-[80vh] flex-col overflow-y-auto custom-scrollbar">
          <div className="mb-6">
            <h5 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
              {editingId ? "Editar Evento" : "Novo Evento"}
            </h5>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Crie ou edite um evento.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-12">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Título</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Live: Propostas para Educação"
              />
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Tipo</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as EventType)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              >
                <option>Live</option>
                <option>Caminhada</option>
                <option>Reunião</option>
                <option>Visita</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              >
                <option>Próximo</option>
                <option>Realizado</option>
              </select>
            </div>

             <div className="md:col-span-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Data e hora</label>
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              />
            </div>




            <div className="md:col-span-3">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">UF</label>
              <select
                value={uf}
                onChange={(e) => setUf(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              >
                <option value="DF">DF</option>
                <option value="SP">SP</option>
                <option value="RJ">RJ</option>
              </select>
            </div>

            <div className="md:col-span-5">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Região</label>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Brasília"
              />
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Zona</label>
              <input
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Zona 01"
              />
            </div>

            <div className="md:col-span-12">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Local</label>
              <input
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Online | Rio de Janeiro, RJ"
              />
            </div>

            <div className="md:col-span-6">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Confirmados</label>
              <input
                type="number"
                value={confirmed}
                onChange={(e) => setConfirmed(Number(e.target.value))}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                min={0}
              />
            </div>

            <div className="md:col-span-6">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Presentes</label>
              <input
                type="number"
                value={present}
                onChange={(e) => setPresent(Number(e.target.value))}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                min={0}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              onClick={() => {
                createModal.closeModal();
                resetForm();
              }}
              className="flex w-full justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03] sm:w-auto"
              type="button"
            >
              Cancelar
            </button>

            <button
              onClick={saveEvent}
              className="flex w-full justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 sm:w-auto"
              type="button"
            >
              {editingId ? "Salvar alterações" : "Criar evento"}
=======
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
>>>>>>> origin/HEAD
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

      {/* ===================== MODAL: DETALHES ===================== */}
      <Modal
        isOpen={detailsModal.isOpen}
        onClose={() => {
          detailsModal.closeModal();
          setSelected(null);
        }}
        className="max-w-[980px] p-6 lg:p-10"
      >
        <div className="flex max-h-[80vh] flex-col overflow-y-auto custom-scrollbar">
          {selected ? (
            <>
              <div className="mb-5 p-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {typePill(selected.type)}
                    {statusPill(selected.status)}
                    {chip(`${selected.zone} · ${selected.uf}`, "neutral")}
                  </div>

                  <div className="mt-2 truncate text-xl font-semibold text-gray-800 dark:text-white/90">
                    {selected.title}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                    <span className="inline-flex items-center gap-2">
                      <IconClock />
                      {formatDateTimeBR(selected.dateTime)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <IconPin />
                      {selected.locationLabel}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                      Confirmados: {selected.confirmed}
                    </span>
                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                      Presentes: {selected.present}
                    </span>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <button
                    onClick={() => openCheckin(selected)}
                    className="w-full rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 sm:w-auto"
                    type="button"
                  >
                    Abrir Check-in
                  </button>
                  <button
                    onClick={() => {
                      detailsModal.closeModal();
                      openEdit(selected);
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/[0.03] sm:w-auto"
                    type="button"
                  >
                    Editar
                  </button>
                </div>
              </div>

              {/* Participantes: tabela desktop + cards mobile */}
              <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                  <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Participantes</div>
                  
                </div>

                {/* Desktop/Tablet */}
                <div className="hidden md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200 text-left text-gray-500 dark:border-gray-800 dark:text-gray-400">
                        <tr>
                          <th className="p-4">Nome</th>
                          <th>Telefone</th>
                          <th>Funil</th>
                          <th className="pr-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selected.participants.map((p) => (
                          <tr key={p.id} className="border-b border-gray-200 dark:border-gray-800">
                            <td className="p-4 font-semibold text-gray-800 dark:text-white/90">{p.name}</td>
                            <td className="whitespace-nowrap text-gray-600 dark:text-gray-300">{p.phone}</td>
                            <td className="whitespace-nowrap">{chip(p.funnel, "brand")}</td>
                            <td className="pr-4 text-right">{participantBadge(p.status)}</td>
                          </tr>
                        ))}

                        {!selected.participants.length && (
                          <tr>
                            <td colSpan={4} className="p-6 text-center text-gray-500 dark:text-gray-400">
                              Nenhum participante.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile */}
                <div className="md:hidden p-4 space-y-3">
                  {selected.participants.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">{p.name}</div>
                          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">{p.phone}</div>
                        </div>
                        <div className="shrink-0">{participantBadge(p.status)}</div>
                      </div>

                      <div className="mt-3">{chip(p.funnel, "brand")}</div>
                    </div>
                  ))}

                  {!selected.participants.length && (
                    <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
                      Nenhum participante.
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    detailsModal.closeModal();
                    setSelected(null);
                  }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:border-gray-800 dark:text-gray-200 sm:w-auto"
                  type="button"
                >
                  Fechar
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-gray-500 dark:text-gray-400">Nenhum evento selecionado.</div>
          )}
        </div>
      </Modal>
    </div>
  );
<<<<<<< HEAD
} 
=======
}
>>>>>>> origin/HEAD
