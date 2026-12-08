"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ATMOSPHERES,
  MemoryBlock,
  MemoryCanvasData,
} from "@/lib/memoryTypes";

type Props = {
  data: MemoryCanvasData;
  embedded?: boolean;
};

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 96}%`,
  top: `${(i * 23 + 11) % 92}%`,
  size: 4 + (i % 4) * 2,
  duration: `${7 + (i % 6) * 2}s`,
  delay: `${(i % 5) * 1.1}s`,
}));

export default function MemoryViewer({ data, embedded = false }: Props) {
  const atmosphere =
    ATMOSPHERES.find((a) => a.id === data.atmosphere) || ATMOSPHERES[0];

  const hasEnvelope = data.blocks.some((b) => b.type === "envelope");
  const envelopeBlock = data.blocks.find(
    (b): b is Extract<MemoryBlock, { type: "envelope" }> => b.type === "envelope"
  );
  const contentBlocks = data.blocks.filter((b) => b.type !== "envelope");

  const [opened, setOpened] = useState(!hasEnvelope);
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});

  function toggleSecret(id: string) {
    setRevealedSecrets((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div
      className={`relative overflow-hidden ${atmosphere.bgClass} ${atmosphere.textClass} ${
        embedded
          ? "rounded-3xl min-h-[640px] border border-black/15 shadow-2xl"
          : "min-h-screen"
      }`}
    >
      {/* Ambient Atmospheric Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {PARTICLES.map((p) => {
          if (atmosphere.particleType === "snow") {
            return (
              <span
                key={p.id}
                className="animate-snap-snow absolute rounded-full bg-white/75"
                style={{
                  left: p.left,
                  top: "-10px",
                  width: p.size,
                  height: p.size,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                }}
              />
            );
          }
          if (atmosphere.particleType === "ember") {
            return (
              <span
                key={p.id}
                className="animate-snap-ember absolute rounded-full bg-[#F7B267]/80 blur-[0.5px]"
                style={{
                  left: p.left,
                  bottom: "-10px",
                  width: p.size,
                  height: p.size,
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                }}
              />
            );
          }
          if (atmosphere.particleType === "star") {
            return (
              <span
                key={p.id}
                className="animate-snap-twinkle absolute rounded-full bg-[#FDE68A]"
                style={{
                  left: p.left,
                  top: p.top,
                  width: Math.max(3, p.size - 2),
                  height: Math.max(3, p.size - 2),
                  animationDuration: p.duration,
                  animationDelay: p.delay,
                }}
              />
            );
          }
          return (
            <span
              key={p.id}
              className="animate-snap-twinkle absolute rounded-full bg-[#B59268]/30"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                animationDuration: p.duration,
                animationDelay: p.delay,
              }}
            />
          );
        })}
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-xl px-5 py-10 sm:py-14">
        {/* Envelope Seal Gate (Optional — only if sender kept an Envelope block) */}
        {envelopeBlock && !opened ? (
          <div className="flex min-h-[520px] flex-col items-center justify-center text-center">
            <p className={`text-xs font-bold uppercase tracking-[0.28em] ${atmosphere.accentClass}`}>
              A Personal Link For {envelopeBlock.toName || "You"}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold leading-tight">
              {data.title || "For You"}
            </h1>
            <p className={`mt-3 max-w-sm text-sm leading-relaxed ${atmosphere.mutedClass}`}>
              {envelopeBlock.teaser}
            </p>

            {/* Interactive Wax-Sealed Envelope */}
            <button
              type="button"
              onClick={() => setOpened(true)}
              className="group mt-10 relative w-full max-w-xs rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-md shadow-2xl transition hover:scale-[1.02] cursor-pointer"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#B5382A] text-xl font-bold text-[#F4D58D] shadow-lg ring-4 ring-[#F4D58D]/30 transition group-hover:scale-110">
                ✦
              </div>
              <p className="mt-5 font-display text-lg font-semibold">
                Tap seal to open
              </p>
              <p className={`mt-1 text-xs ${atmosphere.mutedClass}`}>
                From {envelopeBlock.fromName || "Someone who cares"}
              </p>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center pb-2">
              {envelopeBlock && (
                <p className={`text-xs font-bold uppercase tracking-[0.25em] ${atmosphere.accentClass}`}>
                  For {envelopeBlock.toName || "You"} · From {envelopeBlock.fromName || "Me"}
                </p>
              )}
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold leading-tight">
                {data.title || "For You"}
              </h1>
              {envelopeBlock && (
                <button
                  type="button"
                  onClick={() => setOpened(false)}
                  className={`mt-2 text-[11px] underline opacity-65 hover:opacity-100 cursor-pointer`}
                >
                  Replay envelope seal
                </button>
              )}
            </div>

            {contentBlocks.length === 0 && (
              <div className={`rounded-2xl border p-8 text-center text-sm ${atmosphere.cardClass} ${atmosphere.mutedClass}`}>
                Add blocks on the left (Photo, Letter, Timeline, Secret, or Keepsake) to build your custom story!
              </div>
            )}

            {/* Dynamic Free-Form Blocks */}
            {contentBlocks.map((block) => {
              if (block.type === "photo") {
                return (
                  <article
                    key={block.id}
                    className={`overflow-hidden rounded-2xl border p-4 shadow-lg ${atmosphere.cardClass}`}
                  >
                    <div className="overflow-hidden rounded-xl bg-black/15 aspect-[4/3]">
                      <img
                        src={block.imageUrl || "/samples/golden-retriever.jpg"}
                        alt={block.caption || "Shared memory"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="pt-3.5 px-1">
                      {block.dateLabel && (
                        <p className={`text-[11px] font-bold uppercase tracking-[0.2em] ${atmosphere.accentClass}`}>
                          {block.dateLabel}
                        </p>
                      )}
                      <p className="mt-1.5 text-sm sm:text-base leading-relaxed">
                        {block.caption}
                      </p>
                    </div>
                  </article>
                );
              }

              if (block.type === "letter") {
                return (
                  <article
                    key={block.id}
                    className={`rounded-2xl border p-6 sm:p-7 shadow-lg ${atmosphere.cardClass}`}
                  >
                    {block.heading && (
                      <h2 className={`font-display text-2xl font-semibold ${atmosphere.accentClass}`}>
                        {block.heading}
                      </h2>
                    )}
                    <p className="mt-3 text-sm sm:text-base leading-relaxed whitespace-pre-line opacity-95">
                      {block.body}
                    </p>
                    {block.signature && (
                      <p className={`mt-4 font-script text-2xl ${atmosphere.accentClass}`}>
                        — {block.signature}
                      </p>
                    )}
                  </article>
                );
              }

              if (block.type === "timeline") {
                return (
                  <article
                    key={block.id}
                    className={`rounded-2xl border p-6 shadow-lg ${atmosphere.cardClass}`}
                  >
                    <h2 className="font-display text-xl sm:text-2xl font-semibold">
                      {block.title || "Moments We Shared"}
                    </h2>
                    <div className="mt-5 space-y-4 border-l-2 border-current/20 pl-4">
                      {block.items.map((item) => (
                        <div key={item.id} className="relative">
                          <span className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#F4D58D]" />
                          <p className={`text-xs font-bold uppercase tracking-wider ${atmosphere.accentClass}`}>
                            {item.date}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed opacity-95">
                            {item.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              }

              if (block.type === "secret") {
                const isRevealed = !!revealedSecrets[block.id];
                return (
                  <article
                    key={block.id}
                    className={`rounded-2xl border p-6 text-center shadow-lg transition ${atmosphere.cardClass}`}
                  >
                    <p className={`text-xs font-bold uppercase tracking-[0.2em] ${atmosphere.accentClass}`}>
                      ✦ Hidden Note ✦
                    </p>

                    {!isRevealed ? (
                      <button
                        type="button"
                        onClick={() => toggleSecret(block.id)}
                        className="mt-4 w-full rounded-xl border border-dashed border-current/35 bg-black/15 px-5 py-7 transition hover:bg-black/25 cursor-pointer"
                      >
                        <p className="font-display text-lg font-semibold">
                          {block.promptLabel || "Tap to reveal a hidden note"}
                        </p>
                        <p className={`mt-1 text-xs ${atmosphere.mutedClass}`}>
                          Click to uncover
                        </p>
                      </button>
                    ) : (
                      <div className="mt-4 rounded-xl bg-white/10 p-5">
                        <p className="font-display text-lg sm:text-xl leading-relaxed">
                          “{block.hiddenMessage}”
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleSecret(block.id)}
                          className="mt-3 text-xs underline opacity-70 hover:opacity-100 cursor-pointer"
                        >
                          Hide again
                        </button>
                      </div>
                    )}
                  </article>
                );
              }

              if (block.type === "keepsake") {
                return (
                  <article
                    key={block.id}
                    className={`rounded-3xl border-2 border-[#F4D58D]/45 p-7 sm:p-8 text-center shadow-2xl ${atmosphere.cardClass}`}
                  >
                    <span className={`inline-block rounded-full border border-current/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] ${atmosphere.accentClass}`}>
                      {block.badge || "KEEPSAKE"}
                    </span>
                    <h2 className="mt-4 font-display text-2xl sm:text-3xl font-semibold">
                      {block.wishTitle}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed opacity-90">
                      {block.wishNote}
                    </p>
                    {block.fromName && (
                      <p className={`mt-5 font-script text-2xl ${atmosphere.accentClass}`}>
                        {block.fromName}
                      </p>
                    )}
                  </article>
                );
              }

              return null;
            })}

            {/* Organic Viral Footer (shown on standalone /m/[id] links) */}
            {!embedded && (
              <div className="pt-8 text-center">
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 rounded-full border border-current/25 bg-white/10 px-5 py-2.5 text-xs font-semibold backdrop-blur-sm hover:bg-white/20 transition"
                >
                  ✦ Make a Memory Canvas for someone you love →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
