// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CircleCheck,
  CupSoda,
  Plus,
  Sparkles,
  Camera,
  Coffee,
} from "lucide-react";
import { Bean, Logo, Compact, paint, reward, type T } from "./Card";
import {
  permitted,
  type Member,
  type State,
  type Entry,
  type Action,
} from "./domain";
export function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="stack">{children}</div>
    </dialog>
  );
}
export function Events({
  events,
  t,
  mini = false,
}: {
  events: Entry[];
  t: T;
  mini?: boolean;
}) {
  const labels: Record<string, string> = {
    credit: t("Stamp added", "Carimbo adicionado"),
    visit: t("Visit", "Visita"),
    redeem: t("Reward redeemed", "Resgate"),
    debit: t("Debit", "Débito"),
    reverse: t("Reversal", "Estorno"),
    expire: t("Expired", "Expirou"),
  };
  return events.length ? (
    <div className="events">
      {events.map((e) => (
        <div key={e.id}>
          {e.kind === "redeem" ? <Coffee /> : <Bean />}
          <div>
            {e.reason === "Free coffee"
              ? t("Coffee redeemed", "Café resgatado")
              : labels[e.kind]}
            {!mini && (
              <small>
                {e.by} · {e.store} · {e.reason} · {t("Balance", "Saldo")}{" "}
                {e.balance}
              </small>
            )}
          </div>
          <small>
            {mini && Date.now() - e.at < 60000
              ? t("Just now", "Agora")
              : new Date(e.at).toLocaleString(
                  t("en", "pt-BR"),
                  mini
                    ? { month: "short", day: "numeric" }
                    : { dateStyle: "short", timeStyle: "short" },
                )}
          </small>
        </div>
      ))}
    </div>
  ) : (
    <p>{t("No activity yet", "Nenhuma atividade")}</p>
  );
}
export function Lookup({ t, lookup }: { t: T; lookup: (v: string) => void }) {
  const [camera, set] = useState(false),
    [error, fail] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!camera) return;
    let done = false,
      stream: MediaStream | undefined;
    async function start() {
      try {
        const qr = (await import("jsqr")).default;
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (done) {
          stream.getTracks().forEach((x) => x.stop());
          return;
        }
        const video = ref.current!;
        video.srcObject = stream;
        await video.play();
        const canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        function frame() {
          if (done) return;
          const { width: w, height: h } = canvas;
          ctx.drawImage(video, 0, 0);
          const code = qr(ctx.getImageData(0, 0, w, h).data, w, h);
          if (code) {
            set(false);
            lookup(code.data);
          } else setTimeout(frame, 180);
        }
        frame();
      } catch {
        if (!done) {
          fail(true);
          set(false);
        }
      }
    }
    start();
    return () => {
      done = true;
      stream?.getTracks().forEach((x) => x.stop());
    };
  }, [camera]);
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        lookup(String(new FormData(e.currentTarget).get("code")).trim());
      }}
    >
      <label>
        {t("Member code", "Código do cliente")}
        <input placeholder="MC-03842157" required name="code" />
      </label>
      <button className="primary">{t("Find card", "Buscar cartão")}</button>
      <button
        type="button"
        onClick={() => {
          fail(false);
          set(!camera);
        }}
      >
        <Camera />
        {camera ? t("Stop", "Parar") : t("Use camera", "Usar câmera")}
      </button>
      {camera && <video playsInline muted ref={ref} />}
      {error && (
        <p role="alert">
          {t(
            "Camera unavailable. Allow access or enter the code.",
            "Câmera indisponível. Permita o acesso ou digite o código.",
          )}
        </p>
      )}
    </form>
  );
}
export function Checkout({
  s,
  m,
  t,
  demo,
  exit,
  scan,
  operate,
  busy,
  error,
  history,
  retry,
}: {
  s: State;
  m: Member;
  t: T;
  demo: boolean;
  exit: () => void;
  scan: () => void;
  operate: (a: Action) => Promise<boolean>;
  busy: boolean;
  error: string;
  history: () => void;
  retry: () => void;
}) {
  const [modal, set] = useState(false),
    [receipt, done] = useState(false),
    [amount, value] = useState(100),
    [store, shop] = useState(s.stores[0]);
  const d = s.live!,
    n = m.balance,
    full = n >= d.goal,
    coffee = d.reward === "Free coffee",
    points = d.mode === "points",
    stamps = d.mode === "stamps";
  const title = receipt
    ? coffee
      ? t("Coffee redeemed", "Café resgatado")
      : t("Reward redeemed", "Resgate concluído")
    : full
      ? reward(d, t) + t(" unlocked", " disponível")
      : stamps && n === d.goal - 1
        ? t("One stamp to go", "Falta um carimbo")
        : n + " / " + d.goal;
  const submit = async (kind: Action["kind"]) => {
    const reason =
      kind === "credit"
        ? d.name
        : kind === "redeem"
          ? d.reward
          : prompt(t("Reason", "Motivo"));
    if (!reason) return;
    set(false);
    if (
      await operate({
        id: crypto.randomUUID(),
        kind,
        amount,
        reason,
        revision: m.revision,
        store,
      })
    )
      done(kind === "redeem");
  };
  return (
    <div className="checkout">
      <header>
        <button aria-label="Back" onClick={exit}>
          <ArrowLeft />
        </button>
        <h3>{t("Checkout", "Caixa")}</h3>
        {demo && <b className="badge">Demo</b>}
      </header>
      <section className="purchase">
        <div className="merchant">
          <span className="tile" style={paint(d)}>
            <Logo d={d} />
          </span>
          {d.brand}
        </div>
        <h1>{m.name}</h1>
        <p>
          {d.name} · {m.code}
        </p>
        <div className={full ? "burst" : ""}>
          <Compact d={d} n={n} />
        </div>
      </section>
      <section className="receipt">
        <div aria-live="polite">
          <h2>
            {receipt ? (
              <CircleCheck color="#168136" />
            ) : full ? (
              <Sparkles fill="#2445E5" color="#2445E5" />
            ) : null}
            {title}
          </h2>
          {receipt ? (
            <p>
              {t("New cycle started", "Novo ciclo iniciado")} · #
              {m.events[0].id.slice(0, 8)}
            </p>
          ) : (
            <p>
              {full
                ? t("Confirm the reward with ", "Confirme o resgate com ") +
                  m.name
                : demo
                  ? t(
                      "Add a stamp for this sample purchase.",
                      "Carimbe esta compra de exemplo.",
                    )
                  : t("Confirm this purchase.", "Confirme a compra.")}
            </p>
          )}
        </div>
        {demo &&
          Object.keys(d).some(
            (k) => d[k as keyof typeof d] !== s.design[k as keyof typeof d],
          ) && (
            <small>
              {t(
                "Using published rules · draft pending",
                "Regras publicadas · há um rascunho",
              )}
            </small>
          )}
        {points && !full && (
          <label>
            {s.currency} · {t("minor units", "centavos")}
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => value(+e.target.value)}
            />
          </label>
        )}
        {s.stores.length > 1 && (
          <select
            aria-label="Store"
            value={store}
            onChange={(e) => shop(e.target.value)}
          >
            {s.stores.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )}
        <div className="row">
          <b>{t("Recent activity", "Últimas atividades")}</b>
          {!receipt && (
            <button onClick={history}>
              {t("View activity", "Ver extrato")}
            </button>
          )}
        </div>
        <Events events={m.events.slice(0, 2)} t={t} mini />
        {!demo && permitted(s.role, "edit") && (
          <details>
            <summary>{t("Adjustments", "Ajustes")}</summary>
            <button
              disabled={busy}
              onClick={() => {
                value(1);
                submit("reverse");
              }}
            >
              {t("Reverse last entry", "Estornar última")}
            </button>
            <input
              type="number"
              aria-label="Debit"
              value={amount}
              onChange={(e) => value(+e.target.value)}
            />
            <button disabled={busy} onClick={() => submit("debit")}>
              {t("Debit", "Debitar")}
            </button>
          </details>
        )}
        {m.sync && (!permitted(s.role, "edit") || m.sync === "pending") && (
          <small>
            {t("Wallet sync pending", "Atualização da carteira pendente")}
          </small>
        )}
        {m.sync === "failed" && permitted(s.role, "edit") && (
          <button onClick={retry}>
            {t(
              "Sync pending · Retry",
              "Sincronização pendente · Tentar de novo",
            )}
          </button>
        )}
        <footer>
          {error && <p role="alert">{error}</p>}
          {!m.active ? (
            <p>{t("Suspended card", "Cartão suspenso")}</p>
          ) : (
            <button
              className="primary"
              disabled={busy}
              onClick={() =>
                receipt ? scan() : full ? set(true) : submit("credit")
              }
            >
              {busy ? (
                "…"
              ) : receipt ? (
                t("Scan next card", "Ler próximo cartão")
              ) : full ? (
                coffee ? (
                  t("Redeem coffee", "Resgatar café")
                ) : (
                  t("Redeem reward", "Resgatar recompensa")
                )
              ) : (
                <>
                  <Plus />
                  {stamps
                    ? t("Add stamp", "Adicionar carimbo")
                    : points
                      ? t("Add points", "Somar pontos")
                      : t("Add visit", "Registrar visita")}
                </>
              )}
            </button>
          )}
          <button onClick={receipt ? history : scan}>
            {receipt
              ? t("View activity", "Ver extrato")
              : t("Scan another card", "Ler outro cartão")}
          </button>
        </footer>
      </section>
      {modal && (
        <Modal close={() => set(false)}>
          <CupSoda />
          <h2>{t("Confirm redemption", "Confirmar resgate")}</h2>
          <p>
            {m.name} · {reward(d, t)}
          </p>
          <button className="primary" onClick={() => submit("redeem")}>
            {t("Confirm", "Confirmar")}
          </button>
          <button onClick={() => set(false)}>{t("Cancel", "Cancelar")}</button>
        </Modal>
      )}
    </div>
  );
}
