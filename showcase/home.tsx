// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { createRoot } from "react-dom/client";
import {
  Star,
  ArrowRight,
  ScanLine,
  Paintbrush,
  Gift,
  BookOpen,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";
import { Mark } from "../src/Card";
import { Language, portuguese } from "../src/Language";
import "@fontsource-variable/inter/index.css";
import "../src/style.css";
import "./home.css";
const source = (import.meta as unknown as { env: { SOURCE: string } }).env
  .SOURCE;
function Home() {
  const [pt, set] = useState(portuguese),
    [copied, copy] = useState(false),
    t = (a: string, b: string) => (pt ? b : a);
  document.documentElement.lang = pt ? "pt-BR" : "en";
  const guide = source + "/blob/HEAD/docs/blueprint.md";
  const prompt =
    t(
      "Read this product specification and design an independent loyalty system from scratch. Use your own code and artwork. Ask me for my brand and goals, then implement and test the web card first. ",
      "Leia esta especificação e crie um sistema de fidelidade independente do zero. Use código e arte próprios. Pergunte sobre minha marca e minhas metas, depois implemente e teste primeiro o cartão web. ",
    ) +
    guide +
    t(" See the reference project at ", " Consulte o projeto de referência em ") +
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
      <section>
        <b>OPEN SOURCE · Apache-2.0</b>
        <h1>
          {t("Loyalty cards.", "Fidelidade.")}{" "}
          <span>{t("Your way.", "Do seu jeito.")}</span>
        </h1>
        <p>
          {t(
            "Explore an open-source example of a loyalty program. Try the checkout, then use the guide to build your own system.",
            "Explore um exemplo aberto de programa de fidelidade. Teste o caixa e siga o guia para criar seu próprio sistema.",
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
      <a href="./demo/">
        <img src="./studio.png" alt="OpenPass Card Studio" />
      </a>
      <section id="how">
        <h2>
          {t(
            "From the first stamp to a free coffee",
            "Do primeiro carimbo ao café grátis",
          )}
        </h2>
        <div className="steps">
          {[Paintbrush, ScanLine, Gift].map((Icon, i) => (
            <article key={i}>
              <Icon />
              <h3>
                {
                  [
                    t("Design your card", "Personalize o cartão"),
                    t("Share one link", "Compartilhe um link"),
                    t("Reward a regular", "Entregue a recompensa"),
                  ][i]
                }
              </h3>
              <p>
                {
                  [
                    t(
                      "Change the colors, logo and goal. Switch between Apple and Google layouts. A draft keeps published rules intact.",
                      "Troque cor, logo e meta. Compare os layouts da Apple e do Google. O rascunho preserva as regras publicadas.",
                    ),
                    t(
                      "The shop QR opens enrollment. Each customer gets a private web card with a separate code. Native wallets require issuer credentials.",
                      "O QR da loja abre a adesão. Cada cliente recebe um cartão web privado com outro código. As carteiras nativas exigem credenciais do emissor.",
                    ),
                    t(
                      "Try the checkout with Lia. Add the eighth stamp, confirm redemption and check the receipt. Scanning alone never earns points.",
                      "Teste o caixa com Lia. Adicione o oitavo carimbo, confirme o resgate e confira o comprovante. Ler o código sozinho não gera pontos.",
                    ),
                  ][i]
                }
              </p>
            </article>
          ))}
        </div>
        <a href="./demo/" className="btn primary">
          {t("Try the demo", "Testar a demo")}
          <ArrowRight />
        </a>
        <p>
          {t(
            "The preview only uses fictional data in this browser. Reset it anytime. Each device starts its own demo.",
            "A prévia usa dados fictícios neste navegador. Reinicie quando quiser. Cada aparelho começa uma demo independente.",
          )}
        </p>
      </section>
      <section id="wallets">
        <b>QR · NFC · WALLET</b>
        <h2>{t("Which code do I scan?", "Qual código eu escaneio?")}</h2>
        <div className="steps">
          <article>
            <h3>{t("At the counter", "No balcão")}</h3>
            <p>
              {t(
                "Print the shop QR or write the enrollment link to a blank NFC tag. Customers scan or tap it with their phone.",
                "Imprima o QR da loja ou grave o link de adesão numa etiqueta NFC vazia. O cliente lê o QR ou aproxima o celular da etiqueta.",
              )}
            </p>
            <a className="btn" href="./demo/?view=share">
              {t("Show shop QR", "Mostrar QR da loja")}
              <ArrowRight />
            </a>
          </article>
          <article>
            <h3>{t("On your phone", "No celular")}</h3>
            <p>
              {t(
                "Join and open the web card. On a configured server, tap Add to Apple Wallet or Add to Google Wallet and confirm. This demo uses the web card.",
                "Faça a adesão e abra o cartão web. Na loja configurada, toque em Adicionar à Carteira da Apple ou do Google e confirme. A demo usa o cartão web.",
              )}
            </p>
            <a className="btn" href="./demo/?view=card">
              {t("View sample card", "Ver cartão de exemplo")}
              <ArrowRight />
            </a>
          </article>
          <article>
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
        <p>
          {t(
            "With store coordinates set, Apple Wallet may show the pass nearby with a message based on the remaining stamps. The device controls when it appears.",
            "Com as coordenadas da loja, a Carteira da Apple pode sugerir o passe nas proximidades e mostrar quantos carimbos faltam. O aparelho decide quando exibir.",
          )}
        </p>
        <a className="btn" href="./demo/?tour=1">
          {t("Start guided tour", "Iniciar tutorial")}
        </a>
      </section>
      <section id="install">
        <b>{t("PROJECT GUIDE", "GUIA DO PROJETO")}</b>
        <h2>{t("Build your own system", "Crie seu próprio sistema")}</h2>
        <p>
          {t(
            "Use this portfolio project as a reference. Start with the AI blueprint or adapt the code in your own repository. You manage deployment, security and updates. No ongoing maintenance or support is promised.",
            "Use este projeto de portfólio como referência. Comece pelo guia para IA ou adapte o código no seu repositório. A instalação, a segurança e as atualizações ficam com você. Não há compromisso de manutenção ou suporte.",
          )}
        </p>
        <p>
          {t(
            "If your version keeps this setup script, install Node.js 24 and Docker with Compose. In your own project run",
            "Se a sua versão mantiver o instalador deste exemplo, instale Node.js 24 e Docker com Compose. Na pasta do seu projeto, execute",
          )}{" "}
          <code>node setup.mjs</code>.{" "}
          {t(
            "Open localhost:3000 and enter the one-time code. Use HTTPS for your store.",
            "Abra localhost:3000 e informe o código único. Use HTTPS para atender seus clientes.",
          )}
        </p>
        <p>{t("You may sell your own version without crediting the author on screen. Include the license and required notices when redistributing it.","Você pode vender sua versão sem exibir créditos ao autor na tela. Ao redistribuir, inclua a licença e os avisos obrigatórios.")} <a href="./LICENSE.txt">Apache-2.0</a></p>
        {source && (
          <>
            <div className="actions">
              <a
                className="btn primary"
                href={
                  source + (pt ? "/blob/HEAD/docs/pt-BR.md" : "#installation")
                }
              >
                <BookOpen />
                {t("Installation guide", "Guia de instalação")}
              </a>
              <a className="btn" href={source}>
                {t("View on GitHub", "Ver no GitHub")}
              </a>
            </div>
            <p>
              {t(
                "Like the project? Open GitHub and click Star to bookmark it.",
                "Gostou? Abra o GitHub e clique em Star para salvar o projeto.",
              )}
            </p>
            <article className="ai">
              <h3>{t("Build from scratch with AI", "Crie do zero com IA")}</h3>
              <p>
                {t(
                  "Share the blueprint with your assistant. It explains the flows, data model and acceptance tests independently of the code.",
                  "Compartilhe o guia com sua IA. Ele explica fluxos, modelo de dados e testes sem depender do código.",
                )}
              </p>
              <code>{prompt}</code>
              <div className="actions">
                <button
                  className="primary"
                  onClick={async () => {
                    await navigator.clipboard.writeText(prompt);
                    copy(true);
                    setTimeout(() => copy(false), 2000);
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                  {copied
                    ? t("Copied", "Copiado")
                    : t("Copy prompt", "Copiar prompt")}
                </button>
                <a href={guide}>{t("Read blueprint", "Ler guia")}</a>
              </div>
            </article>
          </>
        )}
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Home />);
