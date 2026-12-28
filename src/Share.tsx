// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { useState } from "react";
import {
  Copy,
  Printer,
  Nfc,
  QrCode,
  ExternalLink,
  Smartphone,
  WalletCards,
  ChevronRight,
  Camera,
  ContactRound,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import QRCode from "qrcode";
import type { Panel } from "./App";
import { Logo, paint, reward } from "./Card";
import { WalletHelp } from "./Guide";
import { Lookup } from "./Checkout";
type Writer = {
  write: (
    message: { records: { recordType: string; data: string }[] },
    options: { overwrite: boolean; signal: AbortSignal },
  ) => Promise<void>;
};
async function download(link: string, ext: string) {
  const a = document.createElement("a");
  a.download = "openpass." + ext;
  a.href =
    ext === "svg"
      ? "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(await QRCode.toString(link, { type: "svg" }))
      : await QRCode.toDataURL(link, { width: 800 });
  a.click();
}
export function Share({ s, t, go, demo = false }: Panel & { demo?: boolean }) {
  const [notice, notify] = useState(""),
    [writing, wait] = useState(false);
  const d = s.live;
  if (!d)
    return (
      <button className="primary" onClick={() => go("studio")}>
        {t("Publish a program first", "Publique seu programa primeiro")}
      </button>
    );
  const NFC = (window as unknown as { NDEFReader?: new () => Writer })
    .NDEFReader;
  const write = async () => {
    if (!NFC) return;
    try {
      wait(true);
      notify(
        t(
          "Hold a blank tag near the phone for up to 20 seconds.",
          "Aproxime uma etiqueta em branco por até 20 segundos.",
        ),
      );
      await new NFC().write(
        { records: [{ recordType: "url", data: s.join }] },
        { overwrite: false, signal: AbortSignal.timeout(20000) },
      );
      notify(
        t(
          "Tag written. Test it with a second phone.",
          "Gravação concluída. Teste com outro celular.",
        ),
      );
    } catch {
      notify(
        t(
          "Check permission and use a blank NDEF tag.",
          "Verifique a permissão e use uma etiqueta NDEF em branco.",
        ),
      );
    } finally {
      wait(false);
    }
  };
  return (
    <>
      <p>
        {t(
          "Place this QR at your counter or write the same link to an NFC tag. Everyone starts here and receives their own card.",
          "Exponha este QR no balcão ou grave o mesmo link em uma etiqueta NFC. Cada cliente abre o link e recebe o próprio cartão.",
        )}
      </p>
      <div className="shareGrid">
        <article className="poster" style={paint(d)}>
          <div className="sheetTop">
            <Logo d={d} />
            {d.brand}
          </div>
          <h2>{d.name}</h2>
          <p>
            {reward(d, t)} · {d.goal}
          </p>
          <QRCodeSVG marginSize={4} level="M" value={s.join} size={252} />
          <h3>{t("Scan to join", "Escaneie para participar")}</h3>
          <small>
            {t("Open your phone camera", "Abra a câmera do celular")}
          </small>
          {demo && (
            <small>
              {t("Demo · Web card only", "Demo · Apenas cartão web")}
            </small>
          )}
          <div className="row">
            {["png", "svg"].map((x) => (
              <button key={x} onClick={() => download(s.join, x)}>
                {x.toUpperCase()}
              </button>
            ))}
            <button onClick={() => window.print()}>
              <Printer />
              {t("Print", "Imprimir")}
            </button>
          </div>
        </article>
        <section className="stack">
          <h3>
            <Smartphone />
            {t("On the customer’s phone", "No celular do cliente")}
          </h3>
          <p>
            {t(
              "Open the link, join and choose a web card or a configured wallet.",
              "Abra o link, faça a adesão e escolha o cartão web ou uma carteira configurada.",
            )}
          </p>
          {demo ? (
            <button className="primary" onClick={() => go("join")}>
              {t("Open sample enrollment", "Simular adesão")}
              <ChevronRight />
            </button>
          ) : (
            <a
              className="primary btn"
              href={s.join}
              target="_blank"
              rel="noreferrer"
            >
              {t("Open enrollment", "Abrir adesão")}
              <ExternalLink />
            </a>
          )}
          <div className="copy">
            <input
              aria-label="URL"
              value={s.join}
              readOnly
              onFocus={(e) => e.target.select()}
            />
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(s.join);
                  notify(t("Copied", "Link copiado"));
                } catch {
                  notify(
                    t("Select and copy the link", "Selecione e copie o link"),
                  );
                }
              }}
            >
              <Copy />
              {t("Copy", "Copiar")}
            </button>
          </div>
          {s.join.startsWith("http:") && (
            <p role="alert">
              {t(
                "Local only. Configure HTTPS for phones.",
                "Somente local. Configure HTTPS para celulares.",
              )}
            </p>
          )}
          <h3>
            <Nfc />
            {t("Use an NFC tag", "Usar etiqueta NFC")}
          </h3>
          <p>
            {t(
              "Write a URL record to a blank NDEF tag. Tap the tag to open enrollment. This does not read a customer wallet.",
              "Grave o link como registro URL em uma etiqueta NDEF vazia. A aproximação abre a adesão. A etiqueta não lê a carteira do cliente.",
            )}
          </p>
          {NFC ? (
            <button disabled={writing} onClick={write}>
              <Nfc />
              {t("Write blank tag", "Gravar etiqueta em branco")}
            </button>
          ) : (
            <small>
              {t(
                "This browser cannot write tags. Copy the link to an NFC writer or open this page in Chrome on a compatible Android phone.",
                "Este navegador não grava etiquetas. Copie o link para um gravador NFC ou abra esta página no Chrome de um Android compatível.",
              )}
            </small>
          )}
          <b role="status">{notice}</b>
        </section>
      </div>
      <details open>
        <summary>
          <WalletCards />{" "}
          {t(
            "How do I add it to Apple Wallet?",
            "Como adicionar à Carteira da Apple?",
          )}
        </summary>
        <WalletHelp t={t} />
      </details>
    </>
  );
}
export function Register({ s, t, call, go, demo }: Panel & { demo: boolean }) {
  const lookup = async (code: string) => {
    if (await call("lookup", { code })) go("checkout");
  };
  return (
    <>
      <p>
        {t(
          "Read the QR on the customer’s card or enter their code. Confirm the purchase on the next screen.",
          "Leia o QR do cartão do cliente ou digite o código. Confirme a compra na próxima tela.",
        )}
      </p>
      <div className="register">
        <section>
          <div className="scanGlyph">
            <QrCode />
            <Camera />
          </div>
          <h2>{t("Find a card", "Localizar cartão")}</h2>
          <Lookup t={t} lookup={lookup} />
        </section>
        <section>
          <h3>
            {demo
              ? t("Try a sample purchase", "Simule uma compra")
              : t("At the counter", "No balcão")}
          </h3>
          {demo ? (
            <>
              <p>
                {t(
                  "No camera needed. Choose a member to open the checkout.",
                  "Sem câmera. Escolha um cliente para abrir o caixa.",
                )}
              </p>
              {s.members?.map((m) => (
                <button
                  className="sampleRow"
                  key={m.id}
                  onClick={() => lookup(m.code)}
                >
                  <span className="avatar">
                    {m.name
                      .split(" ")
                      .map((x) => x[0])
                      .join("")}
                  </span>
                  <span>
                    {m.name}
                    <small>{m.code}</small>
                  </span>
                  <b>
                    {m.balance} / {s.live?.goal}
                  </b>
                  <ChevronRight />
                </button>
              ))}
            </>
          ) : (
            <>
              <ContactRound />
              <p>
                {t(
                  "Ask the member to open their card and show their personal code. A lookup never changes the balance.",
                  "Peça o código individual no cartão do cliente. A consulta não altera o saldo.",
                )}
              </p>
            </>
          )}
          {s.role !== "cashier" && (
            <button onClick={() => go("share")}>
              <Nfc />
              {t(
                "New customer? Show shop QR",
                "Novo cliente? Mostrar QR da loja",
              )}
            </button>
          )}
        </section>
      </div>
    </>
  );
}
