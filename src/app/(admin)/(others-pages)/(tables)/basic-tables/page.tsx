"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Badge from "@/components/ui/badge/Badge";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";

type SupporterLevel = "Apoiador" | "Engajado" | "Militante" | "Líder" | "Coord. Zona" | "Coord. Estadual";
type SupporterStatus = "Ativo" | "Inativo";

type SupporterRow = {
  id: string;
  name: string;
  phone: string;
  city: string;
  state: string;
  neighborhood: string;
  level: SupporterLevel;
  score: number;
  status: SupporterStatus;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

/** ======= TELEFONE (BR) - SOMENTE DÍGITOS, LIMITE 11, COM MÁSCARA ======= */
function onlyDigits(v: string) {
  return v.replace(/\D/g, "");
}
function formatBRPhone(v: string) {
  const d = onlyDigits(v).slice(0, 11);
  const ddd = d.slice(0, 2);
  const n1 = d.slice(2, 7);
  const n2 = d.slice(7, 11);

  if (!d) return "";
  if (d.length <= 2) return `(${ddd}`;
  if (d.length <= 7) return `(${ddd}) ${d.slice(2)}`;
  return `(${ddd}) ${n1}-${n2}`;
}
/** ====================================================================== */

function IconUsers() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path d="M16 11c1.657 0 3-1.567 3-3.5S17.657 4 16 4s-3 1.567-3 3.5S14.343 11 16 11Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 11c1.657 0 3-1.567 3-3.5S9.657 4 8 4 5 5.567 5 7.5 6.343 11 8 11Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 20c.6-3.3 2.9-5 6-5s5.4 1.7 6 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M14.5 15.2c2.4.35 4.1 1.9 4.5 4.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconFilter() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path d="M9 9h10v10H9V9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconDots() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
      <path d="M12 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" fill="currentColor" />
      <path d="M19 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" fill="currentColor" />
      <path d="M5 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" fill="currentColor" />
    </svg>
  );
}

function IconEdit() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M13.5 6.5 17.5 10.5M4 20h4l10.5-10.5a2.8 2.8 0 0 0 0-4 2.8 2.8 0 0 0-4 0L4 16v4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path d="M4 7h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 11v7M14 11v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6 7l1 14h10l1-14" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 7V4h6v3" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function getLevelBadge(level: SupporterLevel) {
  const base = "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border";
  switch (level) {
    case "Coord. Zona":
      return `${base} bg-success-50 text-success-700 border-success-200 dark:bg-success-500/15 dark:text-success-400 dark:border-success-500/25`;
    case "Coord. Estadual":
      return `${base} bg-warning-50 text-warning-700 border-warning-200 dark:bg-warning-500/15 dark:text-warning-400 dark:border-warning-500/25`;
    case "Líder":
      return `${base} bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25`;
    case "Militante":
      return `${base} bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/25`;
    case "Engajado":
      return `${base} bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-500/15 dark:text-brand-400 dark:border-brand-500/25`;
    default:
      return `${base} bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-500/15 dark:text-gray-300 dark:border-gray-800`;
  }
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const initials = parts.map((p) => p[0]?.toUpperCase()).join("");
  return initials || "U";
}

function ScoreBar({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, score));
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "#f59e0b" }} />
      </div>
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{score}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-xs font-medium text-gray-600 dark:text-gray-300">{label}</div>
      {children}
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        "h-10 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
        props.className
      )}
    />
  );
}

function NativeSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={clsx(
        "h-10 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
        props.className
      )}
    />
  );
}

function ModalPortal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0" style={{ zIndex: 999999 }}>
      <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-[2px]" onClick={onClose} />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl ring-1 ring-black/5 dark:border-gray-800 dark:bg-gray-900 dark:ring-white/10">
          <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <div className="min-w-0">
              <div className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</div>
              {subtitle ? <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</div> : null}
            </div>

            <button
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              aria-label="Fechar"
              type="button"
            >
              ✕
            </button>
          </div>

          <div className="p-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

const UF_OPTIONS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
];

