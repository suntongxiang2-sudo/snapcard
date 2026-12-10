"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { downloadCardPng, ExportCardStyleId } from "@/lib/exportCard";
import {
  MAKEOVER_STYLES,
  MakeoverStyleId,
  requestAiMakeover,
} from "@/lib/makeoverClient";

type CardStyle = {
  id: ExportCardStyleId;
  name: string;
  tag: string;
  frameClass: string;
  innerBorderClass: string;
  photoClass: string;
  titleClass: string;
  subClass: string;
  backBgClass: string;
  backTextClass: string;
  accentColor: string;
  isFullBleed?: boolean;
};

const CARD_STYLES: CardStyle[] = [
  {
    id: "gold-foil",
    name: "Gold Foil",
    tag: "Bestseller",
    frameClass: "bg-[#FFFDF8] border-[#E4D5BC]",
    innerBorderClass: "ring-1 ring-[#C9973B]/55 ring-inset",
    photoClass: "rounded-lg",
    titleClass: "text-[#1B4332]",
    subClass: "text-[#7A6648]",
    backBgClass: "bg-[#FFFDF8] border-[#E4D5BC]",
    backTextClass: "text-[#2E2720]",
    accentColor: "#C9973B",
  },
  {
    id: "evergreen-arch",
    name: "Evergreen Arch",
    tag: "Boutique",
    frameClass: "bg-[#1B4332] border-[#2D6A4F]",
    innerBorderClass: "ring-1 ring-[#D8E2DC]/25 ring-inset",
    photoClass: "rounded-t-[140px] rounded-b-lg",
    titleClass: "text-[#FAF6F0]",
    subClass: "text-[#D8E2DC]",
    backBgClass: "bg-[#1B4332] border-[#2D6A4F]",
    backTextClass: "text-[#FAF6F0]",
    accentColor: "#F4D58D",
  },
  {
    id: "cranberry",
    name: "Festive Cranberry",
    tag: "Classic",
    frameClass: "bg-[#8E2426] border-[#B8863B]/60",
    innerBorderClass: "ring-1 ring-[#F4D58D]/40 ring-inset",
    photoClass: "rounded-xl",
    titleClass: "text-[#FFF8EC]",
    subClass: "text-[#F4D58D]",
    backBgClass: "bg-[#8E2426] border-[#B8863B]/60",
    backTextClass: "text-[#FFF8EC]",
    accentColor: "#F4D58D",
  },
  {
    id: "polaroid",
    name: "Cozy Polaroid",
    tag: "Playful",
    frameClass: "bg-white border-[#E5E0D8]",
    innerBorderClass: "",
    photoClass: "rounded-xs",
    titleClass: "text-[#262320]",
    subClass: "text-[#78716C]",
    backBgClass: "bg-[#FCFAF7] border-[#E5E0D8]",
    backTextClass: "text-[#262320]",
    accentColor: "#B5382A",
  },
  {
    id: "postage",
    name: "Vintage Stamp",
    tag: "Unique",
    frameClass: "bg-[#F7EFE1] border-dashed border-[#B79D78]",
    innerBorderClass: "ring-2 ring-[#1B4332]/20 ring-inset",
    photoClass: "rounded-md",
    titleClass: "text-[#1B4332]",
    subClass: "text-[#8B5E34]",
    backBgClass: "bg-[#F7EFE1] border-dashed border-[#B79D78]",
    backTextClass: "text-[#2F261D]",
    accentColor: "#B5382A",
  },
  {
    id: "snowfall",
    name: "Winter Editorial",
    tag: "Modern",
    frameClass: "bg-[#18222B] border-[#314152]",
    innerBorderClass: "",
    photoClass: "rounded-xl",
    titleClass: "text-white",
    subClass: "text-white/85",
    backBgClass: "bg-[#18222B] border-[#314152]",
    backTextClass: "text-[#F1F5F9]",
    accentColor: "#E2E8F0",
    isFullBleed: true,
  },
];

