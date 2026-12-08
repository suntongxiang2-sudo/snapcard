"use client";

import { useState } from "react";

type CardTheme = {
  id: string;
  label: string;
  frameBg: string;
  borderColor: string;
  titleColor: string;
  subColor: string;
  badgeText: string;
};

const THEMES: CardTheme[] = [
  {
    id: "cream",
    label: "Classic Cream",
    frameBg: "bg-[#FFFDF9]",
    borderColor: "border-[#E6D9C5]",
    titleColor: "text-[#1B4332]",
    subColor: "text-[#6B5B4B]",
    badgeText: "5×7 Print Ready",
  },
  {
    id: "evergreen",
    label: "Evergreen Pine",
    frameBg: "bg-[#1B4332]",
    borderColor: "border-[#2D6A4F]",
    titleColor: "text-[#FAF6F0]",
    subColor: "text-[#D8E2DC]",
    badgeText: "5×7 Print Ready",
  },
  {
    id: "cranberry",
    label: "Festive Cranberry",
    frameBg: "bg-[#9E2A2B]",
    borderColor: "border-[#C9973B]/60",
    titleColor: "text-[#FFF8EC]",
    subColor: "text-[#F4D58D]",
    badgeText: "5×7 Print Ready",
  },
];

export default function CardPreview() {
  const [selectedTheme, setSelectedTheme] = useState<CardTheme>(THEMES[0]);
  const [headline, setHeadline] = useState("Merry Christmas!");
  const [signature, setSignature] = useState("Love, Barnaby & the Millers");

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Live 5:7 Holiday Card Mockup */}
      <div
        className={`relative rounded-2xl p-4 sm:p-5 shadow-2xl border-2 transition-colors duration-300 ${selectedTheme.frameBg} ${selectedTheme.borderColor}`}
      >
        <div className="absolute -top-3 right-4 rounded-full bg-[#C9973B] px-3 py-1 text-xs font-semibold text-white shadow-sm">
          {selectedTheme.badgeText}
        </div>

        <div className="overflow-hidden rounded-xl border border-black/10 aspect-[3/4] bg-[#EFE7DB]">
          <img
            src="/samples/golden-retriever.jpg"
            alt="Sample SnapCard watercolor golden retriever holiday card"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="pt-4 pb-1 text-center">
          <p
            className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-snug ${selectedTheme.titleColor}`}
          >
            {headline || "Merry Christmas!"}
          </p>
          <p className={`mt-1 text-sm font-medium ${selectedTheme.subColor}`}>
            {signature || "With love from our home to yours"}
          </p>
        </div>
      </div>

      {/* Mini Interactive Controls */}
      <div className="mt-5 rounded-2xl bg-white/90 border border-[#E6DDD0] p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5B4B] mb-2.5">
          Try editing the card live — crisp real text, zero AI typos
        </p>

        <div className="flex flex-wrap gap-2 mb-3">
          {THEMES.map((theme) => {
            const active = theme.id === selectedTheme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#1B4332] text-white shadow-sm"
                    : "bg-[#F3ECE2] text-[#3B332B] hover:bg-[#E8DEC9]"
                }`}
              >
                {theme.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={32}
            aria-label="Card greeting headline"
            placeholder="Merry Christmas!"
            className="w-full rounded-lg border border-[#DCD2C2] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F2421] focus:border-[#1B4332] focus:outline-none"
          />
          <input
            type="text"
            value={signature}
            onChange={(e) => setSignature(e.target.value)}
            maxLength={40}
            aria-label="Card signature"
            placeholder="Love, Your Name"
            className="w-full rounded-lg border border-[#DCD2C2] bg-[#FAF6F0] px-3 py-2 text-sm text-[#1F2421] focus:border-[#1B4332] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
