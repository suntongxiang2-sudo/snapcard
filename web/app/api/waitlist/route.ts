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
        { error: "Please enter a valid email address." },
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
        ? "You're already on the list! We'll email you as soon as SnapCard opens."
        : "You're in! Watch your inbox for early access and your free preview.",
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
