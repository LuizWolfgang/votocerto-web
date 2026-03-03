"use client";

import React, { useMemo, useState } from "react";
import NextLink from "next/link";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { ChevronLeft as ChevronLeftIcon } from "lucide-react";

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition",
        "focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20",
        "dark:border-gray-800 dark:bg-gray-900 dark:text-white/90",
        props.className
      )}
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={clsx(
        "w-full rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-800 shadow-theme-xs outline-none transition",
        "focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20",
        "dark:border-gray-800 dark:bg-gray-900 dark:text-white/90",
        props.className
      )}
    />
  );
}

function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4";
  const styles =
    variant === "primary"
      ? "bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-500/30"
      : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white/80 dark:hover:bg-white/[0.06]";
  return (
    <button
      {...props}
      className={clsx(base, styles, className)}
      type={props.type ?? "button"}
    >
      {children}
    </button>
  );
}

type Toast = { type: "ok" | "err"; msg: string } | null;

type Ticket = {
  id: string;
  createdAt: string;
  subject: string;
  status: "Aberto" | "Em análise" | "Resolvido";
  lastUpdate: string;
};

function nowBR() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function badge(status: Ticket["status"]) {
  const map: Record<Ticket["status"], string> = {
    Aberto: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    "Em análise": "border-blue-500/30 bg-blue-500/10 text-blue-300",
    Resolvido: "border-success-500/30 bg-success-500/10 text-success-300",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        map[status]
      )}
    >
      {status}
    </span>
  );
}

