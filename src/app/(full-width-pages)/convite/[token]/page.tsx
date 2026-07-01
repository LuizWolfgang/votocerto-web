"use client";

import React, { useEffect, useState } from "react";
import {
  DF_REGIOES,
  Supporter,
  SupporterStatus,
  getLeaderByToken,
  saveSupporter,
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

function formatCEP(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-sm font-semibold text-gray-700">{children}</label>;
}

function Input(p: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...p}
      className={cn(
        "h-11 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20",
        p.className
      )}
    />
  );
}

function NSelect(p: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...p}
      className="h-11 w-full rounded-xl border border-gray-300 bg-white px-4 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
    />
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-base font-bold text-gray-800">{title}</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </div>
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
};

const EMPTY: FormState = {
  nome: "",
  cpf: "",
  telefone: "",
  whatsapp: "",
  email: "",
  dataNascimento: "",
  endereco: "",
  cep: "",
  regiao: "",
  bairro: "",
  zonaEleitoral: "",
  secao: "",
  observacoes: "",
  votouAntes: "",
  pretendVotar: "",
  grauApoio: 3,
  possuiFamiliares: "",
  estimativaVotos: 0,
  interesseVoluntario: false,
  aceitaWhatsapp: false,
};

function StarRating({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1 mt-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={cn("text-2xl transition-transform hover:scale-110", n <= value ? "text-amber-400" : "text-gray-300")}
        >
          ★
        </button>
      ))}
      <span className="ml-2 text-sm text-gray-500">
        {value === 1 ? "Pouco apoio" : value === 2 ? "Apoio leve" : value === 3 ? "Neutro" : value === 4 ? "Bom apoio" : "Total apoio"}
      </span>
    </div>
  );
}

