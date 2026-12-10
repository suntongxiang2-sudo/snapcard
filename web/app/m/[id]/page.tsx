import { Suspense } from "react";
import Link from "next/link";
import MemoryViewer from "@/components/MemoryViewer";
import { getMemoryByShortId } from "@/lib/memoryStore";

async function MemoryContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const memory = await getMemoryByShortId(id);

  if (!memory) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-5 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#182820]">
          找不到这条回忆短链接 · Memory not found
        </h1>
        <p className="mt-2 text-sm text-[#564D43]">
          该链接可能已过期，或者你可以马上创建一条全新的专属回忆。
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

export default function SharedMemoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0E1E25] text-sm text-[#F4D58D]">
          正在打开专属回忆 · Opening your memory...
        </div>
      }
    >
      <MemoryContent params={params} />
    </Suspense>
  );
}
