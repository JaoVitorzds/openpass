import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  X509Certificate,
  createPrivateKey,
  sign,
  createHmac,
} from "node:crypto";
import { connect } from "node:http2";
import { PKPass } from "passkit-generator";
import { JWT } from "google-auth-library";
import sharp from "sharp";
import { z } from "zod";
import { ink, type Design } from "../src/domain";
import { check, digest, url, pool } from "./db";
import { branch } from "./business";
export type Pass = {
  id: string;
  org: string;
  program: string;
  live: Design;
  balance: number;
  code: string;
  qr: string;
  active: boolean;
  stores: z.infer<typeof branch>[];
  language: string;
  revision: number;
};
export interface WalletProvider {
  issue(p: Pass): Promise<Buffer | string>;
  sync(p: Pass): Promise<"accepted" | "simulated" | "unregistered">;
}
export class MockWalletProvider implements WalletProvider {
  async issue(p: Pass) {
    return JSON.stringify({ serial: p.id, balance: p.balance });
  }
  async sync() {
    return "simulated" as const;
  }
}
export function file(org: string, path: string) {
  check(/^[a-f0-9]{48}$/.test(org));
  return readFile(join(process.env.SECRETS_DIR || "secrets", org, path));
}
async function config(org: string, provider: string) {
  return JSON.parse((await file(org, provider + ".json")).toString());
}
export const token = (p: Pass) => digest("apple:" + p.org + ":" + p.id);
export function proximity(p: Pass) {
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
export const locations = (p: Pass) =>
  p.stores
    .flatMap((x) =>
      x.latitude !== undefined && x.longitude !== undefined
        ? [
            {
              latitude: x.latitude,
              longitude: x.longitude,
              relevantText: x.name + " · " + proximity(p),
            },
          ]
        : [],
    )
    .slice(0, 10);
export async function apple(org: string) {
  const [cert, key, wwdr, opt] = await Promise.all([
    file(org, "signer.pem"),
    file(org, "key.pem"),
    file(org, "wwdr.pem"),
    config(org, "apple"),
  ]);
  const { passTypeIdentifier, teamIdentifier } = z
    .object({
      passTypeIdentifier: z.string().startsWith("pass."),
      teamIdentifier: z.string().min(1),
    })
    .parse(opt);
  const x = new X509Certificate(cert);
  check(
    x.checkPrivateKey(createPrivateKey(key)) &&
      x.verify(new X509Certificate(wwdr).publicKey) &&
      x.subject.includes(passTypeIdentifier) &&
      x.subject.includes(teamIdentifier),
  );
  return {
    cert,
    key,
    wwdr,
    passTypeIdentifier,
    teamIdentifier,
    expires: x.validTo,
  };
}
const google = async (org: string) =>
  z
    .object({
      issuer: z.string().regex(/^\d+$/),
      client_email: z.email(),
      private_key: z.string(),
      logo: z.url({ protocol: /^https$/ }),
    })
    .parse(await config(org, "google"));
const hook = async (org: string) =>
  z
    .object({
      endpoint: z.url({ protocol: /^https$/ }),
      secret: z.string().min(32),
    })
    .parse(await config(org, "webhook"));
export async function configuration(org: string, v: string) {
  try {
    if (v === "webhook") {
      await hook(org);
      return { ready: true };
    }
    await file(org, v + "-badge.png");
    check(url.startsWith("https:"));
    if (v === "apple") {
      const { expires } = await apple(org);
      return { expires, ready: Date.parse(expires) > Date.now() };
    }
    createPrivateKey((await google(org)).private_key);
    return { ready: true };
  } catch {
    return { ready: false };
  }
}
function rgb(color: string) {
  return (
    "rgb(" +
    [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(",") +
    ")"
  );
}
export class AppleWalletProvider implements WalletProvider {
  async issue(p: Pass) {
    const a = await apple(p.org),
      d = p.live;
    const icon = d.logo
      ? Buffer.from(d.logo.split(",")[1], "base64")
      : Buffer.from(
          `<svg viewBox="0 0 96 96" width="96" height="96" xmlns="http://www.w3.org/2000/svg"><rect width="96" height="96" fill="${d.color}"/><path fill="${ink(d.color)}" d="M12 57H84V62H12ZM23 54A25 25 0 0 1 73 54Z"/></svg>`,
        );
    const images: Record<string, Buffer> = {};
    for (const i of [1, 2, 3]) {
      const suffix = i === 1 ? ".png" : "@" + i + "x.png";
      images["icon" + suffix] = await sharp(icon)
        .resize(29 * i, 29 * i)
        .png()
        .toBuffer();
      images["logo" + suffix] = await sharp(icon)
        .resize(46 * i, 46 * i, { fit: "contain", background: "#00000000" })
        .png()
        .toBuffer();
      if (d.art)
        images["strip" + suffix] = await sharp(
          Buffer.from(d.art.split(",")[1], "base64"),
        )
          .resize(375 * i, 123 * i)
          .png()
          .toBuffer();
    }
    const pass = new PKPass(
      images,
      { wwdr: a.wwdr, signerCert: a.cert, signerKey: a.key },
      {
        passTypeIdentifier: a.passTypeIdentifier,
        teamIdentifier: a.teamIdentifier,
        organizationName: d.brand,
        serialNumber: p.id,
        description: d.name,
        logoText: d.brand,
        backgroundColor: rgb(d.color),
        foregroundColor: rgb(ink(d.color)),
        labelColor: rgb(ink(d.color)),
        webServiceURL: url + "/wallet/apple-service",
        authenticationToken: token(p),
        voided: !p.active,
      },
    );
    pass.type = "storeCard";
    pass.primaryFields.push({
      key: "balance",
      label: d.name,
      value: p.balance + " / " + d.goal,
      changeMessage: d.name + " · %@",
    });
    pass.secondaryFields.push({ key: "reward", value: proximity(p) });
    if (d.info) pass.backFields.push({ key: "terms", value: d.info });
    pass.setBarcodes({
      format: "PKBarcodeFormatQR",
      message: p.qr,
      altText: p.code,
      messageEncoding: "iso-8859-1",
    });
    if (locations(p).length) pass.setLocations(...locations(p));
    return pass.getAsBuffer();
  }
  async sync(p: Pass) {
    const a = await apple(p.org);
    const registrations = (
      await pool.query("SELECT push FROM registration WHERE member=$1", [p.id])
    ).rows;
    if (!registrations.length) return "unregistered" as const;
    for (const { push } of registrations)
      await new Promise<void>((resolve, reject) => {
        const client = connect("https://api.push.apple.com", {
          cert: a.cert,
          key: a.key,
        });
        const fail = () => {
          client.destroy();
          reject(Error("APNs unavailable"));
        };
        client.on("error", fail);
        client.setTimeout(10000, fail);
        const request = client.request({
          ":method": "POST",
          ":path": "/3/device/" + push,
          "apns-topic": a.passTypeIdentifier,
          "apns-priority": "5",
          "apns-push-type": "background",
        });
        request.on("error", fail);
        request.on("response", (h) => {
          client.close();
          if (h[":status"] === 200) resolve();
          else fail();
        });
        request.resume();
        request.end("{}");
      });
    return "accepted" as const;
  }
}
const encode = (x: unknown) =>
  Buffer.from(JSON.stringify(x)).toString("base64url");
export function googlePayload(p: Pass, issuer: string, logo: string) {
  const d = p.live,
    classId = issuer + ".program_" + p.program,
    id = issuer + ".member_" + p.id;
  return {
    loyaltyClass: {
      id: classId,
      issuerName: d.brand,
      programName: d.name,
      programLogo: { sourceUri: { uri: logo } },
      reviewStatus: "UNDER_REVIEW",
      hexBackgroundColor: d.color,
    },
    loyaltyObject: {
      id,
      classId,
      state: p.active ? "ACTIVE" : "INACTIVE",
      accountId: p.code,
      barcode: { type: "QR_CODE", value: p.qr, alternateText: p.code },
      loyaltyPoints: { label: d.name, balance: { int: p.balance } },
      textModulesData: [
        { id: "progress", header: d.reward, body: proximity(p) },
      ],
      merchantLocations: locations(p).map(({ latitude, longitude }) => ({
        latitude,
        longitude,
      })),
    },
  };
}
export class GoogleWalletProvider implements WalletProvider {
  async issue(p: Pass) {
    const a = await google(p.org);
    await this.sync(p);
    const body =
      encode({ alg: "RS256", typ: "JWT" }) +
      "." +
      encode({
        iss: a.client_email,
        aud: "google",
        typ: "savetowallet",
        iat: Math.floor(Date.now() / 1000),
        origins: [new URL(url).hostname],
        payload: {
          loyaltyObjects: [
            { id: googlePayload(p, a.issuer, a.logo).loyaltyObject.id },
          ],
        },
      });
    return (
      "https://pay.google.com/gp/v/save/" +
      body +
      "." +
      sign("RSA-SHA256", Buffer.from(body), a.private_key).toString("base64url")
    );
  }
  async sync(p: Pass) {
    const a = await google(p.org),
      client = new JWT({
        email: a.client_email,
        key: a.private_key,
        scopes: ["https://www.googleapis.com/auth/wallet_object.issuer"],
      });
    const { loyaltyClass, loyaltyObject } = googlePayload(p, a.issuer, a.logo);
    for (const [resource, data] of [
      ["loyaltyClass", loyaltyClass],
      ["loyaltyObject", loyaltyObject],
    ] as const) {
      const endpoint =
        "https://walletobjects.googleapis.com/walletobjects/v1/" + resource;
      try {
        await client.request({
          url: endpoint,
          method: "POST",
          data,
          timeout: 15000,
        });
      } catch (e) {
        if ((e as { response?: { status: number } }).response?.status !== 409)
          throw e;
        await client.request({
          url: endpoint + "/" + data.id,
          method: "PATCH",
          data: { ...data, reviewStatus: undefined },
          timeout: 15000,
        });
      }
    }
    return "accepted" as const;
  }
}
export async function deliverHook(org: string, id: string, data: unknown) {
  const a = await hook(org),
    body = JSON.stringify({ id, data }),
    stamp = String(Date.now());
  const signature = createHmac("sha256", a.secret)
    .update(stamp + "." + body)
    .digest("hex");
  const response = await fetch(a.endpoint, {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      "OpenPass-Time": stamp,
      "OpenPass-Signature": signature,
    },
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
  check(response.ok);
}
