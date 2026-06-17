"use client";

import React, { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

/** =========================
 *  Tipos e helpers
 *  ========================= */

type Channel = "whatsapp" | "email" | "system";

type SubjectCategory =
  | "Evento"
  | "Comício"
  | "Carreata"
  | "Reunião"
  | "Visita"
  | "Mobilização"
  | "Convite"
  | "Agradecimento"
  | "Prestação de contas"
  | "Informativo"
  | "Alerta/Urgente"
  | "Pesquisa/Enquete"
  | "Voluntariado"
  | "Doação/Apoio"
  | "Mensagem livre"
  | "Outro";

type Status = "pending" | "approved" | "sent" | "rejected";

/** Mensagem do sistema (governança + publicação) */
type MessageRequest = {
  id: string;
  createdAt: string;

  requester: string;
  zone: string;

  segment: string;
  gender: string;
  funnel: string[];

  channel: Channel;
  contact?: string; // whatsapp/email; no "system" pode ficar vazio
  subjectCategory: SubjectCategory;

  title: string;
  text: string;

  /** Quando true, aparece no mural público (sempre visível) */
  publicVisible: boolean;

  status: Status;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function nowBR() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
}

function statusBadge(status: Status) {
  const map: Record<Status, string> = {
    pending: "bg-warning-500/10 text-warning-400 border-warning-500/30",
    approved: "bg-success-500/10 text-success-400 border-success-500/30",
    sent: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    rejected: "bg-error-500/10 text-error-400 border-error-500/30",
  };

  const label: Record<Status, string> = {
    pending: "Pendente",
    approved: "Aprovada",
    sent: "Publicada",
    rejected: "Rejeitada",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        map[status]
      )}
    >
      {label[status]}
    </span>
  );
}

function chip(text: string, tone: "neutral" | "brand" = "neutral") {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        tone === "neutral"
          ? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
          : "bg-amber-500/10 text-amber-600 dark:text-amber-300"
      )}
    >
      {text}
    </span>
  );
}

function channelChip(channel: Channel) {
  const map: Record<Channel, { label: string; cls: string }> = {
    whatsapp: { label: "WhatsApp", cls: "bg-emerald-500/10 text-emerald-300" },
    email: { label: "E-mail", cls: "bg-sky-500/10 text-sky-300" },
    system: { label: "Sistema", cls: "bg-violet-500/10 text-violet-300" },
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        map[channel].cls
      )}
    >
      {map[channel].label}
    </span>
  );
}

/** =========================
 *  Validações simples
 *  ========================= */
function onlyDigits(v: string) {
  return v.replace(/\D+/g, "");
}

function formatPhoneBR(input: string) {
  // (11) 99999-9999
  const d = onlyDigits(input).slice(0, 11);
  const part1 = d.slice(0, 2);
  const part2 = d.slice(2, 7);
  const part3 = d.slice(7, 11);
  if (d.length <= 2) return part1 ? `(${part1}` : "";
  if (d.length <= 7) return `(${part1}) ${d.slice(2)}`;
  return `(${part1}) ${part2}${part3 ? `-${part3}` : ""}`;
}

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

function isValidWhatsappBR(v: string) {
  const d = onlyDigits(v);
  return d.length === 11;
}

/** =========================
 *  Assuntos
 *  ========================= */
const SUBJECTS: SubjectCategory[] = [
  "Evento",
  "Comício",
  "Carreata",
  "Reunião",
  "Visita",
  "Mobilização",
  "Convite",
  "Agradecimento",
  "Prestação de contas",
  "Informativo",
  "Alerta/Urgente",
  "Pesquisa/Enquete",
  "Voluntariado",
  "Doação/Apoio",
  "Mensagem livre",
  "Outro",
];

