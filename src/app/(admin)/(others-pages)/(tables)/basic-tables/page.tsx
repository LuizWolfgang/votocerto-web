"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  DF_REGIOES,
  Leader,
  Supporter,
  SupporterHistory,
  SupporterStatus,
  addSupporterHistory,
  deleteSupporter,
  getLeaders,
  getSupporters,
  saveSupporter,
  updateSupporter,
} from "@/lib/api-client";

function cn(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ");
}

function formatPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function formatCPF(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function formatCEP(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
}

function formatDateBR(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch { return iso; }
}

const STATUS_OPTIONS: SupporterStatus[] = [
  "Novo Cadastro", "Contatado", "Interessado", "Confirmou Apoio",
  "Multiplicador", "Indeciso", "Não Apoia", "Inativo",
];

function statusColor(s: SupporterStatus) {
  const map: Record<SupporterStatus, string> = {
    "Novo Cadastro": "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/25 dark:bg-blue-500/15 dark:text-blue-400",
    "Contatado": "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/25 dark:bg-purple-500/15 dark:text-purple-400",
    "Interessado": "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-400",
    "Confirmou Apoio": "border-green-200 bg-green-50 text-green-700 dark:border-green-500/25 dark:bg-green-500/15 dark:text-green-400",
    "Multiplicador": "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-500/25 dark:bg-yellow-500/15 dark:text-yellow-400",
    "Indeciso": "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/25 dark:bg-orange-500/15 dark:text-orange-400",
    "Não Apoia": "border-red-200 bg-red-50 text-red-700 dark:border-red-500/25 dark:bg-red-500/15 dark:text-red-400",
    "Inativo": "border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400",
  };
  return map[s] ?? "";
}

function StatusBadge({ status }: { status: SupporterStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold", statusColor(status))}>
      {status}
    </span>
  );
}

function Field({ label, children, col2 }: { label: string; children: React.ReactNode; col2?: boolean }) {
  return (
    <div className={col2 ? "sm:col-span-2" : undefined}>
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

type FormState = {
  nome: string;
  cpf: string;
  telefone: string;
  whatsapp: string;
  email: string;
  dataNascimento: string;
  endereco: string;
  cep: string;
  regiao: string;
  bairro: string;
  zonaEleitoral: string;
  secao: string;
  observacoes: string;
  votouAntes: "" | "sim" | "nao";
  pretendVotar: "" | "sim" | "nao";
  grauApoio: number;
  possuiFamiliares: "" | "sim" | "nao";
  estimativaVotos: number;
  interesseVoluntario: boolean;
  aceitaWhatsapp: boolean;
  ultimoContato: string;
  liderId: string;
  status: SupporterStatus;
};

const EMPTY_FORM: FormState = {
  nome: "", cpf: "", telefone: "", whatsapp: "", email: "",
  dataNascimento: "", endereco: "", cep: "", regiao: "", bairro: "",
  zonaEleitoral: "", secao: "", observacoes: "",
  votouAntes: "", pretendVotar: "", grauApoio: 3,
  possuiFamiliares: "", estimativaVotos: 0,
  interesseVoluntario: false, aceitaWhatsapp: false,
  ultimoContato: "", liderId: "", status: "Novo Cadastro",
};

const PAGE_SIZE = 10;

function ModalPortal({
  open,
  onClose,
  title,
  subtitle,
  size = "xl",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: "xl" | "2xl";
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
        <div className={cn("mx-auto mt-10 w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900", size === "2xl" ? "max-w-3xl" : "max-w-xl")}>
          <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
            <div>
              <div className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</div>
              {subtitle && <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</div>}
            </div>
            <button onClick={onClose} type="button" className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">✕</button>
          </div>
          <div className="max-h-[80vh] overflow-y-auto p-5">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function HistoryTimeline({ history }: { history: SupporterHistory[] }) {
  const sorted = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return (
    <div className="space-y-3">
      {sorted.map((h) => (
        <div key={h.id} className="relative flex items-start gap-3 pl-6">
          <div className="absolute left-0 top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-amber-400 bg-white dark:bg-gray-900" />
          {sorted.indexOf(h) < sorted.length - 1 && (
            <div className="absolute left-[6px] top-5 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />
          )}
          <div>
            <div className="text-sm font-medium text-gray-800 dark:text-white/90">{h.description}</div>
            <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{formatDateBR(h.date)}</div>
          </div>
        </div>
      ))}
      {sorted.length === 0 && <div className="text-sm text-gray-500 dark:text-gray-400">Sem histórico registrado.</div>}
    </div>
  );
}

function StarDisplay({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? "text-amber-400" : "text-gray-200 dark:text-gray-700"}>★</span>
      ))}
    </div>
  );
}

export default function ApoiadoresPage() {
  const [supporters, setSupporters] = useState<Supporter[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailSupporter, setDetailSupporter] = useState<Supporter | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [newNote, setNewNote] = useState("");

  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<SupporterStatus | "Todos">("Todos");
  const [filterLeader, setFilterLeader] = useState("all");
  const [filterRegiao, setFilterRegiao] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const reload = useCallback(async () => {
    const [s, l] = await Promise.all([getSupporters(), getLeaders()]);
    setSupporters(s);
    setLeaders(l);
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
    return supporters.filter((s) => {
      const mq = !q || s.nome.toLowerCase().includes(q) || s.telefone.includes(q) || s.regiao.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
      const ms = filterStatus === "Todos" || s.status === filterStatus;
      const ml = filterLeader === "all" || s.liderId === filterLeader;
      const mr = filterRegiao === "all" || s.regiao === filterRegiao;
      return mq && ms && ml && mr;
    });
  }, [supporters, query, filterStatus, filterLeader, filterRegiao]);

  useEffect(() => { setCurrentPage(1); }, [query, filterStatus, filterLeader, filterRegiao]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE), [filtered, currentPage]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, liderId: leaders[0]?.id ?? "" });
    setIsFormOpen(true);
  };

  const openEdit = (s: Supporter) => {
    setEditingId(s.id);
    setForm({
      nome: s.nome, cpf: s.cpf, telefone: s.telefone, whatsapp: s.whatsapp, email: s.email,
      dataNascimento: s.dataNascimento, endereco: s.endereco, cep: s.cep, regiao: s.regiao,
      bairro: s.bairro, zonaEleitoral: s.zonaEleitoral, secao: s.secao, observacoes: s.observacoes,
      votouAntes: s.votouAntes === true ? "sim" : s.votouAntes === false ? "nao" : "",
      pretendVotar: s.pretendVotar === true ? "sim" : s.pretendVotar === false ? "nao" : "",
      grauApoio: s.grauApoio, possuiFamiliares: s.possuiFamiliares === true ? "sim" : s.possuiFamiliares === false ? "nao" : "",
      estimativaVotos: s.estimativaVotos, interesseVoluntario: s.interesseVoluntario,
      aceitaWhatsapp: s.aceitaWhatsapp, ultimoContato: s.ultimoContato,
      liderId: s.liderId, status: s.status,
    });
    setIsFormOpen(true);
  };

  const openDetail = (s: Supporter) => {
    setDetailSupporter(s);
    setNewNote("");
    setIsDetailOpen(true);
  };

  const closeForm = () => { setIsFormOpen(false); setEditingId(null); };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este apoiador?")) return;
    try { await deleteSupporter(id); await reload(); }
    catch (e) { alert(e instanceof Error ? e.message : "Erro ao excluir"); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) return alert("Informe o nome.");
    if (!form.telefone.trim()) return alert("Informe o telefone.");
    if (!form.liderId) return alert("Selecione o líder responsável.");

    const data = {
      ...form,
      votouAntes: form.votouAntes === "sim" ? true : form.votouAntes === "nao" ? false : null,
      pretendVotar: form.pretendVotar === "sim" ? true : form.pretendVotar === "nao" ? false : null,
      possuiFamiliares: form.possuiFamiliares === "sim" ? true : form.possuiFamiliares === "nao" ? false : null,
      inviteOrigin: "manual",
    };

    try {
      if (editingId) {
        const prevStatus = supporters.find((s) => s.id === editingId)?.status;
        const note = prevStatus !== form.status ? `Status alterado: ${prevStatus} → ${form.status}` : undefined;
        await updateSupporter(editingId, data, note);
      } else {
        await saveSupporter(data as Parameters<typeof saveSupporter>[0]);
      }
      await reload();
      closeForm();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao salvar");
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !detailSupporter) return;
    const note = newNote.trim();
    setNewNote("");
    try {
      await addSupporterHistory(detailSupporter.id, note);
      setDetailSupporter((prev) => prev ? { ...prev, history: [...prev.history, { id: Date.now().toString(), date: new Date().toISOString(), description: note }] } : null);
      await reload();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro ao adicionar nota");
    }
  };

  const setF = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: val }));

  const leaderName = (id: string) => leaders.find((l) => l.id === id)?.nome ?? "—";

  const regioesUsadas = useMemo(() => [...new Set(supporters.map((s) => s.regiao))].sort(), [supporters]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white/90">Apoiadores</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gerencie a base de apoiadores da campanha no Distrito Federal</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-theme-xs hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30">
          + Novo Apoiador
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total", value: supporters.length },
          { label: "Confirmaram apoio", value: supporters.filter((s) => s.status === "Confirmou Apoio").length },
          { label: "Multiplicadores", value: supporters.filter((s) => s.status === "Multiplicador").length },
          { label: "Votos estimados", value: supporters.reduce((a, s) => a + (s.estimativaVotos ?? 0), 0) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="text-2xl font-bold text-gray-800 dark:text-white/90">{s.value}</div>
            <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none"><path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" stroke="currentColor" strokeWidth="1.6" /><path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome, telefone, região..." className="h-10 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90" />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as SupporterStatus | "Todos")} className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-amber-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80">
            <option value="Todos">Todos status</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filterLeader} onChange={(e) => setFilterLeader(e.target.value)} className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-amber-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80">
            <option value="all">Todos líderes</option>
            {leaders.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
          </select>
          <select value={filterRegiao} onChange={(e) => setFilterRegiao(e.target.value)} className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-amber-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80">
            <option value="all">Todas regiões</option>
            {regioesUsadas.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left dark:border-gray-800 dark:bg-white/[0.02]">
                {["Nome / Contato", "Região / Líder", "Status", "Apoio", "Ações"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {paginated.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-200">
                        {getInitials(s.nome)}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-gray-800 dark:text-white/90">{s.nome}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{s.telefone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-800 dark:text-white/90">{s.regiao || "—"}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{leaderName(s.liderId)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3">
                    <StarDisplay value={s.grauApoio} />
                    {s.estimativaVotos > 0 && <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">~{s.estimativaVotos} votos</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => openDetail(s)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400" title="Ver detalhes">
                        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" /></svg>
                      </button>
                      <button type="button" onClick={() => openEdit(s)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400" title="Editar">
                        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4"><path d="M13.5 6.5 17.5 10.5M4 20h4l10.5-10.5a2.8 2.8 0 0 0-4-4L4 16v4Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </button>
                      <div className="relative" ref={openMenuId === s.id ? menuRef : undefined}>
                        <button type="button" onClick={() => setOpenMenuId((p) => (p === s.id ? null : s.id))} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4"><circle cx="5" cy="12" r="1.5" fill="currentColor" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /><circle cx="19" cy="12" r="1.5" fill="currentColor" /></svg>
                        </button>
                        {openMenuId === s.id && (
                          <div className="absolute right-0 top-9 z-50 w-36 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
                            <button type="button" onClick={() => { setOpenMenuId(null); openEdit(s); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-white/[0.06]">Editar</button>
                            <div className="h-px bg-gray-100 dark:bg-gray-800" />
                            <button type="button" onClick={() => { setOpenMenuId(null); handleDelete(s.id); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10">Excluir</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">Nenhum apoiador encontrado.</div>
          )}
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {filtered.length > 0 ? `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} de ${filtered.length}` : "0 resultados"}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)} className={cn("rounded-xl border px-4 py-2 text-sm font-semibold", currentPage === 1 ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800")}>Anterior</button>
            <button type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)} className={cn("rounded-xl border px-4 py-2 text-sm font-semibold", currentPage === totalPages ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-600" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800")}>Próximo</button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <ModalPortal open={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Ficha do Apoiador" size="2xl">
        {detailSupporter && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-xl font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                {getInitials(detailSupporter.nome)}
              </div>
              <div>
                <div className="text-xl font-bold text-gray-800 dark:text-white/90">{detailSupporter.nome}</div>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <StatusBadge status={detailSupporter.status} />
                  {detailSupporter.aceitaWhatsapp && <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">WhatsApp OK</span>}
                  {detailSupporter.interesseVoluntario && <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">Voluntário</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: "Telefone", value: detailSupporter.telefone },
                { label: "WhatsApp", value: detailSupporter.whatsapp },
                { label: "Email", value: detailSupporter.email },
                { label: "Região", value: detailSupporter.regiao },
                { label: "Bairro", value: detailSupporter.bairro },
                { label: "Líder responsável", value: leaderName(detailSupporter.liderId) },
                { label: "Zona eleitoral", value: detailSupporter.zonaEleitoral || "—" },
                { label: "Seção", value: detailSupporter.secao || "—" },
                { label: "Último contato", value: detailSupporter.ultimoContato || "—" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">{item.label}</div>
                  <div className="mt-0.5 text-sm font-semibold text-gray-800 dark:text-white/90 truncate">{item.value || "—"}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Votou antes?", value: detailSupporter.votouAntes === true ? "Sim" : detailSupporter.votouAntes === false ? "Não" : "—" },
                { label: "Pretende votar?", value: detailSupporter.pretendVotar === true ? "Sim" : detailSupporter.pretendVotar === false ? "Não" : "—" },
                { label: "Familiares?", value: detailSupporter.possuiFamiliares === true ? "Sim" : detailSupporter.possuiFamiliares === false ? "Não" : "—" },
                { label: "Votos estimados", value: String(detailSupporter.estimativaVotos ?? 0) },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                  <div className="text-xs text-gray-500 dark:text-gray-400">{item.label}</div>
                  <div className="mt-0.5 text-sm font-semibold text-gray-800 dark:text-white/90">{item.value}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">Grau de apoio</div>
              <StarDisplay value={detailSupporter.grauApoio} />
            </div>

            {detailSupporter.observacoes && (
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">Observações</div>
                <div className="text-sm text-gray-700 dark:text-gray-200">{detailSupporter.observacoes}</div>
              </div>
            )}

            <div>
              <div className="mb-3 text-base font-semibold text-gray-800 dark:text-white/90">Linha do Tempo</div>
              <HistoryTimeline history={detailSupporter.history} />
              <div className="mt-4 flex gap-2">
                <input
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddNote(); } }}
                  placeholder="Adicionar registro ao histórico..."
                  className="flex-1 h-10 rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                />
                <button type="button" onClick={handleAddNote} className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600">
                  Registrar
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
              <button type="button" onClick={() => { setIsDetailOpen(false); openEdit(detailSupporter); }} className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200">Editar</button>
              <button type="button" onClick={() => setIsDetailOpen(false)} className="rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600">Fechar</button>
            </div>
          </div>
        )}
      </ModalPortal>

      {/* Form Modal */}
      <ModalPortal
        open={isFormOpen}
        onClose={closeForm}
        title={editingId ? "Editar Apoiador" : "Novo Apoiador"}
        subtitle="Cadastre um apoiador da campanha no Distrito Federal"
        size="2xl"
      >
        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            {/* Dados pessoais */}
            <div>
              <div className="mb-3 text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">Dados Pessoais</div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Nome completo *" col2><Input value={form.nome} onChange={(e) => setF("nome", e.target.value)} placeholder="Nome completo" required /></Field>
                <Field label="CPF (opcional)"><Input value={form.cpf} onChange={(e) => setF("cpf", formatCPF(e.target.value))} placeholder="000.000.000-00" maxLength={14} inputMode="numeric" /></Field>
                <Field label="Data de nascimento"><Input type="date" value={form.dataNascimento} onChange={(e) => setF("dataNascimento", e.target.value)} /></Field>
                <Field label="Telefone *"><Input value={form.telefone} onChange={(e) => setF("telefone", formatPhone(e.target.value))} placeholder="(61) 90000-0000" maxLength={15} inputMode="numeric" required /></Field>
                <Field label="WhatsApp"><Input value={form.whatsapp} onChange={(e) => setF("whatsapp", formatPhone(e.target.value))} placeholder="(61) 90000-0000" maxLength={15} inputMode="numeric" /></Field>
                <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setF("email", e.target.value)} placeholder="email@exemplo.com" /></Field>
              </div>
            </div>

            {/* Endereço */}
            <div>
              <div className="mb-3 text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">Endereço</div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Região Administrativa">
                  <NSelect value={form.regiao} onChange={(e) => setF("regiao", e.target.value)}>
                    <option value="">Selecione a região...</option>
                    {DF_REGIOES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </NSelect>
                </Field>
                <Field label="Bairro"><Input value={form.bairro} onChange={(e) => setF("bairro", e.target.value)} placeholder="Bairro" /></Field>
                <Field label="CEP"><Input value={form.cep} onChange={(e) => setF("cep", formatCEP(e.target.value))} placeholder="00000-000" maxLength={9} inputMode="numeric" /></Field>
                <Field label="Zona Eleitoral (opcional)"><Input value={form.zonaEleitoral} onChange={(e) => setF("zonaEleitoral", e.target.value)} placeholder="Ex: 48" /></Field>
                <Field label="Seção (opcional)"><Input value={form.secao} onChange={(e) => setF("secao", e.target.value)} placeholder="Ex: 0025" /></Field>
                <Field label="Endereço completo" col2><Input value={form.endereco} onChange={(e) => setF("endereco", e.target.value)} placeholder="Rua, número, complemento" /></Field>
              </div>
            </div>

            {/* Campos políticos */}
            <div>
              <div className="mb-3 text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">Informações Políticas</div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Já votou no candidato?">
                  <NSelect value={form.votouAntes} onChange={(e) => setF("votouAntes", e.target.value as FormState["votouAntes"])}>
                    <option value="">Não informado</option>
                    <option value="sim">Sim</option>
                    <option value="nao">Não</option>
                  </NSelect>
                </Field>
                <Field label="Pretende votar?">
                  <NSelect value={form.pretendVotar} onChange={(e) => setF("pretendVotar", e.target.value as FormState["pretendVotar"])}>
                    <option value="">Não informado</option>
                    <option value="sim">Sim</option>
                    <option value="nao">Não</option>
                  </NSelect>
                </Field>
                <Field label="Possui familiares eleitores?">
                  <NSelect value={form.possuiFamiliares} onChange={(e) => setF("possuiFamiliares", e.target.value as FormState["possuiFamiliares"])}>
                    <option value="">Não informado</option>
                    <option value="sim">Sim</option>
                    <option value="nao">Não</option>
                  </NSelect>
                </Field>
                <Field label="Estimativa de votos que influencia"><Input type="number" min={0} value={form.estimativaVotos} onChange={(e) => setF("estimativaVotos", Number(e.target.value))} placeholder="0" inputMode="numeric" /></Field>
                <Field label="Grau de apoio">
                  <NSelect value={form.grauApoio} onChange={(e) => setF("grauApoio", Number(e.target.value))}>
                    <option value={1}>1 — Pouco apoio</option>
                    <option value={2}>2 — Apoio leve</option>
                    <option value={3}>3 — Neutro</option>
                    <option value={4}>4 — Bom apoio</option>
                    <option value={5}>5 — Total apoio</option>
                  </NSelect>
                </Field>
                <Field label="Último contato"><Input type="date" value={form.ultimoContato} onChange={(e) => setF("ultimoContato", e.target.value)} /></Field>
                <div className="sm:col-span-2 flex flex-col gap-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
                    <input type="checkbox" checked={form.interesseVoluntario} onChange={(e) => setF("interesseVoluntario", e.target.checked)} className="h-4 w-4 rounded accent-amber-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-200">Interesse em ser voluntário</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
                    <input type="checkbox" checked={form.aceitaWhatsapp} onChange={(e) => setF("aceitaWhatsapp", e.target.checked)} className="h-4 w-4 rounded accent-amber-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-200">Aceita receber mensagens via WhatsApp</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Vínculos */}
            <div>
              <div className="mb-3 text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">Vínculos e Situação</div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Líder responsável *">
                  <NSelect value={form.liderId} onChange={(e) => setF("liderId", e.target.value)} required>
                    <option value="">Selecione o líder...</option>
                    {leaders.map((l) => <option key={l.id} value={l.id}>{l.nome} — {l.regiao}</option>)}
                  </NSelect>
                </Field>
                <Field label="Situação">
                  <NSelect value={form.status} onChange={(e) => setF("status", e.target.value as SupporterStatus)}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </NSelect>
                </Field>
                <Field label="Observações" col2>
                  <textarea value={form.observacoes} onChange={(e) => setF("observacoes", e.target.value)} placeholder="Observações gerais..." rows={2} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 resize-none" />
                </Field>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 dark:border-gray-800 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeForm} className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">Cancelar</button>
            <button type="submit" className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30">
              {editingId ? "Salvar alterações" : "Cadastrar Apoiador"}
            </button>
          </div>
        </form>
      </ModalPortal>
    </div>
  );
}
