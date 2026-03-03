"use client";

import React, { useMemo, useState } from "react";
import { Search, Plus, X, MoreVertical } from "lucide-react";

/* ================= TYPES ================= */

type MissionStatus = "Ativa" | "Pausada" | "Encerrada";

type Mission = {
  id: string;
  titulo: string;
  descricao: string;
  meta: number;
  pontos: number;
  progresso: number;
  status: MissionStatus;
  criadoEm: string;
  observacoes?: string;
};

const STATUSES: MissionStatus[] = ["Ativa", "Pausada", "Encerrada"];

/* ================= MOCK ================= */

const mockMissions: Mission[] = [
  {
    id: "1",
    titulo: "Compartilhe nosso vídeo de apresentação",
    descricao: "Divulgue o vídeo oficial nas redes sociais.",
    meta: 1,
    pontos: 15,
    progresso: 80,
    status: "Ativa",
    criadoEm: new Date().toISOString(),
  },
  {
    id: "2",
    titulo: "Organizar reunião de bairro",
    descricao: "Reúna pelo menos 10 vizinhos.",
    meta: 10,
    pontos: 100,
    progresso: 45,
    status: "Ativa",
    criadoEm: new Date().toISOString(),
  },
];

/* ================= BADGE ================= */

function Badge({ status }: { status: MissionStatus }) {
  const styles = {
    Ativa: "bg-emerald-500/20 text-emerald-400",
    Pausada: "bg-amber-500/20 text-amber-400",
    Encerrada: "bg-red-500/20 text-red-400",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}

/* ================= PROGRESS ================= */

function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value));

  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-24 sm:w-32 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-2 bg-amber-500 rounded-full transition-all"
          style={{ width: `${safe}%` }}
        />
      </div>
      <span className="text-xs sm:text-sm text-white/70">{safe}%</span>
    </div>
  );
}

/* ================= MODAL ================= */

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
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="absolute inset-0 overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
        <div className="w-full max-w-2xl rounded-2xl bg-[#1e293b] border border-white/10 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <h4 className="text-base font-semibold text-white">
              {title}
            </h4>
            <button onClick={onClose}>
              <X className="h-5 w-5 text-white/60" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ================= PAGE ================= */

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>(mockMissions);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<MissionStatus | "">("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    meta: "",
    pontos: "",
    status: "Ativa" as MissionStatus,
    observacoes: "",
  });

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return missions.filter((m) => {
      const matchQuery =
        !q ||
        m.titulo.toLowerCase().includes(q) ||
        m.descricao.toLowerCase().includes(q);

      const matchStatus = !status || m.status === status;

      return matchQuery && matchStatus;
    });
  }, [missions, query, status]);

  const total = missions.length;
  const ativas = missions.filter((m) => m.status === "Ativa").length;
  const encerradas = missions.filter(
    (m) => m.status === "Encerrada"
  ).length;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.titulo.trim()) return;

    const nova: Mission = {
      id: Date.now().toString(),
      titulo: form.titulo,
      descricao: form.descricao,
      meta: Number(form.meta),
      pontos: Number(form.pontos),
      progresso: 0,
      status: form.status,
      criadoEm: new Date().toISOString(),
      observacoes: form.observacoes,
    };

    setMissions((prev) => [nova, ...prev]);
    setIsModalOpen(false);
    setForm({
      titulo: "",
      descricao: "",
      meta: "",
      pontos: "",
      status: "Ativa",
      observacoes: "",
    });
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white px-4 sm:px-6 lg:px-10 py-8 space-y-8">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white">
            Missões Estratégicas
          </h2>
          <p className="text-sm text-white/60">
            Gerencie as ações da campanha
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold hover:bg-amber-600 transition"
        >
          <Plus className="h-4 w-4" />
          Nova Missão
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="text-3xl font-semibold">{total}</div>
          <div className="text-sm text-white/60">Total de Missões</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="text-3xl font-semibold">{ativas}</div>
          <div className="text-sm text-white/60">Ativas</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <div className="text-3xl font-semibold">{encerradas}</div>
          <div className="text-sm text-white/60">Encerradas</div>
        </div>
      </div>

      {/* FILTRO */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex items-center bg-white/5 rounded-xl px-4 py-3 w-full">
          <Search className="h-4 w-4 text-white/50 mr-2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar missão..."
            className="bg-transparent outline-none w-full text-sm text-white"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
          className="bg-white/5 rounded-xl px-4 py-3 text-sm text-white"
        >
          <option value="">Todos</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* TABELA */}
      <div className="rounded-2xl border border-white/10 bg-white/5 overflow-x-auto">
        <table className="min-w-[700px] w-full">
          <thead>
            <tr className="text-left text-xs uppercase text-white/50">
              <th className="px-5 py-4">Missão</th>
              <th className="px-5 py-4">Meta</th>
              <th className="px-5 py-4">Pontos</th>
              <th className="px-5 py-4">Progresso</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr
                key={m.id}
                className="border-t border-white/10 hover:bg-white/5 transition"
              >
                <td className="px-5 py-4">
                  <div className="font-semibold">{m.titulo}</div>
                  <div className="text-sm text-white/60">
                    {m.descricao}
                  </div>
                </td>

                <td className="px-5 py-4">{m.meta}</td>
                <td className="px-5 py-4">{m.pontos} pts</td>
                <td className="px-5 py-4">
                  <ProgressBar value={m.progresso} />
                </td>
                <td className="px-5 py-4">
                  <Badge status={m.status} />
                </td>
                <td className="px-5 py-4 text-right">
                  <MoreVertical className="h-4 w-4 inline-block cursor-pointer text-white/60" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      <Modal
        open={isModalOpen}
        title="Nova Missão"
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            placeholder="Título da missão"
            value={form.titulo}
            onChange={(e) =>
              setForm({ ...form, titulo: e.target.value })
            }
            className="w-full rounded-xl bg-white/5 px-4 py-3 text-white"
          />

          <textarea
            placeholder="Descrição"
            value={form.descricao}
            onChange={(e) =>
              setForm({ ...form, descricao: e.target.value })
            }
            className="w-full rounded-xl bg-white/5 px-4 py-3 text-white"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="number"
              placeholder="Meta"
              value={form.meta}
              onChange={(e) =>
                setForm({ ...form, meta: e.target.value })
              }
              className="rounded-xl bg-white/5 px-4 py-3 text-white"
            />
            <input
              type="number"
              placeholder="Pontos por conclusão"
              value={form.pontos}
              onChange={(e) =>
                setForm({ ...form, pontos: e.target.value })
              }
              className="rounded-xl bg-white/5 px-4 py-3 text-white"
            />
          </div>

          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as any })
            }
            className="w-full rounded-xl bg-white/5 px-4 py-3 text-white"
          >
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <button className="w-full rounded-xl bg-amber-500 py-3 font-semibold hover:bg-amber-600 transition">
            Criar Missão
          </button>
        </form>
      </Modal>
    </div>
  );
}