export default function MensagensPage() {
  const [activeTab, setActiveTab] = useState<Status>("pending");

  const [openCreate, setOpenCreate] = useState(false);
  const [openDetails, setOpenDetails] = useState(false);
  const [selected, setSelected] = useState<MessageRequest | null>(null);

  /** ✅ Modal aberto? (serve pra esconder breadcrumb/topo E travar scroll) */
  const isModalOpen = openCreate || openDetails;

  /** ===== Form Criar ===== */
  const [createChannel, setCreateChannel] = useState<Channel>("whatsapp");
  const [createContact, setCreateContact] = useState("");
  const [createSubject, setCreateSubject] = useState<SubjectCategory>("Mensagem livre");
  const [createTitle, setCreateTitle] = useState("");
  const [createText, setCreateText] = useState("");

  /** Publicar no mural direto */
  const [createPublishNow, setCreatePublishNow] = useState(true);

  const [messages, setMessages] = useState<MessageRequest[]>([
    {
      id: "1",
      createdAt: "12/03/2025 14:20",
      requester: "Marcos Vinícius Almeida",
      zone: "Ceilândia",
      segment: "Engajados",
      gender: "Todos",
      funnel: ["Verificado", "Engajado"],
      channel: "whatsapp",
      contact: "(61) 98421-3765",
      subjectCategory: "Mobilização",
      title: "Mobilização da semana no DF",
      text: "Vamos fortalecer nossa mobilização em Brasília esta semana!",
      publicVisible: true,
      status: "pending",
    },
    {
      id: "2",
      createdAt: "10/03/2025 09:00",
      requester: "Patrícia Gomes Ribeiro",
      zone: "Taguatinga",
      segment: "Novos",
      gender: "Mulheres",
      funnel: ["Verificado"],
      channel: "email",
      contact: "patricia.gomes@votocerto.app",
      subjectCategory: "Convite",
      title: "Boas-vindas",
      text: "Bem-vindas à nossa base no DF! Temos um encontro especial no sábado em Taguatinga.",
      publicVisible: true,
      status: "approved",
    },
    {
      id: "3",
      createdAt: "09/03/2025 18:10",
      requester: "Equipe",
      zone: "Ceilândia",
      segment: "Todos",
      gender: "Todos",
      funnel: ["Verificado"],
      channel: "system",
      contact: "Sistema",
      subjectCategory: "Evento",
      title: "Evento em Brasília hoje às 19h",
      text: "Hoje às 19h: encontro com a comunidade em Brasília. Participe e convide alguém!",
      publicVisible: true,
      status: "sent",
    },
  ]);

  const filtered = useMemo(() => messages.filter((m) => m.status === activeTab), [messages, activeTab]);

  /** Mural público: sempre mostra publicVisible === true */
  const publicFeed = useMemo(
    () =>
      messages
        .filter((m) => m.publicVisible)
        .sort((a, b) => {
          const na = Number(a.id);
          const nb = Number(b.id);
          if (!Number.isNaN(na) && !Number.isNaN(nb)) return nb - na;
          return b.createdAt.localeCompare(a.createdAt);
        }),
    [messages]
  );

  function openDetailsFor(m: MessageRequest) {
    setSelected(m);
    setOpenDetails(true);
  }

  function closeDetails() {
    setOpenDetails(false);
    setSelected(null);
  }

  function updateStatus(id: string, status: Status) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  }

  function publishMessage(id: string) {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: "sent", publicVisible: true } : m)));
  }

  function resetCreateForm() {
    setCreateChannel("whatsapp");
    setCreateContact("");
    setCreateSubject("Mensagem livre");
    setCreateTitle("");
    setCreateText("");
    setCreatePublishNow(true);
  }

  const createContactLabel =
    createChannel === "whatsapp" ? "Número do WhatsApp" : createChannel === "email" ? "E-mail" : "Destino";

  const createContactPlaceholder =
    createChannel === "whatsapp"
      ? "(61) 99999-9999"
      : createChannel === "email"
      ? "nome@dominio.com"
      : "Sistema";

  const createContactIsValid =
    createChannel === "system"
      ? true
      : createChannel === "whatsapp"
      ? isValidWhatsappBR(createContact)
      : isValidEmail(createContact);

  function createRequest() {
    const title = createTitle.trim();
    const text = createText.trim();

    if (!title || !text) return;

    if (createChannel !== "system") {
      const contactRaw = createContact.trim();
      if (createChannel === "email") {
        if (!isValidEmail(contactRaw)) return;
      } else {
        if (!isValidWhatsappBR(contactRaw)) return;
      }
    }

    const formattedContact =
      createChannel === "whatsapp"
        ? formatPhoneBR(createContact)
        : createChannel === "email"
        ? createContact.trim().toLowerCase()
        : "Sistema";

    const newItem: MessageRequest = {
      id: String(Date.now()),
      createdAt: nowBR(),
      requester: "Equipe Brasília",
      zone: "Ceilândia",
      segment: "Engajados",
      gender: "Todos",
      funnel: ["Verificado", "Engajado"],

      channel: createChannel,
      contact: formattedContact,
      subjectCategory: createSubject,

      title,
      text,

      // você pediu: sempre visível ao público
      publicVisible: true,

      status: createPublishNow ? "sent" : "pending",
    };

    setMessages((prev) => [newItem, ...prev]);
    setOpenCreate(false);
    setActiveTab(createPublishNow ? "sent" : "pending");
    resetCreateForm();
  }

  // ✅ Fechar modais no ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;

      if (openCreate) {
        setOpenCreate(false);
        resetCreateForm();
      }
      if (openDetails) closeDetails();
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreate, openDetails]);

  // ✅ Travar scroll do fundo enquanto o modal está aberto (fica igual a 2ª imagem)
  useEffect(() => {
    if (!isModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isModalOpen]);

  // ✅ Z-index bem alto pra cobrir o header global do layout (o que você ainda estava vendo)
  const MODAL_Z = "z-[9999]";

  return (
    <div>
      {/* ✅ Header da página some quando abre modal (breadcrumb/topo) */}
      {!isModalOpen && (
        <>
          <PageBreadcrumb pageTitle="Mensagens" />

          {/* Topo */}
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm text-white/60">Crie mensagens para a campanha no DF • Publique no mural • Tudo fica visível ao público</div>
            </div>

            <button
              onClick={() => setOpenCreate(true)}
              className="w-full rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 focus:outline-none focus:ring-4 focus:ring-amber-500/30 md:w-auto"
              type="button"
            >
              + Nova mensagem
            </button>
          </div>
        </>
      )}

      {/* Abas */}
      <div className="mb-5 overflow-hidden rounded-xl border border-white/10 dark:border-gray-800">
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {[
            { k: "pending", l: "Pendentes" },
            { k: "approved", l: "Aprovadas" },
            { k: "sent", l: "Publicadas" },
            { k: "rejected", l: "Rejeitadas" },
          ].map((tab) => (
            <button
              key={tab.k}
              onClick={() => setActiveTab(tab.k as Status)}
              className={clsx(
                "px-3 py-2 text-sm font-semibold transition",
                "border-b border-white/10 dark:border-gray-800 sm:border-b-0",
                activeTab === tab.k
                  ? "bg-amber-500/15 text-amber-300"
                  : "text-white/70 hover:bg-white/[0.03] dark:text-white/70 dark:hover:bg-white/[0.03]"
              )}
              type="button"
            >
              {tab.l}
            </button>
          ))}
        </div>
      </div>

      {/* ===== Desktop/Tablet: Tabela ===== */}
      <div className="hidden md:block rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur dark:border-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10 text-left text-white/60 dark:border-gray-800">
              <tr>
                <th className="p-4">Data/Hora</th>
                <th>Solicitante</th>
                <th>Canal</th>
                <th>Contato</th>
                <th>Assunto</th>
                <th>Status</th>
                <th className="pr-4 text-right">Ação</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10 dark:divide-gray-800">
              {filtered.map((m) => (
                <tr key={m.id}>
                  <td className="p-4 whitespace-nowrap text-white/80">{m.createdAt}</td>
                  <td className="whitespace-nowrap text-white/80">{m.requester}</td>
                  <td className="whitespace-nowrap">{channelChip(m.channel)}</td>
                  <td className="whitespace-nowrap text-white/80">{m.contact ?? "—"}</td>
                  <td className="whitespace-nowrap text-white/80">{chip(m.subjectCategory, "brand")}</td>
                  <td>{statusBadge(m.status)}</td>
                  <td className="pr-4 text-right">
                    <button
                      onClick={() => openDetailsFor(m)}
                      className="font-semibold text-amber-300 hover:underline"
                      type="button"
                    >
                      Ver detalhes
                    </button>
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td className="p-6 text-center text-white/60" colSpan={7}>
                    Nenhum item nesta aba.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== Mobile: Cards ===== */}
      <div className="md:hidden space-y-3">
        {filtered.map((m) => (
          <button
            key={m.id}
            onClick={() => openDetailsFor(m)}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left backdrop-blur dark:border-gray-800"
            type="button"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white/90">{m.title}</div>
                <div className="mt-1 text-xs text-white/60">
                  {m.createdAt} · {m.requester}
                </div>
              </div>
              <div className="shrink-0">{statusBadge(m.status)}</div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {channelChip(m.channel)}
              {chip(m.subjectCategory, "brand")}
              {chip(m.zone)}
              {m.contact ? chip(m.contact) : null}
            </div>

            <div className="mt-3 line-clamp-2 text-sm text-white/70">{m.text}</div>
            <div className="mt-3 text-sm font-semibold text-amber-300">Ver detalhes →</div>
          </button>
        ))}

        {!filtered.length && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center text-sm text-white/60 dark:border-gray-800">
            Nenhum item nesta aba.
          </div>
        )}
      </div>

      {/* =====================
          MURAL PÚBLICO (sempre visível)
          ===================== */}
      <div className="mt-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <div className="text-lg font-semibold text-white/90">Mural Público</div>
            <div className="text-sm text-white/60">Mensagens publicadas ficam visíveis para todos.</div>
          </div>
          <div className="text-xs text-white/50">{publicFeed.length} mensagem(ns)</div>
        </div>

        <div className="space-y-3">
          {publicFeed.map((m) => (
            <div
              key={`pub-${m.id}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur dark:border-gray-800"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="truncate text-sm font-semibold text-white/90">{m.title}</div>
                    {channelChip(m.channel)}
                    {chip(m.subjectCategory, "brand")}
                    {m.contact ? chip(m.contact) : null}
                  </div>

                  <div className="mt-1 text-xs text-white/60">
                    {m.createdAt} · {m.zone} · {m.requester}
                  </div>
                </div>

                <div className="shrink-0">{statusBadge(m.status)}</div>
              </div>

              <div className="mt-3 text-sm text-white/80">{m.text}</div>
            </div>
          ))}

          {!publicFeed.length && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center text-sm text-white/60 dark:border-gray-800">
              Nenhuma mensagem no mural ainda.
            </div>
          )}
        </div>
      </div>

      {/* ===================== MODAL: CRIAR ===================== */}
      {openCreate && (
        <div className={clsx("fixed inset-0", MODAL_Z)}>
          {/* overlay (cobre TUDO, inclusive header global do layout) */}
          <button
            aria-label="Fechar modal"
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => {
              setOpenCreate(false);
              resetCreateForm();
            }}
            type="button"
          />

          {/* panel */}
          <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
            <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-gray-950/40 shadow-2xl ring-1 ring-white/10 backdrop-blur dark:border-gray-800/80">
              <div className="max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-4 dark:border-gray-800">
                  <div className="text-base font-semibold text-white/90">Nova mensagem (WhatsApp / E-mail / Sistema)</div>

                  <button
                    onClick={() => {
                      setOpenCreate(false);
                      resetCreateForm();
                    }}
                    className="rounded-lg p-2 text-white/60 hover:bg-white/[0.06] hover:text-white"
                    type="button"
                  >
                    ✕
                  </button>
                </div>

                <div className="px-6 py-5 space-y-4">
                  {/* Canal + contato */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-white/80">Canal</label>

                      <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
                        <button
                          type="button"
                          onClick={() => {
                            setCreateChannel("whatsapp");
                            setCreateContact("");
                          }}
                          className={clsx(
                            "px-3 py-2 text-sm font-semibold transition",
                            createChannel === "whatsapp"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "text-white/70 hover:bg-white/[0.03]"
                          )}
                        >
                          WhatsApp
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCreateChannel("email");
                            setCreateContact("");
                          }}
                          className={clsx(
                            "px-3 py-2 text-sm font-semibold transition",
                            createChannel === "email"
                              ? "bg-sky-500/15 text-sky-300"
                              : "text-white/70 hover:bg-white/[0.03]"
                          )}
                        >
                          E-mail
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCreateChannel("system");
                            setCreateContact("Sistema");
                          }}
                          className={clsx(
                            "px-3 py-2 text-sm font-semibold transition",
                            createChannel === "system"
                              ? "bg-violet-500/15 text-violet-300"
                              : "text-white/70 hover:bg-white/[0.03]"
                          )}
                        >
                          Sistema
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white/80">{createContactLabel}</label>

                      <input
                        value={
                          createChannel === "whatsapp"
                            ? formatPhoneBR(createContact)
                            : createChannel === "email"
                            ? createContact
                            : "Sistema"
                        }
                        onChange={(e) => {
                          const v = e.target.value;
                          if (createChannel === "whatsapp") setCreateContact(onlyDigits(v));
                          else if (createChannel === "email") setCreateContact(v);
                        }}
                        placeholder={createContactPlaceholder}
                        disabled={createChannel === "system"}
                        className={clsx(
                          "w-full rounded-xl border bg-white/[0.03] px-3 py-2.5 text-sm text-white/90 outline-none transition",
                          createChannel === "system" ? "opacity-70 cursor-not-allowed" : "",
                          createChannel !== "system" && createContact.length === 0
                            ? "border-white/10 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20"
                            : createContactIsValid
                            ? "border-success-500/40 focus:border-success-400 focus:ring-4 focus:ring-success-500/15"
                            : "border-error-500/40 focus:border-error-400 focus:ring-4 focus:ring-error-500/15"
                        )}
                      />

                      {createChannel !== "system" && createContact.length > 0 && !createContactIsValid && (
                        <p className="mt-1 text-xs text-error-300">
                          {createChannel === "whatsapp"
                            ? "Informe um WhatsApp válido com 11 dígitos (DDD + número)."
                            : "Informe um e-mail válido."}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Assunto + título */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-white/80">Assunto (tipo)</label>
                      <select
                        value={createSubject}
                        onChange={(e) => setCreateSubject(e.target.value as SubjectCategory)}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white/90 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20"
                      >
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s} className="bg-gray-950 text-white">
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white/80">Título</label>
                      <input
                        value={createTitle}
                        onChange={(e) => setCreateTitle(e.target.value)}
                        placeholder="Ex.: Convite para reunião em Brasília"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white/90 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20"
                      />
                    </div>
                  </div>

                  {/* Texto */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-white/80">Texto da mensagem</label>
                    <textarea
                      value={createText}
                      onChange={(e) => setCreateText(e.target.value)}
                      placeholder="Digite a mensagem..."
                      className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/90 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20"
                      rows={5}
                    />
                    <p className="mt-2 text-xs text-white/50">Dica: use linguagem objetiva + convite/chamada para ação.</p>
                  </div>

                  {/* Publicar direto */}
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                    <div className="flex items-start gap-3">
                      <input
                        id="publishNow"
                        type="checkbox"
                        checked={createPublishNow}
                        onChange={(e) => setCreatePublishNow(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-amber-500"
                      />
                      <label htmlFor="publishNow" className="text-sm text-white/80">
                        <span className="font-semibold text-white/90">Mandar mensagem pro sistema</span>
                        <span className="block text-xs text-white/55">
                          Se marcado, a mensagem já fica como <b>Publicada</b> e aparece no <b>Mural Público</b>. (Por padrão, tudo fica
                          visível ao público.)
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-white/10 px-6 py-4 dark:border-gray-800 sm:flex-row sm:justify-end">
                  <button
                    onClick={() => {
                      setOpenCreate(false);
                      resetCreateForm();
                    }}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/[0.06] sm:w-auto"
                    type="button"
                  >
                    Cancelar
                  </button>

                  <button
                    onClick={createRequest}
                    disabled={!createTitle.trim() || !createText.trim() || !createContactIsValid}
                    className={clsx(
                      "w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition focus:outline-none focus:ring-4 sm:w-auto",
                      !createTitle.trim() || !createText.trim() || !createContactIsValid
                        ? "bg-amber-500/40 cursor-not-allowed"
                        : "bg-amber-500 hover:bg-amber-600 focus:ring-amber-500/30"
                    )}
                    type="button"
                  >
                    {createPublishNow ? "Publicar no mural" : "Criar solicitação"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MODAL: DETALHES ===================== */}
      {openDetails && selected && (
        <div className={clsx("fixed inset-0", MODAL_Z)}>
          {/* overlay */}
          <button
            aria-label="Fechar modal"
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={closeDetails}
            type="button"
          />

          {/* panel */}
          <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
            <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-gray-950/40 shadow-2xl ring-1 ring-white/10 backdrop-blur dark:border-gray-800/80">
              <div className="max-h-[85vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4 dark:border-gray-800">
                  <div className="min-w-0">
                    <div className="text-base font-semibold text-white/90">Detalhes da mensagem</div>
                    <div className="mt-1 text-sm text-white/60">
                      {selected.createdAt} · {selected.requester} · {selected.zone}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {channelChip(selected.channel)}
                      {chip(selected.subjectCategory, "brand")}
                      {selected.contact ? chip(selected.contact) : chip("Sistema")}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {statusBadge(selected.status)}
                    <button
                      onClick={closeDetails}
                      className="rounded-lg p-2 text-white/60 hover:bg-white/[0.06] hover:text-white"
                      type="button"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="px-6 py-5 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {chip(selected.segment)}
                    {chip(selected.gender)}
                    {selected.funnel.map((f) => (
                      <React.Fragment key={f}>{chip(f, "brand")}</React.Fragment>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-sm font-semibold text-white/90">{selected.title}</div>
                    <div className="mt-2 text-sm text-white/80">{selected.text}</div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="text-sm font-semibold text-white/90">Visibilidade</div>
                    <div className="mt-2 text-sm text-white/70">
                      Esta mensagem está <b>visível ao público</b> no Mural Público.
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 border-t border-white/10 px-6 py-4 dark:border-gray-800 sm:flex-row sm:justify-end">
                  {selected.status !== "sent" && (
                    <button
                      onClick={() => {
                        publishMessage(selected.id);
                        closeDetails();
                        setActiveTab("sent");
                      }}
                      className="w-full rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 sm:w-auto"
                      type="button"
                    >
                      Publicar no mural
                    </button>
                  )}

                  <button
                    onClick={() => {
                      updateStatus(selected.id, "approved");
                      closeDetails();
                      setActiveTab("approved");
                    }}
                    className="w-full rounded-xl bg-success-500 px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 sm:w-auto"
                    type="button"
                  >
                    Aprovar
                  </button>

                  <button
                    onClick={() => {
                      updateStatus(selected.id, "rejected");
                      closeDetails();
                      setActiveTab("rejected");
                    }}
                    className="w-full rounded-xl bg-error-500 px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 sm:w-auto"
                    type="button"
                  >
                    Rejeitar
                  </button>

                  <button
                    onClick={closeDetails}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/[0.06] sm:w-auto"
                    type="button"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};