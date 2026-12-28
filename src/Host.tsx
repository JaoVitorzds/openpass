// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
"use client";
import { useState, useEffect, type FormEvent } from "react";
import { App, type Panel } from "./App";
import { Language, portuguese } from "./Language";
import { Mark, Compact, type T } from "./Card";
import { FileField } from "./Studio";
import { cafe, permitted, type State } from "./domain";
import { api, type Send } from "./io";

import { QRCodeSVG } from "qrcode.react";
import Papa from "papaparse";
const sandbox: Send = (op, data) => api("sandbox", { op, ...data });
type Boot = {
  setup: boolean;
  name: string;
  pt: boolean;
  url: string;
  smtp: boolean;
};
function fields(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}
function input(
  name: string,
  label: string,
  type = "text",
  value = "",
  required = true,
) {
  return (
    <label>
      {label}
      <input
        name={name}
        required={required}
        type={type}
        minLength={type === "password" ? 12 : 1}
        defaultValue={value}
        step="any"
      />
    </label>
  );
}
function store(x: Record<string, string>) {
  return {
    name: x.store,
    address: x.address,
    zone: x.zone,
    latitude: x.lat ? Number(x.lat) : undefined,
    longitude: x.lng ? Number(x.lng) : undefined,
  };
}
function Store({ t }: { t: T }) {
  return (
    <>
      {input("store", t("Store", "Loja"))}
      {input("address", t("Address", "Endereço"), "text", "", false)}
      {input(
        "zone",
        t("Time zone", "Fuso horário"),
        "text",
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      )}
      <div className="row">
        {input("lat", "Latitude", "number", "", false)}
        {input("lng", "Longitude", "number", "", false)}
      </div>
    </>
  );
}
function Business({ t }: { t: T }) {
  const [logo, change] = useState("");
  return (
    <>
      {input("brand", t("Business name", "Empresa"))}
      {input("currency", t("Currency", "Moeda"), "text", t("USD", "BRL"))}
      <Store t={t} />
      {input("programName", t("First program", "Primeiro programa"))}
      {input("reward", t("Reward", "Recompensa"))}
      {input("color", t("Card color", "Cor do cartão"), "color", cafe.color)}
      <FileField d={{ ...cafe, logo }} field="logo" onChange={change} t={t} />
      <input type="hidden" name="logo" value={logo} />
    </>
  );
}
function business(x: Record<string, string>) {
  return {
    ...x,
    store: store(x),
    design: {
      ...cafe,
      brand: x.brand,
      name: x.programName,
      color: x.color,
      reward: x.reward,
      logo: x.logo,
    },
  };
}
export function Host() {
  const [s, set] = useState<State>(),
    [boot, init] = useState<Boot>(),
    [pt, lang] = useState(false),
    [page, view] = useState("login"),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const t: T = (a, b) => (pt ? b : a);
  useEffect(() => {
    async function launch() {
      const [, route, id] = location.pathname.split("/");
      lang(portuguese());
      if (route === "demo") {
        view(new URLSearchParams(location.search).get("view") || "studio");
        set(await sandbox("load"));
        return;
      }
      if (route === "join" && id) {
        try {
          set(await api("card", { program: id }));
          view("card");
        } catch {
          set(await api("join", { program: id }));
          view("join");
        }
        return;
      }
      const info = (await api("boot")) as unknown as Boot;
      init(info);
      document.title = info.name;
      if (!localStorage.getItem("op-lang") && info.pt) lang(true);
      if (info.setup) view("setup");
      else if (location.hash.startsWith("#reset=")) view("reset-password");
      else
        try {
          const state = await api("load");
          view(state.role === "cashier" ? "scan" : "studio");
          set(state);
        } catch {
          view("login");
        }
    }
    launch().catch((e) => fail(e.message));
  }, []);
  if (s) {
    const demo = location.pathname.startsWith("/demo");
    return (
      <App
        initial={s}
        start={page}
        demo={demo}
        send={demo ? sandbox : api}
        extra={(p) => <Tools {...p} />}
      />
    );
  }
  const create = page === "setup" || page === "invite";
  return (
    <main className="public stack">
      <div className="row">
        <div className="word">
          <Mark />
          {boot?.name || "OpenPass"}
        </div>
        <Language {...{ pt, set: lang }} />
      </div>
      {error && <p role="alert">{error}</p>}
      {!boot ? (
        error ? (
          <button onClick={() => location.reload()}>
            {t("Retry", "Tentar de novo")}
          </button>
        ) : (
          "…"
        )
      ) : (
        <>
          <h1>
            {page === "setup"
              ? t("Set up your shop", "Configurar loja")
              : page === "invite"
                ? t("Join the team", "Entrar na equipe")
                : page === "login"
                  ? t("Sign in", "Entrar")
                  : t("Recover account", "Recuperar conta")}
          </h1>
          <form
            className="stack"
            onSubmit={async (e) => {
              const x = fields(e);
              wait(true);
              fail("");
              try {
                await api(create ? "onboard" : page, {
                  ...business(x),
                  pt,
                  token: location.hash.slice(7),
                });
                if (page === "forgot") {
                  alert(t("Check your inbox", "Confira seu e-mail"));
                  view("login");
                } else location.replace("/" + (location.hash ? "" : "?home"));
              } catch (e) {
                fail((e as Error).message);
                window.scrollTo(0, 0);
              } finally {
                wait(false);
              }
            }}
          >
            {create && (
              <>
                {input(
                  "key",
                  page === "invite"
                    ? t("Invitation", "Convite")
                    : t("One-time setup code", "Código único de instalação"),
                )}
                {input("name", t("Your name", "Seu nome"))}
              </>
            )}
            {page !== "reset-password" && input("email", "Email", "email")}
            {page !== "forgot" &&
              input(
                "password",
                t("Password · 12+ characters", "Senha · 12 caracteres ou mais"),
                "password",
              )}
            {page === "setup" && (
              <>
                <p>
                  {boot.url} ·{" "}
                  {t(
                    "Set PUBLIC_URL before sharing externally.",
                    "Ajuste PUBLIC_URL antes de divulgar.",
                  )}
                </p>
                {input(
                  "system",
                  t("System name", "Nome do sistema"),
                  "text",
                  "OpenPass",
                )}
                <Business t={t} />
              </>
            )}
            <button className="primary" disabled={busy}>
              {busy ? "…" : t("Continue", "Continuar")}
            </button>
          </form>
          {!boot.setup && (
            <>
              <button
                onClick={() => view(page === "login" ? "invite" : "login")}
              >
                {page === "login"
                  ? t("Use invitation", "Usar convite")
                  : t("Sign in", "Entrar")}
              </button>
              {boot.smtp && (
                <button onClick={() => view("forgot")}>
                  {t("Forgot password", "Esqueci a senha")}
                </button>
              )}
            </>
          )}
          <a href="/demo/">
            {t("Try the isolated demo", "Testar a demo isolada")}
          </a>
        </>
      )}
    </main>
  );
}
function Tools({ s, t, page, go, call, busy }: Panel) {
  const [key, code] = useState("");
  const manage = permitted(s.role, "manage");
  if (page === "join")
    return (
      <>
        <form
          className="stack"
          onSubmit={async (e) => {
            const x = fields(e);
            if (await call("enroll", { name: x.name, consent: true }))
              go("card");
          }}
        >
          {input("name", t("First name", "Primeiro nome"))}
          <label className="person">
            <input type="checkbox" required />
            {t(
              "I accept the program terms and storage of my name and activity for this card.",
              "Aceito os termos e o armazenamento de nome e atividades para este cartão.",
            )}
          </label>
          <button className="primary" disabled={busy}>
            {t("Open web card", "Abrir cartão web")}
          </button>
        </form>
        <details>
          <summary>{t("Already a member?", "Já possui cartão?")}</summary>
          <input
            aria-label="Recovery code"
            value={key}
            onChange={(e) => code(e.target.value)}
          />
          <button
            onClick={async () => {
              if (await call("recover", { key })) go("card");
            }}
          >
            {t("Recover card", "Recuperar cartão")}
          </button>
        </details>
        <QRCodeSVG value={s.join} marginSize={4} size={170} />
        <small>
          {t("Open enrollment on your phone", "Abra a adesão no celular")}
        </small>
      </>
    );
  if (page === "card")
    return (
      <>
        {(["apple", "google"] as const).map((v) =>
          s[v] && s.member?.active ? (
            <a key={v} href={"/wallet/" + v + "/" + s.id}>
              <img
                height={52}
                alt={
                  v === "apple"
                    ? t("Add to Apple Wallet", "Adicionar à Carteira da Apple")
                    : t(
                        "Add to Google Wallet",
                        "Adicionar à Carteira do Google",
                      )
                }
                src={"/wallet/badge/" + s.id + "/" + v}
              />
            </a>
          ) : null,
        )}
        <details>
          <summary>
            {t(
              "Save your private recovery code",
              "Guarde o código privado de recuperação",
            )}
          </summary>
          <p>
            {t(
              "Keep it safe. Use this on another device at the shop enrollment link.",
              "Guarde em sigilo. Use no link da loja para recuperar o cartão em outro aparelho.",
            )}
          </p>
          <code>{s.recovery}</code>
          <button onClick={() => navigator.clipboard.writeText(s.recovery!)}>
            {t("Copy", "Copiar")}
          </button>
        </details>
        <button
          onClick={() =>
            confirm(
              t("Replace the scan code?", "Trocar o código de leitura?"),
            ) && call("rotate")
          }
        >
          {t("Replace scan code", "Trocar código do cartão")}
        </button>
      </>
    );
  if (page === "programs")
    return (
      <>
        {s.programs.map((p) => (
          <button
            key={p.id}
            className="program"
            onClick={async () => {
              if (await call("load", { program: p.id })) go("studio");
            }}
          >
            <Compact d={p.design} n={0} />
            <b>{p.design.name}</b>
            {t("Edit", "Editar")}
          </button>
        ))}
        {s.live && (
          <button className="primary" onClick={() => go("share")}>
            {t("Shop QR & NFC", "QR da loja e NFC")}
          </button>
        )}
        <form className="stack" onSubmit={(e) => call("new", fields(e))}>
          {input("name", t("Program name", "Nome do programa"))}
          <button className="primary">
            {t("New program", "Novo programa")}
          </button>
        </form>
      </>
    );
  if (page === "members")
    return (
      <details>
        <summary>CSV</summary>
        <a
          download="members.csv"
          href={
            "data:text/csv;charset=utf-8," +
            encodeURIComponent(
              Papa.unparse(s.members || [], { escapeFormulae: true }),
            )
          }
        >
          {t("Export members", "Exportar clientes")}
        </a>
        {manage && (
          <label>
            {t(
              "Import up to 250 names · one name per row, no header. Only with prior consent.",
              "Importe até 250 nomes · um por linha, sem cabeçalho. Apenas com consentimento prévio.",
            )}
            <input
              type="file"
              accept=".csv"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f && f.size < 50000) {
                  const names = Papa.parse<string[]>(await f.text(), {
                    skipEmptyLines: true,
                  }).data.map((row) => row[0]);
                  if (
                    confirm(t("Import", "Importar") + " " + names.length + "?")
                  )
                    call("import", { names });
                }
              }}
            />
          </label>
        )}
      </details>
    );
  if (page !== "settings") return null;
  return (
    <>
      <p>
        {s.operator} · {s.role}
      </p>
      <button
        className="primary"
        onClick={async () => {
          await api("logout");
          location.assign("/");
        }}
      >
        {t("Sign out", "Sair")}
      </button>
      {manage && (
        <>
          <details>
            <summary>{t("Team", "Equipe")}</summary>
            {s.team?.map((x) => (
              <div className="row" key={x.id}>
                {x.name} · {x.role}
                {s.role === "owner" && x.role !== "owner" && (
                  <button onClick={() => call("remove", { id: x.id })}>
                    {t("Remove", "Remover")}
                  </button>
                )}
              </div>
            ))}
            <form onSubmit={(e) => call("invite", fields(e))}>
              <select aria-label="Role" name="role">
                <option>cashier</option>
                <option>manager</option>
                {s.role === "owner" && <option>admin</option>}
              </select>
              <button>
                {t("Generate invite · 24h", "Gerar convite · 24h")}
              </button>
            </form>
            {s.invitation && <code>{s.invitation}</code>}
          </details>
          <details>
            <summary>{t("Stores", "Filiais")}</summary>
            {s.branches?.map((b) => (
              <details key={b.name}>
                <summary>
                  {b.name} · {b.zone}
                </summary>
                <form
                  className="stack"
                  onSubmit={(e) =>
                    call("branch", { replace: true, store: store(fields(e)) })
                  }
                >
                  <input type="hidden" name="store" value={b.name} />
                  {input(
                    "address",
                    t("Address", "Endereço"),
                    "text",
                    b.address,
                    false,
                  )}
                  {input(
                    "zone",
                    t("Time zone", "Fuso horário"),
                    "text",
                    b.zone,
                  )}
                  {input(
                    "lat",
                    "Latitude",
                    "number",
                    String(b.latitude ?? ""),
                    false,
                  )}
                  {input(
                    "lng",
                    "Longitude",
                    "number",
                    String(b.longitude ?? ""),
                    false,
                  )}
                  <button className="primary" disabled={busy}>
                    {t("Save location", "Salvar localização")}
                  </button>
                </form>
              </details>
            ))}
            <h3>{t("New branch", "Nova filial")}</h3>
            <form
              className="stack"
              onSubmit={(e) => call("branch", { store: store(fields(e)) })}
            >
              <Store t={t} />
              <button>{t("Add branch", "Adicionar filial")}</button>
            </form>
          </details>
          <details>
            <summary>{t("Wallets & webhooks", "Carteiras e webhooks")}</summary>
            <p>
              {t(
                "Web cards are always available. Mount issuer files in",
                "Cartões web sempre disponíveis. Monte arquivos do emissor em",
              )}{" "}
              <code>secrets/{s.org}/</code>
            </p>
            <p>
              {t(
                "Providers control notifications and location relevance. Proximity never records a visit.",
                "Os provedores controlam notificações e proximidade. Estar perto não registra visita.",
              )}
            </p>
            {["apple", "google", "webhook"].map((provider) => (
              <div key={provider} className="row flexible">
                <b>
                  {provider} ·{" "}
                  {s.options?.[provider]
                    ? t("On", "Ativo")
                    : t("Off", "Inativo")}
                </b>
                <button onClick={() => call("test", { provider })}>
                  {t("Test", "Testar")}
                </button>
                {s.role === "owner" && (
                  <button
                    onClick={() =>
                      call("wallet", {
                        provider,
                        enabled: !s.options?.[provider],
                      })
                    }
                  >
                    {s.options?.[provider]
                      ? t("Disable", "Desativar")
                      : t("Enable", "Ativar")}
                  </button>
                )}
              </div>
            ))}
            {s.report && (
              <p>
                {s.report.ready
                  ? t("Local files ready", "Arquivos prontos")
                  : t("Check files and HTTPS", "Confira arquivos e HTTPS")}{" "}
                {s.report.expires}
              </p>
            )}
          </details>
          {s.role === "owner" && (
            <details>
              <summary>{t("New organization", "Nova empresa")}</summary>
              <form
                className="stack"
                onSubmit={(e) => call("organization", business(fields(e)))}
              >
                <Business t={t} />
                <button>{t("Create", "Criar")}</button>
              </form>
            </details>
          )}
        </>
      )}
    </>
  );
}