export default function SupportPage() {
  const [toast, setToast] = useState<Toast>(null);

  // mock tickets
  const [tickets, setTickets] = useState<Ticket[]>([
    {
      id: "TCK-1024",
      createdAt: "27/02/2026 10:12",
      subject: "Erro ao aprovar mensagem no painel",
      status: "Em análise",
      lastUpdate: "27/02/2026 11:00",
    },
    {
      id: "TCK-1019",
      createdAt: "25/02/2026 18:40",
      subject: "Não consigo alterar minha foto de perfil",
      status: "Resolvido",
      lastUpdate: "26/02/2026 09:15",
    },
  ]);

  // form
  const [form, setForm] = useState({
    subject: "",
    category: "Conta e acesso",
    priority: "Normal",
    message: "",
    email: "luiz@gmail.com",
  });

  const canSubmit = useMemo(() => {
    return (
      form.subject.trim().length >= 4 &&
      form.message.trim().length >= 10 &&
      form.email.trim().includes("@")
    );
  }, [form]);

  function submitTicket() {
    if (!canSubmit) {
      setToast({
        type: "err",
        msg: "Preencha assunto, e-mail e uma descrição (mín. 10 caracteres).",
      });
      return;
    }

    const id = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;
    const createdAt = nowBR();

    setTickets((prev) => [
      {
        id,
        createdAt,
        subject: form.subject.trim(),
        status: "Aberto",
        lastUpdate: createdAt,
      },
      ...prev,
    ]);

    setForm((p) => ({
      ...p,
      subject: "",
      message: "",
      priority: "Normal",
      category: p.category,
      email: p.email,
    }));

    setToast({ type: "ok", msg: `Chamado criado com sucesso: ${id} (mock).` });
  }

  return (
    <div className="space-y-6">
        <NextLink
          href="/"
          className="mt-4 inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className=" h-4 w-4" />
          Voltar ao painel
        </NextLink>
      <PageBreadcrumb pageTitle="Suporte" />

      {/* Voltar ao painel (topo à esquerda) */}
      <div className="w-full">
      </div>

      {/* Toast */}
      {toast ? (
        <div
          className={clsx(
            "rounded-2xl border px-4 py-3 text-sm",
            toast.type === "ok"
              ? "border-success-500/30 bg-success-500/10 text-success-300"
              : "border-error-500/30 bg-error-500/10 text-error-300"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>{toast.msg}</div>
            <button
              onClick={() => setToast(null)}
              className="rounded-lg px-2 py-1 text-xs font-semibold opacity-90 hover:opacity-100"
              type="button"
            >
              Fechar
            </button>
          </div>
        </div>
      ) : null}

      {/* Header */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xl font-semibold text-gray-800 dark:text-white/90">
              Central de Suporte
            </div>
            <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
              Abra chamados, acompanhe respostas e encontre ajuda rápida.
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="secondary"
              onClick={() =>
                setToast({
                  type: "ok",
                  msg: "Canal WhatsApp/Email (mock) — conecte no backend depois.",
                })
              }
            >
              Contato rápido
            </Button>
            <Button onClick={() => document.getElementById("novo-chamado")?.scrollIntoView({ behavior: "smooth" })}>
              Novo chamado
            </Button>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Esquerda: FAQ + Atalhos */}
        <div className="xl:col-span-5 space-y-4">
          {/* FAQ */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">
              Ajuda rápida
            </div>
            <div className="mb-5 text-sm text-gray-500 dark:text-white/60">
              Respostas para dúvidas comuns.
            </div>

            <div className="space-y-3">
              {[
                {
                  q: "Não consigo fazer login",
                  a: "Confira e-mail/senha, tente redefinir a senha e verifique se sua conta está ativa.",
                },
                {
                  q: "Meu QR não valida no check-in",
                  a: "Gere um novo QR (expiração curta) e confirme se o evento selecionado está correto.",
                },
                {
                  q: "Não aparece minha foto de perfil",
                  a: "Envie uma imagem JPG/PNG/WebP até 3MB e salve as alterações. Se persistir, abra um chamado.",
                },
              ].map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="text-sm font-semibold text-gray-800 dark:text-white/90">
                    {item.q}
                  </div>
                  <div className="mt-1 text-xs text-gray-600 dark:text-white/70">
                    {item.a}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Atalhos */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">
              Atalhos
            </div>
            <div className="mb-5 text-sm text-gray-500 dark:text-white/60">
              Acesse páginas importantes rapidamente.
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <NextLink
                href="/profile"
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm font-semibold text-gray-800 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90 dark:hover:bg-white/[0.06]"
              >
                Editar perfil →
              </NextLink>

              <NextLink
                href="/account-settings"
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm font-semibold text-gray-800 hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90 dark:hover:bg-white/[0.06]"
              >
                Configurações de conta →
              </NextLink>
            </div>
          </div>
        </div>

        {/* Direita: Lista de tickets + Novo ticket */}
        <div className="xl:col-span-7 space-y-4">
          {/* Tickets */}
          <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
              <div className="text-base font-semibold text-gray-800 dark:text-white/90">
                Meus chamados
              </div>
              <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
                Acompanhe o status dos seus pedidos (mock).
              </div>
            </div>

            {/* Desktop table */}
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-200 text-left text-gray-500 dark:border-gray-800 dark:text-white/60">
                    <tr>
                      <th className="p-4">ID</th>
                      <th>Assunto</th>
                      <th>Criado</th>
                      <th>Atualizado</th>
                      <th className="pr-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((t) => (
                      <tr
                        key={t.id}
                        className="border-b border-gray-200 dark:border-gray-800"
                      >
                        <td className="p-4 whitespace-nowrap font-semibold text-gray-800 dark:text-white/90">
                          {t.id}
                        </td>
                        <td className="text-gray-700 dark:text-white/80">
                          {t.subject}
                        </td>
                        <td className="whitespace-nowrap text-gray-600 dark:text-white/70">
                          {t.createdAt}
                        </td>
                        <td className="whitespace-nowrap text-gray-600 dark:text-white/70">
                          {t.lastUpdate}
                        </td>
                        <td className="pr-4 text-right">{badge(t.status)}</td>
                      </tr>
                    ))}

                    {!tickets.length ? (
                      <tr>
                        <td
                          className="p-6 text-center text-gray-500 dark:text-white/60"
                          colSpan={5}
                        >
                          Você ainda não abriu nenhum chamado.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden p-4 space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-800 dark:text-white/90">
                        {t.id}
                      </div>
                      <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                        {t.createdAt}
                      </div>
                    </div>
                    <div className="shrink-0">{badge(t.status)}</div>
                  </div>

                  <div className="mt-3 text-sm text-gray-700 dark:text-white/80">
                    {t.subject}
                  </div>

                  <div className="mt-2 text-xs text-gray-500 dark:text-white/60">
                    Atualizado: {t.lastUpdate}
                  </div>
                </div>
              ))}

              {!tickets.length ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/60">
                  Você ainda não abriu nenhum chamado.
                </div>
              ) : null}
            </div>
          </div>

          {/* Novo chamado */}
          <div
            id="novo-chamado"
            className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">
              Abrir novo chamado
            </div>
            <div className="mb-5 text-sm text-gray-500 dark:text-white/60">
              Descreva o problema com detalhes para agilizar.
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-white/70">
                  Assunto
                </div>
                <Input
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="Ex: Não consigo aprovar uma mensagem"
                />
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-white/70">
                  Categoria
                </div>
                <select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
                >
                  <option>Conta e acesso</option>
                  <option>Mensagens</option>
                  <option>Check-in</option>
                  <option>Relatórios</option>
                  <option>Outro</option>
                </select>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-white/70">
                  Prioridade
                </div>
                <select
                  value={form.priority}
                  onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                  className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
                >
                  <option>Baixa</option>
                  <option>Normal</option>
                  <option>Alta</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-white/70">
                  E-mail para retorno
                </div>
                <Input
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="seuemail@dominio.com"
                  inputMode="email"
                />
              </div>

              <div className="md:col-span-2">
                <div className="mb-2 text-xs font-semibold text-gray-600 dark:text-white/70">
                  Descrição
                </div>
                <Textarea
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  rows={6}
                  placeholder="Explique o que aconteceu, quando, e se aparece algum erro..."
                />
                <div className="mt-2 text-xs text-gray-500 dark:text-white/60">
                  Dica: inclua o caminho da página e a ação que você estava fazendo.
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    subject: "",
                    message: "",
                    priority: "Normal",
                  }))
                }
              >
                Limpar
              </Button>
              <Button
                onClick={submitTicket}
                disabled={!canSubmit}
                className={!canSubmit ? "opacity-60" : ""}
              >
                Enviar chamado
              </Button>
            </div>

            <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-white/70">
              <b>Mock:</b> aqui você enviaria para o backend (ex: POST /tickets) e listaria
              os chamados do usuário logado.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}