import { createRoot } from "react-dom/client";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Mark } from "../src/Card";
import "@fontsource-variable/inter/index.css";
import "../src/style.css";
import "./home.css";
const source = (import.meta as unknown as { env: { SOURCE: string } }).env
  .SOURCE;
function Home() {
  const [pt, set] = useState(false),
    t = (a: string, b: string) => (pt ? b : a);
  return (
    <main className="home">
      <header>
        <div className="word">
          <Mark />
          OpenPass
        </div>
        <button onClick={() => set(!pt)}>{pt ? "EN" : "PT"}</button>
        <a className="btn" href="#install">
          {t("Self-host", "Instalar")}
        </a>
        {source && (
          <a className="btn" href={source}>
            {t("View on GitHub", "Ver no GitHub")}
            <ArrowUpRight />
          </a>
        )}
      </header>
      <section>
        <b>AGPL-3.0 · OPEN SOURCE · PREVIEW</b>
        <h1>
          {t("Loyalty cards.", "Fidelidade.")}{" "}
          <span>{t("Your way.", "Do seu jeito.")}</span>
        </h1>
        <p>
          {t(
            "Design a card, share a QR code and reward regulars from your browser. Run it all on your own server.",
            "Crie seu cartão, compartilhe um QR e recompense seus clientes pelo navegador. Tudo no seu servidor.",
          )}
        </p>
        <a className="btn primary" href="./demo/">
          {t("Try the demo", "Testar a demo")}
          <ArrowRight />
        </a>
      </section>
      <a href="./demo/">
        <img src="./studio.png" alt="OpenPass Card Studio" />
      </a>
      <section id="install">
        <h2>{t("Self-host OpenPass", "Instale o OpenPass")}</h2>
        <p>
          {t(
            "The interactive preview stores fictional data on this device only. The full installation uses your own database. Web cards work without Apple or Google accounts.",
            "A demo usa dados fictícios neste aparelho. A instalação completa usa seu banco de dados. O cartão web dispensa credenciais da Apple e do Google.",
          )}
        </p>
        {source && (
          <a className="btn primary" href={source + "#installation"}>
            {t("Installation guide", "Guia de instalação")}
            <ArrowUpRight />
          </a>
        )}
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Home />);
