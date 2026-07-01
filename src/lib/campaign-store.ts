"use client";

export const DF_REGIOES = [
  "Plano Piloto",
  "Gama",
  "Taguatinga",
  "Brazlândia",
  "Sobradinho",
  "Planaltina",
  "Paranoá",
  "Núcleo Bandeirante",
  "Ceilândia",
  "Guará",
  "Cruzeiro",
  "Samambaia",
  "Santa Maria",
  "São Sebastião",
  "Recanto das Emas",
  "Lago Sul",
  "Riacho Fundo",
  "Lago Norte",
  "Candangolândia",
  "Águas Claras",
  "Riacho Fundo II",
  "Sudoeste/Octogonal",
  "Varjão",
  "Park Way",
  "SCIA/Estrutural",
  "Sobradinho II",
  "Jardim Botânico",
  "Itapoã",
  "SIA",
  "Vicente Pires",
  "Fercal",
  "Sol Nascente/Pôr do Sol",
  "Arniqueira",
  "Ceilândia Norte",
  "Ceilândia Sul",
  "Taguatinga Norte",
  "Taguatinga Sul",
  "Samambaia Norte",
  "Samambaia Sul",
];

export type CoordinatorStatus = "Ativo" | "Inativo";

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
  createdAt: string;
};

export type LeaderStatus = "Ativo" | "Inativo";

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
  metaApoiadores: number;
  metaVotos: number;
  status: LeaderStatus;
  inviteToken: string;
  createdAt: string;
};

export type SupporterStatus =
  | "Novo Cadastro"
  | "Contatado"
  | "Interessado"
  | "Confirmou Apoio"
  | "Multiplicador"
  | "Indeciso"
  | "Não Apoia"
  | "Inativo";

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
  // political fields
  votouAntes: boolean | null;
  pretendVotar: boolean | null;
  grauApoio: number;
  possuiFamiliares: boolean | null;
  estimativaVotos: number;
  interesseVoluntario: boolean;
  aceitaWhatsapp: boolean;
  ultimoContato: string;
  // relations
  liderId: string;
  status: SupporterStatus;
  history: SupporterHistory[];
  inviteOrigin: string;
  createdAt: string;
};

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function generateToken() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let token = "";
  for (let i = 0; i < 8; i++) token += chars[Math.floor(Math.random() * chars.length)];
  return token;
}

function formatDate(d = new Date()) {
  return d.toISOString();
}

const SEED_COORDINATORS: Coordinator[] = [
  {
    id: "coord-1",
    nome: "Maria Clara Andrade",
    cpf: "123.456.789-00",
    telefone: "(61) 98111-2233",
    whatsapp: "(61) 98111-2233",
    email: "maria@votocerto.df",
    regioes: ["Ceilândia", "Sol Nascente/Pôr do Sol", "Brazlândia"],
    endereco: "SQN 308 Bloco A Apt 201, Asa Norte",
    status: "Ativo",
    createdAt: "2025-01-10T10:00:00.000Z",
  },
  {
    id: "coord-2",
    nome: "Fernando Batista Luz",
    cpf: "987.654.321-00",
    telefone: "(61) 99222-4455",
    whatsapp: "(61) 99222-4455",
    email: "fernando@votocerto.df",
    regioes: ["Taguatinga", "Samambaia", "Águas Claras"],
    endereco: "QS 7 Rua 600 Lote 3, Taguatinga",
    status: "Ativo",
    createdAt: "2025-01-12T10:00:00.000Z",
  },
];

const SEED_LEADERS: Leader[] = [
  {
    id: "lider-1",
    nome: "Carlos Eduardo Sousa",
    cpf: "111.222.333-44",
    telefone: "(61) 98421-3765",
    whatsapp: "(61) 98421-3765",
    email: "carlos@gmail.com",
    regiao: "Ceilândia Norte",
    endereco: "QNN 27 Conjunto B Casa 12, Ceilândia Norte",
    coordenadorId: "coord-1",
    metaApoiadores: 200,
    metaVotos: 150,
    status: "Ativo",
    inviteToken: "CARL1234",
    createdAt: "2025-02-01T10:00:00.000Z",
  },
  {
    id: "lider-2",
    nome: "Marcos Vinícius Almeida",
    cpf: "555.666.777-88",
    telefone: "(61) 99134-8022",
    whatsapp: "(61) 99134-8022",
    email: "marcos@gmail.com",
    regiao: "Taguatinga Norte",
    endereco: "QNM 24 Conjunto 4 Casa 7, Taguatinga Norte",
    coordenadorId: "coord-2",
    metaApoiadores: 300,
    metaVotos: 250,
    status: "Ativo",
    inviteToken: "MARC5678",
    createdAt: "2025-02-03T10:00:00.000Z",
  },
  {
    id: "lider-3",
    nome: "Juliana Freitas Moraes",
    cpf: "999.888.777-66",
    telefone: "(61) 97650-1198",
    whatsapp: "(61) 97650-1198",
    email: "juliana@gmail.com",
    regiao: "Samambaia Sul",
    endereco: "QR 305 Conjunto 7 Casa 2, Samambaia Sul",
    coordenadorId: "coord-2",
    metaApoiadores: 150,
    metaVotos: 120,
    status: "Ativo",
    inviteToken: "JULI9012",
    createdAt: "2025-02-05T10:00:00.000Z",
  },
];

