import { Suspense } from "react";
import { readFile } from "fs/promises";
import path from "path";
import Link from "next/link";
import MemoryViewer from "@/components/MemoryViewer";
import { MemoryCanvasData } from "@/lib/memoryTypes";

async function loadMemory(id: string): Promise<MemoryCanvasData | null> {
  try {
    const file = path.join(process.cwd(), "data", "memories.json");
    const raw = await readFile(file, "utf-8");
    const store = JSON.parse(raw) as Record<string, MemoryCanvasData>;
    return store[id] || null;
  } catch {
    return null;
  }
}

async function MemoryContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const memory = await loadMemory(id);

  if (!memory) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-5 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#182820]">
          This memory link couldn&apos;t be found
        </h1>
        <p className="mt-2 text-sm text-[#564D43]">
          It may have expired, or you can create a brand-new interactive canvas below.
        </p>
        <Link
          href="/create"
          className="mt-6 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white hover:bg-[#143326] transition"
        >
          Create Your Own Memory Canvas →
        </Link>
      </div>
    );
  }

  return <MemoryViewer data={memory} />;
}

export default function SharedMemoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0E1E25] text-sm text-[#F4D58D]">
          Opening your memory...
        </div>
      }
    >
      <MemoryContent params={params} />
    </Suspense>
  );
}
