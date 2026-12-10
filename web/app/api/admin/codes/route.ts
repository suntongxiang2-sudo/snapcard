import { NextResponse } from "next/server";
import crypto from "crypto";
import { createOneTimeCode, UnlockPlan } from "@/lib/unlockCodeStore";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const adminPass = process.env.ADMIN_PASS?.trim();
    if (!adminPass) {
      return NextResponse.json(
        {
          error:
            "尚未设置站长密码：请在 Vercel 环境变量（或 web/.env.local）添加 ADMIN_PASS 后重新部署。",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const password = typeof body?.password === "string" ? body.password.trim() : "";
    const plan: UnlockPlan = body?.plan === "quick" ? "quick" : "designer";

    if (!password || !safeEqual(password, adminPass)) {
      return NextResponse.json({ error: "管理员密码错误。" }, { status: 401 });
    }

    const { code, storage } = await createOneTimeCode(plan);
    return NextResponse.json({
      ok: true,
      code,
      plan,
      storage,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "生成解锁码失败。";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
