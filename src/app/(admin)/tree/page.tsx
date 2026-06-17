"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Search, Users, X } from "lucide-react";

type SupporterStatus = "Ativo" | "Inativo";

type Supporter = {
  id: string;
  nome: string;
  telefone: string;
  cidade: string;
  estado: string;
  bairro: string;
  status: SupporterStatus;
  score: number; // 0-100
};

type Leader = {
  id: string;
  nome: string;
  telefone: string;
  zona: string;
  uf: string;
  ativos: number;
  baseTotal: number;
  ife: number; // 0-100 (mock)
  lastActivityLabel: string;
  supporters: Supporter[];
};

function cn(...classes: Array<string | undefined | false | null>) {
  return classes.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function ifeTone(ife: number) {
  const v = clamp(ife, 0, 100);
  if (v <= 40) return "bg-error-500/10 text-error-400 border-error-500/30";
  if (v <= 70) return "bg-warning-500/10 text-warning-400 border-warning-500/30";
  return "bg-success-500/10 text-success-400 border-success-500/30";
}

function statusTone(status: SupporterStatus) {
  return status === "Ativo"
    ? "bg-success-500/10 text-success-400 border-success-500/30"
    : "bg-gray-100 text-gray-700 border-gray-200 dark:bg-white/10 dark:text-white/70 dark:border-gray-800";
}

function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        className
      )}
    >
      {children}
    </span>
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

/** =========================
 *  Portal (pra ficar acima do header do layout)
 *  ========================= */
function ModalPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(children, document.body);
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
  // trava scroll do fundo (igual sua 2ª imagem)
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <ModalPortal>
      {/* ✅ z bem alto + overlay com blur (embaçado) */}
      <div className="fixed inset-0 z-[99999]">
        {/* Overlay (escurece + embaça o fundo) */}
        <button
          type="button"
          aria-label="Fechar modal"
          onClick={onClose}
          className="absolute inset-0 bg-black/45 backdrop-blur-[6px]"
        />

        {/* Conteúdo */}
        <div className="absolute inset-0 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto w-full max-w-4xl rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800 sm:px-6">
              <div className="min-w-0">
                <h4 className="truncate text-base font-semibold text-gray-900 dark:text-white/90">
                  {title}
                </h4>
                <div className="mt-0.5 text-xs text-gray-500 dark:text-white/60">
                  Lista de apoiadores vinculados ao líder
                </div>
              </div>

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
    </ModalPortal>
  );
}

function ProgressBar({ value }: { value: number }) {
  const safe = clamp(Math.round(value), 0, 100);
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-28 rounded-full bg-gray-100 dark:bg-white/10">
        <div className="h-2 rounded-full bg-amber-500" style={{ width: `${safe}%` }} />
      </div>
      <span className="text-sm text-gray-700 dark:text-white/70">{safe}</span>
    </div>
  );
}

const mockLeaders: Leader[] = [
  {
    id: "l1",
    nome: "Marcos Vinícius Almeida",
    telefone: "(61) 98421-3765",
    zona: "Ceilândia · Samambaia · Zona 03",
    uf: "DF",
    ativos: 48,
    baseTotal: 120,
    ife: 72,
    lastActivityLabel: "há 2 dias",
    supporters: [
      {
        id: "s1",
        nome: "Lucas Almeida",
        telefone: "(61) 98725-6614",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Ceilândia Centro",
        status: "Ativo",
        score: 25,
      },
      {
        id: "s2",
        nome: "Fernanda Souza",
        telefone: "(61) 99261-0048",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Taguatinga Sul",
        status: "Ativo",
        score: 68,
      },
      {
        id: "s3",
        nome: "Carla Ferreira",
        telefone: "(61) 97843-2157",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Ceilândia Norte",
        status: "Inativo",
        score: 41,
      },
    ],
  },
  {
    id: "l2",
    nome: "Patrícia Gomes Ribeiro",
    telefone: "(61) 99134-8022",
    zona: "Taguatinga · Zona 02",
    uf: "DF",
    ativos: 66,
    baseTotal: 180,
    ife: 88,
    lastActivityLabel: "hoje",
    supporters: [
      {
        id: "s4",
        nome: "Mariana Lima",
        telefone: "(61) 98177-4430",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Taguatinga Norte",
        status: "Ativo",
        score: 42,
      },
      {
        id: "s5",
        nome: "Pedro Oliveira",
        telefone: "(61) 98356-1284",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Samambaia Sul",
        status: "Ativo",
        score: 98,
      },
    ],
  },
  {
    id: "l3",
    nome: "João Pedro Martins",
    telefone: "(61) 97650-1198",
    zona: "Samambaia · Zona 03",
    uf: "DF",
    ativos: 39,
    baseTotal: 140,
    ife: 64,
    lastActivityLabel: "ontem",
    supporters: [
      {
        id: "s6",
        nome: "Diego Ferreira",
        telefone: "(61) 99543-8872",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Águas Claras",
        status: "Ativo",
        score: 77,
      },
      {
        id: "s7",
        nome: "Camila Rocha",
        telefone: "(61) 99012-6615",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Taguatinga",
        status: "Ativo",
        score: 60,
      },
      {
        id: "s8",
        nome: "João Silva",
        telefone: "(61) 98622-4481",
        cidade: "Brasília",
        estado: "DF",
        bairro: "Ceilândia",
        status: "Inativo",
        score: 33,
      },
    ],
  },
];

