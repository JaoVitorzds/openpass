// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { useState, type ReactNode } from "react";
import {
  ChevronRight,
  Globe2,
  Sun,
  Moon,
  Check,
  GraduationCap,
  RotateCcw,
  MapPin,
  QrCode,
  Wallet,
  Monitor,
  Store,
  ArrowUpRight,
} from "lucide-react";
import { Logo, paint, Mark } from "./Card";
import type { Panel } from "./App";
import { permitted } from "./domain";
import { WalletHelp } from "./Guide";
import { proximity } from "./progress";
export function Preferences({
  s,
  t,
  go,
  demo,
  dark,
  theme,
  toggle,
  start,
  reset,
  admin,
}: {
  demo: boolean;
  dark: boolean;
  theme: (d: boolean) => void;
  toggle: ReactNode;
  start: () => void;
  reset: () => void;
  admin: ReactNode;
} & Panel) {
  const [tab, set] = useState(0),
    d = s.live || s.design;
  const [balance, change] = useState(d.goal - 1);
  const title = [
    t("General", "Geral"),
    t("Wallets", "Carteiras"),
    demo ? t("Demo & help", "Demo e ajuda") : t("Management", "Gestão"),
  ];
  return (
    <div className="preferences stack">
      <div className="tabs">
        {title.map((v, i) => (
          <button key={i} aria-pressed={tab === i} onClick={() => set(i)}>
            {v}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          <section className="prefsBox">
            <div className="prefInfo">
              <div className="prefGlyph">
                <Monitor />
              </div>
              <div>
                <h3>{t("Appearance", "Aparência")}</h3>
                <p>
                  {t(
                    "Choose a theme for the dashboard. Your card keeps its colors.",
                    "Escolha o tema do painel. As cores do cartão não mudam.",
                  )}
                </p>
              </div>
            </div>
            <div className="themeChoices">
              {[Sun, Moon].map((Icon, i) => (
                <button
                  key={i}
                  aria-pressed={!!i === dark}
                  onClick={() => theme(!!i)}
                >
                  <span className={"miniUI " + (i ? "night" : "")} aria-hidden>
                    <span className="rail">
                      <Mark />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="controls">
                      <b />
                      <i />
                      <i />
                      <span>
                        {["#2445E5", "#165641", "#b34525", "#532452"].map(
                          (c) => (
                            <i key={c} style={{ background: c }} />
                          ),
                        )}
                      </span>
                    </span>
                    <span className="samplePass" style={paint(d)}>
                      <span>
                        <Logo d={d} />
                        <i />
                        <i />
                      </span>
                    </span>
                  </span>
                  <span className="choiceName">
                    <Icon />
                    {i ? t("Dark", "Escuro") : t("Light", "Claro")}
                    <i>{!!i === dark && <Check />}</i>
                  </span>
                </button>
              ))}
            </div>
          </section>
          <section className="prefsBox prefLine">
            <div className="prefInfo">
              <div className="prefGlyph">
                <Globe2 />
              </div>
              <div>
                <h3>{t("Language", "Idioma")}</h3>
                <p>
                  {t(
                    "Saved in this browser.",
                    "A escolha fica salva neste navegador.",
                  )}
                </p>
              </div>
            </div>
            {toggle}
          </section>
          {permitted(s.role, "edit") && (
            <section className="prefsBox prefLine">
              <div className="prefInfo">
                <div className="tile" style={paint(d)}>
                  <Logo d={d} />
                </div>
                <div>
                  <h3>{s.orgName}</h3>
                  <p>
                    {d.name} · {s.stores.length}{" "}
                    {s.stores.length === 1
                      ? t("store", "loja")
                      : t("stores", "lojas")}
                  </p>
                </div>
              </div>
              <button className="outlined" onClick={() => go("studio")}>
                {t("Edit card", "Editar cartão")}
                <ArrowUpRight />
              </button>
            </section>
          )}
          {!demo && (
            <button className="outlined" onClick={() => set(2)}>
              <Store />
              {t("Manage this account", "Gerenciar esta conta")}
              <ChevronRight />
            </button>
          )}
        </>
      )}
      {tab === 1 && (
        <>
          <section className="prefsBox">
            <div className="prefInfo">
              <div className="prefGlyph">
                <Wallet />
              </div>
              <div>
                <h3>{t("Delivery options", "Como entregar o cartão")}</h3>
                <p>
                  {t(
                    "Web cards work immediately. Native passes require the shop’s own credentials.",
                    "O cartão web funciona de imediato. Passes nativos exigem credenciais da loja.",
                  )}
                </p>
              </div>
            </div>
            {["web", "apple", "google"].map((k, i) => (
              <div key={k} className="walletLine">
                <b>
                  {
                    [
                      t("Web card", "Cartão web"),
                      "Apple Wallet",
                      "Google Wallet",
                    ][i]
                  }
                </b>
                <span className={"tag " + (i && !s.options?.[k] ? "off" : "")}>
                  {!i || s.options?.[k]
                    ? t("Available", "Disponível")
                    : demo
                      ? t("Preview only", "Apenas prévia")
                      : t("Check setup", "Ver configuração")}
                </span>
              </div>
            ))}
            {permitted(s.role, "edit") && (
              <button className="outlined" onClick={() => go("share")}>
                <QrCode />
                {t("Shop QR & NFC", "QR da loja e NFC")}
              </button>
            )}
            {!demo && permitted(s.role, "manage") && (
              <button className="primary" onClick={() => set(2)}>
                {t("Configure providers", "Configurar provedores")}
              </button>
            )}
          </section>
          <section className="prefsBox">
            <div className="prefInfo">
              <div className="prefGlyph">
                <MapPin />
              </div>
              <div>
                <h3>{t("Nearby suggestions", "Sugestões por proximidade")}</h3>
                <p>
                  {t(
                    "Example of the text sent to Apple Wallet. Move the slider to preview a different balance.",
                    "Exemplo do texto enviado à Carteira da Apple. Arraste para simular outro saldo.",
                  )}
                </p>
              </div>
            </div>
            <div className="nearby">
              <div className="tile" style={paint(d)}>
                <Logo d={d} />
              </div>
              <div>
                <b>{d.brand}</b>
                <p>
                  {proximity({ live: d, balance, language: t("en", "pt") })}
                </p>
              </div>
            </div>
            <label>
              {t("Sample balance", "Saldo de exemplo")} · {balance} / {d.goal}
              <input
                type="range"
                min={0}
                max={d.goal}
                value={balance}
                onChange={(e) => change(+e.target.value)}
              />
            </label>
            <small>
              {t(
                "Requires a native pass, store coordinates and device permissions. Visibility and timing depend on the provider.",
                "Requer passe nativo, coordenadas da loja e permissões do aparelho. O provedor decide se e quando exibir.",
              )}
            </small>
          </section>
          {demo && (
            <details>
              <summary>
                {t("How to add a card", "Como adicionar o cartão")}
              </summary>
              <WalletHelp t={t} />
            </details>
          )}
        </>
      )}
      {tab === 2 &&
        (demo ? (
          <>
            <section className="prefsBox prefLine">
              <div className="prefInfo">
                <div className="prefGlyph">
                  <GraduationCap />
                </div>
                <div>
                  <h3>{t("Quick tour", "Guia rápido")}</h3>
                  <p>
                    {t(
                      "Try the Studio, web card and checkout.",
                      "Conheça o Studio, o cartão web e o caixa.",
                    )}
                  </p>
                </div>
              </div>
              <button className="primary" onClick={start}>
                {t("Start tutorial", "Abrir tutorial")}
              </button>
            </section>
            <section className="prefsBox prefLine">
              <div className="prefInfo">
                <div className="prefGlyph">
                  <RotateCcw />
                </div>
                <div>
                  <h3>{t("Restore examples", "Restaurar exemplos")}</h3>
                  <p>
                    {t(
                      "Clears the draft, sample purchases and rewards in this session. Language and theme stay the same.",
                      "Apaga o rascunho, as compras e os resgates desta sessão. Mantém idioma e tema.",
                    )}
                  </p>
                </div>
              </div>
              <button className="outlined danger" onClick={reset}>
                {t("Reset demo", "Reiniciar demo")}
              </button>
            </section>
          </>
        ) : (
          admin
        ))}
    </div>
  );
}
