"use client";

import React, { useMemo, useState } from "react";
import { Search, Filter, Plus, X, Copy, MoreVertical } from "lucide-react";

type SupporterLevel =
  | "Líder"
  | "Coord. Estadual"
  | "Coord. Zona"
  | "Engajado"
  | "Militante"
  | "Apoiador";

type SupporterStatus = "Ativo" | "Inativo";

type Supporter = {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  cidade: string;
  estado: string;
  bairro: string;
  nivel: SupporterLevel;
  score: number; // 0-100
  status: SupporterStatus;
  criadoEm: string; // ISO
};

const LEVELS: SupporterLevel[] = [
  "Líder",
  "Coord. Estadual",
  "Coord. Zona",
  "Engajado",
  "Militante",
  "Apoiador",
];

const STATUSES: SupporterStatus[] = ["Ativo", "Inativo"];

const mockSupporters: Supporter[] = [
  {
    id: "1",
    nome: "Roberto Santos",
    telefone: "(21) 98765-1234",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    bairro: "Copacabana",
    nivel: "Líder",
    score: 72,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "2",
    nome: "Pedro Oliveira",
    telefone: "(41) 98877-6655",
    cidade: "Curitiba",
    estado: "PR",
    bairro: "Batel",
    nivel: "Coord. Estadual",
    score: 98,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "3",
    nome: "Ana Paula Costa",
    telefone: "(11) 99876-5432",
    cidade: "Campinas",
    estado: "SP",
    bairro: "Cambuí",
    nivel: "Coord. Zona",
    score: 88,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "4",
    nome: "Mariana Lima",
    telefone: "(11) 97766-5544",
    cidade: "São Paulo",
    estado: "SP",
    bairro: "Moema",
    nivel: "Engajado",
    score: 42,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "5",
    nome: "Fernanda Souza",
    telefone: "(51) 99544-3322",
    cidade: "Porto Alegre",
    estado: "RS",
    bairro: "Moinhos de Vento",
    nivel: "Líder",
    score: 68,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "6",
    nome: "Carla Ferreira",
    telefone: "(31) 99988-7766",
    cidade: "Belo Horizonte",
    estado: "MG",
    bairro: "Savassi",
    nivel: "Militante",
    score: 58,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "7",
    nome: "Lucas Almeida",
    telefone: "(21) 96655-4433",
    cidade: "Niterói",
    estado: "RJ",
    bairro: "Icaraí",
    nivel: "Apoiador",
    score: 25,
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
];

function cn(...classes: Array<string | undefined | false | null>) {
  return classes.filter(Boolean).join(" ");
}

function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "warning" | "success" | "info" | "purple";
}) {
  const tones: Record<string, string> = {
    neutral:
      "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/80",
    warning:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
    success:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    info: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200",
    purple:
      "bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-28 rounded-full bg-gray-100 dark:bg-white/10">
        <div
          className="h-2 rounded-full bg-amber-500"
          style={{ width: `${safe}%` }}
        />
      </div>
      <span className="text-sm text-gray-700 dark:text-white/70">{safe}</span>
    </div>
  );
}

function AvatarInitial({ name }: { name: string }) {
  const initial = (name?.trim()?.[0] || "A").toUpperCase();
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700 dark:bg-white/10 dark:text-white/80">
      {initial}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03] sm:p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-700 dark:bg-white/10 dark:text-white/80">
          {icon}
        </div>
        <div>
          <div className="text-2xl font-semibold text-gray-900 dark:text-white/90">
            {value}
          </div>
          <div className="text-sm text-gray-500 dark:text-white/60">{label}</div>
        </div>
      </div>
    </div>
  );
}

function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <div className="absolute inset-0 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800 sm:px-6">
            <h4 className="text-base font-semibold text-gray-900 dark:text-white/90">
              {title}
            </h4>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="p-4 sm:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

function TextInput({
  label,
  required,
  placeholder,
  value,
  onChange,
  type = "text",
  name,
}: {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  name?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-gray-700 dark:text-white/80">
        {label} {required ? <span className="text-amber-600">*</span> : null}
      </div>
      <input
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
      />
    </label>
  );
}

function SelectInput({
  label,
  required,
  value,
  onChange,
  options,
  placeholder = "Selecione",
  name,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  options: Array<{ label: string; value: string }>;
  placeholder?: string;
  name?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-gray-700 dark:text-white/80">
        {label} {required ? <span className="text-amber-600">*</span> : null}
      </div>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  name,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  name?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-sm font-medium text-gray-700 dark:text-white/80">
        {label}
      </div>
      <textarea
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[96px] w-full resize-y rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
      />
    </label>
  );
}