type OccasionPreset = {
  id: string;
  label: string;
  headline: string;
  signature: string;
  backNote: string;
};

const OCCASIONS: OccasionPreset[] = [
  {
    id: "christmas",
    label: "Christmas",
    headline: "Merry Christmas!",
    signature: "Love, Barnaby & the Millers",
    backNote:
      "Wishing you cozy evenings, warm cocoa, and a home full of laughter this holiday season. Can't wait to see you in the new year!",
  },
  {
    id: "newyear",
    label: "New Year 2027",
    headline: "Cheers to 2027!",
    signature: "Warmly, The Miller Family",
    backNote:
      "Here's to fresh adventures, good health, and joyful moments ahead in 2027. Thank you for being such a bright part of our year!",
  },
  {
    id: "pet",
    label: "Pet Card",
    headline: "Paws & Claus!",
    signature: "Woofs & kisses, Barnaby",
    backNote:
      "I've been a very good boy all year (mostly). Wishing you endless belly rubs, treats, and festive cheer!",
  },
  {
    id: "birthday",
    label: "Birthday",
    headline: "Happy Birthday!",
    signature: "Sending big hugs today",
    backNote:
      "Hope your special day is filled with all your favorite people, good cake, and memories worth framing.",
  },
];

type FontOption = {
  id: string;
  label: string;
  className: string;
};

const FONTS: FontOption[] = [
  { id: "editorial", label: "Editorial", className: "font-display" },
  { id: "script", label: "Handwritten", className: "font-script" },
  { id: "luxury", label: "Luxury Serif", className: "font-luxury" },
  { id: "modern", label: "Modern", className: "font-sans tracking-tight" },
];

const STAMPS = [
  { id: "none", label: "None", symbol: "" },
  { id: "star", label: "Gold Star", symbol: "✦" },
  { id: "snow", label: "Snowflake", symbol: "❄" },
  { id: "paw", label: "Paw Print", symbol: "🐾" },
  { id: "heart", label: "Seal", symbol: "♥" },
];

type UnlockedPlan = "none" | "quick" | "designer";

