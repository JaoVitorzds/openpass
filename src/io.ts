import { sample, apply, schema, type State, type Action } from "./domain";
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
    s.join = base + "?view=join";
    if (op === "draft") {
      if (s.version !== data.version)
        throw Error("Reload to get the latest draft");
      s.design = schema.parse(data.design);
      s.version++;
    }
    if (
      op === "lookup" &&
      data.code !== s.member?.code &&
      data.code !== s.join.replace("join", "card")
    )
      throw Error("Unknown card");
    if (op === "operate" && s.member && s.live)
      s.member = apply(s.member, s.live, data.action as Action, s.operator);
    localStorage.setItem(key, JSON.stringify(s));
    return s;
  };
}
