"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Coordinator,
  DF_REGIOES,
  Leader,
  LeaderStatus,
  deleteLeader,
  getCoordinators,
  getLeaders,
  saveLeader,
  updateLeader,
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

function getInviteUrl(token: string) {
  if (typeof window === "undefined") return `https://votocerto.com/convite/${token}`;
  return `${window.location.origin}/convite/${token}`;
}

type FormState = {
  nome: string;
  cpf: string;
  telefone: string;
  whatsapp: string;
  email: string;
  regiao: string;
  endereco: string;
  coordenadorId: string;
  metaApoiadores: number;
  metaVotos: number;
  status: LeaderStatus;
};

const EMPTY_FORM: FormState = {
  nome: "",
  cpf: "",
  telefone: "",
  whatsapp: "",
  email: "",
  regiao: "",
  endereco: "",
  coordenadorId: "",
  metaApoiadores: 100,
  metaVotos: 80,
  status: "Ativo",
};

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

function NSelect(p: React.SelectHTMLAttributes<HTMLSelectElement>) {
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
        <div className="mx-auto mt-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <div>
              <div className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</div>
              {subtitle && <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</div>}
            </div>
            <button onClick={onClose} type="button" className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">✕</button>
          </div>
          <div className="p-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function InviteLinkModal({ leader, onClose }: { leader: Leader; onClose: () => void }) {
  const url = getInviteUrl(leader.inviteToken);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  return (
    <ModalPortal open onClose={onClose} title="Link de Convite" subtitle={`Link exclusivo de ${leader.nome}`}>
      <div className="space-y-4">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">TOKEN DO LÍDER</div>
          <div className="text-2xl font-bold tracking-widest text-amber-600 dark:text-amber-400">{leader.inviteToken}</div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">LINK COMPLETO</div>
          <div className="break-all rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
            {url}
          </div>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/10">
          <p className="text-xs text-amber-700 dark:text-amber-400">
            Compartilhe esse link com apoiadores. Ao clicar, eles serão vinculados automaticamente ao líder <strong>{leader.nome}</strong> na região <strong>{leader.regiao}</strong>.
          </p>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={copy} className={cn("flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs", copied ? "bg-success-500" : "bg-amber-500 hover:bg-amber-600")}>
            {copied ? "✓ Copiado!" : "Copiar link"}
          </button>
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
            Fechar
          </button>
        </div>
      </div>
    </ModalPortal>
  );
}

