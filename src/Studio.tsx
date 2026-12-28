// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { useRef, useState } from "react";
import {
  Undo2,
  Eye,
  Check,
  RefreshCw,
  Plus,
  Minus,
  ScanLine,
  Info,
} from "lucide-react";
import { Apple, Google, Fields, Logo, paint, type T } from "./Card";
import { colors, ink, type Design } from "./domain";
export function FileField({
  d,
  field,
  onChange,
  t,
}: {
  d: Design;
  field: "logo" | "art";
  onChange: (v: string) => void;
  t: T;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        className={"file " + field + "File"}
        onClick={() => input.current?.click()}
        aria-label={t("Replace ", "Trocar ") + field}
        style={paint(d)}
      >
        {field === "logo" ? (
          <>
            <span className="tile">
              <Logo d={d} />
            </span>
            {d.logo ? t("Custom logo", "Logo próprio") : "aurora.svg"}
            <RefreshCw />
          </>
        ) : (
          <Fields d={d} />
        )}
      </button>
      <input
        ref={input}
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            if (
              f.size > 5000000 ||
              !["image/png", "image/jpeg", "image/webp"].includes(f.type)
            )
              throw Error();
            const img = await createImageBitmap(f);
            const canvas = document.createElement("canvas"),
              k = Math.min(1, 800 / img.width, 600 / img.height);
            canvas.width = img.width * k;
            canvas.height = img.height * k;
            canvas
              .getContext("2d")!
              .drawImage(img, 0, 0, canvas.width, canvas.height);
            const url = canvas.toDataURL("image/webp", 0.82);
            if (url.length > 320000) throw Error();
            onChange(url);
          } catch {
            alert(t("Try a smaller PNG or JPEG", "Use um PNG ou JPEG menor"));
          }
          e.target.value = "";
        }}
      />
      {d[field] && (
        <button onClick={() => onChange("")}>
          {t("Restore default", "Restaurar padrão")}
        </button>
      )}
    </>
  );
}
export function Studio({
  d,
  update,
  undo,
  t,
  qr,
  checkout,
}: {
  d: Design;
  update: (v: Design) => void;
  undo?: () => void;
  t: T;
  qr: string;
  checkout?: () => void;
}) {
  const [tab, setTab] = useState(0),
    [google, toggle] = useState(false),
    [preview, show] = useState(false),
    [example, setExample] = useState(1),
    [info, explain] = useState(false);
  const change = (v: Partial<Design>) => update({ ...d, ...v });
  const goal = Math.max(2, Math.min(10000, d.goal)),
    n = [0, goal - 1, goal][example];
  const Card = google ? Google : Apple;
  const field = (k: keyof Design, title: string, num = false) => (
    <label>
      {title}
      <input
        type={num ? "number" : "text"}
        value={d[k]}
        maxLength={k === "info" ? 500 : k === "link" ? 400 : 60}
        onChange={(e) =>
          change({ [k]: num ? Number(e.target.value) : e.target.value })
        }
      />
    </label>
  );
  return (
    <div className={"workspace " + (preview ? "preview" : "")}>
      <div className="mobile tabs">
        {[t("Edit", "Editar"), t("Preview", "Prévia")].map((x, i) => (
          <button
            key={i}
            aria-pressed={preview === !!i}
            onClick={() => show(!!i)}
          >
            {x}
          </button>
        ))}
        {checkout && (
          <button onClick={checkout}>
            <ScanLine />
            {t("Try the checkout", "Testar caixa")}
          </button>
        )}
      </div>
      <section className="editor">
        <div className="row">
          <h1>Card Studio</h1>
          <button
            disabled={!undo}
            aria-label={t("Undo", "Desfazer")}
            onClick={undo}
          >
            <Undo2 />
          </button>
        </div>
        <small className="intro">
          {t(
            "Customize the sample. Your customers keep the published version until you apply changes.",
            "Edite o exemplo. Os clientes mantêm a versão publicada até você aplicar as mudanças.",
          )}
        </small>
        <div className="tabs">
          {[
            t("Design", "Design"),
            t("Content", "Conteúdo"),
            t("Rules", "Regras"),
          ].map((v, i) => (
            <button key={v} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {v}
            </button>
          ))}
        </div>
        {!tab ? (
          <>
            {field("name", t("Program name", "Nome do programa"))}
            <div>
              <b>Logo</b>
              <FileField
                {...{ d, t }}
                field="logo"
                onChange={(logo) => change({ logo })}
              />
            </div>
            <div>
              <b>{t("Card color", "Cor do cartão")}</b>
              <div className="colors">
                {colors.map((color) => (
                  <button
                    key={color}
                    aria-label={color}
                    aria-pressed={d.color === color}
                    onClick={() => change({ color })}
                  >
                    <span style={{ background: color, color: ink(color) }}>
                      {d.color === color && <Check />}
                    </span>
                  </button>
                ))}
              </div>
              <div className="hex">
                <input
                  aria-label={t("Choose color", "Escolha a cor")}
                  type="color"
                  value={d.color}
                  onChange={(e) =>
                    change({ color: e.target.value.toUpperCase() })
                  }
                />
                <input
                  aria-label="Hex"
                  value={d.color}
                  onChange={(e) => change({ color: e.target.value })}
                />
              </div>
              {ink(d.color) !== "#FFF6E3" && (
                <small>
                  {t(
                    "Text adjusted for contrast",
                    "Contraste do texto ajustado",
                  )}{" "}
                  · {ink(d.color)}
                </small>
              )}
            </div>
            <div>
              <b>{t("Strip artwork", "Arte da faixa")}</b>
              <FileField
                {...{ d, t }}
                field="art"
                onChange={(art) => change({ art })}
              />
            </div>
            <div>
              <b>
                {d.mode === "stamps"
                  ? t("Stamp goal", "Meta de carimbos")
                  : t("Goal", "Meta")}
              </b>
              <div className="counter">
                <button
                  aria-label="-1"
                  onClick={() => change({ goal: Math.max(2, d.goal - 1) })}
                >
                  <Minus />
                </button>
                <input
                  aria-label="Goal"
                  type="number"
                  value={d.goal}
                  onChange={(e) => change({ goal: Number(e.target.value) })}
                />
                <button
                  aria-label="+1"
                  onClick={() => change({ goal: Math.min(10000, d.goal + 1) })}
                >
                  <Plus />
                </button>
              </div>
            </div>
          </>
        ) : tab === 1 ? (
          <>
            {field("brand", t("Store name", "Nome da loja"))}
            {field("reward", t("Reward", "Recompensa"))}
            {field("info", t("Terms & details", "Termos e detalhes"))}
            {field("link", "Link (HTTPS)")}
          </>
        ) : (
          <>
            <label>
              {t("Program type", "Tipo")}
              <select
                value={d.mode}
                onChange={(e) =>
                  change({ mode: e.target.value as Design["mode"] })
                }
              >
                {["stamps", "points", "visits", "membership"].map((v, i) => (
                  <option key={v} value={v}>
                    {t(v, ["Carimbos", "Pontos", "Visitas", "Associação"][i])}
                  </option>
                ))}
              </select>
            </label>
            {d.mode === "points" &&
              field(
                "rate",
                t(
                  "Points per unit · round down",
                  "Pontos por unidade · arredondar para baixo",
                ),
                true,
              )}
            {field("bonus", t("First purchase bonus", "Bônus inicial"), true)}
            {field(
              "days",
              t(
                "Expires after inactive days · 0 = never",
                "Dias sem uso para expirar · 0 = nunca",
              ),
              true,
            )}
            {field("tier", t("Tier at goal", "Nível ao atingir a meta"))}
            <p>
              {t(
                "Reach the goal to unlock one reward. Redeeming starts a new cycle. Excess points are capped.",
                "Atingir a meta libera uma recompensa. Resgatar reinicia o ciclo. Pontos excedentes não acumulam.",
              )}
            </p>
          </>
        )}
      </section>
      <section className="canvas">
        <div className="switch">
          {["Apple Wallet", "Google Wallet"].map((x, i) => (
            <button
              key={i}
              aria-pressed={google === !!i}
              onClick={() => toggle(!!i)}
            >
              {x}
            </button>
          ))}
          <button aria-label="Info" onClick={() => explain(!info)}>
            <Info />
          </button>
          {info && (
            <p>
              {t(
                "Apple uses a strip. Google puts a hero image below the barcode. Native layouts vary by device.",
                "Apple usa uma faixa. Google mostra a imagem abaixo do código. O layout nativo varia por aparelho.",
              )}
            </p>
          )}
        </div>
        <Card {...{ d: { ...d, goal }, n, qr, t, code: "MC-03842157" }} />
        <div className="caption">
          <Eye />
          {t("Sample preview", "Saldo de exemplo")}
          <select
            aria-label="Preview balance"
            value={example}
            onChange={(e) => setExample(+e.target.value)}
          >
            {[0, goal - 1, goal].map((v, i) => (
              <option key={i} value={i}>
                {v} / {goal}
              </option>
            ))}
          </select>
        </div>
      </section>
    </div>
  );
}
