import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

export type UnlockPlan = "quick" | "designer";

const DATA_DIR = path.join(process.cwd(), "data");
const CODES_FILE = path.join(DATA_DIR, "unlock-codes.json");

function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

function randomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

async function readLocalCodes(): Promise<Record<string, UnlockPlan>> {
  try {
    const raw = await readFile(CODES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function createOneTimeCode(
  plan: UnlockPlan
): Promise<{ code: string; storage: "redis" | "local" }> {
  const code = randomCode();
  const redis = getRedisConfig();

  if (redis) {
    const res = await fetch(`${redis.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redis.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["SET", `zhenxin:code:${code}`, plan, "EX", 60 * 60 * 24 * 30],
      ]),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Redis error (${res.status}): ${txt.slice(0, 120)}`);
    }
    return { code, storage: "redis" };
  }

  if (process.env.VERCEL) {
    throw new Error("未检测到 Upstash Redis 环境变量，请在 Vercel Storage 绑定 Redis。");
  }

  await mkdir(DATA_DIR, { recursive: true });
  const store = await readLocalCodes();
  store[code] = plan;
  await writeFile(CODES_FILE, JSON.stringify(store, null, 2), "utf-8");
  return { code, storage: "local" };
}

export async function redeemOneTimeCode(codeInput: string): Promise<UnlockPlan | null> {
  const code = codeInput.trim().toUpperCase();
  if (!code) return null;

  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["GET", `zhenxin:code:${code}`],
          ["DEL", `zhenxin:code:${code}`],
        ]),
      });
      if (!res.ok) return null;
      const results = (await res.json()) as Array<{ result?: string | null }>;
      const val = results?.[0]?.result;
      if (val === "quick" || val === "designer") {
        return val;
      }
      return null;
    } catch {
      return null;
    }
  }

  const store = await readLocalCodes();
  const plan = store[code];
  if (plan === "quick" || plan === "designer") {
    delete store[code];
    await writeFile(CODES_FILE, JSON.stringify(store, null, 2), "utf-8").catch(() => {});
    return plan;
  }
  return null;
}
