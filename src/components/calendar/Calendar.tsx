"use client";

import React, { useMemo, useState } from "react";
import { useModal } from "@/hooks/useModal";
import { Modal } from "@/components/ui/modal";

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

type CampaignEvent = {
  id: string;
  title: string;
  uf: string;
  region: string;
  zone: string;
  dateTime: string;
  type: EventType;
  status: EventStatus;
  confirmed: number;
  present: number;
  locationLabel: string;
  participants: Participant[];
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function formatDateBadge(dateTime: string) {
  const d = new Date(dateTime);
  const months = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  return {
    mm: months[d.getMonth()] ?? "---",
    dd: String(d.getDate()).padStart(2, "0"),
  };
}

function formatDateTimeBR(dateTime: string) {
  const d = new Date(dateTime);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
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
  return chip(t, "brand");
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
      <path d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconPin() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.6" />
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
      title: "Live: Plano de Governo para Educação no DF",
      uf: "DF",
      region: "Plano Piloto",
      zone: "Zona 01",
      dateTime: "2026-02-28T17:00",
      type: "Live",
      status: "Próximo",
      confirmed: 1240,
      present: 0,
      locationLabel: "Online · Brasília, DF",
      participants: [
        { id: "p1", name: "Mariana Alves", phone: "(61) 9 8421-3765", funnel: "Qualificado", status: "Confirmado" },
        { id: "p2", name: "João Pedro Lima", phone: "(61) 9 9134-8022", funnel: "Engajado", status: "Confirmado" },
        { id: "p3", name: "Patrícia Gomes", phone: "(61) 9 7650-1198", funnel: "Verificado", status: "Confirmado" },
        { id: "p4", name: "Carlos Henrique", phone: "(61) 9 8872-4301", funnel: "Engajado", status: "Confirmado" },
      ],
    },
    {
      id: "ev-2",
      title: "Caminhada com Apoiadores em Taguatinga",
      uf: "DF",
      region: "Taguatinga",
      zone: "Zona 03",
      dateTime: "2026-03-08T08:00",
      type: "Caminhada",
      status: "Próximo",
      confirmed: 860,
      present: 0,
      locationLabel: "Taguatinga, Brasília - DF",
      participants: [
        { id: "p5", name: "Fernanda Batista", phone: "(61) 9 9345-2210", funnel: "Qualificado", status: "Confirmado" },
        { id: "p6", name: "Roberto Nunes", phone: "(61) 9 8102-5544", funnel: "Engajado", status: "Confirmado" },
        { id: "p7", name: "Aline Costa", phone: "(61) 9 7432-9081", funnel: "Verificado", status: "Confirmado" },
      ],
    },
    {
      id: "ev-3",
      title: "Reunião com Lideranças de Ceilândia",
      uf: "DF",
      region: "Ceilândia",
      zone: "Zona 09",
      dateTime: "2026-02-10T19:30",
      type: "Reunião",
      status: "Realizado",
      confirmed: 720,
      present: 548,
      locationLabel: "Ceilândia, Brasília - DF",
      participants: [
        { id: "p8", name: "Ana Paula Ribeiro", phone: "(61) 9 9981-6720", funnel: "Presente", status: "Presente" },
        { id: "p9", name: "Lucas Almeida", phone: "(61) 9 8564-3377", funnel: "Engajado", status: "Presente" },
        { id: "p10", name: "Márcio Teixeira", phone: "(61) 9 9012-6615", funnel: "Verificado", status: "Ausente" },
      ],
    },
    {
      id: "ev-4",
      title: "Visita Comunitária em Samambaia",
      uf: "DF",
      region: "Samambaia",
      zone: "Zona 07",
      dateTime: "2026-02-18T16:00",
      type: "Visita",
      status: "Realizado",
      confirmed: 630,
      present: 492,
      locationLabel: "Samambaia, Brasília - DF",
      participants: [
        { id: "p11", name: "Renata Moura", phone: "(61) 9 7774-1930", funnel: "Presente", status: "Presente" },
        { id: "p12", name: "Gustavo Martins", phone: "(61) 9 8210-5573", funnel: "Qualificado", status: "Presente" },
        { id: "p13", name: "Eliane Cardoso", phone: "(61) 9 9651-4408", funnel: "Engajado", status: "Presente" },
      ],
    },
    {
      id: "ev-5",
      title: "Encontro com Moradores do Gama",
      uf: "DF",
      region: "Gama",
      zone: "Zona 05",
      dateTime: "2026-03-15T18:30",
      type: "Reunião",
      status: "Próximo",
      confirmed: 945,
      present: 0,
      locationLabel: "Gama, Brasília - DF",
      participants: [
        { id: "p14", name: "Daniel Souza", phone: "(61) 9 8123-4470", funnel: "Engajado", status: "Confirmado" },
        { id: "p15", name: "Juliana Freitas", phone: "(61) 9 9988-1204", funnel: "Qualificado", status: "Confirmado" },
      ],
    },
  ];
}

