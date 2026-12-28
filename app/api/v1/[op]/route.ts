// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { NextRequest, NextResponse } from "next/server";
import {
  auth,
  check,
  limit,
  pool,
  Problem,
  tx,
  url,
} from "../../../../server/db";
import { publicCard, onboard, service } from "../../../../server/service";
import { sandbox } from "../../../../server/sandbox";
import { z } from "zod";
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ op: string }> },
) {
  const { op } = await params;
  const headers = { "Cache-Control": "private, no-store" };
  try {
    check(
      req.headers.get("origin") === url &&
        req.headers.get("content-type")?.startsWith("application/json"),
      "Check PUBLIC_URL",
    );
    check(Number(req.headers.get("content-length")) < 1000000);
    const b = await req.json();
    const cookies: Record<string, string> = {};
    const set = (name: string, v: string) => {
      cookies[name] = v;
    };
    const out = (data: unknown) => {
      const res = NextResponse.json(data, { headers });
      for (const [k, v] of Object.entries(cookies))
        res.cookies.set(k, v, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          secure: url.startsWith("https:"),
          maxAge: k === "sandbox" ? 7200 : 31536000,
        });
      return res;
    };
    if (op === "boot") {
      const record = (await pool.query("SELECT * FROM installation")).rows[0];
      return out({
        setup: !record,
        name: record?.name || "OpenPass",
        pt: record?.language === "pt",
        url,
        smtp: !!process.env.SMTP_URL,
      });
    }
    const ip =
      process.env.TRUST_PROXY === "1"
        ? req.headers.get("x-real-ip") || "local"
        : "local";
    if (op === "sandbox") {
      await limit("demo" + ip, 180);
      return out(
        await sandbox(b, req.cookies.get("sandbox")?.value || "", set),
      );
    }
    if (
      ["onboard", "login", "logout", "forgot", "reset-password"].includes(op)
    ) {
      await limit(op + ip, 20);
      if (op === "onboard") await tx((db) => onboard(db, b));
      if (op === "forgot") {
        await auth().api.requestPasswordReset({
          body: { email: z.email().parse(b.email) },
        });
        return out({ ok: true });
      }
      if (op === "reset-password") {
        await auth().api.resetPassword({
          body: { newPassword: b.password, token: b.token },
        });
        return out({ ok: true });
      }
      const response =
        op === "logout"
          ? await auth().api.signOut({ headers: req.headers, asResponse: true })
          : await auth().api.signInEmail({
              body: { email: b.email, password: b.password },
              headers: req.headers,
              asResponse: true,
            });
      const res = out({ ok: true });
      for (const cookie of response.headers.getSetCookie())
        res.headers.append("Set-Cookie", cookie);
      return res;
    }
    if (["join", "card", "recover", "enroll", "rotate"].includes(op)) {
      if (["recover", "enroll", "rotate"].includes(op))
        await limit(op + ip, 40);
      return out(
        await tx((db) =>
          publicCard(
            db,
            op,
            b,
            req.cookies.get("op-" + b.program)?.value || "",
            set,
          ),
        ),
      );
    }
    const session = await auth().api.getSession({ headers: req.headers });
    check(session, "Sign in");
    check(
      [
        "load",
        "organization",
        "new",
        "lookup",
        "draft",
        "publish",
        "operate",
        "retry",
        "suspend",
        "anonymize",
        "import",
        "branch",
        "invite",
        "remove",
        "test",
        "wallet",
      ].includes(op),
    );
    return out(await tx((db) => service(db, op, b, session.user)));
  } catch (e) {
    const error =
      e instanceof Problem
        ? e.message
        : e instanceof z.ZodError
          ? "Check your inputs · Revise os campos"
          : "Request declined · Confira os dados e tente novamente";
    return NextResponse.json({ error }, { status: 403, headers });
  }
}
