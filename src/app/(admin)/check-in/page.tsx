"use client";

import React, { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import QRCode from "qrcode";

type Tab = "scanner" | "myqr";

type CheckinRow = {
  id: string;
  at: string; // "dd/mm/yyyy hh:mm"
  name: string;
  zone: string;
  status: "Validado" | "Negado";
};

type EventOption = {
  id: string;
  title: string;
  dateTimeLabel: string;
  zone: string;
};

function clsx(...s: Array<string | false | null | undefined>) {
  return s.filter(Boolean).join(" ");
}

function badge(status: CheckinRow["status"]) {
  const tone =
    status === "Validado"
      ? "border-success-500/30 bg-success-500/10 text-success-300"
      : "border-error-500/30 bg-error-500/10 text-error-300";

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        tone
      )}
    >
      {status}
    </span>
  );
}

function nowBR() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function fakeToken() {
  return `CHK_${Math.random().toString(16).slice(2, 6).toUpperCase()}_${Math.random()
    .toString(16)
    .slice(2, 6)
    .toUpperCase()}`;
}

function IconScan() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 7V5a1 1 0 0 1 1-1h2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M20 7V5a1 1 0 0 0-1-1h-2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M4 17v2a1 1 0 0 0 1 1h2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M20 17v2a1 1 0 0 1-1 1h-2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7 12h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconQr() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm10 2h2v2h-2v-2Zm3 0h3v5h-5v-3h2v-2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconShield() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3 20 7v6c0 5-3.4 8.9-8 10-4.6-1.1-8-5-8-10V7l8-4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 12.2 11.3 14l3.5-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function CheckinQrPage() {
  const [tab, setTab] = useState<Tab>("scanner");

  // ===== Aba 1: Scanner (Equipe) =====
  const [tokenInput, setTokenInput] = useState("");
  const [tokenResult, setTokenResult] = useState<null | { ok: boolean; msg: string }>(
    null
  );

  const [lastCheckins, setLastCheckins] = useState<CheckinRow[]>([
    { id: "c1", at: "27/02/2026 09:12", name: "Marcos Vinícius Almeida", zone: "Ceilândia · Zona 01", status: "Validado" },
    { id: "c2", at: "27/02/2026 09:10", name: "Patrícia Gomes Ribeiro", zone: "Taguatinga · Zona 02", status: "Validado" },
    { id: "c3", at: "27/02/2026 09:08", name: "João Pedro Martins", zone: "Samambaia · Zona 03", status: "Validado" },
    { id: "c4", at: "27/02/2026 09:05", name: "Camila Rocha Santos", zone: "Plano Piloto · Zona 05", status: "Validado" },
    { id: "c5", at: "27/02/2026 09:02", name: "Lucas Almeida Nunes", zone: "Guará · Zona 07", status: "Negado" },
  ]);

  function validateToken() {
    const raw = tokenInput.trim();
    if (!raw) {
      setTokenResult({ ok: false, msg: "Cole um token para validar." });
      return;
    }

    // mock: válido se começar com "CHK_"
    const ok = raw.startsWith("CHK_") && raw.length >= 8;

    setTokenResult({
      ok,
      msg: ok ? "Check-in validado com sucesso (mock)." : "Token inválido ou expirado (mock).",
    });

    // mock: adicionar na lista "Últimos check-ins"
    setLastCheckins((prev) => [
      {
        id: String(Date.now()),
        at: nowBR(),
        name: "Apoiador de Brasília (mock)",
        zone: "Ceilândia · Zona 01",
        status: ok ? "Validado" : "Negado",
      },
      ...prev,
    ]);

    setTokenInput("");
  }

  // ===== Aba 2: Meu QR (Apoiador) =====
  const events: EventOption[] = useMemo(
    () => [
      { id: "ev1", title: "Live: Plano de Governo para Educação no DF", dateTimeLabel: "28/02/2026 17:00", zone: "Online · Brasília/DF" },
      { id: "ev2", title: "Caminhada com Apoiadores em Taguatinga", dateTimeLabel: "08/03/2026 08:00", zone: "Taguatinga · Zona 02" },
      { id: "ev3", title: "Reunião com Lideranças de Ceilândia", dateTimeLabel: "10/02/2026 19:30", zone: "Ceilândia · Zona 01" },
      { id: "ev4", title: "Visita Comunitária em Samambaia", dateTimeLabel: "18/02/2026 16:00", zone: "Samambaia · Zona 03" },
      { id: "ev5", title: "Encontro com Moradores do Gama", dateTimeLabel: "15/03/2026 18:30", zone: "Gama · Zona 04" },
    ],
    []
  );

  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id ?? "");
  const [qrToken, setQrToken] = useState<string | null>(null);

  // ✅ QR REAL: imagem (dataURL) gerada pelo pacote "qrcode"
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  // expiração (minutos)
  const [expiresIn, setExpiresIn] = useState<number>(0);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  async function generateQr() {
    const token = fakeToken();

    const payload = JSON.stringify({
      token,
      eventId: selectedEventId,
      issuedAt: new Date().toISOString(),
      expMinutes: 7,
    });

    try {
      const url = await QRCode.toDataURL(payload, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 320,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      });

      setQrToken(token);
      setQrDataUrl(url);
      setExpiresIn(7);
    } catch (e) {
      setQrToken(null);
      setQrDataUrl(null);
      setExpiresIn(0);
      alert("Não foi possível gerar o QR. Verifique se o pacote 'qrcode' está instalado.");
    }
  }

  useEffect(() => {
    if (!qrToken || expiresIn <= 0) return;

    const t = window.setInterval(() => {
      setExpiresIn((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          setQrToken(null);
          setQrDataUrl(null);
          return 0;
        }
        return next;
      });
    }, 60_000);

    return () => window.clearInterval(t);
  }, [qrToken, expiresIn]);

  return (
    <div className="text-white">
      <PageBreadcrumb pageTitle="Check-in (QR)" />

      {/* Topo */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          
          <div className="text-sm text-gray-500 dark:text-white/60">
            Fluxo da campanha no DF: equipe valida (scanner) · apoiador gera QR
          </div>
        </div>
      </div>

      {/* Abas */}
      <div className="mb-5 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="grid grid-cols-2">
          <button
            onClick={() => setTab("scanner")}
            className={clsx(
              "px-3 py-2 text-sm font-semibold",
              tab === "scanner"
                ? "bg-amber-500/15 text-amber-300"
                : "text-gray-600 hover:bg-gray-50 dark:text-white/70 dark:hover:bg-white/[0.03]"
            )}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <IconScan /> Scanner (Equipe)
            </span>
          </button>

          <button
            onClick={() => setTab("myqr")}
            className={clsx(
              "px-3 py-2 text-sm font-semibold",
              tab === "myqr"
                ? "bg-amber-500/15 text-amber-300"
                : "text-gray-600 hover:bg-gray-50 dark:text-white/70 dark:hover:bg-white/[0.03]"
            )}
          >
            <span className="inline-flex items-center justify-center gap-2">
              <IconQr /> Meu QR (Apoiador)
            </span>
          </button>
        </div>
      </div>

      {/* Conteúdo */}
      {tab === "scanner" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Coluna esquerda */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
              <div className=" flex items-center gap-3">
                <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Scanner</div>
                <span className="text-xs text-gray-500 dark:text-white/60">placeholder</span>
              </div>

              <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900">
                <div className="mx-auto flex max-w-sm flex-col items-center text-center">
                  <div className="mb-3 rounded-2xl border border-gray-200 bg-white p-3 text-gray-700 dark:border-gray-800 dark:bg-gray-950 dark:text-white/80">
                    <IconScan />
                  </div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Scanner placeholder</div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                    Aqui entraria a câmera para ler o QR nos eventos da campanha no DF.
                  </div>
                </div>
              </div>

              {/* Colar token + validar */}
              <div className="mt-5">
                <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Validar por token</div>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="Cole o token aqui (ex: CHK_AB12_CD34)"
                    className="h-11 w-full rounded-xl border border-gray-200 bg-transparent px-4 text-sm text-gray-800 outline-none shadow-theme-xs focus:border-amber-300 focus:ring-2 focus:ring-amber-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
                  />
                  <button
                    onClick={validateToken}
                    className="h-11 w-full rounded-xl bg-amber-500 px-4 text-sm font-semibold text-white hover:bg-amber-600 sm:w-auto"
                    type="button"
                  >
                    Validar
                  </button>
                </div>

                {tokenResult && (
                  <div
                    className={clsx(
                      "mt-3 rounded-xl border px-4 py-3 text-sm",
                      tokenResult.ok
                        ? "border-success-500/30 bg-success-500/10 text-success-300"
                        : "border-error-500/30 bg-error-500/10 text-error-300"
                    )}
                  >
                    {tokenResult.msg}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Coluna direita */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Últimos check-ins</div>
                <div className="mt-1 text-xs text-gray-500 dark:text-white/60">Lista em tempo real da campanha no DF (mock)</div>
              </div>

              {/* ✅ Cards (sem scroll horizontal) */}
              <div className="p-4">
                <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
                  {lastCheckins.slice(0, 8).map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                            {r.name}
                          </div>
                          <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                            {r.at} · {r.zone}
                          </div>
                        </div>
                        <div className="shrink-0">{badge(r.status)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dica/Segurança */}
            <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white/90">
                <IconShield />
                Segurança (mock)
              </div>
              <div className="mt-2 text-xs text-gray-500 dark:text-white/60">
                Valide tokens no backend e registre: evento, apoiador, horário, dispositivo e operador.
              </div>
            </div>
          </div>
        </div>
      ) : (
        // ===== Aba 2: Meu QR (Apoiador) =====
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Gerar meu QR</div>
              <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                Selecione um evento da campanha no DF e gere um QR temporário.
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-white/70">Evento</label>
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-gray-200 bg-transparent px-4 text-sm text-gray-800 outline-none shadow-theme-xs dark:border-gray-800 dark:bg-gray-900 dark:text-white/90"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} — {ev.dateTimeLabel} ({ev.zone})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={generateQr}
                className="mt-4 h-11 w-full rounded-xl bg-amber-500 px-4 text-sm font-semibold text-white hover:bg-amber-600"
                type="button"
              >
                Gerar QR
              </button>

              <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
                <div className="text-xs text-gray-500 dark:text-white/60">Evento selecionado</div>
                <div className="mt-1 text-sm font-semibold text-gray-800 dark:text-white/90">
                  {selectedEvent ? selectedEvent.title : "-"}
                </div>
                <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                  {selectedEvent ? `${selectedEvent.dateTimeLabel} · ${selectedEvent.zone}` : ""}
                </div>
              </div>
            </div>
          </div>

          {/* QR Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-white/90">Meu QR</div>
                  <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                    Apresente este QR para a equipe validar no evento.
                  </div>
                </div>

                {qrToken ? (
                  <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                    expira em {expiresIn} min
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-white/70">
                    gere um QR
                  </span>
                )}
              </div>

              <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900">
                <div className="mx-auto flex w-full max-w-md flex-col items-center">
                  <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950">
                    {qrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrDataUrl}
                        alt="QR Code"
                        className="h-[320px] w-[320px] rounded-xl"
                      />
                    ) : (
                      <div className="flex h-[320px] w-[320px] items-center justify-center rounded-xl bg-white text-sm text-gray-500 dark:bg-gray-950 dark:text-white/60">
                        Selecione um evento e clique em <b className="mx-1">Gerar QR</b>.
                      </div>
                    )}
                  </div>

                  <div className="mt-4 w-full rounded-2xl border border-gray-200 bg-white p-4 text-left dark:border-gray-800 dark:bg-gray-950">
                    <div className="text-xs text-gray-500 dark:text-white/60">Token gerado</div>
                    <div className="mt-1 break-all text-sm font-semibold text-gray-800 dark:text-white/90">
                      {qrToken ?? "—"}
                    </div>

                    <div className="mt-3 text-xs text-gray-500 dark:text-white/60">
                      No app real: o QR deve conter um JWT assinado (expiração curta) e validação no backend.
                    </div>
                  </div>

                  {qrToken ? (
                    <button
                      onClick={() => navigator.clipboard?.writeText(qrToken)}
                      className="mt-4 w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-white/80 dark:hover:bg-white/[0.03]"
                      type="button"
                    >
                      Copiar token
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="text-sm font-semibold text-gray-800 dark:text-white/90">UX sugerida</div>
              <div className="mt-2 text-xs text-gray-500 dark:text-white/60">
                Gere o QR com expiração curta e valide com antifraude (evento + apoiador + região do DF + timestamp + assinatura).
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}