export default function EventosPage() {
  const [events, setEvents] = useState<CampaignEvent[]>(() => buildMockEvents());
  const [tab, setTab] = useState<"Próximos" | "Realizados" | "Todos">("Próximos");

  const createModal = useModal();
  const detailsModal = useModal();

  const [selected, setSelected] = useState<CampaignEvent | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [uf, setUf] = useState("DF");
  const [region, setRegion] = useState("Brasília");
  const [zone, setZone] = useState("Zona 01");
  const [dateTime, setDateTime] = useState("");
  const [type, setType] = useState<EventType>("Live");
  const [locationLabel, setLocationLabel] = useState("Brasília, DF");
  const [confirmed, setConfirmed] = useState<number>(500);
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
    if (tab === "Todos") {
      return events.slice().sort((a, b) => +new Date(b.dateTime) - +new Date(a.dateTime));
    }

    if (tab === "Próximos") {
      return events
        .filter((e) => e.status === "Próximo")
        .slice()
        .sort((a, b) => +new Date(a.dateTime) - +new Date(b.dateTime));
    }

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
    setLocationLabel("Brasília, DF");
    setConfirmed(500);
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
          { id: "np1", name: "Apoiador de Brasília", phone: "(61) 9 9000-0001", funnel: "Verificado", status: "Confirmado" },
          { id: "np2", name: "Liderança Local", phone: "(61) 9 9000-0002", funnel: "Engajado", status: "Confirmado" },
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
    alert(`Abrir Check-in do evento: ${e.title}`);
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Gerencie os eventos da campanha no Distrito Federal
          </div>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-warning-400 px-5 py-2.5 text-sm font-semibold text-black hover:bg-warning-300 sm:w-auto"
        >
          <span className="text-lg leading-none">+</span>
          Novo Evento
        </button>
      </div>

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
              {c.value.toLocaleString("pt-BR")}
            </div>

            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{c.label}</div>
          </div>
        ))}
      </div>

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
                  <div className="shrink-0 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-center dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">{badge.mm}</div>
                    <div className="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{badge.dd}</div>
                  </div>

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
                        {new Date(e.dateTime).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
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
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          {e.confirmed.toLocaleString("pt-BR")}
                        </div>
                      </div>

                      <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="text-xs text-gray-500 dark:text-gray-400">Presentes</div>
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          {e.present.toLocaleString("pt-BR")}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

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
              Crie ou edite um evento da campanha no DF.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-12">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Título</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Encontro com apoiadores em Ceilândia"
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
              </select>
            </div>

            <div className="md:col-span-5">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Região</label>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Ceilândia"
              />
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Zona</label>
              <input
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Zona 09"
              />
            </div>

            <div className="md:col-span-12">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Local</label>
              <input
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-sm text-gray-800 shadow-theme-xs outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
                placeholder="Ex: Taguatinga, Brasília - DF"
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
            </button>
          </div>
        </div>
      </Modal>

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
              <div className="mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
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
                      Confirmados: {selected.confirmed.toLocaleString("pt-BR")}
                    </span>

                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
                      Presentes: {selected.present.toLocaleString("pt-BR")}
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

              <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
                <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                  <div className="text-sm font-semibold text-gray-800 dark:text-white/90">
                    Participantes de Brasília/DF
                  </div>
                </div>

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

                <div className="space-y-3 p-4 md:hidden">
                  {selected.participants.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                            {p.name}
                          </div>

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
}