function levelTone(level: SupporterLevel) {
  switch (level) {
    case "Líder":
      return "warning";
    case "Coord. Estadual":
      return "neutral";
    case "Coord. Zona":
      return "success";
    case "Engajado":
      return "info";
    case "Militante":
      return "purple";
    default:
      return "neutral";
  }
}

export default function Profile() {
  const [supporters, setSupporters] = useState<Supporter[]>(mockSupporters);
  const [query, setQuery] = useState("");
  const [nivel, setNivel] = useState<SupporterLevel | "">("");
  const [status, setStatus] = useState<SupporterStatus | "">("");

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [form, setForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    cpf: "",
    estado: "",
    cidade: "",
    bairro: "",
    zonaEleitoral: "",
    secaoEleitoral: "",
    nivel: "Apoiador" as SupporterLevel,
    status: "Ativo" as SupporterStatus,
    observacoes: "",
    lgpd: false,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return supporters.filter((s) => {
      const matchQuery =
        !q ||
        s.nome.toLowerCase().includes(q) ||
        s.cidade.toLowerCase().includes(q) ||
        s.telefone.toLowerCase().includes(q);
      const matchNivel = !nivel || s.nivel === nivel;
      const matchStatus = !status || s.status === status;
      return matchQuery && matchNivel && matchStatus;
    });
  }, [supporters, query, nivel, status]);

  const total = supporters.length;
  const ativos = supporters.filter((s) => s.status === "Ativo").length;
  const novosSemana = supporters.length; // placeholder (trocar por regra real)

  function resetForm() {
    setForm({
      nome: "",
      email: "",
      telefone: "",
      cpf: "",
      estado: "",
      cidade: "",
      bairro: "",
      zonaEleitoral: "",
      secaoEleitoral: "",
      nivel: "Apoiador",
      status: "Ativo",
      observacoes: "",
      lgpd: false,
    });
  }

  function openModal() {
    resetForm();
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // validação mínima (mantendo simples e sem libs para não quebrar padrão)
    if (!form.nome.trim()) return alert("Informe o nome completo.");
    if (!form.telefone.trim()) return alert("Informe o telefone/WhatsApp.");
    if (!form.estado.trim()) return alert("Selecione o estado.");
    if (!form.cidade.trim()) return alert("Informe a cidade.");
    if (!form.bairro.trim()) return alert("Informe o bairro.");
    if (!form.lgpd) return alert("É necessário autorizar o uso de dados (LGPD).");

    const novo: Supporter = {
      id: String(Date.now()),
      nome: form.nome.trim(),
      telefone: form.telefone.trim(),
      email: form.email.trim() || undefined,
      cidade: form.cidade.trim(),
      estado: form.estado.trim(),
      bairro: form.bairro.trim(),
      nivel: form.nivel,
      score: Math.floor(Math.random() * 100), // placeholder
      status: form.status,
      criadoEm: new Date().toISOString(),
    };

    setSupporters((prev) => [novo, ...prev]);
    closeModal();
  }

  function copyPhone(value: string) {
    try {
      navigator.clipboard.writeText(value);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white/90">
            Apoiadores
          </h2>
          <p className="text-sm text-gray-500 dark:text-white/60">
            Gerencie sua base de apoio
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          <Plus className="h-4 w-4" />
          Novo Apoiador
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StatCard
          icon={<span className="text-lg">👥</span>}
          label="Total de apoiadores"
          value={total}
        />
        <StatCard
          icon={<span className="text-lg">✅</span>}
          label="Ativos"
          value={ativos}
        />
        <StatCard
          icon={<span className="text-lg">🆕</span>}
          label="Novos esta semana"
          value={novosSemana}
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03] sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome, cidade ou telefone..."
              className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <select
                value={nivel}
                onChange={(e) => setNivel(e.target.value as any)}
                className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-9 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 sm:w-52"
              >
                <option value="">Nível</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 sm:w-40"
            >
              <option value="">Status</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-white/[0.02] dark:text-white/50">
                <th className="px-5 py-3">Nome</th>
                <th className="px-5 py-3">Localização</th>
                <th className="px-5 py-3">Nível</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-gray-100 last:border-b-0 dark:border-gray-800"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <AvatarInitial name={s.nome} />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white/90">
                          {s.nome}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-white/60">
                          {s.telefone}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="text-sm font-medium text-gray-900 dark:text-white/80">
                      {s.cidade}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-white/60">
                      {s.bairro}, {s.estado}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <Badge tone={levelTone(s.nivel) as any}>{s.nivel}</Badge>
                  </td>

                  <td className="px-5 py-4">
                    <ProgressBar value={s.score} />
                  </td>

                  <td className="px-5 py-4">
                    <Badge tone={s.status === "Ativo" ? "success" : "neutral"}>
                      {s.status}
                    </Badge>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => copyPhone(s.telefone)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 dark:border-gray-800 dark:text-white/60 dark:hover:bg-white/10"
                        title="Copiar telefone"
                        aria-label="Copiar telefone"
                      >
                        <Copy className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 dark:border-gray-800 dark:text-white/60 dark:hover:bg-white/10"
                        title="Mais ações"
                        aria-label="Mais ações"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-gray-500 dark:text-white/60"
                  >
                    Nenhum apoiador encontrado.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal open={isModalOpen} title="Novo Apoiador" onClose={closeModal}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            label="Nome Completo"
            required
            placeholder="Nome completo do apoiador"
            value={form.nome}
            onChange={(v) => setForm((p) => ({ ...p, nome: v }))}
            name="nome"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label="Email"
              placeholder="email@exemplo.com"
              value={form.email}
              onChange={(v) => setForm((p) => ({ ...p, email: v }))}
              type="email"
              name="email"
            />
            <TextInput
              label="Telefone/WhatsApp"
              required
              placeholder="(00) 00000-0000"
              value={form.telefone}
              onChange={(v) => setForm((p) => ({ ...p, telefone: v }))}
              name="telefone"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label="CPF"
              placeholder="000.000.000-00"
              value={form.cpf}
              onChange={(v) => setForm((p) => ({ ...p, cpf: v }))}
              name="cpf"
            />
            <SelectInput
              label="Estado"
              required
              value={form.estado}
              onChange={(v) => setForm((p) => ({ ...p, estado: v }))}
              options={[
                { label: "DF", value: "DF" },
                { label: "GO", value: "GO" },
                { label: "MG", value: "MG" },
                { label: "PR", value: "PR" },
                { label: "RJ", value: "RJ" },
                { label: "RS", value: "RS" },
                { label: "SP", value: "SP" },
              ]}
              placeholder="Selecione o estado"
              name="estado"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label="Cidade"
              required
              placeholder="Nome da cidade"
              value={form.cidade}
              onChange={(v) => setForm((p) => ({ ...p, cidade: v }))}
              name="cidade"
            />
            <TextInput
              label="Bairro"
              required
              placeholder="Nome do bairro"
              value={form.bairro}
              onChange={(v) => setForm((p) => ({ ...p, bairro: v }))}
              name="bairro"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInput
              label="Zona Eleitoral"
              placeholder="Número da zona"
              value={form.zonaEleitoral}
              onChange={(v) => setForm((p) => ({ ...p, zonaEleitoral: v }))}
              name="zonaEleitoral"
            />
            <TextInput
              label="Seção Eleitoral"
              placeholder="Número da seção"
              value={form.secaoEleitoral}
              onChange={(v) => setForm((p) => ({ ...p, secaoEleitoral: v }))}
              name="secaoEleitoral"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectInput
              label="Nível Hierárquico"
              value={form.nivel}
              onChange={(v) => setForm((p) => ({ ...p, nivel: v as SupporterLevel }))}
              options={LEVELS.map((l) => ({ label: l, value: l }))}
              placeholder="Selecione o nível"
              name="nivel"
            />
            <SelectInput
              label="Status"
              value={form.status}
              onChange={(v) => setForm((p) => ({ ...p, status: v as SupporterStatus }))}
              options={STATUSES.map((s) => ({ label: s, value: s }))}
              placeholder="Selecione o status"
              name="status"
            />
          </div>

          <TextArea
            label="Observações"
            placeholder="Observações adicionais..."
            value={form.observacoes}
            onChange={(v) => setForm((p) => ({ ...p, observacoes: v }))}
            name="observacoes"
          />

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={form.lgpd}
              onChange={(e) => setForm((p) => ({ ...p, lgpd: e.target.checked }))}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
            <span className="text-sm text-gray-600 dark:text-white/70">
              Autorizo o uso dos meus dados pessoais conforme a Lei Geral de Proteção
              de Dados (LGPD)
            </span>
          </label>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              Cadastrar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}