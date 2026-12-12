"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ambientAudio } from "@/lib/ambientAudio";
import { detectMusicPlatform, extractNeteaseSongId } from "@/lib/musicParser";
import {
  ATMOSPHERES,
  Lang,
  MemoryBlock,
  MemoryCanvasData,
  SealColorId,
} from "@/lib/memoryTypes";

type Props = {
  data: MemoryCanvasData;
  embedded?: boolean;
  lang?: Lang;
};

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 96}%`,
  top: `${(i * 23 + 11) % 92}%`,
  size: 4 + (i % 4) * 2,
  duration: `${7 + (i % 6) * 2}s`,
  delay: `${(i % 5) * 1.1}s`,
}));

const SEAL_COLORS: Record<SealColorId, string> = {
  crimson: "bg-[#B5382A] text-[#F4D58D] ring-[#F4D58D]/35",
  gold: "bg-[#C9973B] text-[#182820] ring-[#FFF8EC]/40",
  emerald: "bg-[#1B4332] text-[#F4D58D] ring-[#D8E2DC]/35",
  indigo: "bg-[#312E81] text-[#FDE68A] ring-[#C7D2FE]/35",
};

export default function MemoryViewer({ data, embedded = false, lang }: Props) {
  const [localLang, setLocalLang] = useState<Lang>(data.lang || "en");
  const activeLang: Lang = lang || localLang;
  const isZh = activeLang === "zh";

  const atmosphere =
    ATMOSPHERES.find((a) => a.id === data.atmosphere) || ATMOSPHERES[0];

  const elements = data.elements || {
    music: "music-box",
    particle: "auto",
    sealColor: "crimson",
    sealSymbol: "✦",
  };

  const hasEnvelope = data.blocks.some((b) => b.type === "envelope");
  const envelopeBlock = data.blocks.find(
    (b): b is Extract<MemoryBlock, { type: "envelope" }> => b.type === "envelope"
  );
  const contentBlocks = data.blocks.filter((b) => b.type !== "envelope");

  const [opened, setOpened] = useState(!hasEnvelope);
  const [unsealing, setUnsealing] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);
  const [passcodeUnlocked, setPasscodeUnlocked] = useState(
    embedded || !data.accessPasscode?.trim()
  );
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [mixWithMusic, setMixWithMusic] = useState(true);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);

  const rawBgmUrl = elements.bgmUrl || "";
  const resolvedBgmUrl = rawBgmUrl.startsWith("https://audio-ssl.itunes.apple.com/")
    ? `/api/music/stream?u=${encodeURIComponent(rawBgmUrl)}`
    : rawBgmUrl;

  const hasRealBgm = Boolean(resolvedBgmUrl);
  const hasAnyBgm = hasRealBgm || Boolean(elements.music && elements.music !== "none");

  useEffect(() => {
    const bgm = bgmAudioRef.current;
    return () => {
      ambientAudio.stop();
      if (bgm) {
        bgm.pause();
      }
    };
  }, []);

  function startBgm(ducked = false) {
    if (hasRealBgm && bgmAudioRef.current) {
      ambientAudio.stop();
      bgmAudioRef.current.volume = ducked ? 0.2 : 0.75;
      bgmAudioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => {});
      return;
    }
    if (elements.music && elements.music !== "none") {
      if (!ambientAudio.isPlaying()) {
        ambientAudio.play(elements.music, ducked ? 0.055 : 0.16);
      } else {
        ambientAudio.setVolume(ducked ? 0.055 : 0.16);
      }
      setIsPlayingMusic(true);
    }
  }

  function stopBgm() {
    if (bgmAudioRef.current) {
      bgmAudioRef.current.pause();
    }
    ambientAudio.stop();
    setIsPlayingMusic(false);
  }

  function restoreBgmVolume() {
    if (hasRealBgm && bgmAudioRef.current && !bgmAudioRef.current.paused) {
      bgmAudioRef.current.volume = 0.75;
      return;
    }
    if (ambientAudio.isPlaying()) {
      ambientAudio.setVolume(0.16);
    }
  }

  function handleOpenEnvelope() {
    if (unsealing) return;
    if (hasAnyBgm) {
      startBgm(false);
    }
    setUnsealing(true);
    window.setTimeout(() => {
      setOpened(true);
      setUnsealing(false);
    }, 380);
  }

  function handlePasscodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    const expected = (data.accessPasscode || "").trim();
    if (passcodeInput.trim() === expected) {
      setPasscodeUnlocked(true);
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
    }
  }

  function toggleMusic() {
    if (isPlayingMusic) {
      stopBgm();
    } else if (hasAnyBgm) {
      startBgm(isVoicePlaying && mixWithMusic);
    }
  }

  function toggleSecret(id: string) {
    setRevealedSecrets((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const effectiveParticle =
    elements.particle && elements.particle !== "auto"
      ? elements.particle
      : atmosphere.particleType;

  const sealClass = SEAL_COLORS[elements.sealColor || "crimson"] || SEAL_COLORS.crimson;

  return (
    <div
      className={`relative overflow-hidden ${atmosphere.bgClass} ${atmosphere.textClass} ${
        embedded
          ? "rounded-3xl min-h-[640px] border border-black/15 shadow-2xl"
          : "min-h-screen"
      }`}
    >
      {/* Hidden Real BGM Audio Element (loops smoothly & auto-ducks during voice playback) */}
      {resolvedBgmUrl && (
        <audio
          ref={bgmAudioRef}
          src={resolvedBgmUrl}
          loop
          playsInline
          preload="auto"
          onPlay={() => setIsPlayingMusic(true)}
          onPause={() => setIsPlayingMusic(false)}
          className="hidden"
        />
      )}

      {/* Top-Right Floating Controls (Audio + Language) */}
      <div
        className={`${
          embedded ? "absolute top-3.5 right-3.5" : "fixed top-4 right-4"
        } z-30 flex items-center gap-2`}
      >
        {hasAnyBgm && (
          <button
            type="button"
            onClick={toggleMusic}
            className="rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/55 transition cursor-pointer"
          >
            {isPlayingMusic
              ? isZh
                ? `🔊 ${elements.songTitle ? `《${elements.songTitle}》` : "音乐播放中"}`
                : "🔊 Music On"
              : isZh
                ? "🔇 点此放音乐"
                : "🔇 Play Music"}
          </button>
        )}

        {!embedded && (
          <button
            type="button"
            onClick={() => setLocalLang(isZh ? "en" : "zh")}
            className="rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/55 transition cursor-pointer"
          >
            {isZh ? "EN" : "简体中文"}
          </button>
        )}
      </div>

      {/* Ambient Atmospheric Particles */}
      {effectiveParticle !== "none" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {PARTICLES.map((p) => {
            if (effectiveParticle === "petals") {
              return (
                <span
                  key={p.id}
                  className="animate-snap-snow absolute text-sm opacity-80"
                  style={{
                    left: p.left,
                    top: "-18px",
                    animationDuration: p.duration,
                    animationDelay: p.delay,
                  }}
                >
                  🌸
                </span>
              );
            }
            if (effectiveParticle === "hearts") {
              return (
                <span
                  key={p.id}
                  className="animate-snap-ember absolute text-xs text-rose-300/85"
                  style={{
                    left: p.left,
                    bottom: "-18px",
                    animationDuration: p.duration,
                    animationDelay: p.delay,
                  }}
                >
                  ♥
                </span>
              );
            }
            if (effectiveParticle === "snow") {
              const isFar = p.id % 3 === 0;
              return (
                <span
                  key={p.id}
                  className={`animate-snap-snow absolute rounded-full ${
                    isFar ? "bg-white/40 blur-[1.5px]" : "bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.6)]"
                  }`}
                  style={{
                    left: p.left,
                    top: "-10px",
                    width: isFar ? p.size + 3 : p.size,
                    height: isFar ? p.size + 3 : p.size,
                    animationDuration: p.duration,
                    animationDelay: p.delay,
                  }}
                />
              );
            }
            if (effectiveParticle === "ember" || effectiveParticle === "embers") {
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
            if (effectiveParticle === "star" || effectiveParticle === "stars") {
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
      )}

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-xl px-5 py-12 sm:py-14">
        {/* Optional Private Passcode Lock Screen */}
        {!passcodeUnlocked ? (
          <div className="flex min-h-[520px] flex-col items-center justify-center text-center">
            <div className="w-full max-w-xs rounded-3xl border border-white/20 bg-white/10 p-7 backdrop-blur-md shadow-2xl space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-xl">
                🔒
              </div>
              <div>
                <p className={`text-[11px] font-bold uppercase tracking-[0.25em] ${atmosphere.accentClass}`}>
                  {isZh ? "私密专属回忆" : "Private Memory"}
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-semibold">
                  {data.title || (isZh ? "写给你的信" : "For You")}
                </h1>
                <p className={`mt-1 text-xs ${atmosphere.mutedClass}`}>
                  {isZh
                    ? "发件人设置了访问密码，输入后即可拆封"
                    : "Enter the passcode to unseal this memory"}
                </p>
              </div>
              <form onSubmit={handlePasscodeSubmit} className="space-y-2.5">
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    setPasscodeError(false);
                  }}
                  placeholder={isZh ? "输入访问密码" : "Enter passcode"}
                  className="w-full rounded-xl border border-white/25 bg-black/25 px-4 py-2.5 text-center text-sm font-semibold tracking-widest text-white placeholder:text-white/45 focus:border-[#F4D58D] focus:outline-none"
                />
                {passcodeError && (
                  <p className="text-xs font-semibold text-rose-300">
                    {isZh ? "密码不对，再试一次或问问发给你的人" : "Incorrect passcode"}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#F4D58D] px-4 py-2.5 text-sm font-bold text-[#182820] hover:bg-[#ecc770] transition cursor-pointer"
                >
                  {isZh ? "解锁拆信 →" : "Unlock →"}
                </button>
              </form>
            </div>
          </div>
        ) : envelopeBlock && !opened ? (
          <div className="flex min-h-[520px] flex-col items-center justify-center text-center">
            <p className={`text-xs font-bold uppercase tracking-[0.28em] ${atmosphere.accentClass}`}>
              {isZh
                ? `致 ${envelopeBlock.toName || "你"} 的专属信件`
                : `A Personal Letter For ${envelopeBlock.toName || "You"}`}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold leading-tight">
              {data.title || (isZh ? "写给你" : "For You")}
            </h1>
            <p className={`mt-3 max-w-sm text-sm leading-relaxed ${atmosphere.mutedClass}`}>
              {envelopeBlock.teaser}
            </p>

            {/* Tactile Paper Envelope with Triangular Flap Crease & 3D Embossed Wax Seal */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="group mt-9 relative w-full max-w-[330px] overflow-hidden rounded-2xl border border-white/25 envelope-paper pt-16 pb-8 px-7 backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.42)] transition duration-300 hover:scale-[1.02] cursor-pointer"
            >
              {/* Inner hairline frame */}
              <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-white/12" />

              {/* Envelope V-Flap Crease SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 330 120"
                className="pointer-events-none absolute top-0 left-0 w-full h-[108px] opacity-85"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,0 L165,98 L330,0"
                  fill="rgba(255,255,255,0.06)"
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth="1.2"
                />
                <path
                  d="M0,120 L125,74 M330,120 L205,74"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="1"
                />
              </svg>

              {/* 3D Irregular Embossed Wax Seal */}
              <div
                className={`relative z-10 mx-auto flex h-[72px] w-[72px] items-center justify-center text-2xl font-bold ring-4 transition duration-300 group-hover:scale-110 wax-seal-3d ${sealClass} ${
                  unsealing ? "animate-seal-break" : ""
                }`}
              >
                <span className="pointer-events-none absolute inset-1.5 rounded-full border border-white/25" />
                <span className="relative drop-shadow-sm">{elements.sealSymbol || "✦"}</span>
              </div>

              <p className="relative z-10 mt-5 font-display text-lg font-semibold tracking-wide">
                {unsealing
                  ? isZh
                    ? "正在拆开信封…"
                    : "Unsealing..."
                  : isZh
                    ? "轻触火漆印章拆开"
                    : "Tap wax seal to open"}
              </p>
              <p className={`relative z-10 mt-1 text-xs ${atmosphere.mutedClass}`}>
                {isZh
                  ? `来自 ${envelopeBlock.fromName || "在意你的人"}`
                  : `From ${envelopeBlock.fromName || "Someone who cares"}`}
              </p>
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-letter-rise">
            {/* Header */}
            <div className="text-center pb-2">
              {envelopeBlock && (
                <p className={`text-xs font-bold uppercase tracking-[0.25em] ${atmosphere.accentClass}`}>
                  {isZh
                    ? `致 ${envelopeBlock.toName || "你"} · 来自 ${envelopeBlock.fromName || "我"}`
                    : `For ${envelopeBlock.toName || "You"} · From ${envelopeBlock.fromName || "Me"}`}
                </p>
              )}
              <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold leading-tight">
                {data.title || (isZh ? "写给你" : "For You")}
              </h1>
              {envelopeBlock && (
                <button
                  type="button"
                  onClick={() => {
                    stopBgm();
                    setOpened(false);
                  }}
                  className="mt-2 text-[11px] underline opacity-65 hover:opacity-100 cursor-pointer"
                >
                  {isZh ? "重新体验拆信封" : "Replay envelope seal"}
                </button>
              )}
            </div>

            {/* Optional Personal Voice Message / Uploaded Audio Player (with Auto-Ducking Mix) */}
            {elements.voiceAudioUrl && (
              <div
                className={`rounded-2xl border p-4 sm:p-5 shadow-md space-y-2.5 ${atmosphere.cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-base">
                      🎙️
                    </span>
                    <div className="min-w-0">
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${atmosphere.accentClass}`}>
                        {isZh ? "专属语音留言" : "Personal Voice Note"}
                      </p>
                      <p className="truncate text-sm font-semibold">
                        {elements.voiceLabel ||
                          (isZh ? "点击听一段留给你的声音" : "Tap to listen to a message for you")}
                      </p>
                    </div>
                  </div>
                  {hasAnyBgm && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = !mixWithMusic;
                        setMixWithMusic(next);
                        if (isVoicePlaying) {
                          if (next) {
                            startBgm(true);
                          } else {
                            stopBgm();
                          }
                        }
                      }}
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        mixWithMusic
                          ? "border-white/35 bg-white/20 text-white"
                          : "border-white/20 bg-black/20 text-white/75"
                      }`}
                    >
                      {mixWithMusic
                        ? isZh
                          ? "🎵 混声：开"
                          : "🎵 Mix: On"
                        : isZh
                          ? "🔇 混声：关"
                          : "🔇 Mix: Off"}
                    </button>
                  )}
                </div>
                <audio
                  controls
                  src={elements.voiceAudioUrl}
                  onPlay={() => {
                    setIsVoicePlaying(true);
                    if (mixWithMusic && hasAnyBgm) {
                      startBgm(true);
                    } else {
                      stopBgm();
                    }
                  }}
                  onPause={() => {
                    setIsVoicePlaying(false);
                    restoreBgmVolume();
                  }}
                  onEnded={() => {
                    setIsVoicePlaying(false);
                    restoreBgmVolume();
                  }}
                  className="w-full h-10 rounded-lg"
                />
                {hasAnyBgm && mixWithMusic && (
                  <p className={`text-[11px] ${atmosphere.mutedClass}`}>
                    {isVoicePlaying
                      ? isZh
                        ? `✨ 正在与${elements.songTitle ? `《${elements.songTitle}》` : "背景音乐"}温柔混声播放中…`
                        : "✨ Mixing softly with background music..."
                      : isZh
                        ? `✨ 播放语音时，${elements.songTitle ? `《${elements.songTitle}》` : "背景音乐"}会自动调柔垫底混声`
                        : "✨ Background music softens automatically while voice plays"}
                  </p>
                )}
              </div>
            )}

            {/* Optional Custom Song Card (Plays Real Matched BGM Inline!) */}
            {(elements.bgmUrl || elements.songTitle || elements.songUrl) && (() => {
              const neteaseId = extractNeteaseSongId(elements.songUrl || "");
              const platform = detectMusicPlatform(elements.songUrl || "");
              return (
                <div
                  className={`rounded-2xl border p-4 sm:p-5 shadow-md space-y-3 ${atmosphere.cardClass}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {elements.bgmArtwork ? (
                        <img
                          src={elements.bgmArtwork}
                          alt={elements.songTitle || "Album cover"}
                          className={`h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white/30 ${
                            isPlayingMusic ? "animate-spin" : ""
                          }`}
                          style={isPlayingMusic ? { animationDuration: "12s" } : undefined}
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg">
                          🎵
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className={`text-[10px] font-bold uppercase tracking-widest ${atmosphere.accentClass}`}>
                          {elements.bgmUrl
                            ? isZh
                              ? "专属背景音乐 · 页内直播"
                              : "Background Song · Playing Inline"
                            : isZh
                              ? `${platform} · 专属点歌`
                              : `${platform} · Song For You`}
                        </p>
                        <p className="truncate text-sm font-semibold">
                          {elements.songTitle ? `《${elements.songTitle}》` : platform}
                          {elements.songArtist ? ` — ${elements.songArtist}` : ""}
                        </p>
                      </div>
                    </div>
                    {elements.bgmUrl ? (
                      <button
                        type="button"
                        onClick={toggleMusic}
                        className="shrink-0 rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/30 transition cursor-pointer"
                      >
                        {isPlayingMusic
                          ? isZh
                            ? "⏸ 暂停"
                            : "⏸ Pause"
                          : isZh
                            ? "▶ 播放"
                            : "▶ Play"}
                      </button>
                    ) : (
                      elements.songUrl &&
                      /^https?:\/\//i.test(elements.songUrl) && (
                        <a
                          href={elements.songUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold hover:bg-white/25 transition"
                        >
                          {isZh ? `去${platform}听 ↗` : "Listen ↗"}
                        </a>
                      )
                    )}
                  </div>

                  {!elements.bgmUrl && neteaseId && (
                    <iframe
                      title="NetEase Cloud Music Player"
                      src={`https://music.163.com/outchain/player?type=2&id=${neteaseId}&auto=0&height=66`}
                      width="100%"
                      height="86"
                      frameBorder="0"
                      className="rounded-xl bg-white/90"
                    />
                  )}
                </div>
              );
            })()}

            {contentBlocks.length === 0 && (
              <div className={`rounded-2xl border p-8 text-center text-sm ${atmosphere.cardClass} ${atmosphere.mutedClass}`}>
                {isZh
                  ? "点击左侧的“+ 添加积木”（照片、书信、时间线、彩蛋或珍藏卡），自由拼搭你的专属故事！"
                  : "Add blocks on the left (Photo, Letter, Timeline, Secret, or Keepsake) to build your custom story!"}
              </div>
            )}

            {/* Dynamic Free-Form Blocks */}
            {contentBlocks.map((block) => {
              if (block.type === "photo") {
                return (
                  <article
                    key={block.id}
                    className={`overflow-hidden rounded-2xl border p-3.5 sm:p-4 shadow-xl ${atmosphere.cardClass}`}
                  >
                    <div className="rounded-xl bg-[#FAF6F0]/95 p-2 pb-2.5 shadow-inner">
                      <div className="overflow-hidden rounded-lg bg-black/15 aspect-[4/3]">
                        <img
                          src={block.imageUrl || "/samples/golden-retriever.jpg"}
                          alt={block.caption || "Shared memory"}
                          className="h-full w-full object-cover"
                        />
                      </div>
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
                      {block.title || (isZh ? "我们一起的瞬间" : "Moments We Shared")}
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
                      {isZh ? "✦ 隐藏小秘密 ✦" : "✦ Hidden Note ✦"}
                    </p>

                    {!isRevealed ? (
                      <button
                        type="button"
                        onClick={() => toggleSecret(block.id)}
                        className="mt-4 w-full rounded-xl border border-dashed border-current/35 bg-black/15 px-5 py-7 transition hover:bg-black/25 cursor-pointer"
                      >
                        <p className="font-display text-lg font-semibold">
                          {block.promptLabel ||
                            (isZh ? "点开查看隐藏彩蛋" : "Tap to reveal a hidden note")}
                        </p>
                        <p className={`mt-1 text-xs ${atmosphere.mutedClass}`}>
                          {isZh ? "点击揭晓" : "Click to uncover"}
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
                          {isZh ? "重新收起" : "Hide again"}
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
                      {block.badge || (isZh ? "珍藏卡" : "KEEPSAKE")}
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

            {/* Organic Viral Footer */}
            {!embedded && (
              <div className="pt-8 text-center">
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 rounded-full border border-current/25 bg-white/10 px-5 py-2.5 text-xs font-semibold backdrop-blur-sm hover:bg-white/20 transition"
                >
                  {isZh
                    ? "✦ 也为你在乎的人做一份专属记忆画布 →"
                    : "✦ Make a Memory Canvas for someone you love →"}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