const SEED_SUPPORTERS: Supporter[] = [
  {
    id: "ap-1",
    nome: "Pedro Oliveira Duarte",
    cpf: "111.111.111-11",
    telefone: "(61) 98725-6614",
    whatsapp: "(61) 98725-6614",
    email: "pedro@gmail.com",
    dataNascimento: "1985-03-15",
    endereco: "QNN 27 Conjunto C Casa 5",
    cep: "72240-303",
    regiao: "Ceilândia Norte",
    bairro: "Ceilândia Norte",
    zonaEleitoral: "48",
    secao: "0025",
    observacoes: "Muito engajado, quer ajudar em eventos.",
    votouAntes: true,
    pretendVotar: true,
    grauApoio: 5,
    possuiFamiliares: true,
    estimativaVotos: 8,
    interesseVoluntario: true,
    aceitaWhatsapp: true,
    ultimoContato: "2025-06-15",
    liderId: "lider-1",
    status: "Confirmou Apoio",
    history: [
      { id: "h1", date: "2025-02-10T08:00:00.000Z", description: "Cadastro realizado via convite" },
      { id: "h2", date: "2025-02-12T10:30:00.000Z", description: "Recebeu mensagem de boas-vindas" },
      { id: "h3", date: "2025-03-01T14:00:00.000Z", description: "Confirmou apoio em reunião" },
    ],
    inviteOrigin: "CARL1234",
    createdAt: "2025-02-10T08:00:00.000Z",
  },
  {
    id: "ap-2",
    nome: "Ana Paula Ribeiro Costa",
    cpf: "222.222.222-22",
    telefone: "(61) 99261-0048",
    whatsapp: "(61) 99261-0048",
    email: "ana.paula@gmail.com",
    dataNascimento: "1990-07-22",
    endereco: "QNM 24 Conjunto 2 Casa 11",
    cep: "72120-242",
    regiao: "Taguatinga Norte",
    bairro: "Taguatinga Norte",
    zonaEleitoral: "35",
    secao: "0043",
    observacoes: "",
    votouAntes: false,
    pretendVotar: true,
    grauApoio: 4,
    possuiFamiliares: true,
    estimativaVotos: 5,
    interesseVoluntario: false,
    aceitaWhatsapp: true,
    ultimoContato: "2025-06-20",
    liderId: "lider-2",
    status: "Interessado",
    history: [
      { id: "h4", date: "2025-02-15T09:00:00.000Z", description: "Cadastro realizado via convite" },
      { id: "h5", date: "2025-02-18T11:00:00.000Z", description: "Demonstrou interesse em voluntariar" },
    ],
    inviteOrigin: "MARC5678",
    createdAt: "2025-02-15T09:00:00.000Z",
  },
  {
    id: "ap-3",
    nome: "Roberto Nunes Batista",
    cpf: "333.333.333-33",
    telefone: "(61) 97843-2157",
    whatsapp: "(61) 97843-2157",
    email: "roberto.nb@gmail.com",
    dataNascimento: "1978-11-05",
    endereco: "QR 305 Conjunto 3 Casa 8",
    cep: "72310-305",
    regiao: "Samambaia Sul",
    bairro: "Samambaia Sul",
    zonaEleitoral: "52",
    secao: "0017",
    observacoes: "Conhece muita gente na região.",
    votouAntes: true,
    pretendVotar: true,
    grauApoio: 5,
    possuiFamiliares: true,
    estimativaVotos: 15,
    interesseVoluntario: true,
    aceitaWhatsapp: true,
    ultimoContato: "2025-06-25",
    liderId: "lider-3",
    status: "Multiplicador",
    history: [
      { id: "h6", date: "2025-02-20T10:00:00.000Z", description: "Cadastro realizado via convite" },
      { id: "h7", date: "2025-03-05T15:00:00.000Z", description: "Indicou 5 novos apoiadores" },
    ],
    inviteOrigin: "JULI9012",
    createdAt: "2025-02-20T10:00:00.000Z",
  },
];

