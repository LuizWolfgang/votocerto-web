"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import NextLink from "next/link";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { ChevronLeft as ChevronLeftIcon } from "lucide-react";

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

/** ======= TELEFONE (BR) - SOMENTE DÍGITOS, LIMITE 11, COM MÁSCARA ======= */
function onlyDigits(v: string) {
  return v.replace(/\D/g, "");
}
function formatBRPhone(v: string) {
  const d = onlyDigits(v).slice(0, 11); // (DD) 9XXXX-XXXX
  const ddd = d.slice(0, 2);
  const n1 = d.slice(2, 7);
  const n2 = d.slice(7, 11);

  if (!d) return "";
  if (d.length <= 2) return `(${ddd}`;
  if (d.length <= 7) return `(${ddd}) ${d.slice(2)}`;
  return `(${ddd}) ${n1}-${n2}`;
}
/** ====================================================================== */

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="text-xs font-semibold text-gray-600 dark:text-white/70">{label}</div>
        {hint ? <div className="text-xs text-gray-500 dark:text-white/50">{hint}</div> : null}
      </div>
      {children}
    </div>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        // padrão (sem branco estourado no dark)
        "h-11 w-full rounded-xl border px-4 text-sm shadow-theme-xs outline-none transition",
        "border-gray-200 bg-white text-gray-800",
        "focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20",
        // dark padrão “glass”
        "dark:border-white/10 dark:bg-white/[0.03] dark:text-white/90 dark:placeholder:text-white/40",
        "dark:focus:border-amber-400/60 dark:focus:ring-amber-500/20",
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
  variant?: "primary" | "secondary" | "danger";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60";

  const styles =
    variant === "primary"
      ? "bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-500/30"
      : variant === "danger"
      ? "bg-error-500 text-white hover:opacity-95 focus:ring-error-500/30"
      : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-500/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/[0.06]";

  return (
    <button {...props} className={clsx(base, styles, className)} type={props.type ?? "button"}>
      {children}
    </button>
  );
}

