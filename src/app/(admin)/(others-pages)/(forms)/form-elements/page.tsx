"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import React, { useMemo, useState } from "react";

type Role =
  | "CANDIDATO"
  | "COORDENADOR_GERAL"
  | "COORDENADOR_REGIONAL"
  | "LIDER_DE_BAIRRO";

type HierarchyNode = {
  id: string;
  name: string;
  role: Role;
  region?: string;
  supportersCount: number;
  leadersCount: number;
  inviteCode: string;
  children?: HierarchyNode[];
};

const roleLabel: Record<Role, string> = {
  CANDIDATO: "Candidato",
  COORDENADOR_GERAL: "Coordenador Geral",
  COORDENADOR_REGIONAL: "Coordenador Regional",
  LIDER_DE_BAIRRO: "Líder de Bairro",
};

const roleTone: Record<Role, { badge: string; dot: string }> = {
  CANDIDATO: {
    badge:
      "bg-amber-500/15 text-amber-300 border border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    dot: "bg-amber-400",
  },
  COORDENADOR_GERAL: {
    badge:
      "bg-violet-500/15 text-violet-300 border border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20",
    dot: "bg-violet-400",
  },
  COORDENADOR_REGIONAL: {
    badge:
      "bg-brand-500/15 text-brand-300 border border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-300 dark:border-brand-500/20",
    dot: "bg-brand-400",
  },
  LIDER_DE_BAIRRO: {
    badge:
      "bg-success-500/15 text-success-300 border border-success-500/25 dark:bg-success-500/10 dark:text-success-300 dark:border-success-500/20",
    dot: "bg-success-400",
  },
};

function shortCode(code: string) {
  if (!code) return "-";
  return code.length > 12 ? `${code.slice(0, 6)}…${code.slice(-4)}` : code;
}

function IconChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M7 4l6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M9 9h10v10H9V9Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M16 11c1.657 0 3-1.567 3-3.5S17.657 4 16 4s-3 1.567-3 3.5S14.343 11 16 11Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M8 11c1.657 0 3-1.567 3-3.5S9.657 4 8 4 5 5.567 5 7.5 6.343 11 8 11Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M3.5 20c.6-3.3 2.9-5 6-5s5.4 1.7 6 5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14.5 15.2c2.4.35 4.1 1.9 4.5 4.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconCrown() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 8l4 4 4-6 4 6 4-4v10H4V8Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M4 18h16"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function flattenIds(root: HierarchyNode) {
  const ids: string[] = [];
  const walk = (n: HierarchyNode) => {
    ids.push(n.id);
    (n.children ?? []).forEach(walk);
  };
  walk(root);
  return ids;
}

function findNode(root: HierarchyNode, id: string | null): HierarchyNode | null {
  if (!id) return null;
  let found: HierarchyNode | null = null;
  const walk = (n: HierarchyNode) => {
    if (n.id === id) {
      found = n;
      return;
    }
    (n.children ?? []).forEach(walk);
  };
  walk(root);
  return found;
}

const mockTree: HierarchyNode = {
  id: "cand-1",
  name: "Maria Silva",
  role: "CANDIDATO",
  region: "Distrito Federal",
  supportersCount: 37281,
  leadersCount: 418,
  inviteCode: "CAND-4F7KQ2",
  children: [
    {
      id: "cg-1",
      name: "Coordenação Geral",
      role: "COORDENADOR_GERAL",
      region: "DF",
      supportersCount: 37281,
      leadersCount: 418,
      inviteCode: "CG-9Z2L8A",
      children: [
        {
          id: "cr-1",
          name: "Coord. Regional — Ceilândia",
          role: "COORDENADOR_REGIONAL",
          region: "Ceilândia",
          supportersCount: 14320,
          leadersCount: 171,
          inviteCode: "CR-CEI-1Q9P",
          children: [
            {
              id: "lb-1",
              name: "Líder — Ceilândia Centro",
              role: "LIDER_DE_BAIRRO",
              region: "Ceilândia Centro",
              supportersCount: 4120,
              leadersCount: 12,
              inviteCode: "LB-CEI-CEN",
              children: [],
            },
            {
              id: "lb-2",
              name: "Líder — P Norte",
              role: "LIDER_DE_BAIRRO",
              region: "P Norte",
              supportersCount: 2680,
              leadersCount: 9,
              inviteCode: "LB-CEI-PNOR",
              children: [],
            },
          ],
        },
        {
          id: "cr-2",
          name: "Coord. Regional — Taguatinga",
          role: "COORDENADOR_REGIONAL",
          region: "Taguatinga",
          supportersCount: 9230,
          leadersCount: 103,
          inviteCode: "CR-TAG-7K2M",
          children: [
            {
              id: "lb-3",
              name: "Líder — Taguatinga Sul",
              role: "LIDER_DE_BAIRRO",
              region: "Taguatinga Sul",
              supportersCount: 3190,
              leadersCount: 10,
              inviteCode: "LB-TAG-SUL",
              children: [],
            },
          ],
        },
      ],
    },
  ],
};

