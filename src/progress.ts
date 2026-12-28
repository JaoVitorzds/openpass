// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import type { Design } from "./domain";
export function proximity(p: {
  live: Design;
  balance: number;
  language: string;
}) {
  const left = p.live.goal - p.balance,
    pt = p.language === "pt";
  const reward =
    p.live.reward === "Free coffee" && pt ? "Café grátis" : p.live.reward;
  const unit =
    p.live.mode === "points"
      ? ["point", "ponto"]
      : p.live.mode === "stamps"
        ? ["stamp", "carimbo"]
        : ["visit", "visita"];
  if (left <= 0) return pt ? reward + " disponível" : reward + " unlocked";
  return pt
    ? (left === 1 ? "Falta " : "Faltam ") +
        left +
        " " +
        unit[1] +
        (left === 1 ? "" : "s") +
        " para ganhar " +
        reward
    : left + " " + unit[0] + (left === 1 ? "" : "s") + " to earn " + reward;
}