function PasswordInput({
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={show ? "text" : "password"}
        placeholder={placeholder ?? "••••••••"}
        autoComplete={autoComplete}
        className="pr-12"
      />

      {/* botão olho (sem branco no dark) */}
      <button
        type="button"
        onClick={() => setShow((p) => !p)}
        className={clsx(
          "absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-xl border shadow-theme-xs transition",
          "border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
          "dark:border-white/10 dark:bg-white/[0.03] dark:text-white/80 dark:hover:bg-white/[0.06]"
        )}
        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
        title={show ? "Ocultar senha" : "Mostrar senha"}
      >
        {show ? (
          // eye-off
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
            <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M10.6 10.6a2.5 2.5 0 0 0 3.54 3.54"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M9.9 5.2A10.4 10.4 0 0 1 12 5c6 0 9.8 7 9.8 7a18 18 0 0 1-4.2 5.3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M6.5 6.5C3.2 8.7 2.2 12 2.2 12s3.8 7 9.8 7c1.3 0 2.5-.2 3.5-.6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          // eye
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
            <path
              d="M2.2 12s3.8-7 9.8-7 9.8 7 9.8 7-3.8 7-9.8 7-9.8-7-9.8-7Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}

type Toast = { type: "ok" | "err"; msg: string } | null;

export default function AccountSettingsPage() {
  // ===== Dados (exemplo) =====
  const [account, setAccount] = useState({
    name: "Luiz",
    email: "luiz@gmail.com",
    phone: "",
  });

  const [security, setSecurity] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  // Preferência local (integre com seu ThemeContext depois)
  const [themePref, setThemePref] = useState<"system" | "light" | "dark">("system");

  const [toast, setToast] = useState<Toast>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [toast]);

  const canSaveAccount = useMemo(() => {
    const nameOk = account.name.trim().length >= 2;
    const emailOk = account.email.trim().includes("@");
    const digits = onlyDigits(account.phone);
    const phoneOk = !account.phone.trim() || digits.length === 11;
    return nameOk && emailOk && phoneOk;
  }, [account]);

  function saveAccount() {
    const name = account.name.trim();
    const email = account.email.trim();
    const digits = onlyDigits(account.phone);

    if (!name) return setToast({ type: "err", msg: "Informe seu nome." });
    if (!email || !email.includes("@")) return setToast({ type: "err", msg: "Informe um e-mail válido." });
    if (account.phone.trim() && digits.length !== 11)
      return setToast({ type: "err", msg: "Telefone inválido. Use DDD + 9 dígitos (11 no total)." });

    setToast({ type: "ok", msg: "Configurações da conta salvas." });
  }

  function savePassword() {
    if (!security.current.trim()) return setToast({ type: "err", msg: "Informe a senha atual." });
    if (security.next.length < 6) return setToast({ type: "err", msg: "A nova senha deve ter pelo menos 6 caracteres." });
    if (security.next !== security.confirm) return setToast({ type: "err", msg: "A confirmação não confere." });

    setSecurity({ current: "", next: "", confirm: "" });
    setToast({ type: "ok", msg: "Senha alterada." });
  }

  function savePreferences() {
    setToast({
      type: "ok",
      msg: `Preferência de tema salva: ${
        themePref === "system" ? "Seguir sistema" : themePref === "dark" ? "Escuro" : "Claro"
      }.`,
    });
  }

  function restoreAccount() {
    setAccount({ name: "Luiz", email: "luiz@gmail.com", phone: "" });
    setToast({ type: "ok", msg: "Dados restaurados." });
  }

  function logout() {
    setToast({ type: "ok", msg: "Sessão encerrada." });
    // aqui você pode integrar com seu auth (ex: signOut(), limpar tokens, router.push("/login"), etc.)
  }

  return (
    <div className="space-y-6">
      {/* Voltar ao painel (topo à esquerda) */}
      <div className="mb-2 mt-4 w-full">
        <NextLink
          href="/"
          className="flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon size={16} />
          Voltar ao painel
        </NextLink>
      </div>

      <PageBreadcrumb pageTitle="Configurações" />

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

      {/* Grid principal */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Dados da conta */}
        <div className="xl:col-span-7 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">Dados da conta</div>
          <div className="mb-5 text-sm text-gray-500 dark:text-white/60">Atualize nome, e-mail e telefone.</div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Nome">
              <Input
                value={account.name}
                onChange={(e) => setAccount((p) => ({ ...p, name: e.target.value }))}
                placeholder="Seu nome"
              />
            </Field>

            <Field label="E-mail">
              <Input
                value={account.email}
                onChange={(e) => setAccount((p) => ({ ...p, email: e.target.value }))}
                placeholder="seuemail@dominio.com"
                inputMode="email"
              />
            </Field>

           <div className="md:col-span-2">
  <Field label="Telefone" hint="opcional (DDD + 9 dígitos)">
    <Input
      value={account.phone}
      onChange={(e) =>
        setAccount((p) => ({
          ...p,
          phone: formatBRPhone(e.target.value),
        }))
      }
      placeholder="(00) 90000-0000"
      inputMode="numeric"
      maxLength={15}
      className="bg-white/[0.03] border-white/10 text-white/90 placeholder:text-white/40"
    />
  </Field>
</div>
          </div>

          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={restoreAccount}>
              Restaurar
            </Button>
            <Button onClick={saveAccount} disabled={!canSaveAccount}>
              Salvar alterações
            </Button>
          </div>
        </div>

        {/* Preferências + Segurança */}
        <div className="xl:col-span-5 space-y-4">
         

          {/* Segurança */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">Segurança</div>
            <div className="mb-5 text-sm text-gray-500 dark:text-white/60">Troque sua senha quando necessário.</div>

            <div className="space-y-4">
              <Field label="Senha atual">
                <PasswordInput
                  value={security.current}
                  onChange={(v) => setSecurity((p) => ({ ...p, current: v }))}
                  autoComplete="current-password"
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Nova senha" hint="mín. 6 caracteres">
                  <PasswordInput
                    value={security.next}
                    onChange={(v) => setSecurity((p) => ({ ...p, next: v }))}
                    autoComplete="new-password"
                  />
                </Field>

                <Field label="Confirmar nova senha">
                  <PasswordInput
                    value={security.confirm}
                    onChange={(v) => setSecurity((p) => ({ ...p, confirm: v }))}
                    autoComplete="new-password"
                  />
                </Field>
              </div>

              <div className="flex justify-end">
                <Button onClick={savePassword}>Salvar nova senha</Button>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-600 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/70">
                Dica: use senhas fortes e não reutilize em outros aplicativos.
              </div>
            </div>
          </div>

          {/* Conta */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-1 text-base font-semibold text-gray-800 dark:text-white/90">Conta</div>
            <div className="mb-5 text-sm text-gray-500 dark:text-white/60">Ações administrativas.</div>

            <Button variant="danger" className="w-full" onClick={logout}>
              Encerrar sessão
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}