export default function ConvitePage({ params }: { params: { token: string } }) {
  const token = params.token?.toUpperCase();
  const [leader, setLeader] = useState<{ id: string; nome: string; regiao: string; inviteToken: string } | null | undefined>(undefined);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    getLeaderByToken(token).then((l) => setLeader(l));
  }, [token]);

  const setF = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nome.trim()) e.nome = "Informe seu nome completo.";
    if (!form.telefone.trim()) e.telefone = "Informe o telefone.";
    if (!form.regiao) e.regiao = "Selecione a região administrativa.";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSaving(true);

    const data: Omit<Supporter, "id" | "createdAt" | "history"> = {
      nome: form.nome.trim(),
      cpf: form.cpf,
      telefone: form.telefone,
      whatsapp: form.whatsapp,
      email: form.email,
      dataNascimento: form.dataNascimento,
      endereco: form.endereco,
      cep: form.cep,
      regiao: form.regiao,
      bairro: form.bairro,
      zonaEleitoral: form.zonaEleitoral,
      secao: form.secao,
      observacoes: form.observacoes,
      votouAntes: form.votouAntes === "sim" ? true : form.votouAntes === "nao" ? false : null,
      pretendVotar: form.pretendVotar === "sim" ? true : form.pretendVotar === "nao" ? false : null,
      grauApoio: form.grauApoio,
      possuiFamiliares: form.possuiFamiliares === "sim" ? true : form.possuiFamiliares === "nao" ? false : null,
      estimativaVotos: form.estimativaVotos,
      interesseVoluntario: form.interesseVoluntario,
      aceitaWhatsapp: form.aceitaWhatsapp,
      ultimoContato: new Date().toISOString().slice(0, 10),
      liderId: leader!.id,
      status: "Novo Cadastro" as SupporterStatus,
      inviteOrigin: token,
      liderNome: leader!.nome,
    };

    try {
      await saveSupporter(data);
      setSubmitted(true);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao cadastrar");
    } finally {
      setSaving(false);
    }
  };

  if (leader === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-gray-500 text-sm">Carregando...</div>
      </div>
    );
  }

  if (leader === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm rounded-2xl border border-red-200 bg-white p-8 shadow-sm text-center">
          <div className="mb-4 text-5xl">🔗</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Link inválido</h2>
          <p className="text-sm text-gray-500">Este link de convite não existe ou foi desativado.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-green-50 to-white p-4">
        <div className="w-full max-w-sm rounded-2xl border border-green-200 bg-white p-8 shadow-sm text-center">
          <div className="mb-4 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <svg className="h-8 w-8 text-green-600" viewBox="0 0 24 24" fill="none">
                <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Cadastro realizado!</h2>
          <p className="text-sm text-gray-600 mb-1">
            Obrigado, <strong>{form.nome.split(" ")[0]}</strong>!
          </p>
          <p className="text-sm text-gray-500">
            Você está vinculado ao líder <strong>{leader.nome}</strong> na região <strong>{leader.regiao}</strong>.
          </p>
          <div className="mt-6 rounded-xl bg-green-50 border border-green-100 px-4 py-3 text-xs text-green-700">
            A equipe da campanha entrará em contato em breve. Juntos faremos a diferença!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {/* Hero */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 px-4 py-10 text-center text-white">
        <div className="mb-1 text-sm font-semibold tracking-widest opacity-80">CAMPANHA 2026</div>
        <h1 className="text-3xl font-extrabold">Voto Certo</h1>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.6" /></svg>
          Convite de <strong className="ml-1">{leader.nome}</strong>
        </div>
        <div className="mt-2 text-sm opacity-75">Região: {leader.regiao}</div>
      </div>

      <div className="mx-auto max-w-2xl px-4 pt-6 space-y-4">
        <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          Preencha o formulário abaixo para participar da campanha. Seu cadastro será vinculado automaticamente ao líder <strong>{leader.nome}</strong>.
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Section title="Dados Pessoais">
            <div className="sm:col-span-2">
              <Label>Nome completo *</Label>
              <Input value={form.nome} onChange={(e) => setF("nome", e.target.value)} placeholder="Seu nome completo" />
              {errors.nome && <p className="mt-1 text-xs text-red-600">{errors.nome}</p>}
            </div>
            <div>
              <Label>CPF (opcional)</Label>
              <Input value={form.cpf} onChange={(e) => setF("cpf", formatCPF(e.target.value))} placeholder="000.000.000-00" maxLength={14} inputMode="numeric" />
            </div>
            <div>
              <Label>Data de nascimento</Label>
              <Input type="date" value={form.dataNascimento} onChange={(e) => setF("dataNascimento", e.target.value)} />
            </div>
            <div>
              <Label>Telefone *</Label>
              <Input value={form.telefone} onChange={(e) => setF("telefone", formatPhone(e.target.value))} placeholder="(61) 90000-0000" maxLength={15} inputMode="numeric" />
              {errors.telefone && <p className="mt-1 text-xs text-red-600">{errors.telefone}</p>}
            </div>
            <div>
              <Label>WhatsApp</Label>
              <Input value={form.whatsapp} onChange={(e) => setF("whatsapp", formatPhone(e.target.value))} placeholder="(61) 90000-0000" maxLength={15} inputMode="numeric" />
            </div>
            <div className="sm:col-span-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setF("email", e.target.value)} placeholder="seu@email.com" />
            </div>
          </Section>

          <Section title="Localização">
            <div>
              <Label>CEP</Label>
              <Input value={form.cep} onChange={(e) => setF("cep", formatCEP(e.target.value))} placeholder="00000-000" maxLength={9} inputMode="numeric" />
            </div>
            <div>
              <Label>Região Administrativa *</Label>
              <NSelect value={form.regiao} onChange={(e) => setF("regiao", e.target.value)}>
                <option value="">Selecione a região...</option>
                {DF_REGIOES.map((r) => <option key={r} value={r}>{r}</option>)}
              </NSelect>
              {errors.regiao && <p className="mt-1 text-xs text-red-600">{errors.regiao}</p>}
            </div>
            <div className="sm:col-span-2">
              <Label>Endereço</Label>
              <Input value={form.endereco} onChange={(e) => setF("endereco", e.target.value)} placeholder="Rua, quadra, número, lote..." />
            </div>
            <div>
              <Label>Bairro</Label>
              <Input value={form.bairro} onChange={(e) => setF("bairro", e.target.value)} placeholder="Seu bairro" />
            </div>
            <div>
              <Label>Zona Eleitoral (opcional)</Label>
              <Input value={form.zonaEleitoral} onChange={(e) => setF("zonaEleitoral", e.target.value)} placeholder="Ex: 48" inputMode="numeric" />
            </div>
            <div>
              <Label>Seção (opcional)</Label>
              <Input value={form.secao} onChange={(e) => setF("secao", e.target.value)} placeholder="Ex: 0025" inputMode="numeric" />
            </div>
          </Section>

          <Section title="Informações Políticas">
            <div>
              <Label>Já votou no candidato anteriormente?</Label>
              <NSelect value={form.votouAntes} onChange={(e) => setF("votouAntes", e.target.value as FormState["votouAntes"])}>
                <option value="">Prefiro não informar</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </NSelect>
            </div>
            <div>
              <Label>Pretende votar nesta eleição?</Label>
              <NSelect value={form.pretendVotar} onChange={(e) => setF("pretendVotar", e.target.value as FormState["pretendVotar"])}>
                <option value="">Prefiro não informar</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </NSelect>
            </div>
            <div>
              <Label>Possui familiares eleitores?</Label>
              <NSelect value={form.possuiFamiliares} onChange={(e) => setF("possuiFamiliares", e.target.value as FormState["possuiFamiliares"])}>
                <option value="">Prefiro não informar</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
              </NSelect>
            </div>
            <div>
              <Label>Votos que pode influenciar (estimativa)</Label>
              <Input type="number" min={0} value={form.estimativaVotos} onChange={(e) => setF("estimativaVotos", Number(e.target.value))} placeholder="0" inputMode="numeric" />
            </div>
            <div className="sm:col-span-2">
              <Label>Grau de apoio</Label>
              <StarRating value={form.grauApoio} onChange={(n) => setF("grauApoio", n)} />
            </div>
            <div className="sm:col-span-2 flex flex-col gap-3">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 hover:bg-gray-100">
                <input type="checkbox" checked={form.interesseVoluntario} onChange={(e) => setF("interesseVoluntario", e.target.checked)} className="h-4 w-4 rounded accent-green-600" />
                <span className="text-sm text-gray-700">Tenho interesse em ser voluntário da campanha</span>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 hover:bg-gray-100">
                <input type="checkbox" checked={form.aceitaWhatsapp} onChange={(e) => setF("aceitaWhatsapp", e.target.checked)} className="h-4 w-4 rounded accent-green-600" />
                <span className="text-sm text-gray-700">Aceito receber mensagens via WhatsApp sobre a campanha</span>
              </label>
            </div>
          </Section>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <Label>Observações (opcional)</Label>
            <textarea
              value={form.observacoes}
              onChange={(e) => setF("observacoes", e.target.value)}
              placeholder="Alguma informação adicional que queira compartilhar..."
              rows={3}
              className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20 resize-none"
            />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs text-gray-500 text-center">
            Ao enviar, você concorda com o uso das informações para fins eleitorais da campanha. Seus dados são protegidos e não serão compartilhados.
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-green-600 py-4 text-base font-bold text-white shadow-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-500/30 disabled:opacity-60 transition"
          >
            {saving ? "Enviando..." : "Quero apoiar! Enviar cadastro"}
          </button>
        </form>
      </div>
    </div>
  );
}
