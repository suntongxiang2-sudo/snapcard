import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "fs/promises";
import os from "os";
import path from "path";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "snapcard-data")
  : path.join(process.cwd(), "data");
const WAITLIST_FILE = path.join(DATA_DIR, "waitlist.json");

type WaitlistEntry = {
  email: string;
  createdAt: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawEmail = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        { error: "请输入有效的邮箱地址。" },
        { status: 400 }
      );
    }

    await mkdir(DATA_DIR, { recursive: true });

    let entries: WaitlistEntry[] = [];
    try {
      const existing = await readFile(WAITLIST_FILE, "utf-8");
      const parsed = JSON.parse(existing);
      if (Array.isArray(parsed)) {
        entries = parsed;
      }
    } catch {
      entries = [];
    }

    const alreadySignedUp = entries.some((item) => item.email === rawEmail);
    if (!alreadySignedUp) {
      entries.push({
        email: rawEmail,
        createdAt: new Date().toISOString(),
      });
      await writeFile(WAITLIST_FILE, JSON.stringify(entries, null, 2), "utf-8");
    }

    return NextResponse.json({
      ok: true,
      alreadySignedUp,
      message: alreadySignedUp
        ? "你已经在订阅名单里啦！上新主题会第一时间通知你。"
        : "订阅成功！有新的节日主题我们会第一时间发邮件告诉你。",
    });
  } catch {
    return NextResponse.json(
      { error: "提交失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