const INITIAL_DATA: SupporterRow[] = [
  {
    id: "1",
    name: "Roberto Santos",
    phone: "(21) 98765-1234",
    city: "Rio de Janeiro",
    state: "RJ",
    neighborhood: "Copacabana",
    level: "Líder",
    score: 72,
    status: "Ativo",
  },
  {
    id: "2",
    name: "Pedro Oliveira",
    phone: "(41) 98877-6655",
    city: "Curitiba",
    state: "PR",
    neighborhood: "Batel",
    level: "Coord. Estadual",
    score: 98,
    status: "Ativo",
  },
  {
    id: "3",
    name: "Ana Paula Costa",
    phone: "(11) 99876-5432",
    city: "Campinas",
    state: "SP",
    neighborhood: "Cambuí",
    level: "Coord. Zona",
    score: 88,
    status: "Ativo",
  },
  {
    id: "4",
    name: "Mariana Lima",
    phone: "(11) 97766-5544",
    city: "São Paulo",
    state: "SP",
    neighborhood: "Moema",
    level: "Engajado",
    score: 42,
    status: "Ativo",
  },
  {
    id: "5",
    name: "Fernanda Souza",
    phone: "(51) 99544-3322",
    city: "Porto Alegre",
    state: "RS",
    neighborhood: "Moinhos de Vento",
    level: "Líder",
    score: 68,
    status: "Ativo",
  },
  {
    id: "6",
    name: "Carla Ferreira",
    phone: "(31) 99988-7766",
    city: "Belo Horizonte",
    state: "MG",
    neighborhood: "Savassi",
    level: "Militante",
    score: 58,
    status: "Ativo",
  },
  {
    id: "7",
    name: "Lucas Almeida",
    phone: "(21) 96655-4433",
    city: "Niterói",
    state: "RJ",
    neighborhood: "Icaraí",
    level: "Apoiador",
    score: 25,
    status: "Ativo",
  },
];

