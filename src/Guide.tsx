// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowRight,
  ArrowLeft,
  X,
  GraduationCap,
  Smartphone,
  ScanLine,
  WalletCards,
} from "lucide-react";
import type { T } from "./Card";
export const tourKey = () =>
  location.pathname.replace(/\/$/, "") + ":openpass:tour-v1";
export function WalletHelp({ t }: { t: T }) {
  return (
    <div className="walletHelp stack">
      <div>
        <Smartphone />
        <div>
          <b>{t("1. Scan the shop QR", "1. Escaneie o QR da loja")}</b>
          <p>
            {t(
              "Use the phone camera to open enrollment. Tap Open web card.",
              "Use a câmera do celular para abrir a adesão. Toque em Abrir cartão web.",
            )}
          </p>
        </div>
      </div>
      <div>
        <WalletCards />
        <div>
          <b>{t("2. Save to your phone", "2. Salve no celular")}</b>
          <p>
            {t(
              "In Safari, tap Share → Add to Home Screen. For a native pass, open the card on your phone and tap Add to Apple Wallet or Add to Google Wallet. Confirm in the wallet.",
              "No Safari, toque em Compartilhar → Adicionar à Tela de Início. Para o passe nativo, abra o cartão no celular, toque em Adicionar à Carteira da Apple ou do Google e confirme na carteira.",
            )}
          </p>
        </div>
      </div>
      <p className="hint">
        {t(
          "The native buttons appear only when a shop has configured its own issuer credentials. This demo only provides web cards. The Studio switches are previews.",
          "Os botões nativos só aparecem quando a loja configura as próprias credenciais. Esta demo oferece o cartão web. Os seletores do Studio são prévias.",
        )}
      </p>
      <div>
        <ScanLine />
        <div>
          <b>{t("3. At checkout", "3. Na hora da compra")}</b>
          <p>
            {t(
              "Show the QR on your card. Staff open Scanner → Use camera or type your code. Only a confirmed action changes your balance.",
              "Mostre o QR do cartão. O atendente abre Caixa → Usar câmera ou digita o código. Só a confirmação altera o saldo.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
export function Guide({
  t,
  page,
  step,
  set,
  go,
  full,
  redeemed,
}: {
  t: T;
  page: string;
  step: number;
  set: (v: number) => void;
  go: (p: string) => void;
  full: boolean;
  redeemed: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, place] = useState<CSSProperties>({});
  const close = () => {
    localStorage.setItem(tourKey(), "seen");
    set(-1);
  };
  const steps = [
    [
      t("Welcome to OpenPass", "Conheça o OpenPass"),
      t(
        "Run a coffee shop in one minute. Make a card, see how a customer joins and try a purchase with Lia. Everything here is fictional.",
        "Em um minuto, experimente uma cafeteria. Personalize um cartão, veja a adesão e teste uma compra com Lia. Aqui, todos os dados são fictícios.",
      ),
      "",
    ],
    [
      t("Make it yours", "Deixe com a sua cara"),
      t(
        "Pick a color below. Change the program name and check Preview. Content sets the reward. Rules define how customers earn it.",
        "Toque em uma cor e mude o nome. Confira em Prévia. Em Conteúdo, escolha a recompensa. Em Regras, defina como ganhá-la.",
      ),
      ".colors",
    ],
    [
      t("Where do customers join?", "Como o cliente entra?"),
      t(
        "Open Preview enrollment. Use Shop QR & NFC in the menu to print the code or write the same link to a tag.",
        "Toque em Ver adesão. No menu, QR da loja e NFC permite imprimir o código ou gravar o link em uma etiqueta.",
      ),
      ".bar .primary",
    ],
    [
      t("One QR for the shop", "Um QR para a loja"),
      t(
        "This page opens from a printed QR. Open the web card to see the separate customer code.",
        "O QR impresso abre esta página. Toque em Abrir cartão web para ver o código individual.",
      ),
      ".public .primary",
    ],
    [
      t("Save on your phone", "Salve no celular"),
      t(
        "Show this personal QR at checkout. Safari can add the site to your Home Screen. Native Wallet buttons appear here only for configured issuers, outside this demo.",
        "Mostre este QR no caixa. O Safari pode salvar o site na Tela de Início. Os botões de carteira nativa aparecem aqui só para lojas configuradas, fora da demo.",
      ),
      ".barcode",
    ],
    [
      t("Try a purchase", "Teste uma compra"),
      t(
        "Click Try the checkout. Lia already has seven stamps. The scanner uses published rules, even while you edit.",
        "Clique em Testar caixa. Lia já tem sete carimbos. O caixa usa as regras publicadas, mesmo enquanto você edita.",
      ),
      ".try,.mobile .lucide-scan-line",
    ],
    [
      t("One stamp left", "Falta um carimbo"),
      t(
        "Tap Add stamp to record a sample purchase. Scanning alone never changes a balance.",
        "Toque em Adicionar carimbo para registrar uma compra de exemplo. Ler o código sozinho não altera o saldo.",
      ),
      ".checkout footer .primary",
    ],
    [
      t("Reward unlocked", "Recompensa liberada"),
      t(
        "Redeem the reward and confirm. The next cycle starts at zero.",
        "Toque em Resgatar e confirme. O próximo ciclo começa do zero.",
      ),
      ".checkout footer .primary",
    ],
    [
      t("Check the receipt", "Confira o comprovante"),
      t(
        "View activity shows both actions. Find the same balance in Members → Lia Costa.",
        "Ver extrato mostra as duas operações. O mesmo saldo aparece em Clientes → Lia Costa.",
      ),
      ".checkout footer button:last-child",
    ],
    [
      t("Ready for your shop?", "Quer usar na sua loja?"),
      t(
        "Build your own version using the reference guide. Choose your brand and reward, set up HTTPS and print your shop QR. You manage your installation and updates. Wallet credentials are optional.",
        "Use o guia para criar a sua versão. Defina marca e recompensa, configure HTTPS e imprima o QR da loja. A instalação e as atualizações ficam com você. As carteiras nativas são opcionais.",
      ),
      "",
    ],
  ];
  const selector = steps[step][2];
  function next(v: number) {
    if (v >= steps.length) {
      close();
      return;
    }
    if (v <= 2 || v === 5) go("studio");
    if (v === 3) go("join");
    if (v === 4) go("card");
    if (v === 6 && page !== "checkout") {
      Array.from(
        document.querySelectorAll<HTMLElement>(
          ".try,.mobile button:last-child",
        ),
      )
        .find((x) => x.offsetWidth)
        ?.click();
      return;
    }
    if (v === 7 && !full) v = 9;
    if (v === 8 && !redeemed) v = 9;
    set(v);
  }
  useEffect(() => {
    localStorage.setItem(tourKey(), "seen");
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (page === "join" && step === 2) set(3);
    if (page === "card" && step === 3) set(4);
    if (page === "checkout" && step >= 5 && step < 8)
      set(redeemed ? 8 : full ? 7 : 6);
    if (!["studio", "join", "card", "checkout"].includes(page)) close();
  }, [page, full, redeemed, step]);
  useLayoutEffect(() => {
    const el = selector
      ? Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
          (v) => v.getBoundingClientRect().width,
        )
      : null;
    const target = el?.closest("button") || el;
    target?.classList.add("tourFocus");
    if (
      target &&
      (target.getBoundingClientRect().bottom > innerHeight ||
        target.getBoundingClientRect().top < 0)
    )
      target.scrollIntoView({ block: "center" });
    function measure() {
      const box = ref.current!,
        h = box.offsetHeight,
        w = box.offsetWidth;
      if (!target) {
        place({
          left: (innerWidth - w) / 2,
          top: Math.max(10, (innerHeight - h) / 2),
        });
        return;
      }
      const r = target.getBoundingClientRect(),
        center = r.left + r.width / 2,
        left = Math.max(12, Math.min(center - w / 2, innerWidth - w - 12)),
        above = r.top > h + 25 && r.bottom + h + 25 > innerHeight;
      box.dataset.side = above ? "bottom" : "top";
      place({
        left,
        top: Math.max(
          8,
          Math.min(innerHeight - h - 8, above ? r.top - h - 18 : r.bottom + 18),
        ),
        "--pointer": Math.min(w - 28, Math.max(28, center - left)) + "px",
      } as CSSProperties);
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      target?.classList.remove("tourFocus");
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [step, page, t("a", "b")]);
  return (
    <>
      {!selector && <div className="tourShade" onClick={close} />}
      <div
        role="dialog"
        aria-label={steps[step][0]}
        ref={ref}
        style={position}
        className={"guide " + (selector ? "pointed" : "")}
      >
        <div className="row">
          <b>
            <GraduationCap /> {t("Quick tour", "Guia rápido")} · {step + 1}/
            {steps.length}
          </b>
          <button onClick={close} aria-label={t("Close guide", "Fechar guia")}>
            <X />
          </button>
        </div>
        <h3>{steps[step][0]}</h3>
        <p>{steps[step][1]}</p>
        {step === 9 && (
          <a href={location.pathname.includes("/demo/") ? "../#install" : "/"}>
            {t("Installation guide", "Guia de instalação")}
          </a>
        )}
        <div className="row">
          <button onClick={close}>{t("Skip tour", "Pular guia")}</button>
          {step > 0 && step < 6 && (
            <button
              aria-label={t("Previous", "Anterior")}
              onClick={() => next(step - 1)}
            >
              <ArrowLeft />
            </button>
          )}
          <button className="primary" onClick={() => next(step + 1)}>
            {step === 0
              ? t("Start", "Começar")
              : step === 9
                ? t("Finish", "Concluir")
                : t("Next", "Avançar")}
            <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}
