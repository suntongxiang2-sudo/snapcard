"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import MemoryViewer from "@/components/MemoryViewer";
import {
  ATMOSPHERES,
  BlockType,
  createDefaultCanvas,
  MemoryBlock,
  MemoryCanvasData,
} from "@/lib/memoryTypes";

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function createNewBlock(type: BlockType): MemoryBlock {
  switch (type) {
    case "envelope":
      return {
        id: makeId("env"),
        type: "envelope",
        toName: "My Favorite Person",
        fromName: "Me",
        teaser: "Tap the seal to open a little piece of our year.",
      };
    case "photo":
      return {
        id: makeId("photo"),
        type: "photo",
        imageUrl: "/samples/golden-retriever.jpg",
        dateLabel: "2026",
        caption: "A moment I never want to forget.",
      };
    case "letter":
      return {
        id: makeId("letter"),
        type: "letter",
        heading: "Just wanted to tell you...",
        body: "Write anything you want here—a real thank you, an inside joke, or a story from this year.",
        signature: "With love",
      };
    case "timeline":
      return {
        id: makeId("time"),
        type: "timeline",
        title: "Moments We Shared",
        items: [
          { id: makeId("ti"), date: "May 2026", text: "A memory worth keeping." },
        ],
      };
    case "secret":
      return {
        id: makeId("sec"),
        type: "secret",
        promptLabel: "Tap to reveal a secret message",
        hiddenMessage: "You made my 2026 so much brighter.",
      };
    case "keepsake":
      return {
        id: makeId("keep"),
        type: "keepsake",
        badge: "KEEPSAKE · 2026 → 2027",
        wishTitle: "Wishing you the warmest 2027",
        wishNote: "No matter what next year brings, I'm always in your corner.",
        fromName: "Yours always",
      };
  }
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => reject(new Error("Could not read image."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

const BLOCK_LABELS: Record<BlockType, { label: string; icon: string }> = {
  envelope: { label: "Wax Envelope", icon: "✉️" },
  photo: { label: "Photo Memory", icon: "📷" },
  letter: { label: "Letter / Note", icon: "📝" },
  timeline: { label: "Timeline", icon: "🗓️" },
  secret: { label: "Tap Secret", icon: "✨" },
  keepsake: { label: "Keepsake Card", icon: "🎁" },
};

export default function MemoryCanvasBuilder() {
  const [canvas, setCanvas] = useState<MemoryCanvasData>(() =>
    createDefaultCanvas()
  );
  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  function addBlock(type: BlockType) {
    setCanvas((prev) => {
      // Keep at most one opening envelope at the top
      if (type === "envelope" && prev.blocks.some((b) => b.type === "envelope")) {
        return prev;
      }
      const nextBlock = createNewBlock(type);
      return {
        ...prev,
        blocks:
          type === "envelope"
            ? [nextBlock, ...prev.blocks]
            : [...prev.blocks, nextBlock],
      };
    });
    setShareUrl("");
  }

  function removeBlock(id: string) {
    setCanvas((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== id),
    }));
    setShareUrl("");
  }

  function moveBlock(index: number, direction: -1 | 1) {
    setCanvas((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.blocks.length) return prev;
      const copy = [...prev.blocks];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...prev, blocks: copy };
    });
    setShareUrl("");
  }

  function updateBlock(id: string, updater: (block: MemoryBlock) => MemoryBlock) {
    setCanvas((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? updater(b) : b)),
    }));
    setShareUrl("");
  }

  async function handlePhotoFile(blockId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      updateBlock(blockId, (b) =>
        b.type === "photo" ? { ...b, imageUrl: dataUrl } : b
      );
    } catch {
      setErrorMsg("Could not load that image. Please try a JPG or PNG.");
    }
  }

  async function handlePublishLink() {
    setSaving(true);
    setErrorMsg("");
    setCopied(false);
    try {
      const res = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(canvas),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not create link.");
        return;
      }
      const fullUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}${data.url}`
          : data.url;
      setShareUrl(fullUrl);
    } catch {
      setErrorMsg("Network error while creating link.");
    } finally {
      setSaving(false);
    }
  }

  async function copyShareUrl() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DAC8] bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-[#1B4332] hover:opacity-80 transition"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-sm font-bold text-[#FAF6F0]">
                S
              </span>
              <span className="font-display text-lg font-semibold">SnapCard</span>
            </Link>
            <span className="text-[#CBBBA3]">/</span>
            <span className="text-sm font-semibold text-[#4E463D]">
              Free-Form Memory Canvas
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCanvas({ title: "For You", atmosphere: canvas.atmosphere, blocks: [] });
                setShareUrl("");
              }}
              className="rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] transition cursor-pointer"
            >
              Start Blank
            </button>
            <button
              type="button"
              disabled={saving || canvas.blocks.length === 0}
              onClick={handlePublishLink}
              className="rounded-xl bg-[#B5382A] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#992C20] transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Creating Link..." : "Generate Shareable Link →"}
            </button>
          </div>
        </div>
      </header>

      {/* Generated Link Banner */}
      {shareUrl && (
        <div className="border-b border-[#1B4332]/20 bg-[#1B4332] text-[#FAF6F0]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#F4D58D]">✓ Your live link is ready:</span>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="underline font-mono text-xs sm:text-sm"
              >
                {shareUrl}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyShareUrl}
                className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25 transition cursor-pointer"
              >
                {copied ? "Copied!" : "Copy Link"}
              </button>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-[#F4D58D] px-3 py-1.5 text-xs font-bold text-[#182820] hover:bg-[#ecc770] transition"
              >
                Open as Receiver ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mx-auto max-w-7xl px-5 pt-4">
          <p className="rounded-xl bg-[#B5382A]/10 px-4 py-2.5 text-xs font-semibold text-[#B5382A]">
            {errorMsg}
          </p>
        </div>
      )}

      {/* Main Split Studio: Left Editor | Right Live Receiver Preview */}
      <main className="mx-auto max-w-7xl px-5 py-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Modular Canvas Builder */}
        <section className="lg:col-span-6 space-y-6">
          {/* Canvas Title & Atmosphere */}
          <div className="rounded-2xl border border-[#E5DAC8] bg-white p-5 shadow-xs space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                Canvas Title
              </label>
              <input
                type="text"
                value={canvas.title}
                onChange={(e) => {
                  setCanvas((prev) => ({ ...prev, title: e.target.value }));
                  setShareUrl("");
                }}
                placeholder="For You, From 2026"
                className="mt-1.5 w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#182820] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2">
                Choose Atmosphere
              </p>
              <div className="grid grid-cols-2 gap-2">
                {ATMOSPHERES.map((atmo) => {
                  const active = canvas.atmosphere === atmo.id;
                  return (
                    <button
                      key={atmo.id}
                      type="button"
                      onClick={() => {
                        setCanvas((prev) => ({ ...prev, atmosphere: atmo.id }));
                        setShareUrl("");
                      }}
                      className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? "border-[#1B4332] bg-[#1B4332]/8 ring-1 ring-[#1B4332]"
                          : "border-[#E5DAC8] bg-[#FAF6F0]/60 hover:border-[#CBBBA3]"
                      }`}
                    >
                      <div className="text-xs font-bold text-[#182820]">
                        {atmo.name}
                      </div>
                      <div className="text-[11px] text-[#6B5B4B] mt-0.5">
                        {atmo.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Add Block Palette */}
          <div className="rounded-2xl border border-[#E5DAC8] bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2.5">
              + Add Any Block (Mix &amp; Match Freely)
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(BLOCK_LABELS) as BlockType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => addBlock(type)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD3C3] bg-[#FAF6F0] px-3.5 py-2 text-xs font-semibold text-[#182820] hover:border-[#1B4332] hover:bg-[#1B4332] hover:text-white transition cursor-pointer"
                >
                  <span>{BLOCK_LABELS[type].icon}</span>
                  <span>+ {BLOCK_LABELS[type].label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Blocks Stack */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                Your Blocks ({canvas.blocks.length}) — Reorder or Delete Any
              </p>
            </div>

            {canvas.blocks.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[#CBBBA3] bg-white/70 p-8 text-center text-sm text-[#6B5B4B]">
                Your canvas is blank. Click any <strong>+ Add Block</strong> button above to build your story your way!
              </div>
            )}

            {canvas.blocks.map((block, index) => (
              <div
                key={block.id}
                className="rounded-2xl border border-[#E5DAC8] bg-white p-5 shadow-xs space-y-3"
              >
                {/* Block Header Controls */}
                <div className="flex items-center justify-between border-b border-[#F2EAE0] pb-2.5">
                  <span className="text-xs font-bold text-[#1B4332]">
                    {BLOCK_LABELS[block.type].icon} {BLOCK_LABELS[block.type].label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveBlock(index, -1)}
                      className="rounded-lg border border-[#E5DAC8] px-2 py-1 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] disabled:opacity-35 cursor-pointer"
                      title="Move up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === canvas.blocks.length - 1}
                      onClick={() => moveBlock(index, 1)}
                      className="rounded-lg border border-[#E5DAC8] px-2 py-1 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] disabled:opacity-35 cursor-pointer"
                      title="Move down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="rounded-lg border border-[#B5382A]/25 px-2.5 py-1 text-xs font-semibold text-[#B5382A] hover:bg-[#B5382A] hover:text-white transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Block-Specific Fields */}
                {block.type === "envelope" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={block.toName}
                        onChange={(e) =>
                          updateBlock(block.id, (b) =>
                            b.type === "envelope" ? { ...b, toName: e.target.value } : b
                          )
                        }
                        placeholder="To (Name)"
                        className="rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={block.fromName}
                        onChange={(e) =>
                          updateBlock(block.id, (b) =>
                            b.type === "envelope" ? { ...b, fromName: e.target.value } : b
                          )
                        }
                        placeholder="From (Your Name)"
                        className="rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      value={block.teaser}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "envelope" ? { ...b, teaser: e.target.value } : b
                        )
                      }
                      placeholder="Short teaser before they tap the seal..."
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {block.type === "photo" && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        id={`upload-${block.id}`}
                        onChange={(e) => handlePhotoFile(block.id, e)}
                        className="hidden"
                      />
                      <label
                        htmlFor={`upload-${block.id}`}
                        className="rounded-xl bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#143326] transition cursor-pointer"
                      >
                        Upload Photo
                      </label>
                      <input
                        type="text"
                        value={block.dateLabel}
                        onChange={(e) =>
                          updateBlock(block.id, (b) =>
                            b.type === "photo" ? { ...b, dateLabel: e.target.value } : b
                          )
                        }
                        placeholder="Date or place (e.g. August 2026)"
                        className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={block.caption}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "photo" ? { ...b, caption: e.target.value } : b
                        )
                      }
                      placeholder="Story behind this photo..."
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {block.type === "letter" && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={block.heading}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "letter" ? { ...b, heading: e.target.value } : b
                        )
                      }
                      placeholder="Heading"
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      value={block.body}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "letter" ? { ...b, body: e.target.value } : b
                        )
                      }
                      placeholder="Write freely..."
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={block.signature}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "letter" ? { ...b, signature: e.target.value } : b
                        )
                      }
                      placeholder="Signature (optional)"
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {block.type === "timeline" && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={block.title}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "timeline" ? { ...b, title: e.target.value } : b
                        )
                      }
                      placeholder="Timeline title"
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm font-medium"
                    />
                    {block.items.map((item) => (
                      <div key={item.id} className="flex gap-2">
                        <input
                          type="text"
                          value={item.date}
                          onChange={(e) =>
                            updateBlock(block.id, (b) =>
                              b.type === "timeline"
                                ? {
                                    ...b,
                                    items: b.items.map((it) =>
                                      it.id === item.id
                                        ? { ...it, date: e.target.value }
                                        : it
                                    ),
                                  }
                                : b
                            )
                          }
                          placeholder="When"
                          className="w-28 rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-2.5 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={item.text}
                          onChange={(e) =>
                            updateBlock(block.id, (b) =>
                              b.type === "timeline"
                                ? {
                                    ...b,
                                    items: b.items.map((it) =>
                                      it.id === item.id
                                        ? { ...it, text: e.target.value }
                                        : it
                                    ),
                                  }
                                : b
                            )
                          }
                          placeholder="What happened..."
                          className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, (b) =>
                              b.type === "timeline"
                                ? {
                                    ...b,
                                    items: b.items.filter((it) => it.id !== item.id),
                                  }
                                : b
                            )
                          }
                          className="rounded-lg px-2 text-xs text-[#B5382A] hover:bg-[#B5382A]/10 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateBlock(block.id, (b) =>
                          b.type === "timeline"
                            ? {
                                ...b,
                                items: [
                                  ...b.items,
                                  {
                                    id: makeId("ti"),
                                    date: "New moment",
                                    text: "",
                                  },
                                ],
                              }
                            : b
                        )
                      }
                      className="text-xs font-semibold text-[#1B4332] hover:underline cursor-pointer"
                    >
                      + Add Moment
                    </button>
                  </div>
                )}

                {block.type === "secret" && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={block.promptLabel}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "secret"
                            ? { ...b, promptLabel: e.target.value }
                            : b
                        )
                      }
                      placeholder="Label shown before they tap..."
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={block.hiddenMessage}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "secret"
                            ? { ...b, hiddenMessage: e.target.value }
                            : b
                        )
                      }
                      placeholder="Hidden message revealed on tap..."
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {block.type === "keepsake" && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={block.wishTitle}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "keepsake"
                            ? { ...b, wishTitle: e.target.value }
                            : b
                        )
                      }
                      placeholder="Closing wish headline"
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={block.wishNote}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "keepsake"
                            ? { ...b, wishNote: e.target.value }
                            : b
                        )
                      }
                      placeholder="Final wish..."
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={block.fromName}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "keepsake"
                            ? { ...b, fromName: e.target.value }
                            : b
                        )
                      }
                      placeholder="Sign-off"
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT: Live Interactive Receiver Preview */}
        <aside className="lg:col-span-6 lg:sticky lg:top-20">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
              Live Receiver Experience (Click the seal &amp; secret to test!)
            </span>
          </div>
          <MemoryViewer data={canvas} embedded />
        </aside>
      </main>
    </div>
  );
}