export default function BasicTables() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<SupporterLevel | "Todos">("Todos");
  const [statusFilter, setStatusFilter] = useState<SupporterStatus | "Todos">("Todos");

  // ✅ agora os apoiadores são estado, para permitir editar/excluir
  const [supporters, setSupporters] = useState<SupporterRow[]>(() => INITIAL_DATA);

  // ✅ menu (3 pontinhos)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    state: "SP",
    city: "",
    neighborhood: "",
    level: "Apoiador" as SupporterLevel,
    status: "Ativo" as SupporterStatus,
    notes: "",
  });

  useEffect(() => {
    if (!openMenuId) return;

    const onDown = (e: MouseEvent) => {
      const el = menuRef.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) setOpenMenuId(null);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenuId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return supporters.filter((row) => {
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.city.toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q);

      const matchesLevel = levelFilter === "Todos" || row.level === levelFilter;
      const matchesStatus = statusFilter === "Todos" || row.status === statusFilter;

      return matchesQuery && matchesLevel && matchesStatus;
    });
  }, [supporters, query, levelFilter, statusFilter]);

  const total = supporters.length;
  const active = supporters.filter((d) => d.status === "Ativo").length;
  const newThisWeek = 7;

  const closeModal = () => {
    setIsOpen(false);
    setEditingId(null);
  };

  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      state: "SP",
      city: "",
      neighborhood: "",
      level: "Apoiador",
      status: "Ativo",
      notes: "",
    });
  };

  const openCreate = () => {
    setEditingId(null);
    resetForm();
    setIsOpen(true);
  };

  const openEdit = (row: SupporterRow) => {
    setEditingId(row.id);
    setForm((p) => ({
      ...p,
      name: row.name,
      phone: row.phone,
      state: row.state,
      city: row.city,
      neighborhood: row.neighborhood,
      level: row.level,
      status: row.status,
      notes: "",
    }));
    setIsOpen(true);
  };

  const removeRow = (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este apoiador?")) return;
    setSupporters((prev) => prev.filter((x) => x.id !== id));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) return alert("Informe o nome.");
    if (!form.phone.trim()) return alert("Informe o telefone.");
    if (!form.city.trim()) return alert("Informe a cidade.");
    if (!form.neighborhood.trim()) return alert("Informe o bairro.");

    if (editingId) {
      setSupporters((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                name: form.name.trim(),
                phone: form.phone.trim(),
                state: form.state,
                city: form.city.trim(),
                neighborhood: form.neighborhood.trim(),
                level: form.level,
                status: form.status,
              }
            : s
        )
      );
    } else {
      const newRow: SupporterRow = {
        id: String(Date.now()),
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        state: form.state,
        neighborhood: form.neighborhood.trim(),
        level: form.level,
        status: form.status,
        score: 50, // mock
      };
      setSupporters((prev) => [newRow, ...prev]);
    }

    closeModal();
    resetForm();
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Apoiadores" />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gerencie sua base de apoio</p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          <span className="text-base leading-none">+</span>
          Novo Apoiador
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              <IconUsers />
            </div>
            <div>
              <div className="text-2xl font-semibold text-gray-800 dark:text-white/90">{total}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total de apoiadores</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-400">
              <IconUsers />
            </div>
            <div>
              <div className="text-2xl font-semibold text-gray-800 dark:text-white/90">{active}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Ativos</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <IconUsers />
            </div>
            <div>
              <div className="text-2xl font-semibold text-gray-800 dark:text-white/90">{newThisWeek}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Novos esta semana</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6  rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <IconSearch />
            </span>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome, cidade ou telefone..."
              className="pl-10"
            />
          </div>

          <div className="flex w-full flex-wrap gap-2 md:w-auto md:justify-end">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
              <IconFilter />
              <span className="text-sm font-medium">Nível</span>
              <NativeSelect
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as SupporterLevel | "Todos")}
                className="h-9 w-[170px] border-0 bg-transparent px-2 shadow-none focus:ring-0"
              >
                <option value="Todos">Todos</option>
                <option value="Apoiador">Apoiador</option>
                <option value="Engajado">Engajado</option>
                <option value="Militante">Militante</option>
                <option value="Líder">Líder</option>
                <option value="Coord. Zona">Coord. Zona</option>
                <option value="Coord. Estadual">Coord. Estadual</option>
              </NativeSelect>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
              <span className="text-sm font-medium">Status</span>
              <NativeSelect
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as SupporterStatus | "Todos")}
                className="h-9 w-[140px] border-0 bg-transparent px-2 shadow-none focus:ring-0"
              >
                <option value="Todos">Todos</option>
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </NativeSelect>
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className="max-w-full overflow-x-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-gray-800">
                <TableRow>
                  <TableCell isHeader className="py-4 text-start text-theme-xs font-semibold text-gray-600 dark:text-gray-400">
                    Nome
                  </TableCell>
                  <TableCell isHeader className="py-4 text-start text-theme-xs font-semibold text-gray-600 dark:text-gray-400">
                    Localização
                  </TableCell>
                  <TableCell isHeader className="py-4 text-start text-theme-xs font-semibold text-gray-600 dark:text-gray-400">
                    Nível
                  </TableCell>
                  <TableCell isHeader className="py-4 text-start text-theme-xs font-semibold text-gray-600 dark:text-gray-400">
                    Score
                  </TableCell>
                  <TableCell isHeader className="py-4 text-start text-theme-xs font-semibold text-gray-600 dark:text-gray-400">
                    Status
                  </TableCell>
                  <TableCell isHeader className="py-4 text-end text-theme-xs font-semibold text-gray-600 dark:text-gray-400">
                    Ações
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                          {getInitials(row.name)}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 dark:text-white/90">{row.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{row.phone}</div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-4">
                      <div className="font-medium text-gray-800 dark:text-white/90">{row.city}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {row.neighborhood}, {row.state}
                      </div>
                    </TableCell>

                    <TableCell className="py-4">
                      <span className={getLevelBadge(row.level)}>{row.level}</span>
                    </TableCell>

                    <TableCell className="py-4">
                      <ScoreBar score={row.score} />
                    </TableCell>

                    <TableCell className="py-4">
                      <Badge size="sm" color={row.status === "Ativo" ? "success" : "error"}>
                        {row.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(row.phone);
                            } catch {}
                          }}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                          aria-label="Copiar"
                        >
                          <IconCopy />
                        </button>

                        {/* ✅ MENU 3 PONTINHOS (Editar/Excluir) */}
                        <div className="relative" ref={openMenuId === row.id ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((p) => (p === row.id ? null : row.id))}
                            className={clsx(
                              "inline-flex h-9 w-9 items-center justify-center rounded-xl border shadow-theme-xs transition",
                              "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
                              "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                            )}
                            aria-label="Mais opções"
                          >
                            <IconDots />
                          </button>

                          {openMenuId === row.id && (
                            <div
                              className={clsx(
                                "absolute right-0 top-11 z-50 w-44 overflow-hidden rounded-xl border shadow-2xl",
                                "border-gray-200 bg-white ring-1 ring-black/5",
                                "dark:border-gray-800 dark:bg-gray-900 dark:ring-white/10"
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  openEdit(row);
                                }}
                                className={clsx(
                                  "flex w-full items-center gap-2 px-3 py-2.5 text-sm font-semibold transition",
                                  "text-gray-700 hover:bg-gray-50",
                                  "dark:text-gray-200 dark:hover:bg-white/[0.06]"
                                )}
                              >
                                <span className="text-gray-500 dark:text-gray-300">
                                  <IconEdit />
                                </span>
                                Editar
                              </button>

                              <div className="h-px bg-gray-100 dark:bg-gray-800" />

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  removeRow(row.id);
                                }}
                                className={clsx(
                                  "flex w-full items-center gap-2 px-3 py-2.5 text-sm font-semibold transition",
                                  "text-error-600 hover:bg-error-50/70",
                                  "dark:text-error-400 dark:hover:bg-error-500/10"
                                )}
                              >
                                <span className="text-error-600 dark:text-error-400">
                                  <IconTrash />
                                </span>
                                Excluir
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filtered.length === 0 ? (
              <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">Nenhum apoiador encontrado.</div>
            ) : null}
          </div>
        </div>
      </div>

      <ModalPortal
        open={isOpen}
        onClose={closeModal}
        title={editingId ? "Editar Apoiador" : "Novo Apoiador"}
        subtitle={editingId ? "Atualize os dados do apoiador." : "Cadastre um apoiador e vincule à localização e nível."}
      >
        <form onSubmit={submit}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Nome completo">
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Ex: João Carlos"
                required
              />
            </Field>

            <Field label="Telefone/WhatsApp">
              <Input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: formatBRPhone(e.target.value) }))}
                placeholder="(00) 90000-0000"
                required
                inputMode="numeric"
                maxLength={15}
              />
            </Field>

            <Field label="Estado">
              <NativeSelect value={form.state} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}>
                {UF_OPTIONS.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </NativeSelect>
            </Field>

            <Field label="Cidade">
              <Input
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                placeholder="Ex: Brasília"
                required
              />
            </Field>

            <Field label="Bairro">
              <Input
                value={form.neighborhood}
                onChange={(e) => setForm((p) => ({ ...p, neighborhood: e.target.value }))}
                placeholder="Ex: Asa Sul"
                required
              />
            </Field>

            <Field label="Nível">
              <NativeSelect
                value={form.level}
                onChange={(e) => setForm((p) => ({ ...p, level: e.target.value as SupporterLevel }))}
              >
                <option value="Apoiador">Apoiador</option>
                <option value="Engajado">Engajado</option>
                <option value="Militante">Militante</option>
                <option value="Líder">Líder</option>
                <option value="Coord. Zona">Coord. Zona</option>
                <option value="Coord. Estadual">Coord. Estadual</option>
              </NativeSelect>
            </Field>

            <Field label="Status">
              <NativeSelect
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as SupporterStatus }))}
              >
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </NativeSelect>
            </Field>

            <div className="md:col-span-2">
              <Field label="Observação (opcional)">
                <Input
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Ex: indicado por líder X, quer ajudar em eventos..."
                />
              </Field>
            </div>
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
              className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
            >
              {editingId ? "Salvar alterações" : "Salvar Apoiador"}
            </button>
          </div>
        </form>
      </ModalPortal>
    </div>
  );
}