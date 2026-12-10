import { NextResponse } from "next/server";
import { redeemOneTimeCode } from "@/lib/unlockCodeStore";

function parseCodes(envVal: string | undefined): Set<string> {
  if (!envVal || !envVal.trim()) return new Set();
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
        { error: "请输入 6 位解锁码。" },
        { status: 400 }
      );
    }

    // 1. Check single-use Redis code first (burns immediately on redeem!)
    const oneTimePlan = await redeemOneTimeCode(rawCode);
    if (oneTimePlan === "designer") {
      return NextResponse.json({
        ok: true,
        plan: "designer",
        message: "验证成功！已解锁「全套自由设计包（￥9.9）」，该一次性码已核销。",
      });
    }
    if (oneTimePlan === "quick") {
      return NextResponse.json({
        ok: true,
        plan: "quick",
        message: "验证成功！已解锁「单卡高清版（￥3.9）」，该一次性码已核销。",
      });
    }

    // 2. Optional backup static codes from env (for owner testing if desired)
    const quickCodes = parseCodes(process.env.UNLOCK_CODES_QUICK);
    const designerCodes = parseCodes(process.env.UNLOCK_CODES_DESIGNER);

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
      { error: "解锁码无效或已被使用，请核对后重试，或发邮件至 2593469451@qq.com 联系客服。" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "验证失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