export default function LeadersPage() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filterCoord, setFilterCoord] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | LeaderStatus>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inviteLeader, setInviteLeader] = useState<Leader | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [l, c] = await Promise.all([getLeaders(), getCoordinators()]);
      setLeaders(l);
      setCoordinators(c);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  useEffect(() => {
    if (!openMenuId) return;
    const onDown = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setOpenMenuId(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenMenuId(null); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [openMenuId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leaders.filter((l) => {
      const matchQuery = !q || l.nome.toLowerCase().includes(q) || l.regiao.toLowerCase().includes(q) || l.email.toLowerCase().includes(q) || l.telefone.includes(q);
      const matchCoord = filterCoord === "all" || l.coordenadorId === filterCoord;
      const matchStatus = filterStatus === "all" || l.status === filterStatus;
      return matchQuery && matchCoord && matchStatus;
    });
  }, [leaders, query, filterCoord, filterStatus]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, coordenadorId: coordinators[0]?.id ?? "" });
    setIsFormOpen(true);
  };

  const openEdit = (l: Leader) => {
    setEditingId(l.id);
    setForm({ nome: l.nome, cpf: l.cpf, telefone: l.telefone, whatsapp: l.whatsapp, email: l.email, regiao: l.regiao, endereco: l.endereco, coordenadorId: l.coordenadorId, metaApoiadores: l.metaApoiadores, metaVotos: l.metaVotos, status: l.status });
    setIsFormOpen(true);
  };

  const closeForm = () => { setIsFormOpen(false); setEditingId(null); };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este líder? Os apoiadores vinculados permanecerão no sistema.")) return;
    try {
      await deleteLeader(id);
      await reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao excluir");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return alert("Informe o nome.");
    if (!form.regiao) return alert("Selecione a região administrativa.");
    if (!form.coordenadorId) return alert("Selecione o coordenador responsável.");
    setSaving(true);
    try {
      if (editingId) {
        await updateLeader(editingId, form);
      } else {
        await saveLeader(form);
      }
      await reload();
      closeForm();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  const setF = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: val }));

  const coordName = (id: string) => coordinators.find((c) => c.id === id)?.nome ?? "—";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white/90">Líderes</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie os líderes da campanha. Cada líder possui um link exclusivo de convite.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        >
          + Novo Líder
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total", value: leaders.length },
          { label: "Ativos", value: leaders.filter((l) => l.status === "Ativo").length },
          { label: "Apoiadores", value: leaders.reduce((a, l) => a + (l.totalApoiadores ?? 0), 0) },
          { label: "Meta total", value: leaders.reduce((a, l) => a + l.metaApoiadores, 0) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="text-2xl font-bold text-gray-800 dark:text-white/90">{s.value}</div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none"><path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" stroke="currentColor" strokeWidth="1.6" /><path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar líder..." className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90" />
        </div>
        <select value={filterCoord} onChange={(e) => setFilterCoord(e.target.value)} className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-amber-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80">
          <option value="all">Todos coordenadores</option>
          {coordinators.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as "all" | LeaderStatus)} className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-amber-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80">
          <option value="all">Todos status</option>
          <option value="Ativo">Ativo</option>
          <option value="Inativo">Inativo</option>
        </select>
      </div>

      {loading && <div className="text-center py-8 text-sm text-gray-400">Carregando...</div>}
      {/* Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((l) => {
          const pct = l.metaApoiadores > 0 ? Math.min(100, Math.round(((l.totalApoiadores ?? 0) / l.metaApoiadores) * 100)) : 0;
          return (
            <div key={l.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-400">
                    {getInitials(l.nome)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-gray-900 dark:text-white/90">{l.nome}</div>
                    <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{l.regiao}</div>
                  </div>
                </div>
                <div className="relative flex-shrink-0" ref={openMenuId === l.id ? menuRef : undefined}>
                  <button type="button" onClick={() => setOpenMenuId((p) => (p === l.id ? null : l.id))} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4"><circle cx="5" cy="12" r="1.5" fill="currentColor" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="19" cy="12" r="1.5" fill="currentColor" /></svg>
                  </button>
                  {openMenuId === l.id && (
                    <div className="absolute right-0 top-9 z-50 w-40 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
                      <button type="button" onClick={() => { setOpenMenuId(null); setInviteLeader(l); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/[0.06]">Ver link de convite</button>
                      <div className="h-px bg-gray-100 dark:bg-gray-800" />
                      <button type="button" onClick={() => { setOpenMenuId(null); openEdit(l); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/[0.06]">Editar</button>
                      <div className="h-px bg-gray-100 dark:bg-gray-800" />
                      <button type="button" onClick={() => { setOpenMenuId(null); handleDelete(l.id); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10">Excluir</button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Coordenador</div>
                  <div className="mt-0.5 truncate text-xs font-semibold text-gray-800 dark:text-white/90">{coordName(l.coordenadorId)}</div>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Apoiadores</div>
                  <div className="mt-0.5 text-xs font-semibold text-gray-800 dark:text-white/90">{l.totalApoiadores ?? 0} / {l.metaApoiadores}</div>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Meta de votos</div>
                  <div className="mt-0.5 text-xs font-semibold text-gray-800 dark:text-white/90">{l.metaVotos}</div>
                </div>
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Status</div>
                  <div className={cn("mt-0.5 text-xs font-semibold", l.status === "Ativo" ? "text-success-600 dark:text-success-400" : "text-gray-500")}>{l.status}</div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                  <span>Meta de apoiadores</span>
                  <span className="font-semibold text-gray-700 dark:text-gray-200">{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInviteLeader(l)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  Link de convite
                </button>
                <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
                  <span className="font-mono text-xs font-bold tracking-widest text-gray-700 dark:text-gray-200">{l.inviteToken}</span>
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
            Nenhum líder encontrado.
          </div>
        )}
      </div>

      {/* Invite Modal */}
      {inviteLeader && <InviteLinkModal leader={inviteLeader} onClose={() => setInviteLeader(null)} />}

      {/* Form Modal */}
      <ModalPortal
        open={isFormOpen}
        onClose={closeForm}
        title={editingId ? "Editar Líder" : "Novo Líder"}
        subtitle="Preencha os dados do líder. Um link de convite será gerado automaticamente."
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nome completo *">
                <Input value={form.nome} onChange={(e) => setF("nome", e.target.value)} placeholder="Nome do líder" required />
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
            <Field label="Região Administrativa *">
              <NSelect value={form.regiao} onChange={(e) => setF("regiao", e.target.value)} required>
                <option value="">Selecione a região...</option>
                {DF_REGIOES.map((r) => <option key={r} value={r}>{r}</option>)}
              </NSelect>
            </Field>
            <Field label="Coordenador responsável *">
              <NSelect value={form.coordenadorId} onChange={(e) => setF("coordenadorId", e.target.value)} required>
                <option value="">Selecione o coordenador...</option>
                {coordinators.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </NSelect>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Endereço">
                <Input value={form.endereco} onChange={(e) => setF("endereco", e.target.value)} placeholder="Rua, número, complemento, bairro" />
              </Field>
            </div>
            <Field label="Meta de apoiadores">
              <Input type="number" min={1} value={form.metaApoiadores} onChange={(e) => setF("metaApoiadores", Number(e.target.value))} />
            </Field>
            <Field label="Meta estimada de votos">
              <Input type="number" min={1} value={form.metaVotos} onChange={(e) => setF("metaVotos", Number(e.target.value))} />
            </Field>
            <Field label="Situação">
              <NSelect value={form.status} onChange={(e) => setF("status", e.target.value as LeaderStatus)}>
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </NSelect>
            </Field>
          </div>

          {!editingId && (
            <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400">
              Um link exclusivo de convite será gerado automaticamente ao salvar.
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeForm} className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-60">
              {saving ? "Salvando..." : editingId ? "Salvar alterações" : "Cadastrar Líder"}
            </button>
          </div>
        </form>
      </ModalPortal>
    </div>
  );
}