export default function CardStudio() {
  const [styleId, setStyleId] = useState<ExportCardStyleId>("gold-foil");
  const [side, setSide] = useState<"front" | "back">("front");
  const [format, setFormat] = useState<"print" | "story">("print");
  const [occasionId, setOccasionId] = useState("christmas");
  const [fontId, setFontId] = useState("editorial");
  const [stampId, setStampId] = useState("star");

  const [headline, setHeadline] = useState(OCCASIONS[0].headline);
  const [signature, setSignature] = useState(OCCASIONS[0].signature);
  const [backNote, setBackNote] = useState(OCCASIONS[0].backNote);

  const [photoUrl, setPhotoUrl] = useState("/samples/golden-retriever.jpg");
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);

  const [unlockedPlan, setUnlockedPlan] = useState<UnlockedPlan>("none");
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  const [makeoverStyle, setMakeoverStyle] = useState<MakeoverStyleId>("watercolor");
  const [isMakeoverLoading, setIsMakeoverLoading] = useState(false);
  const [makeoverMessage, setMakeoverMessage] = useState("");

  const [selectedPayTier, setSelectedPayTier] = useState<"quick" | "designer">("designer");
  const [payChannel, setPayChannel] = useState<"wechat" | "alipay">("wechat");
  const [unlockCode, setUnlockCode] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [qrFallback, setQrFallback] = useState<{ wechat: boolean; alipay: boolean }>({
    wechat: false,
    alipay: false,
  });
  const [copiedContact, setCopiedContact] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const currentStyle =
    CARD_STYLES.find((s) => s.id === styleId) || CARD_STYLES[0];
  const currentFont = FONTS.find((f) => f.id === fontId) || FONTS[0];
  const currentStamp = STAMPS.find((s) => s.id === stampId) || STAMPS[0];
  const isUnlocked = unlockedPlan !== "none";

  function handleOccasionChange(preset: OccasionPreset) {
    setOccasionId(preset.id);
    setHeadline(preset.headline);
    setSignature(preset.signature);
    setBackNote(preset.backNote);
  }

  function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    setPhotoUrl(nextUrl);
    setIsCustomPhoto(true);
    setSide("front");
    setExportStatus("");
  }

  function resetPhoto() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPhotoUrl("/samples/golden-retriever.jpg");
    setIsCustomPhoto(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleAiMakeover() {
    setIsMakeoverLoading(true);
    setMakeoverMessage("");
    const result = await requestAiMakeover(photoUrl, makeoverStyle);
    if (result.ok) {
      setPhotoUrl(result.dataUrl);
      setIsCustomPhoto(true);
      setMakeoverMessage(`✓ Festive makeover complete (${result.provider})!`);
    } else {
      setMakeoverMessage(result.error);
    }
    setIsMakeoverLoading(false);
  }

  async function handleVerifyUnlockCode() {
    setIsVerifyingCode(true);
    setUnlockError("");
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: unlockCode }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setUnlockError(data?.error || "解锁码无效，请重试。");
        return;
      }
      setUnlockedPlan(data.plan === "designer" ? "designer" : "quick");
      setShowCheckoutModal(false);
      setUnlockCode("");
      setExportStatus(data.message || "解锁成功！现在可以下载无水印高清 PNG。");
    } catch {
      setUnlockError("网络错误，请稍后重试。");
    } finally {
      setIsVerifyingCode(false);
    }
  }

  async function handleExport(targetSide: "front" | "back", watermark: boolean) {
    setIsExporting(true);
    setExportStatus("");
    try {
      await downloadCardPng({
        styleId,
        side: targetSide,
        format,
        fontId,
        stampSymbol: currentStamp.symbol,
        headline,
        signature,
        backNote,
        photoUrl,
        watermark,
      });
      setExportStatus(
        watermark
          ? `Downloaded watermarked ${targetSide} preview PNG.`
          : `Downloaded 300 DPI watermark-free ${targetSide} card PNG!`
      );
    } catch {
      setExportStatus("Export failed. Please try another photo format (JPG/PNG).");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[#E5DAC8] bg-white/95 p-5 sm:p-8 shadow-xl">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#EFE7DB]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B5382A]">
            Live Interactive Studio
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#182820]">
            Design your card &amp; download at 300 DPI
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full bg-[#F3ECE1] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSide("front")}
              className={`rounded-full px-3.5 py-1.5 transition cursor-pointer ${
                side === "front"
                  ? "bg-[#1B4332] text-white shadow-xs"
                  : "text-[#4E463D] hover:text-[#182820]"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => setSide("back")}
              className={`rounded-full px-3.5 py-1.5 transition cursor-pointer ${
                side === "back"
                  ? "bg-[#1B4332] text-white shadow-xs"
                  : "text-[#4E463D] hover:text-[#182820]"
              }`}
            >
              Back of Card
            </button>
          </div>

          <div className="inline-flex rounded-full bg-[#F3ECE1] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setFormat("print")}
              className={`rounded-full px-3 py-1.5 transition cursor-pointer ${
                format === "print"
                  ? "bg-white text-[#182820] shadow-xs"
                  : "text-[#6B5B4B]"
              }`}
            >
              5×7&quot;
            </button>
            <button
              type="button"
              onClick={() => setFormat("story")}
              className={`rounded-full px-3 py-1.5 transition cursor-pointer ${
                format === "story"
                  ? "bg-white text-[#182820] shadow-xs"
                  : "text-[#6B5B4B]"
              }`}
            >
              Story
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Card Live Canvas */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div
            className={`relative w-full transition-all duration-300 select-none ${
              format === "story" ? "max-w-[300px]" : "max-w-[380px]"
            }`}
          >
            {side === "front" ? (
              <div
                className={`relative overflow-hidden rounded-2xl border-2 shadow-2xl transition-all duration-300 ${
                  currentStyle.frameClass
                } ${currentStyle.innerBorderClass} ${
                  currentStyle.isFullBleed
                    ? "p-0"
                    : styleId === "polaroid"
                      ? "p-4 pb-8"
                      : "p-4 sm:p-5"
                }`}
              >
                {styleId === "postage" && (
                  <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B5E34]">
                    <span>AIR MAIL · HOLIDAY EDITION</span>
                    <span>DEC 2026</span>
                  </div>
                )}

                <div
                  className={`relative overflow-hidden bg-[#EAE2D6] ${
                    format === "story" ? "aspect-[9/13]" : "aspect-[4/5]"
                  } ${currentStyle.isFullBleed ? "rounded-none" : currentStyle.photoClass}`}
                >
                  <img
                    src={photoUrl}
                    alt="Live SnapCard holiday card preview"
                    className="h-full w-full object-cover"
                  />

                  {currentStyle.isFullBleed && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  )}

                  {currentStyle.isFullBleed && (
                    <div className="absolute inset-x-0 bottom-0 p-6 text-center">
                      {currentStamp.symbol && (
                        <div className="mb-1 text-lg text-[#F4D58D]">
                          {currentStamp.symbol}
                        </div>
                      )}
                      <p
                        className={`${currentFont.className} text-3xl sm:text-4xl font-semibold leading-tight text-white drop-shadow`}
                      >
                        {headline || "Merry Christmas!"}
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-white/90 drop-shadow">
                        {signature || "Love, Your Family"}
                      </p>
                    </div>
                  )}
                </div>

                {!currentStyle.isFullBleed && (
                  <div className="pt-4 pb-1 text-center px-2">
                    {currentStamp.symbol && (
                      <div
                        className="mb-1 text-base"
                        style={{ color: currentStyle.accentColor }}
                      >
                        {currentStamp.symbol}
                      </div>
                    )}
                    <p
                      className={`${currentFont.className} ${
                        fontId === "script"
                          ? "text-3xl sm:text-4xl"
                          : "text-2xl sm:text-3xl"
                      } font-semibold leading-snug ${currentStyle.titleClass}`}
                    >
                      {headline || "Merry Christmas!"}
                    </p>
                    <p className={`mt-1 text-sm font-medium ${currentStyle.subClass}`}>
                      {signature || "Love, Your Family"}
                    </p>
                  </div>
                )}

                {!isUnlocked && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-12 overflow-hidden opacity-[0.17] -rotate-24"
                  >
                    {[0, 1, 2].map((row) => (
                      <div
                        key={row}
                        className="whitespace-nowrap text-xs font-extrabold tracking-[0.35em] uppercase text-[#1F2421] bg-white/45 px-4 py-1 rounded"
                      >
                        SNAPCARD PREVIEW · SNAPCARD PREVIEW
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`relative overflow-hidden rounded-2xl border-2 shadow-2xl p-7 sm:p-9 flex flex-col justify-between transition-all duration-300 ${
                  format === "story" ? "aspect-[9/15]" : "aspect-[5/7]"
                } ${currentStyle.backBgClass} ${currentStyle.innerBorderClass}`}
              >
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] opacity-70">
                  <span className={currentStyle.backTextClass}>Back of Card</span>
                  <span style={{ color: currentStyle.accentColor }}>
                    {currentStamp.symbol || "✦"}
                  </span>
                </div>

                <div className="my-auto py-6 text-center">
                  <p
                    className={`${currentFont.className} text-2xl font-semibold ${currentStyle.backTextClass}`}
                  >
                    {headline || "Merry Christmas!"}
                  </p>
                  <div
                    className="mx-auto my-4 h-px w-12 opacity-50"
                    style={{ backgroundColor: currentStyle.accentColor }}
                  />
                  <p
                    className={`text-sm sm:text-base leading-relaxed opacity-90 whitespace-pre-line ${currentStyle.backTextClass}`}
                  >
                    {backNote || "Write your personal holiday letter here..."}
                  </p>
                  <p
                    className={`mt-5 text-sm font-semibold opacity-95 ${currentStyle.backTextClass}`}
                  >
                    — {signature || "Your Name"}
                  </p>
                </div>

                <div className="text-center text-[10px] tracking-[0.22em] uppercase opacity-55">
                  <span className={currentStyle.backTextClass}>
                    SNAPCARD · 300 DPI PRINT READY
                  </span>
                </div>

                {!isUnlocked && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.14] -rotate-24"
                  >
                    <span className="whitespace-nowrap text-xs font-extrabold tracking-[0.35em] uppercase text-[#1F2421] bg-white/45 px-4 py-1 rounded">
                      SNAPCARD PREVIEW
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="mt-3 text-center text-xs text-[#726759]">
            {isUnlocked
              ? `✓ 已解锁 ${unlockedPlan === "designer" ? "全套自由设计包（￥9.9）" : "单卡高清版（￥3.9）"} — 水印已去除！`
              : "扫码付款并输入解锁码后，水印自动去除（单卡 ￥3.9 / 全套 ￥9.9 一次买断）。"}
          </p>
        </div>

        {/* Right: Studio Controls */}
        <div className="lg:col-span-6 space-y-5">
          {/* 1. Photo Upload */}
          <div className="rounded-2xl border border-dashed border-[#CBBBA3] bg-[#FAF6F0] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#182820]">
                  1. Upload your own photo
                </p>
                <p className="text-xs text-[#6B5B4B]">
                  Processed privately in your browser — instant preview.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="snapcard-photo-upload"
                />
                <label
                  htmlFor="snapcard-photo-upload"
                  className="rounded-xl bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326] transition cursor-pointer"
                >
                  {isCustomPhoto ? "Change Photo" : "Upload Photo"}
                </label>
                {isCustomPhoto && (
                  <button
                    type="button"
                    onClick={resetPhoto}
                    className="rounded-xl border border-[#D8CEBE] bg-white px-3 py-2 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] transition cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Optional AI Style Makeover */}
            <div className="mt-3.5 pt-3.5 border-t border-[#E5DAC8] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {MAKEOVER_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setMakeoverStyle(st.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      makeoverStyle === st.id
                        ? "bg-[#C9973B] text-white"
                        : "bg-white text-[#564D43] border border-[#E5DAC8] hover:border-[#C9973B]"
                    }`}
                  >
                    {st.en}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={isMakeoverLoading}
                onClick={handleAiMakeover}
                className="rounded-xl bg-[#B5382A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#992C20] transition disabled:opacity-60 cursor-pointer"
              >
                {isMakeoverLoading ? "Styling..." : "✨ AI Festive Makeover"}
              </button>
            </div>
            {makeoverMessage && (
              <p className="mt-2 text-[11px] font-medium text-[#1B4332]">
                {makeoverMessage}
              </p>
            )}
          </div>

          {/* 2. Occasion Presets */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2">
              2. Occasion
            </p>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOccasionChange(item)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    occasionId === item.id
                      ? "bg-[#B5382A] text-white shadow-xs"
                      : "bg-[#F3ECE1] text-[#3B332B] hover:bg-[#E7DCCB]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Boutique Card Styles */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2">
              3. Boutique Card Design
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CARD_STYLES.map((style) => {
                const active = style.id === styleId;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setStyleId(style.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? "border-[#1B4332] bg-[#1B4332]/8 ring-1 ring-[#1B4332]"
                        : "border-[#E5DAC8] bg-white hover:border-[#CBBBA3]"
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#182820]">
                      {style.name}
                    </div>
                    <div className="text-[11px] text-[#726759]">{style.tag}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Typography & Stamp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2">
                4. Font Style
              </p>
              <div className="flex flex-wrap gap-1.5">
                {FONTS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontId(f.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      fontId === f.id
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#F3ECE1] text-[#3B332B] hover:bg-[#E7DCCB]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2">
                5. Accent Seal
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STAMPS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStampId(st.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      stampId === st.id
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#F3ECE1] text-[#3B332B] hover:bg-[#E7DCCB]"
                    }`}
                  >
                    {st.symbol ? `${st.symbol} ${st.label}` : st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Live Message Editing */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
              6. Personalize Greeting (Front &amp; Back)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                maxLength={32}
                placeholder="Front headline"
                aria-label="Front headline"
                className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#1F2421] focus:border-[#1B4332] focus:outline-none"
              />
              <input
                type="text"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                maxLength={40}
                placeholder="Signature"
                aria-label="Signature"
                className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#1F2421] focus:border-[#1B4332] focus:outline-none"
              />
            </div>
            <textarea
              value={backNote}
              onChange={(e) => {
                setBackNote(e.target.value);
                if (side === "front") setSide("back");
              }}
              rows={2}
              maxLength={220}
              placeholder="Write a personal note for the back of the card..."
              aria-label="Back of card letter"
              className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#1F2421] focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          {/* Export / Unlock Buttons */}
          {!isUnlocked ? (
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowCheckoutModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B5382A] px-5 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#992C20] transition cursor-pointer"
              >
                立即支付解锁 300 DPI 无水印成品（￥3.9 / ￥9.9）→
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExport(side, true)}
                className="flex w-full items-center justify-center rounded-xl border border-[#D8CEBE] bg-white px-4 py-2.5 text-xs font-semibold text-[#4E463D] hover:bg-[#FAF6F0] transition cursor-pointer disabled:opacity-60"
              >
                {isExporting
                  ? "正在生成预览图..."
                  : "免费下载带水印预览图（体验清晰度）"}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 pt-1 rounded-2xl border border-[#1B4332]/25 bg-[#1B4332]/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                ✓ 已解锁高清导出（300 DPI · 无水印）
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleExport("front", false)}
                  className="rounded-xl bg-[#1B4332] px-4 py-3 text-xs font-semibold text-white hover:bg-[#143326] transition cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? "导出中..." : "⬇ 下载正面高清 PNG"}
                </button>
                <button
                  type="button"
                  disabled={isExporting || unlockedPlan !== "designer"}
                  onClick={() => handleExport("back", false)}
                  className="rounded-xl bg-[#B5382A] px-4 py-3 text-xs font-semibold text-white hover:bg-[#992C20] transition cursor-pointer disabled:opacity-50"
                >
                  {unlockedPlan === "designer"
                    ? "⬇ 下载背面祝福信 PNG"
                    : "背面导出（需 ￥9.9 全套包）"}
                </button>
              </div>
            </div>
          )}

          {exportStatus && (
            <p className="text-xs font-medium text-[#1B4332]">{exportStatus}</p>
          )}
        </div>
      </div>

      {/* China Personal QR Code Payment + Unlock Code Modal */}
      {showCheckoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setShowCheckoutModal(false)}
        >
          <div
            className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAF6F0] p-6 sm:p-7 shadow-2xl border border-[#E5DAC8]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#B5382A]">
                  一次买断 · 绝无自动续费
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#182820]">
                  选择档位并扫码支付
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="rounded-full px-2.5 py-1 text-sm font-semibold text-[#6B5B4B] hover:bg-[#EAE1D3] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Step 1: Pick Tier */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedPayTier("quick")}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  selectedPayTier === "quick"
                    ? "border-[#1B4332] bg-white ring-2 ring-[#1B4332]"
                    : "border-[#DFD4C2] bg-white/70 hover:bg-white"
                }`}
              >
                <p className="text-xs font-bold text-[#6B5B4B]">单卡高清版</p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold text-[#182820]">
                    ￥3.9
                  </span>
                  <span className="text-xs text-[#6B5B4B]">一次性</span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#564D43]">
                  无水印 300 DPI 正面高清 PNG
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPayTier("designer")}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  selectedPayTier === "designer"
                    ? "border-[#1B4332] bg-[#1B4332] text-[#FAF6F0] ring-2 ring-[#1B4332]"
                    : "border-[#DFD4C2] bg-white/70 text-[#182820] hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p
                    className={`text-xs font-bold ${
                      selectedPayTier === "designer" ? "text-[#F4D58D]" : "text-[#6B5B4B]"
                    }`}
                  >
                    全套自由设计包
                  </p>
                  <span className="rounded-full bg-[#F4D58D] px-2 py-0.5 text-[10px] font-bold text-[#182820]">
                    推荐
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold">￥9.9</span>
                  <span className="text-xs opacity-80">一次性</span>
                </div>
                <p className="mt-1.5 text-[11px] opacity-85">
                  全部 6 款版式 + 正反面导出 + AI 重绘
                </p>
              </button>
            </div>

            {/* Step 2: WeChat / Alipay QR Code */}
            <div className="mt-4 rounded-2xl border border-[#E5DAC8] bg-white p-4 text-center">
              <div className="inline-flex rounded-full bg-[#F3ECE1] p-1 text-xs font-semibold mb-3">
                <button
                  type="button"
                  onClick={() => setPayChannel("wechat")}
                  className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
                    payChannel === "wechat"
                      ? "bg-[#16A34A] text-white shadow-xs"
                      : "text-[#4E463D]"
                  }`}
                >
                  微信支付
                </button>
                <button
                  type="button"
                  onClick={() => setPayChannel("alipay")}
                  className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
                    payChannel === "alipay"
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : "text-[#4E463D]"
                  }`}
                >
                  支付宝
                </button>
              </div>

              <div className="mx-auto w-48 h-48 overflow-hidden rounded-2xl border border-[#E5DAC8] bg-[#FAF6F0]">
                {payChannel === "wechat" ? (
                  <img
                    src={qrFallback.wechat ? "/pay/wechat-qr.svg" : "/pay/wechat-qr.jpg"}
                    onError={() =>
                      setQrFallback((prev) => ({ ...prev, wechat: true }))
                    }
                    alt="微信收款码"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <img
                    src={qrFallback.alipay ? "/pay/alipay-qr.svg" : "/pay/alipay-qr.jpg"}
                    onError={() =>
                      setQrFallback((prev) => ({ ...prev, alipay: true }))
                    }
                    alt="支付宝收款码"
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <p className="mt-2.5 text-xs text-[#4E463D]">
                请扫码支付{" "}
                <strong className="text-[#B5382A]">
                  {selectedPayTier === "designer" ? "￥9.9" : "￥3.9"}
                </strong>
                ，付款后请将付款截图发送至客服邮箱获取一次性 6 位解锁码：
              </p>

              <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#E5DAC8] bg-[#FAF6F0] px-3.5 py-1.5 text-xs">
                <span className="font-mono font-semibold text-[#182820]">
                  2593469451@qq.com
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText("2593469451@qq.com").catch(() => {});
                    setCopiedContact(true);
                    setTimeout(() => setCopiedContact(false), 1800);
                  }}
                  className="rounded-full bg-[#1B4332] px-2.5 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
                >
                  {copiedContact ? "已复制 ✓" : "复制邮箱"}
                </button>
              </div>
            </div>

            {/* Step 3: Enter Unlock Code */}
            <div className="mt-4 space-y-2">
              <label className="block text-xs font-bold text-[#4E463D]">
                已有解锁码？输入立即去水印下载：
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={unlockCode}
                  onChange={(e) => setUnlockCode(e.target.value)}
                  placeholder="输入客服发送的 6 位一次性解锁码"
                  className="flex-1 rounded-xl border border-[#DDD3C3] bg-white px-3.5 py-2.5 text-sm uppercase tracking-wider text-[#182820] focus:border-[#1B4332] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isVerifyingCode}
                  onClick={handleVerifyUnlockCode}
                  className="rounded-xl bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#143326] transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {isVerifyingCode ? "验证中..." : "验证解锁"}
                </button>
              </div>
              {unlockError && (
                <p className="text-xs font-medium text-[#B5382A]">{unlockError}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
