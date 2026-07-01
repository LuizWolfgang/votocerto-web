"use client";

export const DF_REGIOES = [
  "Plano Piloto", "Gama", "Taguatinga", "Brazlândia", "Sobradinho",
  "Planaltina", "Paranoá", "Núcleo Bandeirante", "Ceilândia", "Guará",
  "Cruzeiro", "Samambaia", "Santa Maria", "São Sebastião", "Recanto das Emas",
  "Lago Sul", "Riacho Fundo", "Lago Norte", "Candangolândia", "Águas Claras",
  "Riacho Fundo II", "Sudoeste/Octogonal", "Varjão", "Park Way",
  "SCIA/Estrutural", "Sobradinho II", "Jardim Botânico", "Itapoã", "SIA",
  "Vicente Pires", "Fercal", "Sol Nascente/Pôr do Sol", "Arniqueira",
  "Ceilândia Norte", "Ceilândia Sul", "Taguatinga Norte", "Taguatinga Sul",
  "Samambaia Norte", "Samambaia Sul",
];

export type CoordinatorStatus = "Ativo" | "Inativo";
export type LeaderStatus = "Ativo" | "Inativo";
export type SupporterStatus =
  | "Novo Cadastro" | "Contatado" | "Interessado" | "Confirmou Apoio"
  | "Multiplicador" | "Indeciso" | "Não Apoia" | "Inativo";

export type Coordinator = {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  whatsapp: string;
  email: string;
  regioes: string[];
  endereco: string;
  status: CoordinatorStatus;
  totalLideres?: number;
  createdAt: string;
};

export type Leader = {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  whatsapp: string;
  email: string;
  regiao: string;
  endereco: string;
  coordenadorId: string;
  coordenadorNome?: string;
  metaApoiadores: number;
  metaVotos: number;
  status: LeaderStatus;
  inviteToken: string;
  totalApoiadores?: number;
  createdAt: string;
};

export type SupporterHistory = {
  id: string;
  date: string;
  description: string;
};

export type Supporter = {
  id: string;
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
  votouAntes: boolean | null;
  pretendVotar: boolean | null;
  grauApoio: number;
  possuiFamiliares: boolean | null;
  estimativaVotos: number;
  interesseVoluntario: boolean;
  aceitaWhatsapp: boolean;
  ultimoContato: string;
  liderId: string;
  liderNome?: string;
  status: SupporterStatus;
  history: SupporterHistory[];
  inviteOrigin: string;
  createdAt: string;
};

function getToken(): string | null {
  return localStorage.getItem("vc_token");
}

async function api<T>(
  path: string,
  options: RequestInit = {},
  auth = true
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`/api${path}`, { ...options, headers: { ...headers, ...(options.headers as Record<string,string> ?? {}) } });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Erro na requisição" }));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string) {
  const data = await api<{ token: string; user: { id: string; nome: string; email: string; role: string } }>(
    "/auth", { method: "POST", body: JSON.stringify({ email, password }) }, false
  );
  localStorage.setItem("vc_token", data.token);
  localStorage.setItem("vc_user", JSON.stringify(data.user));
  return data;
}

export function logout() {
  localStorage.removeItem("vc_token");
  localStorage.removeItem("vc_user");
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem("vc_user");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

// ── Coordinators ──────────────────────────────────────────────────────────────

export async function getCoordinators(): Promise<Coordinator[]> {
  return api("/coordenadores");
}

export async function saveCoordinator(data: Omit<Coordinator, "id" | "createdAt">): Promise<Coordinator> {
  return api("/coordenadores", { method: "POST", body: JSON.stringify(data) });
}

export async function updateCoordinator(id: string, data: Partial<Coordinator>) {
  return api(`/coordenadores/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export async function deleteCoordinator(id: string) {
  return api(`/coordenadores/${id}`, { method: "DELETE" });
}

// ── Leaders ───────────────────────────────────────────────────────────────────

export async function getLeaders(): Promise<Leader[]> {
  return api("/lideres");
}

export async function saveLeader(data: Omit<Leader, "id" | "createdAt" | "inviteToken">): Promise<Leader> {
  return api("/lideres", { method: "POST", body: JSON.stringify(data) });
}

export async function updateLeader(id: string, data: Partial<Leader>) {
  return api(`/lideres/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export async function deleteLeader(id: string) {
  return api(`/lideres/${id}`, { method: "DELETE" });
}

export async function getLeaderByToken(token: string): Promise<{ id: string; nome: string; regiao: string; inviteToken: string } | null> {
  try {
    return await api(`/convite/${token}`, {}, false);
  } catch { return null; }
}

// ── Supporters ────────────────────────────────────────────────────────────────

export async function getSupporters(filters?: { liderId?: string; status?: string }): Promise<Supporter[]> {
  const params = new URLSearchParams();
  if (filters?.liderId) params.set("liderId", filters.liderId);
  if (filters?.status) params.set("status", filters.status);
  const qs = params.toString();
  return api(`/apoiadores${qs ? `?${qs}` : ""}`);
}

export async function saveSupporter(data: Omit<Supporter, "id" | "createdAt" | "history">): Promise<{ id: string; createdAt: string }> {
  return api("/apoiadores", { method: "POST", body: JSON.stringify(data) }, false);
}

export async function updateSupporter(id: string, data: Partial<Supporter>, historyNote?: string) {
  return api(`/apoiadores/${id}`, { method: "PUT", body: JSON.stringify({ ...data, historyNote }) });
}

export async function deleteSupporter(id: string) {
  return api(`/apoiadores/${id}`, { method: "DELETE" });
}

export async function addSupporterHistory(supporterId: string, description: string) {
  return api(`/apoiadores/${supporterId}/historico`, { method: "POST", body: JSON.stringify({ descricao: description }) });
}

export async function getDashboard() {
  return api<{
    totalApoiadores: number;
    totalLideres: number;
    totalCoordenadores: number;
    totalVotosEstimados: number;
    apoiadoresPorStatus: Record<string, number>;
  }>("/dashboard");
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
