// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import {
  sample,
  populate,
  apply,
  schema,
  type State,
  type Action,
} from "./domain";
export type RequestData = Record<string, unknown>;
export type Send = (op: string, data?: RequestData) => Promise<State>;
export const api: Send = async (op, data = {}) => {
  const res = await fetch("/api/v1/" + op, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw Error(
      (await res.json().catch(() => null))?.error || "Connection failed",
    );
  return res.json();
};
export function local(): Send {
  const base = new URL("./", location.href).href;
  const key = "openpass:v1:" + base;
  return async (op, data = {}) => {
    const raw = localStorage.getItem(key);
    let s: State & { until?: number } = raw ? JSON.parse(raw) : sample();
    if ((s.until || 0) < Date.now() || op === "reset")
      s = { ...sample(), until: Date.now() + 86400000 };
    populate(s);
    s.join = base + "?view=join";
    if (op === "draft") {
      if (s.version !== data.version)
        throw Error("Reload to get the latest draft");
      s.design = schema.parse(data.design);
      s.version++;
    }
    if (op === "publish" && s.version === data.version) {
      if (s.samples!.some((m) => m.balance > s.design.goal))
        throw Error("Choose a goal at least as high as the largest balance");
      s.live = s.design;
    }
    const example = new URLSearchParams(location.search).get("member");
    const m = s.samples!.find((x) =>
      op === "lookup"
        ? x.code === data.code ||
          base + "?view=card" + (x.id === "lia" ? "" : "&member=" + x.id) ===
            data.code
        : x.id ===
          (data.member || (op === "load" ? example || "lia" : s.member?.id)),
    );
    if (!m) throw Error("Unknown card · Cartão desconhecido");
    if (op === "operate" && s.live)
      Object.assign(m, apply(m, s.live, data.action as Action, s.operator));
    s.member = m;
    populate(s);
    localStorage.setItem(key, JSON.stringify(s));
    return s;
  };
}
