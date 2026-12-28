// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import {
  Search,
  ScanLine,
  ChevronRight,
  ArrowLeft,
  Gift,
  Users,
  Ticket,
  ArrowUpRight,
  Smartphone,
} from "lucide-react";
import { Compact, reward } from "./Card";
import { Events } from "./Checkout";
import { permitted } from "./domain";
import type { Panel } from "./App";
export function Directory({
  s,
  t,
  call,
  go,
  page,
  busy,
  demo = false,
}: { demo?: boolean } & Panel) {
  const [query, filter] = useState(""),
    [status, select] = useState(""),
    [store, branch] = useState(""),
    [days, period] = useState(30);
  const d = s.live || s.design,
    m = s.member,
    list = s.members || [],
    admin = permitted(s.role, "manage");
  const open = async (code: string) => {
    if (await call("lookup", { code })) go("profile");
  };
  const find = (
    <div className="search">
      <Search />
      <input
        aria-label={t("Search", "Buscar")}
        value={query}
        placeholder={t("Search by name or code", "Buscar nome ou código")}
        onChange={(e) => filter(e.target.value)}
      />
    </div>
  );
  const match = (v: string) =>
    v.toLowerCase().includes(query.trim().toLowerCase());
  const people = list.filter(
    (v) =>
      match(v.name + " " + v.code) &&
      (!status ||
        (status === "ready"
          ? v.active && v.balance >= d.goal
          : status === "active"
            ? v.active
            : !v.active)),
  );
  const avatar = (n: string) => (
    <span className={"avatar color" + (n.charCodeAt(0) % 4)}>
      {n
        .split(" ")
        .map((v) => v[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
  const badge = (v: (typeof list)[number]) => (
    <span
      className={
        "tag " + (!v.active ? "off" : v.balance >= d.goal ? "ready" : "")
      }
    >
      {!v.active
        ? t("Suspended", "Suspenso")
        : v.balance >= d.goal
          ? t("Reward ready", "Pode resgatar")
          : t("Active", "Ativo")}
    </span>
  );
  if (page === "profile" && m)
    return (
      <>
        <div>
          <button onClick={() => go("members")}>
            <ArrowLeft />
            {t("All members", "Todos os clientes")}
          </button>
        </div>
        <div className="profile">
          <div className="stack">
            <div className="person">
              {avatar(m.name)}
              <div>
                <h1>{m.name}</h1>
                <small>{m.code}</small>
              </div>
            </div>
            <div>{badge(m)}</div>
            <h2>
              {m.balance} / {d.goal} · {reward(d, t)}
            </h2>
            <p>
              {m.balance >= d.goal
                ? t(
                    "Ready to redeem at checkout.",
                    "A recompensa já pode ser retirada no caixa.",
                  )
                : t(
                    d.goal - m.balance + " more to unlock your reward",
                    "Faltam " +
                      (d.goal - m.balance) +
                      " para liberar a recompensa",
                  )}
            </p>
            <button className="primary" onClick={() => go("checkout")}>
              <ScanLine />
              {t("Open checkout", "Abrir caixa")}
            </button>
            {demo && (
              <button onClick={() => go("card")}>
                <Smartphone />
                {t("View web card", "Ver cartão web")}
              </button>
            )}
            {!demo && admin && (
              <details>
                <summary>
                  {t("Privacy and access", "Privacidade e acesso")}
                </summary>
                <button onClick={() => call("suspend", { member: m.id })}>
                  {m.active
                    ? t("Suspend", "Suspender")
                    : t("Reactivate", "Reativar")}
                </button>
                <button
                  onClick={() =>
                    confirm(
                      t(
                        "Remove identity permanently?",
                        "Remover identidade definitivamente?",
                      ),
                    ) && call("anonymize", { member: m.id })
                  }
                >
                  {t("Anonymize", "Anonimizar")}
                </button>
              </details>
            )}
          </div>
          <Compact d={d} n={m.balance} />
        </div>
        <h3>{t("Member history", "Histórico do cliente")}</h3>
        <Events events={m.events} t={t} />
      </>
    );
  if (page === "members")
    return (
      <>
        <div className="row flexible">
          <p>
            {t(
              "Select a member to view their card, check activity or start a purchase.",
              "Selecione um cliente para ver o cartão, conferir o histórico ou registrar uma compra.",
            )}
          </p>
          <button className="primary" onClick={() => go("scan")}>
            <ScanLine />
            {t("Scan card", "Ler cartão")}
          </button>
        </div>
        <div className="row flexible">
          {find}
          <select
            aria-label="Status"
            value={status}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">{t("All statuses", "Todos os status")}</option>
            <option value="active">{t("Active", "Ativos")}</option>
            <option value="ready">{t("Reward ready", "Podem resgatar")}</option>
            <option value="off">{t("Suspended", "Suspensos")}</option>
          </select>
        </div>
        <div className="directory">
          <div className="personRow labels">
            <span>
              {t("Member", "Cliente")} · {people.length}
            </span>
            <span>{t("Balance", "Saldo")}</span>
            <span>Status</span>
          </div>
          {people.map((v) => (
            <button
              className="personRow"
              key={v.id}
              disabled={busy}
              onClick={() => open(v.code)}
            >
              <span className="person">
                {avatar(v.name)}
                <span>
                  <b>{v.name}</b>
                  <small>{v.code}</small>
                </span>
              </span>
              <span className="score">
                {v.balance} / {d.goal}
                <progress value={v.balance} max={d.goal} />
              </span>
              {badge(v)}
              <ChevronRight />
            </button>
          ))}
          {!people.length && (
            <button
              onClick={() => {
                if (list.length) {
                  filter("");
                  select("");
                } else go("programs");
              }}
            >
              {list.length
                ? t(
                    "No matches · Clear filters",
                    "Nada encontrado · Limpar filtros",
                  )
                : t(
                    "Share the enrollment link",
                    "Compartilhe o link de adesão",
                  )}
            </button>
          )}
        </div>
      </>
    );
  const rows = (s.events || []).filter(
    (v) => v.at > Date.now() - days * 86400000 && (!store || v.store === store),
  );
  const visits = rows.filter((e) => ["credit", "visit"].includes(e.kind));
  const counts = new Map<string, number>();
  for (const e of visits) counts.set(e.member, (counts.get(e.member) || 0) + 1);
  const series = Array.from(
    { length: days },
    (_, i) =>
      visits.filter(
        (e) => Math.floor((Date.now() - e.at) / 86400000) === days - i - 1,
      ).length,
  );
  const names = new Map(list.map((x) => [x.id, x]));
  const activity = rows.filter(
    (e) =>
      match(names.get(e.member)?.name + " " + names.get(e.member)?.code) &&
      (!status || status === e.kind),
  );
  return (
    <>
      <div className="row flexible">
        <select
          value={days}
          aria-label="Period"
          onChange={(e) => period(+e.target.value)}
        >
          {[7, 30, 90].map((v) => (
            <option value={v} key={v}>
              {v} {t("days", "dias")}
            </option>
          ))}
        </select>
        <select
          aria-label="Store"
          value={store}
          onChange={(e) => branch(e.target.value)}
        >
          <option value="">{t("All stores", "Todas as lojas")}</option>
          {s.stores.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {page === "overview" ? (
        <>
          <div className="numbers">
            {[Users, Gift].map((Icon, i) => (
              <button key={i} onClick={() => go(i ? "activity" : "members")}>
                <Icon />
                <span>
                  {t(
                    i ? "Rewards redeemed" : "Returning members",
                    i ? "Resgates" : "Clientes recorrentes",
                  )}
                  <strong>
                    {i
                      ? rows.filter((v) => v.kind === "redeem").length
                      : [...counts.values()].filter((v) => v > 1).length}
                  </strong>
                </span>
                <ArrowUpRight />
              </button>
            ))}
          </div>
          <small>
            {t(
              "Returning members have at least two purchases or visits in the selected period.",
              "Recorrentes fizeram ao menos duas compras ou visitas no período selecionado.",
            )}
          </small>
          <div className="plot">
            <h3>
              {t("Purchases & visits", "Compras e visitas")} · {visits.length}
            </h3>
            <div>
              {series.map((v, i) => (
                <i
                  key={i}
                  title={
                    new Date(
                      Date.now() - (days - i - 1) * 86400000,
                    ).toLocaleDateString() +
                    " · " +
                    v
                  }
                  style={{
                    height:
                      Math.max(2, (v / Math.max(...series, 1)) * 100) + "%",
                  }}
                />
              ))}
            </div>
            <div className="row">
              <small>
                {days} {t("days ago", "dias atrás")}
              </small>
              <small>{t("Today", "Hoje")}</small>
            </div>
          </div>
          <div className="row">
            <h3>{t("Recent activity", "Movimentações recentes")}</h3>
            <button onClick={() => go("activity")}>
              {t("See all", "Ver tudo")}
              <ChevronRight />
            </button>
          </div>
        </>
      ) : (
        <div className="row flexible">
          {find}
          <select
            value={status}
            aria-label="Type"
            onChange={(e) => select(e.target.value)}
          >
            {[
              "",
              "credit",
              "redeem",
              "visit",
              "debit",
              "expire",
              "reverse",
            ].map((x, i) => (
              <option value={x} key={i}>
                {t(
                  [
                    "All actions",
                    "Credit",
                    "Redemption",
                    "Visit",
                    "Debit",
                    "Expiration",
                    "Reversal",
                  ][i],
                  [
                    "Todas as ações",
                    "Crédito",
                    "Resgate",
                    "Visita",
                    "Débito",
                    "Expiração",
                    "Estorno",
                  ][i],
                )}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="directory">
        {activity.slice(0, page === "overview" ? 4 : 250).map((e) => (
          <button
            key={e.id}
            className="logRow"
            onClick={() => open(names.get(e.member)!.code)}
          >
            {e.kind === "redeem" ? <Gift /> : <Ticket />}
            <span>
              {names.get(e.member)?.name}
              <small>
                {e.by} · {e.store}
              </small>
            </span>
            <span>
              {e.change > 0 ? "+" : ""}
              {e.change} · {t("Balance", "Saldo")} {e.balance}
              <small>
                {new Date(e.at).toLocaleString(t("en", "pt-BR"), {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </small>
            </span>
            <ChevronRight />
          </button>
        ))}
        {!activity.length && (
          <button onClick={() => go("members")}>
            {t("No activity · View members", "Sem atividades · Ver clientes")}
          </button>
        )}
      </div>
    </>
  );
}
