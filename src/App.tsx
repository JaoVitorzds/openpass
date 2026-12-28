// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  ChartNoAxesColumn,
  Settings,
  Layers,
  Ticket,
  ScanLine,
  CloudCheck,
  RotateCcw,
  Moon,
  Sun,
  Users,
  Home,
  Menu,
  ChevronDown,
  ArrowLeft,
  X,
} from "lucide-react";
import { Mark, Logo, paint, Apple, Compact, reward, type T } from "./Card";
import {
  schema,
  permitted,
  type State,
  type Design,
  type Member,
} from "./domain";
import { local, type Send, type RequestData } from "./io";
import { Language, portuguese } from "./Language";
import { Guide, tourKey, WalletHelp } from "./Guide";
import { GraduationCap, WalletCards } from "lucide-react";
import { Preferences } from "./Preferences";
import { Directory } from "./Directory";
import { Studio } from "./Studio";
import { Checkout, Events, Modal } from "./Checkout";
import { Share, Register } from "./Share";
import { QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
export type Panel = {
  s: State;
  t: T;
  go: (page: string) => void;
  page: string;
  call: (op: string, data?: RequestData) => Promise<boolean>;
  busy: boolean;
};
export function Demo() {
  const [s, set] = useState<State>(),
    [err, fail] = useState(false);
  useEffect(() => {
    local()("load")
      .then(set)
      .catch(() => fail(true));
  }, []);
  return s ? (
    <App
      initial={s}
      send={local()}
      demo
      start={new URLSearchParams(location.search).get("view") || "studio"}
    />
  ) : err ? (
    <p>Enable browser storage · Ative o armazenamento local</p>
  ) : (
    <p>OpenPass…</p>
  );
}
export function App({
  initial,
  send,
  demo = false,
  start = "studio",
  extra,
}: {
  initial: State;
  send: Send;
  demo?: boolean;
  start?: string;
  extra?: (p: Panel) => ReactNode;
}) {
  const [step, guide] = useState(
    demo &&
      start === "studio" &&
      (!localStorage.getItem(tourKey()) ||
        new URLSearchParams(location.search).has("tour"))
      ? 0
      : -1,
  );
  const [s, set] = useState(initial),
    [d, edit] = useState(initial.design),
    [previous, undo] = useState<Design>(),
    [page, route] = useState(start),
    [drawer, open] = useState(false),
    [modal, show] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [saving, status] = useState(""),
    [tick, retry] = useState(0);
  const [pt, lang] = useState(portuguese),
    [dark, theme] = useState(localStorage.getItem("op-dark") === "1");
  const t: T = (a, b) => (pt ? b : a),
    locked = useRef(false),
    savingRef = useRef(false);
  const from = useRef("studio");
  const go = (v: string) => {
    if (v === "checkout" || v === "card" || v === "join")
      from.current = page === "join" ? "studio" : page;
    if (v === "profile") from.current = "profile";
    document.querySelector(".shell main")?.scrollTo(0, 0);
    open(false);
    show("");
    fail("");
    route(v);
    window.scrollTo(0, 0);
  };
  const live = demo && page === "join" ? d : s.live || d,
    member = s.member,
    editOK = permitted(s.role, "edit"),
    different =
      JSON.stringify(schema.safeParse(live).data) !==
      JSON.stringify(schema.safeParse(d).data);
  const qr = demo
    ? s.join.replace("?view=join", "?view=card")
    : s.live
      ? s.join
      : "OpenPass preview";
  useEffect(() => {
    document.documentElement.lang = pt ? "pt-BR" : "en";
    localStorage.setItem("op-lang", pt ? "pt" : "en");
    localStorage.setItem("op-dark", dark ? "1" : "0");
  }, [pt, dark]);
  const call = async (op: string, data: RequestData = {}) => {
    if (locked.current) return false;
    locked.current = true;
    wait(true);
    fail("");
    try {
      const r = await send(op, { org: s.org, program: s.id, ...data });
      set((old) =>
        old.id === r.id && old.version > r.version
          ? { ...r, design: old.design, version: old.version }
          : r,
      );
      if (op === "reset" || r.id !== s.id) {
        edit(r.design);
        undo(undefined);
        go(r.role === "cashier" ? "scan" : "studio");
      }
      return true;
    } catch (e) {
      fail(
        (e as Error).message +
          " · " +
          t("Check and retry", "Verifique e tente novamente"),
      );
      return false;
    } finally {
      wait(false);
      locked.current = false;
    }
  };
  useEffect(() => {
    if (!editOK) return;
    if (
      JSON.stringify(schema.parse(s.design)) ===
      JSON.stringify(schema.safeParse(d).data)
    ) {
      status("");
      return;
    }
    if (!schema.safeParse(d).success) {
      status("invalid");
      return;
    }
    status("saving");
    const timer = setTimeout(async () => {
      if (savingRef.current) {
        retry((n) => n + 1);
        return;
      }
      savingRef.current = true;
      try {
        const r = await send("draft", {
          design: d,
          version: s.version,
          program: s.id,
          org: s.org,
        });
        set((old) =>
          old.id === r.id
            ? { ...old, design: r.design, version: r.version }
            : old,
        );
      } catch {
        status("retry");
      } finally {
        savingRef.current = false;
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [d, s.design, s.version, tick]);
  useEffect(() => {
    if (page !== "card" || demo) return;
    const timer = setInterval(() => call("card"), 4500);
    return () => clearInterval(timer);
  }, [page, s.id]);
  const panel = { s, t, go, page, call, busy };
  const toggle = <Language pt={pt} set={lang} />;
  const back = (
    <button aria-label="Back" onClick={() => go(from.current)}>
      <ArrowLeft />
    </button>
  );
  const message = error && (
    <p className="error" role="alert">
      {error}
    </p>
  );
  const notice = demo && (
    <p className="muted">
      {t(
        "Demo · Sample data stays in this browser. Devices do not sync.",
        "Demo · Os dados ficam neste navegador. Aparelhos não sincronizam.",
      )}
    </p>
  );
  const checkout = demo
    ? async () => {
        if (await call("lookup", { code: "MC-03842157" })) go("checkout");
      }
    : undefined;
  const home = t("Overview", "Visão geral"),
    programs = t("Programs", "Programas"),
    activity = t("Activity", "Atividade");
  const nav = [
    ["overview", home, Home],
    ["programs", programs, Layers],
    ["studio", "Card Studio", Ticket],
    ["members", t("Members", "Clientes"), Users],
    ["scan", t("Scanner", "Caixa"), ScanLine],
    ["activity", activity, ChartNoAxesColumn],
    ["share", t("Shop QR & NFC", "QR da loja e NFC"), QrCode],
    ["settings", t("Settings", "Configurações"), Settings],
  ] as const;
  const navbutton = ([key, title, Icon]: (typeof nav)[number]) => (
    <button
      key={key}
      aria-current={
        (page === "profile" ? "members" : page) === key ? "page" : undefined
      }
      onClick={() => go(key)}
    >
      <Icon />
      {title}
    </button>
  );
  const help = (
    <button className="helpWallet" onClick={() => show("wallet")}>
      <WalletCards />
      {t("How do I add it to Wallet?", "Como adicionar à carteira?")}
    </button>
  );
  const openCard = (m: Member) => (
    <>
      <Apple
        {...{
          d: live,
          n: m.balance,
          t,
          qr: demo ? qr + (m.id === "lia" ? "" : "&member=" + m.id) : m.qr,
          code: m.code,
        }}
      />
      <h2>
        {m.name} · {m.balance} / {live.goal}
      </h2>
      {!m.active && <p>{t("Suspended", "Suspenso")}</p>}
      {live.tier && m.balance >= live.goal && <b>{live.tier}</b>}
      <small>
        {t(
          "Personal QR · Show this code to the cashier.",
          "QR individual · Mostre este código ao atendente.",
        )}
      </small>
      {demo ? help : extra?.(panel)}
      <Events t={t} events={m.events} />
      <p>
        {t(
          "Safari → Share → Add to Home Screen",
          "Safari → Compartilhar → Adicionar à Tela de Início",
        )}
      </p>
    </>
  );
  return (
    <div className={dark ? "dark" : ""}>
      {page === "checkout" && member ? (
        <Checkout
          {...{
            s,
            t,
            demo,
            m: member,
            busy,
            error,
            exit: () => go(from.current),
            scan: () => go("scan"),
            history: () => show("history"),
            retry: () => call("retry", { member: member.id }),
            operate: (a) => call("operate", { member: member.id, action: a }),
          }}
        />
      ) : ["join", "card"].includes(page) ? (
        <main className="public stack">
          <div className="row">
            {demo && back}
            <b>{live.brand}</b>
            {toggle}
          </div>
          {message}
          {notice}
          {page === "card" && member ? (
            openCard(member)
          ) : (
            <>
              {demo && (
                <button onClick={() => go("share")}>
                  <QrCode />
                  {t("Shop QR & NFC", "QR da loja e NFC")}
                </button>
              )}
              <Compact d={live} n={0} />
              <h1>{live.name}</h1>
              <h2>
                {reward(live, t)} · {live.goal}{" "}
                {t(
                  live.mode,
                  {
                    stamps: "carimbos",
                    points: "pontos",
                    visits: "visitas",
                    membership: "visitas",
                  }[live.mode],
                )}
              </h2>
              <p>{live.info}</p>
              {live.link && (
                <a href={live.link} rel="noreferrer">
                  {live.link}
                </a>
              )}
              {demo ? (
                <>
                  <small>
                    {t(
                      "Enrollment preview. Open an existing sample card with the published rules below.",
                      "Prévia da adesão. Veja abaixo um cartão de exemplo com as regras publicadas.",
                    )}
                  </small>
                  <button className="primary" onClick={() => go("card")}>
                    {t("Open web card", "Abrir cartão web")}
                  </button>
                  <small>
                    {t(
                      "Shop QR · Opens the sample enrollment page on another device.",
                      "QR da loja · Abre a adesão de exemplo em outro aparelho.",
                    )}
                  </small>
                  {help}
                  <QRCodeSVG size={190} value={s.join} marginSize={4} />
                </>
              ) : (
                extra?.(panel)
              )}
            </>
          )}
        </main>
      ) : (
        <div className={"shell " + (drawer ? "open" : "")}>
          {drawer && (
            <button
              className="shade"
              aria-label="Close"
              onClick={() => open(false)}
            />
          )}
          <aside>
            <div className="word">
              <Mark />
              OpenPass{demo && <small className="badge">Demo</small>}
            </div>
            <button className="org" onClick={() => show("account")}>
              <span className="tile" style={paint(live)}>
                <Logo d={live} />
              </span>
              {s.orgName}
              <ChevronDown />
            </button>
            <nav>
              {nav
                .slice(0, 7)
                .filter((x) => editOK || x[0] === "scan")
                .map(navbutton)}
            </nav>
            {checkout && page === "studio" && (
              <button className="try" onClick={checkout}>
                <ScanLine />
                {t("Try the checkout", "Testar caixa")}
              </button>
            )}
            <div className="bottom">
              {demo && (
                <button
                  onClick={() => {
                    go("studio");
                    guide(0);
                  }}
                >
                  <GraduationCap />
                  {t("Quick tour", "Guia rápido")}
                </button>
              )}
              {navbutton(nav[7])}
              {demo && (
                <button onClick={() => show("reset")}>
                  <RotateCcw />
                  {t("Reset demo", "Reiniciar demo")}
                </button>
              )}
              <div className="row">
                {toggle}
                <button aria-label="Theme" onClick={() => theme(!dark)}>
                  {dark ? <Sun /> : <Moon />}
                </button>
              </div>
              <button className="user" onClick={() => show("account")}>
                <i>{s.operator?.slice(0, 1)}</i>
                {s.operator}
                <ChevronDown />
              </button>
            </div>
          </aside>
          <main>
            <header className="bar">
              <button
                className="hamb"
                aria-label="Menu"
                onClick={() => open(true)}
              >
                <Menu />
              </button>
              <div className="crumb">
                <button onClick={() => go("programs")}>{programs}</button> /{" "}
                <b>{page === "studio" ? d.name : live.name}</b>
              </div>
              {demo && page === "studio" && (
                <button
                  className="tourBtn"
                  title={t("Tutorial", "Tutorial")}
                  onClick={() => guide(0)}
                >
                  <GraduationCap />
                  <span>Tutorial</span>
                </button>
              )}
              {page === "studio" && (
                <>
                  {different && demo && (
                    <button
                      className="apply"
                      disabled={!!saving}
                      onClick={() => show("publish")}
                    >
                      {t("Apply to demo", "Aplicar na demo")}
                    </button>
                  )}
                  <button
                    aria-live="polite"
                    disabled={!["retry", "invalid"].includes(saving)}
                    onClick={() =>
                      saving === "retry"
                        ? retry((x) => x + 1)
                        : alert(
                            t(
                              "Check name, color, HTTPS link and goal (2–10000)",
                              "Revise nome, cor, link HTTPS e meta (2–10000)",
                            ),
                          )
                    }
                  >
                    {saving === "retry" ? (
                      t("Retry", "Tentar novamente")
                    ) : saving === "invalid" ? (
                      t("Invalid draft", "Inválido")
                    ) : saving ? (
                      t("Saving…", "Salvando…")
                    ) : (
                      <>
                        <CloudCheck />
                        {demo
                          ? t("Saved locally", "Salvo aqui")
                          : t("Saved", "Salvo")}
                      </>
                    )}
                  </button>
                  <button
                    className="primary"
                    disabled={!!saving || busy}
                    onClick={() => (demo ? go("join") : show("publish"))}
                  >
                    {demo
                      ? t("Preview enrollment", "Ver adesão")
                      : t("Publish", "Publicar")}
                  </button>
                </>
              )}
              {page !== "studio" && page !== "settings" && (
                <div className="row">
                  {demo && <small className="badge">Demo</small>}
                  {toggle}
                </div>
              )}
            </header>
            {message}
            {page === "studio" ? (
              <Studio
                {...{ d, t, qr, checkout }}
                update={(v) => {
                  undo(d);
                  edit(v);
                }}
                undo={
                  previous
                    ? () => {
                        edit(previous);
                        undo(undefined);
                      }
                    : undefined
                }
              />
            ) : (
              <section className="inner stack">
                {page !== "profile" && (
                  <h1>{nav.find((x) => x[0] === page)?.[1]}</h1>
                )}
                {["members", "overview", "activity", "profile"].includes(
                  page,
                ) ? (
                  <>
                    <Directory key={page} {...panel} demo={demo} />
                    {!demo && page === "members" && extra?.(panel)}
                  </>
                ) : page === "settings" ? (
                  <Preferences
                    {...panel}
                    {...{ demo, dark, theme, toggle }}
                    reset={() => show("reset")}
                    start={() => {
                      go("studio");
                      guide(0);
                    }}
                    admin={extra?.(panel)}
                  />
                ) : page === "share" ? (
                  <Share {...panel} demo={demo} />
                ) : page === "scan" ? (
                  <Register {...panel} demo={demo} />
                ) : !demo ? (
                  extra?.(panel)
                ) : (
                  <>
                    {page === "programs" && (
                      <div className="profile">
                        <div className="stack">
                          <div>
                            <span className="tag">
                              {t("Published", "Publicado")}
                            </span>
                          </div>
                          <h2>{live.name}</h2>
                          <p>
                            {live.goal} · {reward(live, t)}
                          </p>
                          <button
                            className="primary"
                            onClick={() => go("studio")}
                          >
                            {t("Edit in Card Studio", "Editar no Card Studio")}
                          </button>
                          <button onClick={() => go("members")}>
                            <Users />
                            {t("View members", "Ver clientes")} ·{" "}
                            {s.members?.length}
                          </button>
                        </div>
                        <Compact d={live} n={s.member?.balance || 0} />
                      </div>
                    )}
                  </>
                )}
              </section>
            )}
          </main>
        </div>
      )}
      {demo && step >= 0 && !modal && (
        <Guide
          {...{
            t,
            page,
            step,
            set: guide,
            go,
            full: member?.balance === live.goal,
            redeemed: member?.events[0]?.kind === "redeem",
          }}
        />
      )}
      {modal && (
        <Modal close={() => show("")}>
          <div className="row">
            <h2>
              {modal === "history"
                ? activity
                : modal === "account"
                  ? s.orgName
                  : "OpenPass"}
            </h2>
            <button aria-label="Close" onClick={() => show("")}>
              <X />
            </button>
          </div>
          {message}
          {modal === "wallet" && <WalletHelp t={t} />}
          {modal === "history" && <Events events={member!.events} t={t} />}
          {modal === "account" && (
            <>
              {notice}
              <p>
                {s.operator} · {s.role}
              </p>
              {s.orgs.map((o) => (
                <button
                  key={o.id}
                  onClick={() =>
                    demo
                      ? go("programs")
                      : call("load", { org: o.id, program: undefined }).then(
                          (ok) => ok && show(""),
                        )
                  }
                >
                  {o.name}
                </button>
              ))}
              <button onClick={() => go("settings")}>
                {t("Settings", "Configurações")}
              </button>
            </>
          )}
          {modal === "reset" && (
            <>
              <p>
                {t(
                  "Reset the sample and draft in this browser?",
                  "Reiniciar exemplo e rascunho neste navegador?",
                )}
              </p>
              <button className="primary" onClick={() => call("reset")}>
                {t("Reset demo", "Reiniciar demo")}
              </button>
            </>
          )}
          {modal === "publish" && (
            <>
              <p>
                {d.name} · {d.goal} · {d.reward}
              </p>
              <p>
                {t(
                  "Applies to all members of this program. Changes",
                  "Vale para todos os clientes deste programa. Alterações",
                )}{" "}
                ·{" "}
                {Object.keys(d)
                  .filter(
                    (k) => d[k as keyof Design] !== s.live?.[k as keyof Design],
                  )
                  .join(", ")}
              </p>
              <button
                className="primary"
                disabled={busy}
                onClick={async () => {
                  if (await call("publish", { version: s.version }))
                    go(demo ? "programs" : "share");
                }}
              >
                {demo
                  ? t("Apply to demo", "Aplicar na demo")
                  : t("Confirm publication", "Confirmar publicação")}
              </button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