export default function FormElementsPage() {
  const allIds = useMemo(() => flattenIds(mockTree), []);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    () => Object.fromEntries(allIds.map((id) => [id, true])) as Record<string, boolean>
  );
  const [selectedId, setSelectedId] = useState<string | null>(mockTree.id);

  const selectedNode = useMemo(() => findNode(mockTree, selectedId), [selectedId]);

  const setAll = (value: boolean) => {
    setExpanded(Object.fromEntries(allIds.map((id) => [id, value])) as Record<
      string,
      boolean
    >);
  };

  const TreeNode = ({
    node,
    depth,
  }: {
    node: HierarchyNode;
    depth: number;
  }) => {
    const isOpen = expanded[node.id] ?? true;
    const hasChildren = (node.children?.length ?? 0) > 0;
    const tone = roleTone[node.role];
    const isSelected = selectedId === node.id;

    return (
      <div className="relative">
        {depth > 0 && (
          <>
            <div className="absolute -left-6 top-4 h-[calc(100%-16px)] w-px bg-gray-200 dark:bg-gray-800" />
            <div className="absolute -left-6 top-4 h-px w-6 bg-gray-200 dark:bg-gray-800" />
          </>
        )}

        <div
          className={`rounded-2xl border p-4 shadow-theme-xs transition dark:bg-white/[0.03] sm:p-5 ${
            isSelected
              ? "border-brand-500/30 bg-brand-500/5 dark:border-brand-500/25 dark:bg-brand-500/10"
              : "border-gray-200 bg-white dark:border-gray-800"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={
                hasChildren
                  ? () => setExpanded((p) => ({ ...p, [node.id]: !isOpen }))
                  : undefined
              }
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-gray-700 shadow-theme-xs transition hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 ${
                hasChildren ? "" : "cursor-default opacity-60"
              }`}
              aria-label={hasChildren ? "Expandir/Fechar" : "Sem filhos"}
            >
              <IconChevron open={isOpen} />
            </button>

            <button
              type="button"
              onClick={() => setSelectedId(node.id)}
              className="flex flex-1 items-center gap-3 text-left"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${tone.dot}`} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                    {node.name}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${tone.badge}`}>
                    {roleLabel[node.role]}
                  </span>
                  {node.region ? (
                    <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300">
                      {node.region}
                    </span>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span className="inline-flex items-center gap-1">
                    <IconUsers />
                    {node.supportersCount.toLocaleString("pt-BR")}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconCrown />
                    {node.leadersCount.toLocaleString("pt-BR")}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Convite: {shortCode(node.inviteCode)}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {hasChildren && isOpen ? (
          <div className="mt-4 space-y-4 pl-10">
            {node.children!.map((child) => (
              <TreeNode key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Estrutura Hierárquica" />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  Árvore de Lideranças
                </h3>
                <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
                  Visualize a estrutura pai-filho, expanda níveis e selecione um nó para ver detalhes.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setAll(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  Expandir tudo
                </button>
                <button
                  onClick={() => setAll(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  Recolher tudo
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Total de apoiadores (campanha)
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                  {mockTree.supportersCount.toLocaleString("pt-BR")}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Total de lideranças (campanha)
                </div>
                <div className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                  {mockTree.leadersCount.toLocaleString("pt-BR")}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-gray-400">Raiz</div>
                <div className="mt-2 text-sm font-semibold text-gray-800 dark:text-white/90">
                  {mockTree.name} · {roleLabel[mockTree.role]}
                </div>
                <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {mockTree.region}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <TreeNode node={mockTree} depth={0} />
            </div>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Detalhes do Nó
            </h3>
            <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
              Selecione um nó na árvore para visualizar informações completas.
            </p>

            {selectedNode ? (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${roleTone[selectedNode.role].dot}`} />
                  <div className="text-base font-semibold text-gray-800 dark:text-white/90">
                    {selectedNode.name}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${roleTone[selectedNode.role].badge}`}>
                    {roleLabel[selectedNode.role]}
                  </span>
                </div>

                {selectedNode.region ? (
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    Região: <span className="font-medium">{selectedNode.region}</span>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Apoiadores (abaixo)
                    </div>
                    <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
                      {selectedNode.supportersCount.toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Lideranças (abaixo)
                    </div>
                    <div className="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
                      {selectedNode.leadersCount.toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Link de convite
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {shortCode(selectedNode.inviteCode)}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              `https://seu-dominio.com/convite/${selectedNode.inviteCode}`
                            );
                          } catch {}
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                      >
                        <IconCopy />
                        Copiar
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
                    Ver relatório
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
                    Transferir
                  </button>
                  <button className="inline-flex items-center gap-2 rounded-xl border border-error-200 bg-error-50 px-4 py-2 text-sm font-medium text-error-700 hover:bg-error-100 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400 dark:hover:bg-error-500/15">
                    Bloquear
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}