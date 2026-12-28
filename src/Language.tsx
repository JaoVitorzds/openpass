// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
export function portuguese() {
  return localStorage.getItem("op-lang")
    ? localStorage.getItem("op-lang") === "pt"
    : navigator.language.toLowerCase().startsWith("pt");
}
export function Language({
  pt,
  set,
}: {
  pt: boolean;
  set: (pt: boolean) => void;
}) {
  return (
    <div
      className="languages"
      role="group"
      aria-label={pt ? "Idioma" : "Language"}
    >
      {["English", "Português do Brasil"].map((v, i) => (
        <button
          aria-label={v}
          title={v}
          key={v}
          aria-pressed={!!i === pt}
          onClick={() => {
            set(!!i);
            localStorage.setItem("op-lang", i ? "pt" : "en");
            document.documentElement.lang = i ? "pt-BR" : "en";
          }}
        >
          <svg viewBox="0 0 30 20" width="24" aria-hidden>
            {i ? (
              <>
                <path fill="#029749" d="M0 0H30V20H0Z" />
                <path fill="#ffdf00" d="M2 10L15 2L28 10L15 18Z" />
                <circle fill="#042780" cx="15" cy="10" r="4.7" />
                <path stroke="white" fill="none" d="M10.6 8.6Q16 8 19.2 12" />
              </>
            ) : (
              <>
                <path fill="white" d="M0 0H30V20H0Z" />
                {Array.from({ length: 7 }, (_, j) => (
                  <rect
                    key={j}
                    width="30"
                    height={20 / 13}
                    y={(j * 40) / 13}
                    fill="#b22234"
                  />
                ))}
                <rect width="13" height="10.77" fill="#3c3b6e" />
                {Array.from({ length: 20 }, (_, j) => (
                  <circle
                    key={j}
                    fill="white"
                    r=".58"
                    cx={1.7 + (j % 5) * 2.4}
                    cy={1.6 + Math.floor(j / 5) * 2.5}
                  />
                ))}
              </>
            )}
          </svg>
          <span>{i ? "PT" : "EN"}</span>
        </button>
      ))}
    </div>
  );
}
