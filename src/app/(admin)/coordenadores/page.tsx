"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Coordinator,
  CoordinatorStatus,
  DF_REGIOES,
  deleteCoordinator,
  getCoordinators,
  saveCoordinator,
  updateCoordinator,
} from "@/lib/api-client";

function cn(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ");
}

function formatCPF(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function formatPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
}

function StatusBadge({ status }: { status: CoordinatorStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        status === "Ativo"
          ? "border-success-200 bg-success-50 text-success-700 dark:border-success-500/25 dark:bg-success-500/15 dark:text-success-400"
          : "border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400"
      )}
    >
      {status}
    </span>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300">{label}</div>
      {children}
    </div>
  );
}

function Input(p: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...p}
      className={cn(
        "h-10 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
        p.className
      )}
    />
  );
}

function Select(p: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...p}
      className={cn(
        "h-10 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
        p.className
      )}
    />
  );
}

type FormState = {
  nome: string;
  cpf: string;
  telefone: string;
  whatsapp: string;
  email: string;
  regioes: string[];
  endereco: string;
  status: CoordinatorStatus;
};

const EMPTY_FORM: FormState = {
  nome: "",
  cpf: "",
  telefone: "",
  whatsapp: "",
  email: "",
  regioes: [],
  endereco: "",
  status: "Ativo",
};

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
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0" style={{ zIndex: 999999 }}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="absolute inset-0 overflow-y-auto p-4">
        <div className="mx-auto mt-16 w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl ring-1 ring-black/5 dark:border-gray-800 dark:bg-gray-900 dark:ring-white/10">
          <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <div>
              <div className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</div>
              {subtitle && <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</div>}
            </div>
            <button onClick={onClose} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700" type="button">✕</button>
          </div>
          <div className="p-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function RegioesSelector({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () => DF_REGIOES.filter((r) => r.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  const toggle = (r: string) => {
    onChange(selected.includes(r) ? selected.filter((x) => x !== r) : [...selected, r]);
  };

  return (
    <div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar região..."
        className="mb-2 h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
      />
      <div className="max-h-44 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-2 dark:border-gray-700 dark:bg-gray-800">
        {filtered.map((r) => (
          <label key={r} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700">
            <input
              type="checkbox"
              checked={selected.includes(r)}
              onChange={() => toggle(r)}
              className="h-4 w-4 rounded border-gray-300 accent-amber-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-200">{r}</span>
          </label>
        ))}
        {filtered.length === 0 && <div className="px-2 py-3 text-center text-xs text-gray-400">Nenhuma região encontrada</div>}
      </div>
      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selected.map((r) => (
            <span key={r} className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
              {r}
              <button type="button" onClick={() => toggle(r)} className="ml-0.5 text-amber-500 hover:text-amber-700">✕</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CoordinatorsPage() {
  const [coords, setCoords] = useState<Coordinator[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCoordinators();
      setCoords(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => {
    if (!openMenuId) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpenMenuId(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenMenuId(null); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [openMenuId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return coords;
    return coords.filter((c) =>
      c.nome.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.telefone.toLowerCase().includes(q) ||
      c.regioes.some((r) => r.toLowerCase().includes(q))
    );
  }, [coords, query]);

  const openCreate = () => { setEditingId(null); setForm(EMPTY_FORM); setIsOpen(true); };
  const openEdit = (c: Coordinator) => {
    setEditingId(c.id);
    setForm({ nome: c.nome, cpf: c.cpf, telefone: c.telefone, whatsapp: c.whatsapp, email: c.email, regioes: [...c.regioes], endereco: c.endereco, status: c.status });
    setIsOpen(true);
  };
  const closeModal = () => { setIsOpen(false); setEditingId(null); };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este coordenador?")) return;
    try {
      await deleteCoordinator(id);
      await reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao excluir");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return alert("Informe o nome.");
    if (form.regioes.length === 0) return alert("Selecione ao menos uma região.");
    setSaving(true);
    try {
      if (editingId) {
        await updateCoordinator(editingId, form);
      } else {
        await saveCoordinator(form);
      }
      await reload();
      closeModal();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  const setF = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: val }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white/90">Coordenadores</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie os coordenadores responsáveis pelas regiões da campanha
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          + Novo Coordenador
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total", value: coords.length },
          { label: "Ativos", value: coords.filter((c) => c.status === "Ativo").length },
          { label: "Regiões cobertas", value: [...new Set(coords.flatMap((c) => c.regioes))].length },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="text-2xl font-bold text-gray-800 dark:text-white/90">{s.value}</div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none">
            <path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" stroke="currentColor" strokeWidth="1.6" />
            <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, email ou região..."
            className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90"
          />
        </div>
      </div>

      {/* Cards */}
      {loading && <div className="text-center py-8 text-sm text-gray-400">Carregando...</div>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <div key={c.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                  {getInitials(c.nome)}
                </div>
                <div className="min-w-0">
                  <div className="truncate font-semibold text-gray-900 dark:text-white/90">{c.nome}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{c.email}</div>
                </div>
              </div>
              <div className="relative flex-shrink-0" ref={openMenuId === c.id ? menuRef : undefined}>
                <button
                  type="button"
                  onClick={() => setOpenMenuId((p) => (p === c.id ? null : c.id))}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
                  </svg>
                </button>
                {openMenuId === c.id && (
                  <div className="absolute right-0 top-9 z-50 w-36 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
                    <button type="button" onClick={() => { setOpenMenuId(null); openEdit(c); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/[0.06]">
                      Editar
                    </button>
                    <div className="h-px bg-gray-100 dark:bg-gray-800" />
                    <button type="button" onClick={() => { setOpenMenuId(null); handleDelete(c.id); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10">
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                <svg className="h-4 w-4 text-gray-400" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.68 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72 12.8 12.8 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l.86-.86a2 2 0 0 1 2.11-.45 12.8 12.8 0 0 0 2.81.7A2 2 0 0 1 21.45 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                {c.telefone}
              </div>
              {c.endereco && (
                <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                  <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" viewBox="0 0 24 24" fill="none"><path d="M12 22s7-4.4 7-11a7 7 0 1 0-14 0c0 6.6 7 11 7 11Z" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="11" r="2.5" stroke="currentColor" strokeWidth="1.6" /></svg>
                  <span className="line-clamp-1">{c.endereco}</span>
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold text-gray-500 dark:text-gray-400">REGIÕES RESPONSÁVEIS</div>
              <div className="flex flex-wrap gap-1.5">
                {c.regioes.slice(0, 4).map((r) => (
                  <span key={r} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200">{r}</span>
                ))}
                {c.regioes.length > 4 && (
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">+{c.regioes.length - 4}</span>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-gray-800 dark:text-white/90">{c.totalLideres ?? 0}</span> líderes
              </div>
              <StatusBadge status={c.status} />
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
            Nenhum coordenador encontrado.
          </div>
        )}
      </div>

      {/* Modal */}
      <ModalPortal
        open={isOpen}
        onClose={closeModal}
        title={editingId ? "Editar Coordenador" : "Novo Coordenador"}
        subtitle="Preencha os dados do coordenador responsável pelas regiões"
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nome completo *">
                <Input value={form.nome} onChange={(e) => setF("nome", e.target.value)} placeholder="Nome do coordenador" required />
              </Field>
            </div>
            <Field label="CPF">
              <Input value={form.cpf} onChange={(e) => setF("cpf", formatCPF(e.target.value))} placeholder="000.000.000-00" maxLength={14} inputMode="numeric" />
            </Field>
            <Field label="Email">
              <Input type="email" value={form.email} onChange={(e) => setF("email", e.target.value)} placeholder="email@exemplo.com" />
            </Field>
            <Field label="Telefone">
              <Input value={form.telefone} onChange={(e) => setF("telefone", formatPhone(e.target.value))} placeholder="(61) 90000-0000" maxLength={15} inputMode="numeric" />
            </Field>
            <Field label="WhatsApp">
              <Input value={form.whatsapp} onChange={(e) => setF("whatsapp", formatPhone(e.target.value))} placeholder="(61) 90000-0000" maxLength={15} inputMode="numeric" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Endereço">
                <Input value={form.endereco} onChange={(e) => setF("endereco", e.target.value)} placeholder="Rua, número, complemento, bairro" />
              </Field>
            </div>
            <Field label="Situação">
              <Select value={form.status} onChange={(e) => setF("status", e.target.value as CoordinatorStatus)}>
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Regiões Administrativas responsáveis *">
                <RegioesSelector selected={form.regioes} onChange={(v) => setF("regioes", v)} />
              </Field>
            </div>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeModal} className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-60">
              {saving ? "Salvando..." : editingId ? "Salvar alterações" : "Cadastrar Coordenador"}
            </button>
          </div>
        </form>
      </ModalPortal>
    </div>
  );
}
