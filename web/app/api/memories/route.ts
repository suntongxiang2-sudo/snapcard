import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { MemoryCanvasData } from "@/lib/memoryTypes";

const DATA_DIR = path.join(process.cwd(), "data");
const MEMORIES_FILE = path.join(DATA_DIR, "memories.json");

async function readAllMemories(): Promise<Record<string, MemoryCanvasData>> {
  try {
    const raw = await readFile(MEMORIES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();

  if (!id) {
    return NextResponse.json({ error: "Missing memory id." }, { status: 400 });
  }

  const store = await readAllMemories();
  const memory = store[id];

  if (!memory) {
    return NextResponse.json({ error: "Memory link not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, memory });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<MemoryCanvasData>;

    if (!Array.isArray(body?.blocks) || body.blocks.length === 0) {
      return NextResponse.json(
        { error: "Add at least one memory block before creating a link." },
        { status: 400 }
      );
    }

    await mkdir(DATA_DIR, { recursive: true });
    const store = await readAllMemories();

    const id = crypto.randomBytes(4).toString("hex");
    const record: MemoryCanvasData = {
      id,
      lang: body.lang === "zh" ? "zh" : "en",
      title: typeof body.title === "string" && body.title.trim() ? body.title.trim() : "A Memory For You",
      atmosphere: body.atmosphere || "snowy-night",
      blocks: body.blocks,
      createdAt: new Date().toISOString(),
    };

    store[id] = record;
    await writeFile(MEMORIES_FILE, JSON.stringify(store, null, 2), "utf-8");

    return NextResponse.json({
      ok: true,
      id,
      url: `/m/${id}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save your memory link. Please try again." },
      { status: 500 }
    );
  }
}
