// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { QRCodeSVG } from "qrcode.react";
import { ink, type Design } from "./domain";
import type { CSSProperties } from "react";
export type T = (en: string, pt: string) => string;
export function Mark() {
  return (
    <svg viewBox="0 0 48 40" width="42" aria-hidden>
      <g fill="currentColor" transform="rotate(-21 24 20)">
        <path d="M13 18h31v5a4 4 0 0 0 0 8v5H9v-5a4 4 0 0 0 0-8v-5z" />
        <path
          stroke="var(--surface)"
          strokeWidth="2.5"
          d="M6 4h30q3 0 3 3v4a4 4 0 0 0 0 8v3q0 3-3 3H6q-3 0-3-3v-3a4 4 0 0 0 0-8V7q0-3 3-3Z"
        />
      </g>
    </svg>
  );
}
export function Bean() {
  return (
    <svg viewBox="0 0 30 30" width="22" aria-hidden>
      <g transform="rotate(45 15 15)" fill="currentColor">
        <ellipse cx="15" cy="15" rx="9" ry="13" />
        <path
          d="M14 2C22 12 8 18 16 28"
          stroke="var(--bean,var(--surface))"
          strokeWidth="2.1"
          fill="none"
        />
      </g>
    </svg>
  );
}
function Sun() {
  return (
    <g fill="currentColor">
      <circle r="55" />
      {Array.from({ length: 15 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + (i - 7) * 11.5 + ")"}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="5"
          d="M0 -65V-98"
        />
      ))}
    </g>
  );
}
export function Logo({ d }: { d: Design }) {
  return d.logo ? (
    <img className="logo" alt="" src={d.logo} />
  ) : (
    <svg className="logo" viewBox="-112 -114 224 146" aria-hidden>
      <clipPath id="horizon">
        <path d="M-112-114H112V0H-112Z" />
      </clipPath>
      <g clipPath="url(#horizon)">
        <Sun />
      </g>
      <path d="M-108 0H108" stroke="currentColor" strokeWidth="8" />
    </svg>
  );
}
export function paint(d: Design) {
  return { "--card": d.color, "--cream": ink(d.color) } as CSSProperties;
}
export function Fields({ d }: { d: Design }) {
  if (d.art) return <img className="fields" src={d.art} alt="" />;
  return (
    <svg
      className="fields"
      viewBox="0 0 400 190"
      preserveAspectRatio="none"
      aria-hidden
    >
      <g transform="translate(197 103)">
        <Sun />
      </g>
      <path fill="currentColor" d="M0 85Q60 60 195 109Q330 68 400 80V190H0Z" />
      <path
        fill="var(--card)"
        stroke="currentColor"
        strokeWidth="2"
        d="M-5 83 C60 52 69 96 116 96Q157 98 195 111C267 81 275 112 316 93S360 64 405 83V200H-5Z"
      />
      <path
        fill="currentColor"
        d="M0 116Q72 88 255 129Q345 100 400 106V190H0Z"
      />
      {Array.from({ length: 22 }, (_, i) => {
        const x = i * 24 - 278;
        return (
          <path
            key={i}
            fill="var(--card)"
            d={`M253 130 Q${x * 0.34 + 99} ${36 + i * 4.3} ${x} 193h13 Q${x * 0.34 + 107} ${40 + i * 4.3} 253 130`}
          />
        );
      })}
      <path fill="currentColor" d="M100 190Q220 107 400 126V190Z" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = i * 25 + 95;
        return (
          <path
            key={i}
            fill="var(--card)"
            d={`M${x} 191 Q${178 + i * 11} ${130 - i * 2} 401 ${129 - i * 1.3} Q${192 + i * 11} ${130 - i * 2} ${x + 14} 191`}
          />
        );
      })}
    </svg>
  );
}
export function Stamps({ d, n }: { d: Design; n: number }) {
  return d.goal > 12 || d.mode === "points" ? (
    <progress max={d.goal} value={n} />
  ) : (
    <div className="stamps" aria-hidden>
      {Array.from({ length: d.goal }, (_, i) => (
        <i key={i} className={i < n ? "filled" : ""}>
          {i < n && <Bean />}
        </i>
      ))}
    </div>
  );
}
type Props = { d: Design; n: number; t: T; qr: string; code: string };
function Barcode({ qr, code }: { qr: string; code: string }) {
  return (
    <div className="barcode">
      <QRCodeSVG value={qr} size={154} marginSize={4} level="M" />
      <div>{code}</div>
    </div>
  );
}
export function Compact({ d, n }: Pick<Props, "d" | "n">) {
  return (
    <div className="pass compact" style={paint(d)}>
      <header>
        <b>{d.name}</b>
        <b>
          {n} / {d.goal}
        </b>
      </header>
      <Fields d={d} />
      <Stamps d={d} n={n} />
    </div>
  );
}
function Top({
  d,
  n,
  google = false,
}: {
  d: Design;
  n: number;
  google?: boolean;
}) {
  return (
    <header>
      <strong>
        <Logo d={d} />
        {d.brand}
      </strong>
      {!google && (
        <b>
          {n} / {d.goal}
        </b>
      )}
    </header>
  );
}
export function reward(d: Design, t: T) {
  return d.reward === "Free coffee" ? t(d.reward, "Café grátis") : d.reward;
}
export function Apple(p: Props) {
  const { d, n, t } = p;
  return (
    <article className="pass apple" style={paint(d)}>
      <Top {...p} />
      <Fields d={d} />
      <Stamps d={d} n={n} />
      <h2>{d.name}</h2>
      <div>
        {n >= d.goal
          ? reward(d, t) + " ✓"
          : d.goal - n === 1 &&
              d.reward === "Free coffee" &&
              d.mode === "stamps"
            ? t(
                "One more stamp for a free coffee",
                "Falta um carimbo para um café grátis",
              )
            : t("Next reward", "Próxima recompensa") + " · " + reward(d, t)}
      </div>
      <Barcode {...p} />
    </article>
  );
}
export function Google(p: Props) {
  const { d, n, t } = p;
  return (
    <article className="pass google" style={paint(d)}>
      <Top {...p} google />
      <h2>{d.name}</h2>
      <div className="split">
        <span>
          {t("Balance", "Saldo")}
          <b>
            {n} / {d.goal}
          </b>
        </span>
        <span>
          {t("Reward", "Recompensa")}
          <b>{reward(d, t)}</b>
        </span>
      </div>
      <Barcode {...p} />
      <Fields d={d} />
    </article>
  );
}
