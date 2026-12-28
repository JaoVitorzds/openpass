// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { createRoot } from "react-dom/client";
import {
  Star,
  MapPin,
  GraduationCap,
  QrCode,
  Smartphone,
  ArrowRight,
  ScanLine,
  Paintbrush,
  Gift,
  BookOpen,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";
import { cafe } from "../src/domain";
import { Apple, Mark } from "../src/Card";
import { Language, portuguese } from "../src/Language";
import "@fontsource-variable/inter/index.css";
import "../src/styles/base.css";
import "../src/styles/card.css";
import "./home.css";
const studio = new URL("../docs/screenshots/studio.png", import.meta.url).href;
const studioPt = new URL("../docs/screenshots/studio-pt.png", import.meta.url)
  .href;
const source = (import.meta as unknown as { env: { SOURCE: string } }).env
  .SOURCE;
function Home() {
  const [pt, set] = useState(portuguese),
    [copied, copy] = useState(false),
    [manualCopy, setManualCopy] = useState(false),
    t = (a: string, b: string) => (pt ? b : a);
  document.documentElement.lang = pt ? "pt-BR" : "en";
  const guide = source + "/blob/HEAD/docs/blueprint.md";
  const prompt =
    t(
      "Read this product specification and design an independent loyalty system from scratch. Use your own code and artwork. Ask me for my brand and goals, then implement and test the web card first. ",
      "Leia esta especificação e crie um sistema de fidelidade independente do zero. Use código e arte próprios. Pergunte sobre minha marca e minhas metas, depois implemente e teste primeiro o cartão web. ",
    ) +
    guide +
    t(
      " See the reference project at ",
      " Consulte o projeto de referência em ",
    ) +
    source;
  return (
    <main className="home">
      <header>
        <div className="word">
          <Mark />
          OpenPass
        </div>
        <Language {...{ pt, set }} />
        <a className="btn" href="#install">
          {t("Build your own", "Crie o seu")}
        </a>
        {source && (
          <a className="btn star" href={source}>
            <Star />
            {t("Star on GitHub", "Dar estrela no GitHub")}
          </a>
        )}
      </header>
      <section className="intro">
        <b>OPEN SOURCE · Apache-2.0</b>
        <h1>
          {t("Loyalty cards.", "Fidelidade.")}{" "}
          <span>{t("Your way.", "Do seu jeito.")}</span>
        </h1>
        <p>
          {t(
            "Design a loyalty card, try the checkout and learn how to build your own system.",
            "Personalize um cartão de fidelidade, teste o caixa e veja como criar seu próprio sistema.",
          )}
        </p>
        <div className="actions">
          <a className="btn primary" href="./demo/">
            {t("Try the demo", "Testar a demo")}
            <ArrowRight />
          </a>
          <a className="btn" href="#how">
            {t("How it works", "Como funciona")}
          </a>
        </div>
        <small>
          {t("No signup · 60 seconds", "Sem cadastro · 60 segundos")}
        </small>
      </section>
      <figure className="showcasePreview">
        <img
          src={pt ? studioPt : studio}
          alt={t(
            "Card Studio with the Café Aurora loyalty card",
            "Card Studio com o cartão de fidelidade do Café Aurora",
          )}
          width="1440"
          height="900"
        />
        <Apple
          d={cafe}
          n={7}
          code="MC-03842157"
          t={t}
          qr={new URL("./demo/?view=card", document.baseURI).href}
        />
        <figcaption>
          {t(
            "Card Studio preview · Café Aurora",
            "Prévia do Card Studio · Café Aurora",
          )}
        </figcaption>
      </figure>
      <section id="how">
        <b>{t("HOW IT WORKS", "COMO FUNCIONA")}</b>
        <h2>
          {t(
            "From the first stamp to a free coffee",
            "Do primeiro carimbo ao café grátis",
          )}
        </h2>
        <div className="steps">
          {[Paintbrush, ScanLine, Gift].map((Icon, i) => (
            <article key={i}>
              <Icon aria-hidden />
              <h3>
                {
                  [
                    t("Design the card", "Crie o cartão"),
                    t("Share one link", "Divulgue o link"),
                    t("Reward a regular", "Libere o prêmio"),
                  ][i]
                }
              </h3>
              <p>
                {
                  [
                    t(
                      "Pick your colors, add a logo and set a goal. Preview the design before applying it.",
                      "Escolha as cores, adicione o logo e defina a meta. Confira a prévia antes de aplicar as mudanças.",
                    ),
                    t(
                      "Use the same sign-up link for everyone. Each customer gets a web card with a unique QR code.",
                      "Use um único link de cadastro para a loja. Cada cliente recebe um cartão web com um QR exclusivo.",
                    ),
                    t(
                      "Give Lia her eighth stamp at checkout. Confirm the free coffee and check the receipt.",
                      "No caixa, dê o oitavo carimbo à Lia. Confirme o resgate do café grátis e confira o comprovante.",
                    ),
                  ][i]
                }
              </p>
            </article>
          ))}
        </div>
        <a href="./demo/?tour=1" className="btn primary">
          <GraduationCap />
          {t("Start guided tour", "Iniciar tutorial")}
        </a>
        <p className="demoNote">
          {t(
            "The demo uses fictional data saved only in this browser. You can reset it anytime.",
            "Os dados fictícios ficam só neste navegador. Você pode reiniciar a demo quando quiser.",
          )}
        </p>
      </section>
      <section id="wallets">
        <b>QR · NFC · WALLET</b>
        <h2>{t("Which code do I scan?", "Qual código eu escaneio?")}</h2>
        <div className="steps">
          <article>
            <QrCode aria-hidden />
            <h3>{t("At the counter", "No balcão")}</h3>
            <p>
              {t(
                "Display the shop QR or save the sign-up link to an NFC tag. Customers scan or tap to join.",
                "Exponha o QR da loja ou grave o link de cadastro numa etiqueta NFC. O cliente lê o QR ou aproxima o celular.",
              )}
            </p>
            <a className="btn" href="./demo/?view=share">
              {t("Show shop QR", "Mostrar QR da loja")}
              <ArrowRight />
            </a>
          </article>
          <article>
            <Smartphone aria-hidden />
            <h3>{t("On your phone", "No celular")}</h3>
            <p>
              {t(
                "Open the web card. If the shop has set up Apple Wallet or Google Wallet, tap Add and confirm. This demo uses the web card.",
                "Abra o cartão web. Se a loja configurou a Apple Wallet ou o Google Wallet, toque em Adicionar e confirme. A demo usa o cartão web.",
              )}
            </p>
            <a className="btn" href="./demo/?view=card">
              {t("View web card", "Ver cartão web")}
              <ArrowRight />
            </a>
          </article>
          <article>
            <ScanLine aria-hidden />
            <h3>{t("For each purchase", "A cada compra")}</h3>
            <p>
              {t(
                "Staff scan the personal QR or enter the code under it. The cashier confirms each stamp or redemption.",
                "O atendente lê o QR individual ou digita o código abaixo dele. O caixa confirma cada carimbo ou resgate.",
              )}
            </p>
            <a className="btn" href="./demo/?view=scan">
              {t("Open checkout", "Abrir caixa")}
              <ArrowRight />
            </a>
          </article>
        </div>
        <div className="nearbyNote">
          <MapPin aria-hidden />
          <p>
            {t(
              "With store coordinates set, Apple Wallet may show the pass nearby with a message based on the remaining stamps. The device controls when it appears.",
              "Com as coordenadas da loja, a Carteira da Apple pode sugerir o passe nas proximidades e mostrar quantos carimbos faltam. O aparelho decide quando exibir.",
            )}
          </p>
        </div>
      </section>
      <section id="install">
        <b>{t("PROJECT GUIDE", "GUIA DO PROJETO")}</b>
        <h2>{t("Build your own system", "Crie seu próprio sistema")}</h2>
        <p className="guideIntro">
          {t(
            "Use this portfolio project as a reference. Adapt a copy in your own repository or build from scratch with the AI guide.",
            "Use este projeto de portfólio como referência. Adapte uma cópia no seu repositório ou comece do zero com o guia para IA.",
          )}
        </p>
        <div className="guideOptions">
          <article>
            <h3>{t("Run your own copy", "Instale sua versão")}</h3>
            <p>
              {t(
                "If you keep the example installer, install Node.js 24 and Docker with Compose. In your project folder, run",
                "Se mantiver o instalador do exemplo, instale o Node.js 24 e o Docker com Compose. Na pasta do projeto, execute",
              )}
            </p>
            <code>node setup.mjs</code>
            <p>
              {t(
                "Open localhost:3000 and enter the one-time code. Use HTTPS for your store.",
                "Abra localhost:3000 e informe o código único. Use HTTPS para atender seus clientes.",
              )}
            </p>
            {source && (
              <div className="actions">
                <a
                  className="btn primary"
                  href={
                    source +
                    (pt
                      ? "/blob/HEAD/docs/pt-BR.md#instalação-independente"
                      : "#installation")
                  }
                >
                  <BookOpen />
                  {t("Installation guide", "Guia de instalação")}
                </a>
                <a className="btn" href={source}>
                  {t("View on GitHub", "Ver no GitHub")}
                </a>
              </div>
            )}
          </article>
          {source && (
            <article className="ai">
              <h3>{t("Build from scratch with AI", "Crie do zero com IA")}</h3>
              <p>
                {t(
                  "Share the blueprint with your assistant. It explains the flows, data model and acceptance tests independently of the code.",
                  "Compartilhe o guia com sua IA. Ele explica fluxos, modelo de dados e testes sem depender do código.",
                )}
              </p>
              <details key={String(manualCopy)} open={manualCopy || undefined}>
                <summary>{t("Preview prompt", "Ver prompt")}</summary>
                {manualCopy && (
                  <p role="status">
                    {t(
                      "Select the text below and copy it manually.",
                      "Selecione o texto abaixo e copie manualmente.",
                    )}
                  </p>
                )}
                <code>{prompt}</code>
              </details>
              <div className="actions">
                <button
                  className="primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(prompt);
                      setManualCopy(false);
                      copy(true);
                      setTimeout(() => copy(false), 2000);
                    } catch {
                      setManualCopy(true);
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                  {copied
                    ? t("Copied", "Copiado")
                    : t("Copy prompt", "Copiar prompt")}
                </button>
                <a className="btn" href={guide}>
                  {t("Read blueprint", "Ler guia")}
                </a>
              </div>
            </article>
          )}
        </div>
        <footer>
          <p>
            {t(
              "You manage hosting, security and updates. This example comes without ongoing support or maintenance.",
              "Você cuida da hospedagem, da segurança e das atualizações. O exemplo não inclui suporte ou manutenção contínua.",
            )}
          </p>
          <p>
            <a href="./LICENSE.txt">Apache-2.0</a> ·{" "}
            {t(
              "You can sell your version without on-screen credits. Include the license and required notices when redistributing it.",
              "Você pode vender sua versão sem exibir créditos na tela. Ao redistribuir, inclua a licença e os avisos obrigatórios.",
            )}
          </p>
        </footer>
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Home />);
