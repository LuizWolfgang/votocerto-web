"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { ChevronLeft as ChevronLeftIcon, Link } from "lucide-react";

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  const i = parts.map((p) => p[0]?.toUpperCase()).join("");
  return i || "U";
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
        <div className="text-xs font-semibold text-gray-600 dark:text-white/70">
          {label}
        </div>
        {hint ? (
          <div className="text-xs text-gray-500 dark:text-white/50">{hint}</div>
        ) : null}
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
        "h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition",
        "focus:border-amber-400 focus:ring-4 focus:ring-amber-500/20",
        "dark:border-gray-800 dark:bg-gray-900 dark:text-white/90",
        props.className
      )}
    />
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
      <button
        type="button"
        onClick={() => setShow((p) => !p)}
        className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-white/80 dark:hover:bg-white/[0.06]"
        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
        title={show ? "Ocultar senha" : "Mostrar senha"}
      >
        {show ? (
          // eye-off
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 3l18 18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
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

function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4";
  const styles =
    variant === "primary"
      ? "bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-500/30"
      : variant === "danger"
      ? "bg-error-500 text-white hover:opacity-95 focus:ring-error-500/30"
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

function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[99999]">
      <button
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Fechar"
        type="button"
      />
      <div className="absolute inset-0 flex items-end justify-center p-2 sm:items-center sm:p-4">
        <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl ring-1 ring-black/5 dark:border-gray-800/80 dark:bg-gray-900 dark:ring-white/10">
          <div className="flex items-start justify-between gap-3 border-b border-gray-200/70 px-6 py-4 dark:border-gray-800">
            <div className="min-w-0">
              <div className="text-base font-semibold text-gray-900 dark:text-white/90">
                {title}
              </div>
              {subtitle ? (
                <div className="mt-1 text-sm text-gray-500 dark:text-white/60">
                  {subtitle}
                </div>
              ) : null}
            </div>
            <button
              onClick={onClose}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-white/80 dark:hover:bg-white/[0.06]"
              type="button"
            >
              ✕
            </button>
          </div>

          <div className="px-6 py-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

type Profile = {
  name: string;
  roleLabel: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
};

export default function ProfilePage() {
  // mock (substitua depois por dados reais)
  const [profile, setProfile] = useState<Profile>({
    name: "Luiz",
    roleLabel: "Administrador da campanha",
    email: "luiz@gmail.com",
    phone: "",
    avatarUrl: "",
  });

  // Preview de imagem (upload local)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Modais
  const [openEdit, setOpenEdit] = useState(false);
  const [openPass, setOpenPass] = useState(false);

  // Form edição
  const [editForm, setEditForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? "",
  });

  // Form senha
  const [passForm, setPassForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  // Alertas
  const [toast, setToast] = useState<null | { type: "ok" | "err"; msg: string }>(
    null
  );

  const avatarInitials = useMemo(() => initials(profile.name), [profile.name]);

  function openEditModal() {
    setEditForm({
      name: profile.name,
      email: profile.email,
      phone: profile.phone ?? "",
    });
    setOpenEdit(true);
  }

  function onPickAvatar() {
    fileRef.current?.click();
  }

  function onAvatarFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setToast({ type: "err", msg: "Envie um arquivo de imagem (PNG/JPG/WebP)." });
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setToast({ type: "err", msg: "Imagem muito grande. Máx: 3MB." });
      return;
    }

    const url = URL.createObjectURL(file);
    setAvatarPreview(url);

    setToast({
      type: "ok",
      msg: "Foto selecionada. Clique em “Salvar alterações” para aplicar.",
    });
  }

  function saveProfile() {
    const name = editForm.name.trim();
    const email = editForm.email.trim();
    const phone = editForm.phone.trim();

    if (!name) return setToast({ type: "err", msg: "Informe seu nome." });
    if (!email || !email.includes("@"))
      return setToast({ type: "err", msg: "Informe um e-mail válido." });

    const digits = onlyDigits(phone);
    if (phone && digits.length !== 11) {
      return setToast({
        type: "err",
        msg: "Informe um telefone válido com DDD (11 dígitos).",
      });
    }

    setProfile((p) => ({
      ...p,
      name,
      email,
      phone,
      avatarUrl: avatarPreview ?? p.avatarUrl,
    }));

    setOpenEdit(false);
    setToast({ type: "ok", msg: "Perfil atualizado (mock)." });
  }

  function savePassword() {
    if (!passForm.current.trim())
      return setToast({ type: "err", msg: "Informe a senha atual." });
    if (passForm.next.length < 6)
      return setToast({
        type: "err",
        msg: "A nova senha deve ter pelo menos 6 caracteres.",
      });
    if (passForm.next !== passForm.confirm)
      return setToast({ type: "err", msg: "A confirmação não confere." });

    setOpenPass(false);
    setPassForm({ current: "", next: "", confirm: "" });
    setToast({ type: "ok", msg: "Senha alterada (mock)." });
  }

  return (
    <div className="space-y-6">

      {/* ✅ Voltar ao painel (fica no topo à esquerda, igual seu login) */}
      <div className="w-full mb-2 mt-4">
        <NextLink href="/" className="flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
          <ChevronLeftIcon size={16} />
        Voltar ao painel
        </NextLink>
      </div>
      <PageBreadcrumb pageTitle = "Perfil" />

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

      {/* Card principal */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="relative">
              <div className="relative h-16 w-16 overflow-hidden rounded-full border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
                {profile.avatarUrl || avatarPreview ? (
                  <Image
                    src={(profile.avatarUrl || avatarPreview) as string}
                    alt="Foto de perfil"
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-bold text-gray-700 dark:text-white/80">
                    {avatarInitials}
                  </div>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onAvatarFile}
              />

              <button
                onClick={onPickAvatar}
                className="absolute -bottom-2 -right-2 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:text-white/80 dark:hover:bg-white/[0.06]"
                type="button"
              >
                Trocar
              </button>
            </div>

            {/* Nome / Cargo */}
            <div>
              <div className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {profile.name}
              </div>
              <div className="text-sm text-gray-500 dark:text-white/60">
                {profile.roleLabel}
              </div>
            </div>
          </div>

          {/* Ações */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={() => setOpenPass(true)}>
              Alterar senha
            </Button>
            <Button onClick={openEditModal}>Editar perfil</Button>
          </div>
        </div>
      </div>

      {/* Infos */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-4 text-sm font-semibold text-gray-800 dark:text-white/90">
            Informações
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="text-gray-500 dark:text-white/60">E-mail</div>
              <div className="font-semibold text-gray-800 dark:text-white/90">
                {profile.email}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="text-gray-500 dark:text-white/60">Telefone</div>
              <div className="font-semibold text-gray-800 dark:text-white/90">
                {profile.phone?.trim() ? profile.phone : "—"}
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={openEditModal}
                className="text-sm font-semibold text-amber-400 hover:underline"
                type="button"
              >
                Atualizar dados →
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-4 text-sm font-semibold text-gray-800 dark:text-white/90">
            Segurança
          </div>

          <div className="space-y-3 text-sm text-gray-600 dark:text-white/70">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="font-semibold text-gray-800 dark:text-white/90">
                Recomendações
              </div>
              <ul className="mt-2 list-disc pl-5 text-xs text-gray-500 dark:text-white/60">
                <li>Use uma senha forte (6+ caracteres).</li>
                <li>Evite reutilizar senha de outros apps.</li>
                <li>Troque sua senha periodicamente.</li>
              </ul>
            </div>

            <Button
              variant="secondary"
              onClick={() => setOpenPass(true)}
              className="w-full"
            >
              Trocar senha
            </Button>
          </div>
        </div>
      </div>

      {/* MODAL: Editar Perfil */}
      <Modal
        open={openEdit}
        title="Editar perfil"
        subtitle="Atualize seus dados e a foto."
        onClose={() => setOpenEdit(false)}
      >
        <div className="space-y-4">
          <Field label="Nome">
            <Input
              value={editForm.name}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, name: e.target.value }))
              }
              placeholder="Seu nome"
            />
          </Field>

          <Field label="E-mail">
            <Input
              value={editForm.email}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, email: e.target.value }))
              }
              placeholder="seuemail@dominio.com"
              inputMode="email"
            />
          </Field>

          <Field label="Telefone" hint="opcional (DDD + 9 dígitos)">
            <Input
              value={editForm.phone}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, phone: formatBRPhone(e.target.value) }))
              }
              placeholder="(00) 90000-0000"
              inputMode="numeric"
              maxLength={15}
            />
          </Field>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setOpenEdit(false)}>
              Cancelar
            </Button>
            <Button onClick={saveProfile}>Salvar alterações</Button>
          </div>
        </div>
      </Modal>

      {/* MODAL: Alterar senha */}
      <Modal
        open={openPass}
        title="Alterar senha"
        subtitle="Defina uma nova senha para sua conta."
        onClose={() => setOpenPass(false)}
      >
        <div className="space-y-4">
          <Field label="Senha atual">
            <PasswordInput
              value={passForm.current}
              onChange={(v) => setPassForm((p) => ({ ...p, current: v }))}
              autoComplete="current-password"
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Nova senha" hint="mín. 6 caracteres">
              <PasswordInput
                value={passForm.next}
                onChange={(v) => setPassForm((p) => ({ ...p, next: v }))}
                autoComplete="new-password"
              />
            </Field>

            <Field label="Confirmar nova senha">
              <PasswordInput
                value={passForm.confirm}
                onChange={(v) => setPassForm((p) => ({ ...p, confirm: v }))}
                autoComplete="new-password"
              />
            </Field>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setOpenPass(false)}>
              Cancelar
            </Button>
            <Button onClick={savePassword}>Salvar nova senha</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}