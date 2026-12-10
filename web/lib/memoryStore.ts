import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { MemoryCanvasData } from "@/lib/memoryTypes";

const DATA_DIR = path.join(process.cwd(), "data");
const MEMORIES_FILE = path.join(DATA_DIR, "memories.json");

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

export function isCloudShortLinkReady(): boolean {
  return getRedisConfig() !== null || !process.env.VERCEL;
}

function generateShortId(): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

async function readLocalStore(): Promise<Record<string, MemoryCanvasData>> {
  try {
    const raw = await readFile(MEMORIES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveMemoryShortLink(
  input: Omit<MemoryCanvasData, "id" | "createdAt">
): Promise<{ id: string; storage: "redis" | "local" }> {
  const id = generateShortId();
  const record: MemoryCanvasData = {
    id,
    lang: input.lang === "zh" ? "zh" : "en",
    title: input.title?.trim() || "写给你的专属回忆",
    atmosphere: input.atmosphere || "snowy-night",
    elements: input.elements,
    blocks: input.blocks,
    createdAt: new Date().toISOString(),
  };

  const redis = getRedisConfig();
  if (redis) {
    // Store in Upstash Redis REST API (180 days TTL)
    const res = await fetch(`${redis.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redis.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["SET", `snapcard:m:${id}`, JSON.stringify(record), "EX", 60 * 60 * 24 * 180],
      ]),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Cloud storage error (${res.status}): ${txt.slice(0, 120)}`);
    }
    return { id, storage: "redis" };
  }

  if (process.env.VERCEL) {
    throw new Error("CLOUD_STORAGE_NOT_CONFIGURED");
  }

  await mkdir(DATA_DIR, { recursive: true });
  const store = await readLocalStore();
  store[id] = record;
  await writeFile(MEMORIES_FILE, JSON.stringify(store, null, 2), "utf-8");
  return { id, storage: "local" };
}

export async function getMemoryByShortId(
  id: string
): Promise<MemoryCanvasData | null> {
  const cleanId = id.trim().toLowerCase();
  if (!cleanId) return null;

  const redis = getRedisConfig();
  if (redis) {
    try {
      const res = await fetch(
        `${redis.url}/get/${encodeURIComponent(`snapcard:m:${cleanId}`)}`,
        {
          headers: { Authorization: `Bearer ${redis.token}` },
          cache: "no-store",
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (typeof data?.result === "string") {
        return JSON.parse(data.result) as MemoryCanvasData;
      }
      return null;
    } catch {
      return null;
    }
  }

  const store = await readLocalStore();
  return store[cleanId] || null;
}
