"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MemoryViewer from "@/components/MemoryViewer";
import { decodeMemoryPayload } from "@/lib/memoryShare";
import { MemoryCanvasData } from "@/lib/memoryTypes";

export default function SharedHashMemoryPage() {
  const [memory, setMemory] = useState<MemoryCanvasData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    async function loadPayload() {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get("d") || "";
      const fromHash = window.location.hash.replace(/^#/, "");
      const payload = fromQuery || fromHash;

      const decoded = await decodeMemoryPayload(payload);
      if (!active) return;
      if (decoded && Array.isArray(decoded.blocks)) {
        setMemory(decoded);
        setStatus("ready");
      } else {
        setStatus("error");
      }
    }
    loadPayload();
    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0E1E25] text-sm text-[#F4D58D]">
        正在打开专属回忆 · Opening your memory...
      </div>
    );
  }

  if (status === "error" || !memory) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-5 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#182820]">
          无法读取这条回忆链接 · Link could not be opened
        </h1>
        <p className="mt-2 text-sm text-[#564D43]">
          链接可能被截断或不完整。请返回画布重新生成最新链接。
        </p>
        <Link
          href="/create"
          className="mt-6 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#143326] transition"
        >
          创建我的记忆画布 · Create Memory Canvas →
        </Link>
      </div>
    );
  }

  return <MemoryViewer data={memory} />;
}
