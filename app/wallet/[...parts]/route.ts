// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { NextRequest } from "next/server";
import { pool, digest, check, same, url } from "../../../server/db";
import {
  AppleWalletProvider,
  GoogleWalletProvider,
  apple,
  file,
  token,
  type Pass,
} from "../../../server/providers";
type Context = { params: Promise<{ parts: string[] }> };
const reply = (
  status: number,
  data: BodyInit | null = null,
  type = "application/json",
) =>
  new Response(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
async function handle(req: NextRequest, c: Context) {
  try {
    check(url.startsWith("https:"));
    const [v, program, kind, id, action, type, serial] = (await c.params).parts;
    const get = async (where: string, ...params: string[]) =>
      (
        await pool.query(
          "SELECT m.*,p.live,o.options,o.stores,i.language FROM member m JOIN program p ON p.id=m.program JOIN org o ON o.id=m.org CROSS JOIN installation i WHERE " +
            where,
          params,
        )
      ).rows[0] as Pass & { options: Record<string, boolean> };
    const send = async (p: Pass) =>
      reply(
        200,
        new Uint8Array(await new AppleWalletProvider().issue(p)),
        "application/vnd.apple.pkpass",
      );
    if (v === "apple-service" && program === "v1") {
      if (kind === "log" && req.method === "POST") return reply(200);
      if (kind === "devices" && action === "registrations") {
        check(id && id.length <= 256 && type);
        if (!serial && req.method === "GET") {
          const since = Number(
            req.nextUrl.searchParams.get("passesUpdatedSince") || 0,
          );
          const rows = (
            await pool.query(
              "SELECT m.id,m.org,m.updated FROM registration r JOIN member m ON m.id=r.member WHERE r.device=$1 AND m.updated>$2",
              [id, since],
            )
          ).rows;
          const matches = [];
          for (const row of rows)
            if ((await apple(row.org)).passTypeIdentifier === type)
              matches.push(row);
          return matches.length
            ? reply(
                200,
                JSON.stringify({
                  lastUpdated: String(
                    Math.max(...matches.map((x) => Number(x.updated))),
                  ),
                  serialNumbers: matches.map((x) => x.id),
                }),
              )
            : reply(204);
        }
        const p = await get("m.id=$1", serial);
        check(
          p?.options.apple &&
            same(
              req.headers.get("authorization") || "",
              "ApplePass " + token(p),
            ) &&
            (await apple(p.org)).passTypeIdentifier === type,
        );
        if (req.method === "DELETE") {
          await pool.query(
            "DELETE FROM registration WHERE device=$1 AND member=$2",
            [id, p.id],
          );
          return reply(200);
        }
        check(req.method === "POST");
        const { pushToken } = await req.json();
        check(/^[a-f\d]{32,256}$/i.test(pushToken));
        const result = await pool.query(
          "INSERT INTO registration VALUES($1,$2,$3) ON CONFLICT(device,member) DO UPDATE SET push=excluded.push RETURNING (xmax=0) AS created",
          [id, p.id, pushToken],
        );
        return reply(result.rows[0].created ? 201 : 200);
      }
      if (kind === "passes" && req.method === "GET") {
        const p = await get("m.id=$1", action);
        check(
          p?.options.apple &&
            same(
              req.headers.get("authorization") || "",
              "ApplePass " + token(p),
            ) &&
            (await apple(p.org)).passTypeIdentifier === id,
        );
        return await send(p);
      }
    }
    check(req.method === "GET");
    const key = req.cookies.get("op-" + program)?.value;
    check(key);
    const p = await get(
      "m.program=$1 AND m.recovery=$2",
      program,
      digest(program + key),
    );
    const target = v === "badge" ? kind : v;
    check(
      p?.active && ["apple", "google"].includes(target) && p.options[target],
    );
    if (v === "badge")
      return reply(
        200,
        new Uint8Array(await file(p.org, target + "-badge.png")),
        "image/png",
      );
    if (v === "apple") return await send(p);
    return new Response(null, {
      status: 303,
      headers: {
        Location: await new GoogleWalletProvider().issue(p),
        "Referrer-Policy": "no-referrer",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return reply(401);
  }
}
export { handle as GET, handle as POST, handle as DELETE };