export default function ArvoreSimplesPage() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedLeader, setSelectedLeader] = useState<Leader | null>(null);

  const leaders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mockLeaders;
    return mockLeaders.filter((l) => {
      return (
        l.nome.toLowerCase().includes(q) ||
        l.telefone.toLowerCase().includes(q) ||
        l.zona.toLowerCase().includes(q) ||
        l.uf.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const supporters = selectedLeader?.supporters ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white/90">
            Estrutura Hierárquica — Árvore (simples)
          </h2>
          <p className="text-sm text-gray-500 dark:text-white/60">
            Lista de líderes e visualização rápida dos apoiadores vinculados
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar líder, zona ou UF..."
              className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 sm:w-80"
            />
          </div>
        </div>
      </div>

      {/* Cards líderes */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {leaders.map((l) => (
          <div
            key={l.id}
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-white/[0.03] sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <AvatarInitial name={l.nome} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-900 dark:text-white/90">
                    {l.nome}
                  </div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
                    {l.telefone}
                  </div>
                </div>
              </div>

              <Badge className={ifeTone(l.ife)}>IFE {l.ife}</Badge>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                <div className="text-xs text-gray-500 dark:text-white/60">Zona</div>
                <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-white/90">
                  {l.zona} · {l.uf}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                <div className="text-xs text-gray-500 dark:text-white/60">Última atividade</div>
                <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-white/90">
                  {l.lastActivityLabel}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                <div className="text-xs text-gray-500 dark:text-white/60">Ativos</div>
                <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-white/90">
                  {l.ativos}
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-950">
                <div className="text-xs text-gray-500 dark:text-white/60">Base total</div>
                <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-white/90">
                  {l.baseTotal}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-gray-500 dark:text-white/60">
                Apoiadores: <span className="font-semibold">{l.supporters.length}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedLeader(l);
                  setOpen(true);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30 sm:w-auto"
              >
                <Users className="h-4 w-4" />
                Ver apoiadores
              </button>
            </div>
          </div>
        ))}

        {!leaders.length ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60 md:col-span-2 xl:col-span-3">
            Nenhum líder encontrado.
          </div>
        ) : null}
      </div>

      {/* Modal apoiadores do líder */}
      <Modal
        open={open}
        title={
          selectedLeader
            ? `Apoiadores · ${selectedLeader.nome} (${selectedLeader.zona} · ${selectedLeader.uf})`
            : "Apoiadores"
        }
        onClose={() => setOpen(false)}
      >
        {/* Desktop: tabela */}
        <div className="hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] md:block">
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-white/[0.02] dark:text-white/50">
                  <th className="px-5 py-3">Nome</th>
                  <th className="px-5 py-3">Localização</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {supporters.map((s) => (
                  <tr key={s.id} className="border-b border-gray-100 last:border-b-0 dark:border-gray-800">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-gray-900 dark:text-white/90">{s.nome}</div>
                      <div className="text-sm text-gray-500 dark:text-white/60">{s.telefone}</div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-white/80">{s.cidade}</div>
                      <div className="text-sm text-gray-500 dark:text-white/60">
                        {s.bairro}, {s.estado}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <ProgressBar value={s.score} />
                    </td>

                    <td className="px-5 py-4">
                      <Badge className={statusTone(s.status)}>{s.status}</Badge>
                    </td>
                  </tr>
                ))}

                {!supporters.length ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-gray-500 dark:text-white/60">
                      Nenhum apoiador vinculado a este líder.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile: cards */}
        <div className="space-y-3 md:hidden">
          {supporters.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-900 dark:text-white/90">{s.nome}</div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-white/60">{s.telefone}</div>
                  <div className="mt-2 text-sm text-gray-600 dark:text-white/70">
                    {s.bairro}, {s.cidade} · {s.estado}
                  </div>
                </div>
                <Badge className={statusTone(s.status)}>{s.status}</Badge>
              </div>

              <div className="mt-3">
                <div className="text-xs text-gray-500 dark:text-white/60">Score</div>
                <div className="mt-1">
                  <ProgressBar value={s.score} />
                </div>
              </div>
            </div>
          ))}

          {!supporters.length ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60">
              Nenhum apoiador vinculado a este líder.
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/10"
          >
            Fechar
          </button>
        </div>
      </Modal>
    </div>
  );
}