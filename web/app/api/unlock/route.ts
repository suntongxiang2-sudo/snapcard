import { NextResponse } from "next/server";

function parseCodes(envVal: string | undefined, fallback: string[]): Set<string> {
  if (!envVal || !envVal.trim()) {
    return new Set(fallback.map((c) => c.toUpperCase()));
  }
  return new Set(
    envVal
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawCode = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";

    if (!rawCode) {
      return NextResponse.json(
        { error: "请输入解锁码（例如付款后获取的 6 位解锁码）。" },
        { status: 400 }
      );
    }

    const quickCodes = parseCodes(process.env.UNLOCK_CODES_QUICK, ["SNAP39", "CARD39"]);
    const designerCodes = parseCodes(process.env.UNLOCK_CODES_DESIGNER, ["SNAP99", "VIP999"]);

    if (designerCodes.has(rawCode)) {
      return NextResponse.json({
        ok: true,
        plan: "designer",
        message: "已解锁「全套自由设计包（￥9.9）」！水印已去除，现在可下载正反面 300 DPI 高清 PNG。",
      });
    }

    if (quickCodes.has(rawCode)) {
      return NextResponse.json({
        ok: true,
        plan: "quick",
        message: "已解锁「单卡高清版（￥3.9）」！水印已去除，现在可下载正面 300 DPI 高清 PNG。",
      });
    }

    return NextResponse.json(
      { error: "解锁码无效，请核对后重试，或联系客服获取解锁码。" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "验证失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
