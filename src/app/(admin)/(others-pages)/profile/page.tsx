"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Copy, Plus, Search, X } from "lucide-react";

type Perfil = "Coordenador" | "Líder" | "Apoiador";
type Status = "Ativo" | "Pendente" | "Inativo";

type Usuario = {
  id: string;
  nome: string;
  telefone: string;
  perfil: Perfil;
  zona?: string;
  status: Status;
  criadoEm: string;
};

function cn(...classes: Array<string | undefined | false | null>) {
  return classes.filter(Boolean).join(" ");
}

function onlyDigits(v: string) {
  return v.replace(/\D/g, "");
}

function formatBRPhone(v: string) {
  const d = onlyDigits(v).slice(0, 11); // limita 11 dígitos
  const ddd = d.slice(0, 2);
  const n1 = d.slice(2, 7);
  const n2 = d.slice(7, 11);

  if (!d) return "";
  if (d.length <= 2) return `(${ddd}`;
  if (d.length <= 7) return `(${ddd}) ${d.slice(2)}`;
  return `(${ddd}) ${n1}-${n2}`;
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
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute inset-0 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto mt-20 w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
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
  inputMode,
  maxLength,
}: {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  name?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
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
        inputMode={inputMode}
        maxLength={maxLength}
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
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(
    () => options.find((o) => o.value === value) || null,
    [options, value]
  );

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="block" ref={wrapRef}>
      <div className="mb-1 text-sm font-medium text-gray-700 dark:text-white/80">
        {label} {required ? <span className="text-amber-600">*</span> : null}
      </div>

      {/* mantém compatibilidade com submit */}
      {name ? <input type="hidden" name={name} value={value} /> : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "h-11 w-full rounded-xl border px-3 text-left text-sm outline-none transition",
          "border-gray-200 bg-white text-gray-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20",
          "dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex items-center justify-between gap-3">
          <span className={cn(!selected ? "text-gray-400 dark:text-white/40" : "")}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-gray-500 transition dark:text-white/60",
              open ? "rotate-180" : ""
            )}
          />
        </span>
      </button>

      {open ? (
        <div
          className={cn(
            "relative z-[60]",
            "mt-2 w-full overflow-hidden rounded-xl border shadow-xl",
            "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
          )}
        >
          <ul
            role="listbox"
            className="max-h-60 overflow-auto py-1"
            aria-label={label}
          >
            {options.map((opt) => {
              const isActive = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between px-3 py-2 text-left text-sm",
                      isActive
                        ? "bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
                        : "text-gray-900 hover:bg-gray-50 dark:text-white/90 dark:hover:bg-white/10"
                    )}
                  >
                    <span>{opt.label}</span>
                    {isActive ? (
                      <span className="text-xs font-semibold">Selecionado</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "warning" | "success" | "info";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/80",
    warning:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
    success:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    info: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200",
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

function perfilTone(perfil: Perfil) {
  if (perfil === "Coordenador") return "info";
  if (perfil === "Líder") return "warning";
  return "neutral";
}

function statusTone(status: Status) {
  if (status === "Ativo") return "success";
  if (status === "Pendente") return "warning";
  return "neutral";
}

const ZONAS = ["Zona 01", "Zona 02", "Zona 03", "Zona 11", "Zona 12", "Zona 21"];

export default function GestaoDeUsuariosPage() {
  const [users, setUsers] = useState<Usuario[]>([
  {
    id: "1",
    nome: "Marcos Vinícius Almeida",
    telefone: "(61) 98421-3765",
    perfil: "Coordenador",
    zona: "Ceilândia",
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "2",
    nome: "Patrícia Gomes Ribeiro",
    telefone: "(61) 99134-8022",
    perfil: "Líder",
    zona: "Taguatinga",
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "3",
    nome: "João Pedro Martins",
    telefone: "(61) 97650-1198",
    perfil: "Líder",
    zona: "Samambaia",
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "4",
    nome: "Camila Rocha Santos",
    telefone: "(61) 98872-4301",
    perfil: "Coordenador",
    zona: "Plano Piloto",
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "5",
    nome: "Rafael Henrique Costa",
    telefone: "(61) 98210-5573",
    perfil: "Apoiador",
    zona: "Gama",
    status: "Pendente",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "6",
    nome: "Fernanda Batista Lima",
    telefone: "(61) 99345-2210",
    perfil: "Líder",
    zona: "Sobradinho",
    status: "Ativo",
    criadoEm: new Date().toISOString(),
  },
]);

  const [query, setQuery] = useState("");

  const [openCoord, setOpenCoord] = useState(false);
  const [openLeader, setOpenLeader] = useState(false);

  const [coordForm, setCoordForm] = useState({ nome: "", telefone: "" });
  const [leaderForm, setLeaderForm] = useState({
    nome: "",
    telefone: "",
    zona: "",
  });

  const [inviteLink] = useState(
    "https://votocerto.app/convite/apoiador-df?token=df2026brasilia"
  );
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (!q) return true;
      return (
        u.nome.toLowerCase().includes(q) ||
        u.telefone.toLowerCase().includes(q) ||
        (u.zona || "").toLowerCase().includes(q) ||
        u.perfil.toLowerCase().includes(q)
      );
    });
  }, [users, query]);

  function copyText(text: string) {
    try {
      navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  }

  function inviteCoord(e: React.FormEvent) {
    e.preventDefault();
    if (!coordForm.nome.trim()) return alert("Informe o nome.");
    if (!coordForm.telefone.trim()) return alert("Informe o telefone.");

    const novo: Usuario = {
      id: String(Date.now()),
      nome: coordForm.nome.trim(),
      telefone: coordForm.telefone.trim(),
      perfil: "Coordenador",
      status: "Pendente",
      zona: "—",
      criadoEm: new Date().toISOString(),
    };

    setUsers((prev) => [novo, ...prev]);
    setCoordForm({ nome: "", telefone: "" });
    setOpenCoord(false);
  }

  function inviteLeader(e: React.FormEvent) {
    e.preventDefault();
    if (!leaderForm.nome.trim()) return alert("Informe o nome.");
    if (!leaderForm.telefone.trim()) return alert("Informe o telefone.");
    if (!leaderForm.zona) return alert("Selecione a zona.");

    const novo: Usuario = {
      id: String(Date.now()),
      nome: leaderForm.nome.trim(),
      telefone: leaderForm.telefone.trim(),
      perfil: "Líder",
      zona: leaderForm.zona,
      status: "Pendente",
      criadoEm: new Date().toISOString(),
    };

    setUsers((prev) => [novo, ...prev]);
    setLeaderForm({ nome: "", telefone: "", zona: "" });
    setOpenLeader(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white/90">
            Gestão de Usuários
          </h2>
          <p className="text-sm text-gray-500 dark:text-white/60">
            Convites, perfis e controle de acesso
          </p>
        </div>

        {/* Botões: responsivo (não invade outras partes) */}
        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={() => setOpenCoord(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10 sm:flex-none"
          >
            <Plus className="h-4 w-4" />
            Convidar Coordenador
          </button>

          <button
            type="button"
            onClick={() => setOpenLeader(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 sm:flex-none"
          >
            <Plus className="h-4 w-4" />
            Convidar Líder
          </button>
        </div>
      </div>

      {/* Card: link de convite do apoiador */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-gray-900 dark:text-white/90">
              Gerar link de convite do apoiador
            </div>
            <div className="mt-1 truncate text-sm text-gray-500 dark:text-white/60">
              {inviteLink}
            </div>
          </div>

          <button
            type="button"
            onClick={() => copyText(inviteLink)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10 sm:w-auto"
          >
            <Copy className="h-4 w-4" />
            {copied ? "Copiado!" : "Copiar link"}
          </button>
        </div>
      </div>

      {/* Busca */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03] sm:p-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, telefone, perfil ou zona..."
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
          />
        </div>
      </div>

      {/* Tabela (desktop) */}
      <div className="hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-white/[0.03] md:block">
        <div className="overflow-x-auto">
          <table className="min-w-[800px] w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-white/[0.02] dark:text-white/50">
                <th className="px-5 py-3">Nome</th>
                <th className="px-5 py-3">Telefone</th>
                <th className="px-5 py-3">Perfil</th>
                <th className="px-5 py-3">Zona</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Ações</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-gray-100 last:border-b-0 dark:border-gray-800"
                >
                  <td className="px-5 py-4">
                    <div className="font-semibold text-gray-900 dark:text-white/90">
                      {u.nome}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600 dark:text-white/70">
                    {u.telefone}
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={perfilTone(u.perfil) as any}>{u.perfil}</Badge>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600 dark:text-white/70">
                    {u.zona || "—"}
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={statusTone(u.status) as any}>{u.status}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => copyText(u.telefone)}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10"
                      >
                        <Copy className="h-4 w-4" />
                        Copiar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!filtered.length ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-gray-500 dark:text-white/60"
                  >
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lista (mobile) */}
      <div className="space-y-3 md:hidden">
        {filtered.map((u) => (
          <div
            key={u.id}
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-gray-900 dark:text-white/90">
                  {u.nome}
                </div>
                <div className="mt-1 text-sm text-gray-600 dark:text-white/70">
                  {u.telefone}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone={perfilTone(u.perfil) as any}>{u.perfil}</Badge>
                  <Badge tone={statusTone(u.status) as any}>{u.status}</Badge>
                  {u.zona ? <Badge>{u.zona}</Badge> : null}
                </div>
              </div>

              <button
                type="button"
                onClick={() => copyText(u.telefone)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:text-white/80 dark:hover:bg-white/10"
                aria-label="Copiar telefone"
                title="Copiar telefone"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {!filtered.length ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60">
            Nenhum usuário encontrado.
          </div>
        ) : null}
      </div>

      {/* Modal: Convidar Coordenador */}
      <Modal
        open={openCoord}
        title="Convidar Coordenador"
        onClose={() => setOpenCoord(false)}
      >
        <form onSubmit={inviteCoord} className="space-y-4">
          <TextInput
            label="Nome"
            required
            placeholder="Nome do coordenador"
            value={coordForm.nome}
            onChange={(v) => setCoordForm((p) => ({ ...p, nome: v }))}
          />

          {/* ✅ LIMITADO + MÁSCARA */}
          <TextInput
            label="Telefone/WhatsApp"
            required
            placeholder="(00) 00000-0000"
            value={coordForm.telefone}
            inputMode="numeric"
            maxLength={15} // "(99) 99999-9999" -> 15 chars
            onChange={(v) =>
              setCoordForm((p) => ({
                ...p,
                telefone: formatBRPhone(v),
              }))
            }
          />

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => setOpenCoord(false)}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              Enviar convite
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Convidar Líder */}
      <Modal
        open={openLeader}
        title="Convidar Líder"
        onClose={() => setOpenLeader(false)}
      >
        <form onSubmit={inviteLeader} className="space-y-4">
          <TextInput
            label="Nome"
            required
            placeholder="Nome do líder"
            value={leaderForm.nome}
            onChange={(v) => setLeaderForm((p) => ({ ...p, nome: v }))}
          />

          {/* ✅ LIMITADO + MÁSCARA */}
          <TextInput
            label="Telefone/WhatsApp"
            required
            placeholder="(00) 00000-0000"
            value={leaderForm.telefone}
            inputMode="numeric"
            maxLength={15}
            onChange={(v) =>
              setLeaderForm((p) => ({
                ...p,
                telefone: formatBRPhone(v),
              }))
            }
          />

          <SelectInput
            label="Zona"
            required
            value={leaderForm.zona}
            onChange={(v) => setLeaderForm((p) => ({ ...p, zona: v }))}
            options={ZONAS.map((z) => ({ label: z, value: z }))}
            placeholder="Selecione a zona"
            name="zona"
          />

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => setOpenLeader(false)}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              Enviar convite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}