type Store = {
  coordinators: Coordinator[];
  leaders: Leader[];
  supporters: Supporter[];
};

function readStore(): Store {
  if (typeof window === "undefined") {
    return { coordinators: [], leaders: [], supporters: [] };
  }
  try {
    const raw = localStorage.getItem("vc_store");
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    coordinators: SEED_COORDINATORS,
    leaders: SEED_LEADERS,
    supporters: SEED_SUPPORTERS,
  };
}

function writeStore(store: Store) {
  if (typeof window === "undefined") return;
  localStorage.setItem("vc_store", JSON.stringify(store));
}

function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem("vc_store")) {
    writeStore({
      coordinators: SEED_COORDINATORS,
      leaders: SEED_LEADERS,
      supporters: SEED_SUPPORTERS,
    });
  }
}

// ── Coordinators ──────────────────────────────────────────────────────────────

export function getCoordinators(): Coordinator[] {
  ensureSeeded();
  return readStore().coordinators;
}

export function saveCoordinator(data: Omit<Coordinator, "id" | "createdAt">): Coordinator {
  const store = readStore();
  const c: Coordinator = { ...data, id: generateId(), createdAt: formatDate() };
  store.coordinators.push(c);
  writeStore(store);
  return c;
}

export function updateCoordinator(id: string, data: Partial<Coordinator>) {
  const store = readStore();
  store.coordinators = store.coordinators.map((c) => (c.id === id ? { ...c, ...data } : c));
  writeStore(store);
}

export function deleteCoordinator(id: string) {
  const store = readStore();
  store.coordinators = store.coordinators.filter((c) => c.id !== id);
  writeStore(store);
}

// ── Leaders ──────────────────────────────────────────────────────────────────

export function getLeaders(): Leader[] {
  ensureSeeded();
  return readStore().leaders;
}

export function saveLeader(data: Omit<Leader, "id" | "createdAt" | "inviteToken">): Leader {
  const store = readStore();
  let token = generateToken();
  while (store.leaders.some((l) => l.inviteToken === token)) token = generateToken();
  const l: Leader = { ...data, id: generateId(), inviteToken: token, createdAt: formatDate() };
  store.leaders.push(l);
  writeStore(store);
  return l;
}

export function updateLeader(id: string, data: Partial<Leader>) {
  const store = readStore();
  store.leaders = store.leaders.map((l) => (l.id === id ? { ...l, ...data } : l));
  writeStore(store);
}

export function deleteLeader(id: string) {
  const store = readStore();
  store.leaders = store.leaders.filter((l) => l.id !== id);
  writeStore(store);
}

export function getLeaderByToken(token: string): Leader | undefined {
  ensureSeeded();
  return readStore().leaders.find((l) => l.inviteToken === token);
}

// ── Supporters ────────────────────────────────────────────────────────────────

export function getSupporters(): Supporter[] {
  ensureSeeded();
  return readStore().supporters;
}

export function saveSupporter(data: Omit<Supporter, "id" | "createdAt" | "history">): Supporter {
  const store = readStore();
  const s: Supporter = {
    ...data,
    id: generateId(),
    createdAt: formatDate(),
    history: [{ id: generateId(), date: formatDate(), description: "Cadastro realizado" }],
  };
  store.supporters.push(s);
  writeStore(store);
  return s;
}

export function updateSupporter(id: string, data: Partial<Supporter>, historyNote?: string) {
  const store = readStore();
  store.supporters = store.supporters.map((s) => {
    if (s.id !== id) return s;
    const updated = { ...s, ...data };
    if (historyNote) {
      updated.history = [
        ...s.history,
        { id: generateId(), date: formatDate(), description: historyNote },
      ];
    }
    return updated;
  });
  writeStore(store);
}

export function deleteSupporter(id: string) {
  const store = readStore();
  store.supporters = store.supporters.filter((s) => s.id !== id);
  writeStore(store);
}

export function addSupporterHistory(supporterId: string, description: string) {
  const store = readStore();
  store.supporters = store.supporters.map((s) => {
    if (s.id !== supporterId) return s;
    return {
      ...s,
      history: [...s.history, { id: generateId(), date: formatDate(), description }],
    };
  });
  writeStore(store);
}

export { generateId };
