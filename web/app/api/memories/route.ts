import { NextResponse } from "next/server";
import { MemoryCanvasData } from "@/lib/memoryTypes";
import { getMemoryByShortId, saveMemoryShortLink } from "@/lib/memoryStore";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();

  if (!id) {
    return NextResponse.json({ error: "Missing memory id." }, { status: 400 });
  }

  const memory = await getMemoryByShortId(id);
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
        { error: "请至少保留一块积木再生成链接。" },
        { status: 400 }
      );
    }

    const { id, storage } = await saveMemoryShortLink({
      lang: body.lang === "zh" ? "zh" : "en",
      title: typeof body.title === "string" ? body.title : "写给你的专属回忆",
      atmosphere: body.atmosphere || "snowy-night",
      elements: body.elements,
      blocks: body.blocks,
    });

    return NextResponse.json({
      ok: true,
      id,
      storage,
      url: `/m/${id}`,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "CLOUD_STORAGE_NOT_CONFIGURED") {
      return NextResponse.json(
        {
          configured: false,
          error: "CLOUD_STORAGE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "保存短链接失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
