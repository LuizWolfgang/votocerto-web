"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import React, { useEffect, useMemo, useRef, useState } from "react";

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

function flattenNodes(root: HierarchyNode) {
  const out: HierarchyNode[] = [];
  const walk = (n: HierarchyNode) => {
    out.push(n);
    (n.children ?? []).forEach(walk);
  };
  walk(root);
  return out;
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

function descendantIds(node: HierarchyNode) {
  const ids: string[] = [];
  const walk = (n: HierarchyNode) => {
    (n.children ?? []).forEach((c) => {
      ids.push(c.id);
      walk(c);
    });
  };
  walk(node);
  return ids;
}

function moveNode(root: HierarchyNode, nodeId: string, newParentId: string): HierarchyNode {
  if (nodeId === root.id) return root;

  let extracted: HierarchyNode | null = null;

  const removeFromTree = (n: HierarchyNode): HierarchyNode => {
    const children = n.children ?? [];
    const nextChildren: HierarchyNode[] = [];

    for (const c of children) {
      if (c.id === nodeId) {
        extracted = c;
        continue;
      }
      nextChildren.push(removeFromTree(c));
    }

    return { ...n, children: nextChildren };
  };

  let nextRoot = removeFromTree(root);
  if (!extracted) return root;

  const addToParent = (n: HierarchyNode): HierarchyNode => {
    if (n.id === newParentId) {
      const children = n.children ?? [];
      return { ...n, children: [extracted!, ...children] };
    }
    return { ...n, children: (n.children ?? []).map(addToParent) };
  };

  nextRoot = addToParent(nextRoot);
  return nextRoot;
}

function SimpleModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-[860px]",
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-md"
        aria-label="Fechar"
      />
      <div
        className={`relative w-full ${maxWidth} rounded-2xl border border-white/10 bg-[#0B1220]/70 p-5 shadow-2xl backdrop-blur-xl dark:border-gray-800`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-lg font-semibold text-white/90">{title}</div>
            {subtitle ? <div className="mt-1 text-sm text-gray-400">{subtitle}</div> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

type SelectOption = { value: string; label: string };

function SelectDark({
  value,
  onChange,
  options,
  placeholder = "Selecione...",
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const selectedLabel = useMemo(() => {
    if (!value) return "";
    return options.find((o) => o.value === value)?.label ?? "";
  }, [options, value]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((p) => !p)}
        className={`flex h-11 w-full items-center justify-between rounded-xl border px-4 text-sm outline-none ${
          disabled
            ? "cursor-not-allowed border-white/10 bg-white/5 text-white/40"
            : "border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
        }`}
      >
        <span className={selectedLabel ? "text-white/90" : "text-white/50"}>
          {selectedLabel || placeholder}
        </span>
        <span className={`text-white/70 transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && !disabled ? (
        <div className="absolute z-[80] mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/80 shadow-2xl backdrop-blur-xl">
          <div className="max-h-64 overflow-auto p-1 custom-scrollbar">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="w-full rounded-xl px-3 py-2 text-left text-sm text-white/70 hover:bg-white/10"
            >
              {placeholder}
            </button>

            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-white/10 ${
                  o.value === value ? "bg-white/10 text-white/90" : "text-white/80"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

const initialTree: HierarchyNode = {
  id: "cand-1",
  name: "Bebeto",
  role: "CANDIDATO",
  region: "Distrito Federal",
  supportersCount: 8000,
  leadersCount: 86,
  inviteCode: "BEBETO-DF-2026",
  children: [
    {
      id: "cg-1",
      name: "Coordenação Geral — DF",
      role: "COORDENADOR_GERAL",
      region: "Brasília/DF",
      supportersCount: 8000,
      leadersCount: 86,
      inviteCode: "CG-DF-2026",
      children: [
        {
          id: "cr-1",
          name: "Coord. Regional — Ceilândia",
          role: "COORDENADOR_REGIONAL",
          region: "Ceilândia",
          supportersCount: 1800,
          leadersCount: 21,
          inviteCode: "CR-CEI-DF",
          children: [
            {
              id: "lb-1",
              name: "Líder — Ceilândia Centro",
              role: "LIDER_DE_BAIRRO",
              region: "Ceilândia Centro",
              supportersCount: 720,
              leadersCount: 7,
              inviteCode: "LB-CEI-CEN",
              children: [],
            },
            {
              id: "lb-2",
              name: "Líder — P Norte",
              role: "LIDER_DE_BAIRRO",
              region: "P Norte",
              supportersCount: 510,
              leadersCount: 5,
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
          supportersCount: 1450,
          leadersCount: 16,
          inviteCode: "CR-TAG-DF",
          children: [
            {
              id: "lb-3",
              name: "Líder — Taguatinga Sul",
              role: "LIDER_DE_BAIRRO",
              region: "Taguatinga Sul",
              supportersCount: 640,
              leadersCount: 6,
              inviteCode: "LB-TAG-SUL",
              children: [],
            },
          ],
        },
        {
          id: "cr-3",
          name: "Coord. Regional — Samambaia",
          role: "COORDENADOR_REGIONAL",
          region: "Samambaia",
          supportersCount: 1250,
          leadersCount: 13,
          inviteCode: "CR-SAM-DF",
          children: [
            {
              id: "lb-4",
              name: "Líder — Samambaia Norte",
              role: "LIDER_DE_BAIRRO",
              region: "Samambaia Norte",
              supportersCount: 480,
              leadersCount: 4,
              inviteCode: "LB-SAM-NOR",
              children: [],
            },
          ],
        },
        {
          id: "cr-4",
          name: "Coord. Regional — Gama",
          role: "COORDENADOR_REGIONAL",
          region: "Gama",
          supportersCount: 980,
          leadersCount: 10,
          inviteCode: "CR-GAM-DF",
          children: [],
        },
        {
          id: "cr-5",
          name: "Coord. Regional — Plano Piloto",
          role: "COORDENADOR_REGIONAL",
          region: "Plano Piloto",
          supportersCount: 920,
          leadersCount: 9,
          inviteCode: "CR-PP-DF",
          children: [],
        },
        {
          id: "cr-6",
          name: "Coord. Regional — Sobradinho",
          role: "COORDENADOR_REGIONAL",
          region: "Sobradinho",
          supportersCount: 870,
          leadersCount: 9,
          inviteCode: "CR-SOB-DF",
          children: [],
        },
        {
          id: "cr-7",
          name: "Coord. Regional — Guará",
          role: "COORDENADOR_REGIONAL",
          region: "Guará",
          supportersCount: 730,
          leadersCount: 8,
          inviteCode: "CR-GUA-DF",
          children: [],
        },
      ],
    },
  ],
};

export default function FormElementsPage() {
  const [tree, setTree] = useState<HierarchyNode>(initialTree);

  const allIds = useMemo(() => flattenIds(tree), [tree]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    () =>
      Object.fromEntries(flattenIds(initialTree).map((id) => [id, true])) as Record<string, boolean>
  );

  const [selectedId, setSelectedId] = useState<string | null>(tree.id);

  const [blocked, setBlocked] = useState<Record<string, boolean>>({});

  const [reportOpen, setReportOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const [transferTargetId, setTransferTargetId] = useState<string>("");

  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  const selectedNode = useMemo(() => findNode(tree, selectedId), [tree, selectedId]);

  const setAll = (value: boolean) => {
    setExpanded(Object.fromEntries(allIds.map((id) => [id, value])) as Record<string, boolean>);
  };

  const isBlocked = (id: string) => !!blocked[id];

  const TreeNode = ({ node, depth }: { node: HierarchyNode; depth: number }) => {
    const isOpen = expanded[node.id] ?? true;
    const hasChildren = (node.children?.length ?? 0) > 0;
    const tone = roleTone[node.role];
    const isSelected = selectedId === node.id;
    const blockedHere = isBlocked(node.id);

    return (
      <div className="relative">
        {depth > 0 && (
          <>
            <div className="absolute -left-6 top-4 h-[calc(100%-16px)] w-px bg-gray-200 dark:bg-gray-800" />
            <div className="absolute -left-6 top-4 h-px w-6 bg-gray-200 dark:bg-gray-800" />
          </>
        )}

        <div
          className={`rounded-2xl border p-4 shadow-theme-xs transition sm:p-5 ${
            isSelected
              ? "border-brand-500/25 bg-brand-500/10"
              : "border-white/10 bg-white/[0.03] dark:border-gray-800"
          } ${blockedHere ? "opacity-60" : ""}`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={hasChildren ? () => setExpanded((p) => ({ ...p, [node.id]: !isOpen })) : undefined}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 shadow-theme-xs transition hover:bg-white/10 ${
                hasChildren ? "" : "cursor-default opacity-60"
              }`}
              aria-label={hasChildren ? "Expandir/Fechar" : "Sem filhos"}
            >
              <IconChevron open={isOpen} />
            </button>

            <button type="button" onClick={() => setSelectedId(node.id)} className="flex flex-1 items-center gap-3 text-left">
              <span className={`h-2.5 w-2.5 rounded-full ${tone.dot}`} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-semibold text-white/90">{node.name}</span>

                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${tone.badge}`}>
                    {roleLabel[node.role]}
                  </span>

                  {blockedHere ? (
                    <span className="rounded-full border border-error-500/30 bg-error-500/10 px-3 py-1 text-xs font-semibold text-error-400">
                      Bloqueado
                    </span>
                  ) : null}

                  {node.region ? (
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                      {node.region}
                    </span>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-white/60">
                  <span className="inline-flex items-center gap-1">
                    <IconUsers />
                    {node.supportersCount.toLocaleString("pt-BR")}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <IconCrown />
                    {node.leadersCount.toLocaleString("pt-BR")}
                  </span>
                  <span className="inline-flex items-center gap-1">Convite: {shortCode(node.inviteCode)}</span>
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

  function handleReport() {
    if (!selectedNode) return;
    setReportOpen(true);
  }

  function openTransfer() {
    if (!selectedNode) return;
    if (selectedNode.id === tree.id) return;
    setTransferTargetId("");
    setTransferOpen(true);
  }

  function confirmTransfer() {
    if (!selectedNode) return;
    if (!transferTargetId) return;

    const forbidden = new Set<string>([selectedNode.id, ...descendantIds(selectedNode)]);
    if (forbidden.has(transferTargetId)) return;

    setTree((prev) => moveNode(prev, selectedNode.id, transferTargetId));
    setTransferOpen(false);
  }

  function toggleBlock() {
    if (!selectedNode) return;
    setBlocked((prev) => ({ ...prev, [selectedNode.id]: !prev[selectedNode.id] }));
  }

  const transferOptions = useMemo(() => {
    if (!selectedNode) return [];
    const nodes = flattenNodes(tree);
    const forbidden = new Set<string>([selectedNode.id, ...descendantIds(selectedNode)]);
    return nodes.filter((n) => !forbidden.has(n.id));
  }, [tree, selectedNode]);

  const transferSelectOptions = useMemo<SelectOption[]>(() => {
    return transferOptions.map((n) => ({
      value: n.id,
      label: `${roleLabel[n.role]} · ${n.name}`,
    }));
  }, [transferOptions]);

  const reportData = useMemo(() => {
    if (!selectedNode) return null;

    const base = selectedNode.supportersCount;
    const leaders = selectedNode.leadersCount;

    const engagementScore = Math.max(0, Math.min(100, Math.round((leaders / Math.max(1, base)) * 1000)));
    const risk = base > 1500 ? "Médio" : "Baixo";
    const lastUpdate = "Hoje";

    return { base, leaders, engagementScore, risk, lastUpdate };
  }, [selectedNode]);

  async function handleCopyInvite() {
    if (!selectedNode) return;

    try {
      await navigator.clipboard.writeText(`https://votocerto.app/convite/${selectedNode.inviteCode}`);
      setCopied(true);

      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // opcional
    }
  }

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  return (
    <div>
      <PageBreadcrumb pageTitle="Estrutura Hierárquica" />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 xl:col-span-8">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-theme-xs backdrop-blur-xl dark:border-gray-800 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white/90">Árvore de Lideranças</h3>
                <p className="mt-1 text-theme-sm text-white/60">
                  Estrutura da campanha do Bebeto no Distrito Federal.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setAll(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 shadow-theme-xs hover:bg-white/10"
                >
                  Expandir tudo
                </button>
                <button
                  onClick={() => setAll(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 shadow-theme-xs hover:bg-white/10"
                >
                  Recolher tudo
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-xs text-white/60">Total de apoiadores (campanha)</div>
                <div className="mt-2 text-2xl font-semibold text-white/90">
                  {tree.supportersCount.toLocaleString("pt-BR")}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-xs text-white/60">Total de lideranças (campanha)</div>
                <div className="mt-2 text-2xl font-semibold text-white/90">
                  {tree.leadersCount.toLocaleString("pt-BR")}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-xs text-white/60">Raiz</div>
                <div className="mt-2 text-sm font-semibold text-white/90">
                  {tree.name} · {roleLabel[tree.role]}
                </div>
                <div className="mt-1 text-xs text-white/60">{tree.region}</div>
              </div>
            </div>

            <div className="mt-6">
              <TreeNode node={tree} depth={0} />
            </div>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-theme-xs backdrop-blur-xl dark:border-gray-800 md:p-6">
            <h3 className="text-lg font-semibold text-white/90">Detalhes do Nó</h3>
            <p className="mt-1 text-theme-sm text-white/60">
              Selecione um nó na árvore para visualizar informações completas.
            </p>

            {selectedNode ? (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${roleTone[selectedNode.role].dot}`} />
                  <div className="text-base font-semibold text-white/90">{selectedNode.name}</div>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${roleTone[selectedNode.role].badge}`}>
                    {roleLabel[selectedNode.role]}
                  </span>

                  {isBlocked(selectedNode.id) ? (
                    <span className="rounded-full border border-error-500/30 bg-error-500/10 px-3 py-1 text-xs font-semibold text-error-400">
                      Bloqueado
                    </span>
                  ) : null}
                </div>

                {selectedNode.region ? (
                  <div className="text-sm text-white/70">
                    Região: <span className="font-medium text-white/90">{selectedNode.region}</span>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <div className="text-xs text-white/60">Apoiadores (abaixo)</div>
                    <div className="mt-1 text-lg font-semibold text-white/90">
                      {selectedNode.supportersCount.toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <div className="text-xs text-white/60">Lideranças (abaixo)</div>
                    <div className="mt-1 text-lg font-semibold text-white/90">
                      {selectedNode.leadersCount.toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <div className="text-xs text-white/60">Link de convite</div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white/90">{shortCode(selectedNode.inviteCode)}</span>

                      <button
                        type="button"
                        onClick={handleCopyInvite}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/10"
                      >
                        <IconCopy />
                        {copied ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleReport}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 shadow-theme-xs hover:bg-white/10"
                  >
                    Ver relatório
                  </button>

                  <button
                    onClick={openTransfer}
                    disabled={selectedNode.id === tree.id || isBlocked(selectedNode.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium shadow-theme-xs ${
                      selectedNode.id === tree.id || isBlocked(selectedNode.id)
                        ? "cursor-not-allowed border-white/10 bg-white/5 text-white/40"
                        : "border-white/10 bg-white/5 text-white/90 hover:bg-white/10"
                    }`}
                  >
                    Transferir
                  </button>

                  <button
                    onClick={toggleBlock}
                    className={
                      isBlocked(selectedNode.id)
                        ? "inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 shadow-theme-xs hover:bg-white/10"
                        : "inline-flex items-center gap-2 rounded-xl border border-error-500/30 bg-error-500/10 px-4 py-2 text-sm font-medium text-error-300 hover:bg-error-500/15"
                    }
                  >
                    {isBlocked(selectedNode.id) ? "Desbloquear" : "Bloquear"}
                  </button>
                </div>

                {selectedNode.id === tree.id ? (
                  <div className="text-xs text-white/60">* A raiz (candidato) não pode ser transferida.</div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <SimpleModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Relatório do Nó"
        subtitle={selectedNode ? `${selectedNode.name} · ${roleLabel[selectedNode.role]}` : undefined}
        maxWidth="max-w-[920px]"
      >
        {selectedNode && reportData ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs text-white/60">Apoiadores</div>
              <div className="mt-2 text-2xl font-semibold text-white/90">
                {reportData.base.toLocaleString("pt-BR")}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs text-white/60">Lideranças</div>
              <div className="mt-2 text-2xl font-semibold text-white/90">
                {reportData.leaders.toLocaleString("pt-BR")}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs text-white/60">Score</div>
              <div className="mt-2 text-2xl font-semibold text-white/90">{reportData.engagementScore}</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:col-span-3">
              <div className="text-sm font-semibold text-white/90">Resumo</div>
              <div className="mt-2 text-sm text-white/70">
                Região: <span className="text-white/90">{selectedNode.region ?? "-"}</span> · Convite:{" "}
                <span className="text-white/90">{selectedNode.inviteCode}</span>
              </div>
              <div className="mt-2 text-sm text-white/70">
                Risco: <span className="text-white/90">{reportData.risk}</span> · Atualização:{" "}
                <span className="text-white/90">{reportData.lastUpdate}</span>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setReportOpen(false)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/90 hover:bg-white/10"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-white/70">Nenhum nó selecionado.</div>
        )}
      </SimpleModal>

      <SimpleModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transferir Nó"
        subtitle={selectedNode ? `Mover "${selectedNode.name}" para outro responsável` : undefined}
        maxWidth="max-w-[760px]"
      >
        {selectedNode ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm text-white/70">
                Selecione o novo <span className="font-semibold text-white/90">pai</span>. O nó será movido junto com toda a estrutura abaixo.
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/80">Novo responsável (pai)</label>

              <SelectDark
                value={transferTargetId}
                onChange={setTransferTargetId}
                options={transferSelectOptions}
                placeholder="Selecione..."
              />

              <div className="mt-2 text-xs text-white/60">
                * Você não pode mover para ele mesmo ou para um descendente.
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={() => setTransferOpen(false)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/90 hover:bg-white/10"
              >
                Cancelar
              </button>
              <button
                onClick={confirmTransfer}
                disabled={!transferTargetId}
                className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                  !transferTargetId ? "cursor-not-allowed bg-white/10 text-white/40" : "bg-brand-500 text-white hover:bg-brand-600"
                }`}
              >
                Confirmar transferência
              </button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-white/70">Nenhum nó selecionado.</div>
        )}
      </SimpleModal>
    </div>
  );
}