"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import MemoryViewer from "@/components/MemoryViewer";
import {
  MAKEOVER_STYLES,
  MakeoverStyleId,
  requestAiMakeover,
} from "@/lib/makeoverClient";
import { encodeMemoryPayload } from "@/lib/memoryShare";
import { ambientAudio } from "@/lib/ambientAudio";
import { parseMusicShareText } from "@/lib/musicParser";
import {
  AmbientMusicOption,
  ATMOSPHERES,
  BlockType,
  createDefaultCanvas,
  createTemplateCanvas,
  CustomElementsConfig,
  Lang,
  MemoryBlock,
  MemoryCanvasData,
  ParticleOverride,
  SCENE_TEMPLATES,
  SceneTemplateId,
  SealColorId,
} from "@/lib/memoryTypes";

const DRAFT_STORAGE_KEY = "zhenxin_memory_draft_v1";
type EditorTab = "theme" | "content" | "music" | "decor";

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function createNewBlock(type: BlockType, lang: Lang): MemoryBlock {
  const isZh = lang === "zh";
  switch (type) {
    case "envelope":
      return {
        id: makeId("env"),
        type: "envelope",
        toName: isZh ? "最好的你" : "My Favorite Person",
        fromName: isZh ? "我" : "Me",
        teaser: isZh
          ? "点击火漆印章，打开这一年属于我们的小回忆。"
          : "Tap the seal to open a little piece of our year.",
      };
    case "photo":
      return {
        id: makeId("photo"),
        type: "photo",
        imageUrl: "/samples/golden-retriever.jpg",
        dateLabel: isZh ? "2026 年" : "2026",
        caption: isZh
          ? "一个我永远不想忘记的瞬间。"
          : "A moment I never want to forget.",
      };
    case "letter":
      return {
        id: makeId("letter"),
        type: "letter",
        heading: isZh ? "想对你说的话……" : "Just wanted to tell you...",
        body: isZh
          ? "这里可以随便写——一句真诚的感谢、一个只有你们懂的搞笑梗，或一段今年的回忆。"
          : "Write anything you want here—a real thank you, an inside joke, or a story from this year.",
        signature: isZh ? "愿你一切安好" : "With love",
      };
    case "timeline":
      return {
        id: makeId("time"),
        type: "timeline",
        title: isZh ? "我们共同的瞬间" : "Moments We Shared",
        items: [
          {
            id: makeId("ti"),
            date: isZh ? "2026 年 5 月" : "May 2026",
            text: isZh ? "一件值得珍藏的小事。" : "A memory worth keeping.",
          },
        ],
      };
    case "secret":
      return {
        id: makeId("sec"),
        type: "secret",
        promptLabel: isZh
          ? "点开看一个隐藏的小秘密"
          : "Tap to reveal a secret message",
        hiddenMessage: isZh
          ? "因为有你，我的 2026 亮了很多。"
          : "You made my 2026 so much brighter.",
      };
    case "keepsake":
      return {
        id: makeId("keep"),
        type: "keepsake",
        badge: isZh ? "年度珍藏 · 2026 → 2027" : "KEEPSAKE · 2026 → 2027",
        wishTitle: isZh ? "祝你 2027 温暖顺遂" : "Wishing you the warmest 2027",
        wishNote: isZh
          ? "不管明年发生什么，我都会一直站在你这边。"
          : "No matter what next year brings, I'm always in your corner.",
        fromName: isZh ? "一直都在的我" : "Yours always",
      };
  }
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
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
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("Could not read image."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

const BLOCK_LABELS: Record<BlockType, { en: string; zh: string; icon: string }> = {
  envelope: { en: "Wax Envelope", zh: "火漆信封", icon: "✉️" },
  photo: { en: "Photo Memory", zh: "照片回忆", icon: "📷" },
  letter: { en: "Letter / Note", zh: "写一封信", icon: "📝" },
  timeline: { en: "Timeline", zh: "回忆时间线", icon: "🗓️" },
  secret: { en: "Hidden Secret", zh: "藏一个小秘密", icon: "✨" },
  keepsake: { en: "Keepsake Card", zh: "珍藏尾卡", icon: "🎁" },
};

export default function MemoryCanvasBuilder() {
  const [lang, setLang] = useState<Lang>("zh");
  const [hasEdited, setHasEdited] = useState(false);
  const [canvas, setCanvas] = useState<MemoryCanvasData>(() =>
    createDefaultCanvas("zh")
  );
  const [activeTemplate, setActiveTemplate] = useState<SceneTemplateId>("holiday");
  const [editorTab, setEditorTab] = useState<EditorTab>("theme");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [history, setHistory] = useState<MemoryCanvasData[]>([]);
  const [draftSavedAt, setDraftSavedAt] = useState<string>("");
  const [draftRestored, setDraftRestored] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const hydratedRef = useRef(false);

  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [makeoverStyle, setMakeoverStyle] = useState<MakeoverStyleId>("watercolor");
  const [makeoverBlockId, setMakeoverBlockId] = useState<string | null>(null);
  const [makeoverNotice, setMakeoverNotice] = useState<Record<string, string>>({});
  const [customAiPrompt, setCustomAiPrompt] = useState<Record<string, string>>({});

  const [musicPasteText, setMusicPasteText] = useState("");
  const [musicParseHint, setMusicParseHint] = useState("");
  const [isSearchingMusic, setIsSearchingMusic] = useState(false);
  const [searchTracks, setSearchTracks] = useState<
    { id: string; title: string; artist: string; album: string; artwork: string; previewUrl: string }[]
  >([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const bgmPreviewRef = useRef<HTMLAudioElement | null>(null);

  const isZh = lang === "zh";

  // Restore saved local draft on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          canvas?: MemoryCanvasData;
          lang?: Lang;
          savedAt?: string;
        };
        if (parsed?.canvas && Array.isArray(parsed.canvas.blocks)) {
          setCanvas(parsed.canvas);
          if (parsed.lang === "en" || parsed.lang === "zh") setLang(parsed.lang);
          setHasEdited(true);
          setDraftRestored(true);
          if (parsed.savedAt) setDraftSavedAt(parsed.savedAt);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Auto-save draft whenever canvas changes
  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      try {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, "0");
        const mm = String(now.getMinutes()).padStart(2, "0");
        const stamp = `${hh}:${mm}`;
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ canvas, lang, savedAt: stamp })
        );
        setDraftSavedAt(stamp);
      } catch {
        // localStorage quota exceeded (e.g., very large audio), skip silently
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [canvas, lang]);

  function pushSnapshot() {
    setHistory((prev) => [...prev.slice(-14), canvas]);
  }

  function handleUndo() {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCanvas(previous);
    setShareUrl("");
  }

  function handleApplyTemplate(templateId: SceneTemplateId) {
    if (hasEdited && !window.confirm(isZh ? "切换模板会替换当前示例文字和版式，确定切换吗？" : "Switch template and replace current layout?")) {
      return;
    }
    pushSnapshot();
    setActiveTemplate(templateId);
    setCanvas(createTemplateCanvas(templateId, lang));
    setHasEdited(true);
    setShareUrl("");
  }

  function handleResetBlank() {
    if (
      !window.confirm(
        isZh
          ? "确定要清空当前内容重新制作吗？（点击顶部“撤销”可找回上一步）"
          : "Clear everything and start over?"
      )
    ) {
      return;
    }
    pushSnapshot();
    setHasEdited(true);
    setCanvas({
      lang,
      title: isZh ? "写给你的专属惊喜" : "For You",
      atmosphere: canvas.atmosphere,
      elements: {
        music: "none",
        particle: "auto",
        sealColor: "crimson",
        sealSymbol: "✦",
      },
      blocks: [],
    });
    setShareUrl("");
  }

  const elements: CustomElementsConfig = canvas.elements || {
    music: "none",
    songTitle: "",
    songArtist: "",
    songUrl: "",
    particle: "auto",
    sealColor: "crimson",
    sealSymbol: "✦",
  };

  function updateElements(patch: Partial<CustomElementsConfig>) {
    pushSnapshot();
    setHasEdited(true);
    setCanvas((prev) => ({
      ...prev,
      elements: {
        ...(prev.elements || elements),
        ...patch,
      },
    }));
    setShareUrl("");
  }

  async function handleSmartMusicParse() {
    const raw = musicPasteText.trim();
    if (!raw) return;
    setIsSearchingMusic(true);
    setMusicParseHint(isZh ? "正在识别歌名并匹配正版背景音乐…" : "Searching matching track...");
    setSearchTracks([]);

    const parsed = parseMusicShareText(raw);
    try {
      const res = await fetch(`/api/music/search?q=${encodeURIComponent(raw)}`);
      const json = (await res.json().catch(() => null)) as {
        error?: string;
        tracks?: {
          id: string;
          title: string;
          artist: string;
          album: string;
          artwork: string;
          previewUrl: string;
        }[];
      } | null;

      if (json?.tracks && json.tracks.length > 0) {
        setSearchTracks(json.tracks);
        const top = json.tracks[0];
        updateElements({
          music: "none",
          bgmUrl: top.previewUrl,
          bgmArtwork: top.artwork,
          songTitle: top.title,
          songArtist: top.artist,
          songUrl: parsed.url || elements.songUrl || "",
        });
        setMusicParseHint(
          isZh
            ? `✓ 已匹配真实背景音《${top.title}》— ${top.artist}，正在试播…`
            : `✓ Matched real BGM: ${top.title} — ${top.artist}`
        );
        window.setTimeout(() => {
          if (bgmPreviewRef.current) {
            bgmPreviewRef.current.volume = 0.75;
            bgmPreviewRef.current.play().catch(() => {});
          }
        }, 120);
      } else {
        updateElements({
          songTitle: parsed.title || elements.songTitle || "",
          songArtist: parsed.artist || elements.songArtist || "",
          songUrl: parsed.url || elements.songUrl || "",
        });
        setMusicParseHint(
          json?.error ||
            (isZh
              ? "曲库暂未匹配到音频，请输入「歌名 歌手」重试或直接上传本地歌曲。"
              : "No preview matched; try typing song + artist or upload local audio.")
        );
      }
    } catch {
      setMusicParseHint(isZh ? "匹配服务暂时繁忙，请重试。" : "Search temporarily busy.");
    } finally {
      setIsSearchingMusic(false);
    }
  }

  async function startVoiceRecording() {
    setVoiceError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setVoiceError(isZh ? "当前浏览器不支持麦克风录音，可直接上传本地音频。" : "Microphone recording not supported.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType, audioBitsPerSecond: 32000 } : undefined
      );
      recordChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        const blob = new Blob(recordChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 600 * 1024) {
          setVoiceError(isZh ? "录音文件超过 600KB，请录短一点（建议 20 秒内）。" : "Recording too large; keep under 20s.");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          updateElements({
            voiceAudioUrl: String(reader.result),
            voiceLabel: elements.voiceLabel || (isZh ? "来自我的专属语音" : "A voice note for you"),
          });
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((sec) => {
          if (sec >= 29) {
            recorder.stop();
            setIsRecording(false);
            return 30;
          }
          return sec + 1;
        });
      }, 1000);
    } catch {
      setVoiceError(isZh ? "无法访问麦克风，请允许麦克风权限或直接上传音频文件。" : "Microphone permission denied.");
    }
  }

  function stopVoiceRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  function handleAudioFileUpload(e: ChangeEvent<HTMLInputElement>) {
    setVoiceError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 600 * 1024) {
      setVoiceError(
        isZh
          ? "音频请控制在 600KB 以内（约 15–30 秒片段），确保微信秒开！"
          : "Keep audio under 600KB (~15-30s clip) for fast loading."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateElements({
        voiceAudioUrl: String(reader.result),
        voiceLabel: file.name.replace(/\.[^.]+$/, ""),
      });
    };
    reader.readAsDataURL(file);
  }

  function handleToggleLang() {
    const nextLang: Lang = isZh ? "en" : "zh";
    setLang(nextLang);
    if (!hasEdited) {
      const fresh = createDefaultCanvas(nextLang);
      setCanvas({ ...fresh, atmosphere: canvas.atmosphere });
    } else {
      setCanvas((prev) => ({ ...prev, lang: nextLang }));
    }
    setShareUrl("");
  }

  function addBlock(type: BlockType) {
    setHasEdited(true);
    setCanvas((prev) => {
      if (type === "envelope" && prev.blocks.some((b) => b.type === "envelope")) {
        return prev;
      }
      const nextBlock = createNewBlock(type, lang);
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
    setHasEdited(true);
    setCanvas((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== id),
    }));
    setShareUrl("");
  }

  function moveBlock(index: number, direction: -1 | 1) {
    setHasEdited(true);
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
    setHasEdited(true);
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
      setErrorMsg(
        isZh
          ? "图片加载失败，请换一张 JPG 或 PNG 图片。"
          : "Could not load that image. Please try a JPG or PNG."
      );
    }
  }

  async function handlePhotoMakeover(blockId: string, currentUrl: string) {
    setMakeoverBlockId(blockId);
    setErrorMsg("");
    setMakeoverNotice((prev) => ({ ...prev, [blockId]: "" }));
    const result = await requestAiMakeover(
      currentUrl,
      makeoverStyle,
      customAiPrompt[blockId] || ""
    );
    if (result.ok) {
      updateBlock(blockId, (b) =>
        b.type === "photo" ? { ...b, imageUrl: result.dataUrl } : b
      );
      setMakeoverNotice((prev) => ({
        ...prev,
        [blockId]: isZh
          ? "✓ AI 重绘成功！上方缩略图已更新（点开右侧火漆信封可看完整效果）。"
          : "✓ AI Makeover complete! Preview updated above (tap the wax seal on the right to see it live).",
      }));
    } else {
      setMakeoverNotice((prev) => ({ ...prev, [blockId]: result.error }));
      setErrorMsg(result.error);
    }
    setMakeoverBlockId(null);
  }

  async function handlePublishLink() {
    setSaving(true);
    setErrorMsg("");
    setCopied(false);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";

      // 1. Try cloud/local 6-char ultra-short link (/m/a8k3p9) first (supports custom & AI photos!)
      const res = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...canvas, lang }),
      });
      const data = await res.json();

      if (res.ok && data?.url) {
        setShareUrl(`${origin}${data.url}`);
        return;
      }

      // 2. Fallback to compressed self-contained link if cloud Redis isn't connected yet
      const { payload, strippedCustomPhoto } = await encodeMemoryPayload({
        ...canvas,
        lang,
      });
      setShareUrl(`${origin}/m/share?d=${encodeURIComponent(payload)}`);
      if (strippedCustomPhoto) {
        setErrorMsg(
          isZh
            ? "提示：尚未在 Vercel 接入免费 Upstash Redis 短链库，当前已自动降级为压缩链接（自定义大图暂未嵌入）。接入后可生成 6 位超短短链并完整保留自定义大图！"
            : "Note: Cloud Redis isn't connected yet, so a compressed link was generated (custom uploaded photos require Redis short-link storage)."
        );
      }
    } catch {
      setErrorMsg(
        isZh ? "生成链接失败，请重试。" : "Could not create link. Please try again."
      );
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
      try {
        const input = document.createElement("textarea");
        input.value = shareUrl;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] pb-24 lg:pb-10">
      {/* Compact Non-Wrapping Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5DAC8] bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 sm:px-5 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-[#1B4332] hover:opacity-80 transition shrink-0"
            >
              <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#1B4332] text-xs sm:text-sm font-bold text-[#FAF6F0]">
                帧
              </span>
              <span className="font-display text-base sm:text-lg font-semibold whitespace-nowrap">
                帧心
              </span>
            </Link>
            <span className="hidden sm:inline text-[#CBBBA3]">/</span>
            <span className="hidden sm:inline text-xs sm:text-sm font-semibold text-[#4E463D] truncate">
              {isZh ? "给重要的人，做一份专属惊喜" : "Craft a Personal Gift"}
            </span>
            {draftSavedAt && (
              <span className="inline-flex items-center rounded-full bg-[#1B4332]/10 px-2 py-0.5 text-[10px] font-semibold text-[#1B4332] whitespace-nowrap shrink-0">
                {isZh ? `✓ 已存 ${draftSavedAt}` : `✓ Saved ${draftSavedAt}`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              disabled={history.length === 0}
              onClick={handleUndo}
              title={isZh ? "撤销上一步" : "Undo"}
              className="rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] disabled:opacity-35 transition whitespace-nowrap cursor-pointer"
            >
              ↩ <span className="hidden sm:inline">{isZh ? "撤销" : "Undo"}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleLang}
              className="rounded-lg border border-[#1B4332]/25 bg-white px-2.5 py-1.5 text-xs font-bold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition whitespace-nowrap cursor-pointer"
              title="Switch between English and Simplified Chinese"
            >
              {isZh ? "EN" : "中"}
            </button>

            <button
              type="button"
              onClick={handleResetBlank}
              className="rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] transition whitespace-nowrap cursor-pointer"
            >
              {isZh ? "重做" : "Reset"}
            </button>

            <button
              type="button"
              disabled={saving || canvas.blocks.length === 0}
              onClick={() => setShowPublishModal(true)}
              className="hidden lg:inline-flex items-center rounded-xl bg-[#B5382A] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#992C20] transition disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {saving
                ? isZh
                  ? "正在生成..."
                  : "Creating..."
                : isZh
                  ? "制作完成，送给 TA →"
                  : "Finish & Send →"}
            </button>
          </div>
        </div>
      </header>

      {/* Draft Restored Subtle Notice */}
      {draftRestored && !shareUrl && (
        <div className="mx-auto max-w-7xl px-4 sm:px-5 pt-3">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#1B4332]/20 bg-[#1B4332]/8 px-3.5 py-2 text-xs text-[#1B4332]">
            <span>
              {isZh
                ? "✓ 已自动恢复你上次未完成的草稿，放心继续编辑。"
                : "✓ Restored your auto-saved draft."}
            </span>
            <button
              type="button"
              onClick={() => setDraftRestored(false)}
              className="font-bold opacity-70 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Generated Link Banner */}
      {shareUrl && (
        <div className="border-b border-[#1B4332]/20 bg-[#1B4332] text-[#FAF6F0]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#F4D58D]">
                {isZh ? "✓ 你的专属链接已生成：" : "✓ Your live link is ready:"}
              </span>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="underline font-mono text-xs sm:text-sm max-w-[260px] sm:max-w-md truncate inline-block align-bottom"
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
                {copied
                  ? isZh
                    ? "已复制！"
                    : "Copied!"
                  : isZh
                    ? "复制链接"
                    : "Copy Link"}
              </button>
              <a
                href={shareUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-[#F4D58D] px-3 py-1.5 text-xs font-bold text-[#182820] hover:bg-[#ecc770] transition"
              >
                {isZh ? "以收件人视角打开 ↗" : "Open as Receiver ↗"}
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

      {/* Main Split Studio */}
      <main className="mx-auto max-w-7xl px-4 sm:px-5 py-5 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* LEFT: Clean 4-Tab Editor */}
        <section
          className={`lg:col-span-6 space-y-5 ${
            mobileView === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* 4-Tab Navigation Pill Bar */}
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[#E5DAC8] bg-white p-1.5 shadow-xs">
            {(
              [
                { id: "theme", icon: "🎨", zh: "主题模板", en: "Theme" },
                { id: "content", icon: "💌", zh: "回忆内容", en: "Content" },
                { id: "music", icon: "🎵", zh: "音乐语音", en: "Audio" },
                { id: "decor", icon: "✨", zh: "装饰隐私", en: "Style" },
              ] as { id: EditorTab; icon: string; zh: string; en: string }[]
            ).map((tab) => {
              const active = editorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 rounded-xl py-2 px-1.5 text-[11px] sm:text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#1B4332] text-white shadow-xs"
                      : "text-[#564D43] hover:bg-[#FAF6F0]"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="whitespace-nowrap">{isZh ? tab.zh : tab.en}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: Scene Templates, Title & Atmosphere */}
          {editorTab === "theme" && (
            <div className="space-y-5">
              {/* 6 Curated Scene Templates */}
              <div className="rounded-2xl border border-[#E5DAC8] bg-white p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#B5382A]">
                    {isZh ? "一键套用场景模板" : "Quick Scene Templates"}
                  </p>
                  <span className="text-[11px] text-[#7A6F62]">
                    {isZh ? "1 分钟做出专属礼物" : "Ready in 60s"}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SCENE_TEMPLATES.map((tpl) => {
                    const active = activeTemplate === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleApplyTemplate(tpl.id)}
                        className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                          active
                            ? "border-[#B5382A] bg-[#B5382A]/8 ring-1 ring-[#B5382A]"
                            : "border-[#E5DAC8] bg-[#FAF6F0]/70 hover:border-[#CBBBA3]"
                        }`}
                      >
                        <div className="text-sm">{tpl.icon}</div>
                        <div className="mt-1 text-xs font-bold text-[#182820] truncate">
                          {isZh ? tpl.nameZh : tpl.nameEn}
                        </div>
                        <div className="text-[10px] text-[#6B5B4B]">
                          {isZh ? tpl.audienceZh : tpl.audienceEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title & Atmosphere */}
              <div className="rounded-2xl border border-[#E5DAC8] bg-white p-4 sm:p-5 shadow-xs space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                    {isZh ? "这封信的标题" : "Gift Title"}
                  </label>
                  <input
                    type="text"
                    value={canvas.title}
                    onChange={(e) => {
                      setHasEdited(true);
                      setCanvas((prev) => ({ ...prev, title: e.target.value }));
                      setShareUrl("");
                    }}
                    placeholder={isZh ? "写给最爱的你" : "For You"}
                    className="mt-1.5 w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#182820] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2">
                    {isZh ? "选择氛围背景" : "Choose Atmosphere"}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {ATMOSPHERES.map((atmo) => {
                      const active = canvas.atmosphere === atmo.id;
                      return (
                        <button
                          key={atmo.id}
                          type="button"
                          onClick={() => {
                            pushSnapshot();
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
                            {isZh ? atmo.nameZh : atmo.name}
                          </div>
                          <div className="text-[11px] text-[#6B5B4B] mt-0.5">
                            {isZh ? atmo.taglineZh : atmo.tagline}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setEditorTab("content")}
                  className="w-full rounded-xl bg-[#1B4332] py-2.5 text-xs font-semibold text-white hover:bg-[#143326] transition cursor-pointer"
                >
                  {isZh ? "下一步：上传照片、写下祝福 →" : "Next: Photos & Messages →"}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Music & Voice (Decluttered, Advanced Collapsed) */}
          {editorTab === "music" && (
          <div className="rounded-2xl border border-[#E5DAC8] bg-white p-4 sm:p-5 shadow-xs space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B5382A]">
              {isZh
                ? "🎵 专属背景音乐与真心话混声"
                : "🎵 Background Song & Voice Note"}
            </p>

            {/* Real Song Match */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#4E463D]">
                {isZh
                  ? "1. 挑一首属于你们的歌（搜歌名或粘汽水/网易云分享文案）"
                  : "1. Pick a Song (Search title or paste share text)"}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={musicPasteText}
                  onChange={(e) => setMusicPasteText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSmartMusicParse();
                    }
                  }}
                  placeholder={
                    isZh
                      ? "粘贴汽水/网易云分享文案，或直接搜歌名（如：晴天 周杰伦）"
                      : "Paste share text or type song name..."
                  }
                  className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={isSearchingMusic}
                  onClick={handleSmartMusicParse}
                  className="rounded-xl bg-[#1B4332] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#143326] transition disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {isSearchingMusic
                    ? isZh
                      ? "匹配中..."
                      : "Searching..."
                    : isZh
                      ? "🔍 匹配真实背景音"
                      : "🔍 Match BGM"}
                </button>
              </div>
              {musicParseHint && (
                <p className="text-[11px] font-semibold text-[#1B4332]">
                  {musicParseHint}
                </p>
              )}
              {searchTracks.length > 0 && (
                <div className="space-y-1 max-h-40 overflow-y-auto rounded-xl border border-[#E5DAC8] bg-[#FAF6F0] p-2">
                  {searchTracks.map((tr) => {
                    const selected = elements.bgmUrl === tr.previewUrl;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() =>
                          updateElements({
                            music: "none",
                            bgmUrl: tr.previewUrl,
                            bgmArtwork: tr.artwork,
                            songTitle: tr.title,
                            songArtist: tr.artist,
                          })
                        }
                        className={`flex w-full items-center gap-2 rounded-lg p-1.5 text-left text-xs transition cursor-pointer ${
                          selected ? "bg-[#1B4332]/12 ring-1 ring-[#1B4332]" : "bg-white hover:bg-white/80"
                        }`}
                      >
                        {tr.artwork && (
                          <img src={tr.artwork} alt={tr.title} className="h-7 w-7 rounded object-cover" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[#182820]">{tr.title}</p>
                          <p className="truncate text-[10px] text-[#6B5B4B]">{tr.artist}</p>
                        </div>
                        <span className="text-[10px] font-bold text-[#1B4332]">
                          {selected ? "已选用 ✓" : "选用"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {elements.bgmUrl && (
                <div className="rounded-xl border border-[#1B4332]/20 bg-[#FAF6F0] p-2 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#1B4332]">
                    <span className="truncate">🎵 当前真实背景音：《{elements.songTitle}》</span>
                    <button
                      type="button"
                      onClick={() => updateElements({ bgmUrl: "", bgmArtwork: "" })}
                      className="text-[#B5382A] hover:underline cursor-pointer"
                    >
                      移除
                    </button>
                  </div>
                  <audio ref={bgmPreviewRef} controls loop src={elements.bgmUrl} className="w-full h-8" />
                </div>
              )}
              {/* Collapsible Advanced Music Options */}
              <details className="rounded-xl border border-[#E5DAC8] bg-[#FAF6F0]/60 px-3 py-2 text-xs">
                <summary className="cursor-pointer font-semibold text-[#6B5B4B] select-none">
                  {isZh
                    ? "高级自定义（手动填歌名链接 / 切换轻音乐）"
                    : "Advanced audio options (manual fields / ambient synth)"}
                </summary>
                <div className="mt-2.5 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={elements.songTitle || ""}
                      onChange={(e) => updateElements({ songTitle: e.target.value })}
                      placeholder={isZh ? "歌名（如：晴天）" : "Song title"}
                      className="rounded-lg border border-[#DDD3C3] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={elements.songArtist || ""}
                      onChange={(e) => updateElements({ songArtist: e.target.value })}
                      placeholder={isZh ? "歌手（如：周杰伦）" : "Artist"}
                      className="rounded-lg border border-[#DDD3C3] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <input
                    type="url"
                    value={elements.songUrl || ""}
                    onChange={(e) => updateElements({ songUrl: e.target.value })}
                    placeholder={
                      isZh
                        ? "外链（选填，网易云公开单曲支持内嵌播放）"
                        : "Optional link (https://...)"
                    }
                    className="w-full rounded-lg border border-[#DDD3C3] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <div>
                    <p className="text-[11px] text-[#6B5B4B] mb-1">
                      {isZh ? "或使用内置纯轻音乐：" : "Or built-in ambient synth:"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: "none", zh: "🔇 关闭", en: "🔇 Off" },
                          { id: "warm-piano", zh: "🎹 治愈钢琴", en: "🎹 Piano" },
                          { id: "music-box", zh: "🎵 八音盒", en: "🎵 Music Box" },
                          { id: "fireplace", zh: "🔥 壁炉暖音", en: "🔥 Hearth" },
                        ] as { id: AmbientMusicOption; zh: string; en: string }[]
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateElements({ music: m.id, bgmUrl: "" })}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                            !elements.bgmUrl && elements.music === m.id
                              ? "bg-[#1B4332] text-white"
                              : "bg-white text-[#4E463D] border border-[#E5DAC8]"
                          }`}
                        >
                          {isZh ? m.zh : m.en}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </details>
            </div>

            {/* Personal Voice Note Recorder / Audio Upload */}
            <div className="space-y-2 rounded-xl border border-dashed border-[#D5C6AE] bg-[#FAF6F0]/70 p-3.5">
              <p className="text-xs font-semibold text-[#4E463D]">
                {isZh
                  ? "🎙️ 定制真心话语音 / 上传音频片段（网页内直接播放）"
                  : "🎙️ Record Voice Note or Upload Audio Clip (Plays Inline)"}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    className="rounded-xl bg-[#B5382A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#992C20] transition cursor-pointer"
                  >
                    {isZh ? "🎙️ 开始录音（最长 30 秒）" : "🎙️ Record (max 30s)"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceRecording}
                    className="rounded-xl bg-[#182820] px-3.5 py-2 text-xs font-semibold text-[#F4D58D] animate-pulse cursor-pointer"
                  >
                    {isZh
                      ? `⏹ 停止录音 (${recordSeconds}s / 30s)`
                      : `⏹ Stop (${recordSeconds}s / 30s)`}
                  </button>
                )}

                <input
                  type="file"
                  accept="audio/*"
                  id="voice-audio-upload"
                  onChange={handleAudioFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor="voice-audio-upload"
                  className="rounded-xl border border-[#D8CEBE] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] transition cursor-pointer"
                >
                  {isZh ? "📁 上传音频 (≤600KB)" : "📁 Upload Audio"}
                </label>

                {elements.voiceAudioUrl && (
                  <button
                    type="button"
                    onClick={() => updateElements({ voiceAudioUrl: "", voiceLabel: "" })}
                    className="rounded-xl px-2.5 py-2 text-xs font-semibold text-[#B5382A] hover:bg-[#B5382A]/10 cursor-pointer"
                  >
                    {isZh ? "删除语音" : "Remove"}
                  </button>
                )}
              </div>

              {elements.voiceAudioUrl && (
                <div className="space-y-1.5 pt-1">
                  <input
                    type="text"
                    value={elements.voiceLabel || ""}
                    onChange={(e) => updateElements({ voiceLabel: e.target.value })}
                    placeholder={isZh ? "语音标题（如：给你的 2027 悄悄话）" : "Voice note label"}
                    className="w-full rounded-lg border border-[#DDD3C3] bg-white px-3 py-1.5 text-xs"
                  />
                  <audio
                    controls
                    src={elements.voiceAudioUrl}
                    onPlay={() => {
                      if (elements.bgmUrl && bgmPreviewRef.current) {
                        bgmPreviewRef.current.volume = 0.22;
                        bgmPreviewRef.current.play().catch(() => {});
                      } else if (elements.music && elements.music !== "none") {
                        ambientAudio.play(elements.music, 0.055);
                      }
                    }}
                    onPause={() => {
                      if (bgmPreviewRef.current) {
                        bgmPreviewRef.current.volume = 0.75;
                        bgmPreviewRef.current.pause();
                      }
                      ambientAudio.stop();
                    }}
                    onEnded={() => {
                      if (bgmPreviewRef.current) {
                        bgmPreviewRef.current.volume = 0.75;
                        bgmPreviewRef.current.pause();
                      }
                      ambientAudio.stop();
                    }}
                    className="w-full h-9"
                  />
                  {(elements.bgmUrl || (elements.music && elements.music !== "none")) && (
                    <p className="text-[11px] text-[#1B4332]">
                      {isZh
                        ? `✨ 混声已开启：点播放可试听「人声 + ${elements.bgmUrl && elements.songTitle ? `《${elements.songTitle}》` : "背景音乐"}自动调柔垫底」效果`
                        : "✨ Mix enabled: preview plays your voice softly over the background music"}
                    </p>
                  )}
                </div>
              )}

              {voiceError && (
                <p className="text-[11px] font-medium text-[#B5382A]">{voiceError}</p>
              )}
            </div>
          </div>
          )}

          {/* TAB 4: Decor, Wax Seal & Privacy Lock */}
          {editorTab === "decor" && (
          <div className="rounded-2xl border border-[#E5DAC8] bg-white p-4 sm:p-5 shadow-xs space-y-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B5382A]">
              {isZh ? "✨ 装饰你的信 & 隐私保护" : "✨ Decorate Your Letter & Privacy"}
            </p>

            {/* Custom Falling Particles */}
            <div>
              <p className="text-xs font-semibold text-[#4E463D] mb-1.5">
                {isZh ? "1. 飘落氛围特效" : "1. Falling Particles"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "auto", zh: "跟随氛围", en: "Auto" },
                    { id: "snow", zh: "❄ 飘雪", en: "❄ Snow" },
                    { id: "petals", zh: "🌸 樱花", en: "🌸 Petals" },
                    { id: "hearts", zh: "♥ 爱心", en: "♥ Hearts" },
                    { id: "stars", zh: "✦ 星光", en: "✦ Stars" },
                    { id: "embers", zh: "🔥 暖光", en: "🔥 Embers" },
                    { id: "none", zh: "关闭", en: "Off" },
                  ] as { id: ParticleOverride; zh: string; en: string }[]
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateElements({ particle: p.id })}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      elements.particle === p.id
                        ? "bg-[#B5382A] text-white"
                        : "bg-[#FAF6F0] text-[#4E463D] border border-[#E5DAC8]"
                    }`}
                  >
                    {isZh ? p.zh : p.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Wax Seal Color & Icon */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-semibold text-[#4E463D] mb-1.5">
                  {isZh ? "4. 火漆印章颜色" : "4. Wax Seal Color"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "crimson", zh: "绯红", en: "Crimson" },
                      { id: "gold", zh: "香槟金", en: "Gold" },
                      { id: "emerald", zh: "墨绿", en: "Emerald" },
                      { id: "indigo", zh: "星空蓝", en: "Indigo" },
                    ] as { id: SealColorId; zh: string; en: string }[]
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateElements({ sealColor: c.id })}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        elements.sealColor === c.id
                          ? "bg-[#1B4332] text-white"
                          : "bg-[#FAF6F0] text-[#4E463D] border border-[#E5DAC8]"
                      }`}
                    >
                      {isZh ? c.zh : c.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#4E463D] mb-1.5">
                  {isZh ? "5. 印章图案" : "5. Seal Icon"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["✦", "♥", "❄", "🐾", "🎄"].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => updateElements({ sealSymbol: sym })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        elements.sealSymbol === sym
                          ? "bg-[#1B4332] text-white"
                          : "bg-[#FAF6F0] text-[#4E463D] border border-[#E5DAC8]"
                      }`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {/* Privacy Passcode & Trust Guarantee */}
            <div className="rounded-xl border border-[#1B4332]/20 bg-[#1B4332]/5 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#1B4332]">
                  {isZh ? "🔒 隐私访问密码（选填）" : "🔒 Private Passcode (Optional)"}
                </p>
                <span className="text-[10px] text-[#564D43]">
                  {isZh ? "留空则点开即看" : "Leave blank for open link"}
                </span>
              </div>
              <input
                type="text"
                maxLength={12}
                value={canvas.accessPasscode || ""}
                onChange={(e) => {
                  setHasEdited(true);
                  setCanvas((prev) => ({ ...prev, accessPasscode: e.target.value }));
                  setShareUrl("");
                }}
                placeholder={isZh ? "如纪念日 0520，收件人输对才可拆信" : "e.g. 0520"}
                className="w-full rounded-xl border border-[#DDD3C3] bg-white px-3 py-2 text-xs font-medium"
              />
              <ul className="space-y-1 text-[11px] text-[#4E463D]">
                <li>✓ {isZh ? "仅拥有专属短链的人可查看，不会被搜索引擎收录" : "Unlisted link only; never indexed publicly"}</li>
                <li>✓ {isZh ? "分享链接与照片云端保存 180 天，到期自动清理" : "Stored for 180 days, then automatically cleared"}</li>
                <li>✓ {isZh ? "AI 氛围重绘仅用于当前作品，绝不公开你的原图" : "AI makeover photos are private and never published"}</li>
              </ul>
            </div>
          </div>
          )}

          {/* TAB 2: Memories & Blocks */}
          {editorTab === "content" && (
          <div className="space-y-4">
          {/* Add Block Palette */}
          <div className="rounded-2xl border border-[#E5DAC8] bg-white p-4 sm:p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B] mb-2.5">
              {isZh
                ? "+ 添加回忆（顺序与数量完全自由）"
                : "+ Add a Memory Block"}
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(BLOCK_LABELS) as BlockType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    pushSnapshot();
                    addBlock(type);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#182820] hover:border-[#1B4332] hover:bg-[#1B4332] hover:text-white transition cursor-pointer"
                >
                  <span>{BLOCK_LABELS[type].icon}</span>
                  <span>+ {isZh ? BLOCK_LABELS[type].zh : BLOCK_LABELS[type].en}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Blocks Stack */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                {isZh
                  ? `你的回忆清单（${canvas.blocks.length}）— 可上下排序`
                  : `Your Memories (${canvas.blocks.length})`}
              </p>
            </div>

            {canvas.blocks.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[#CBBBA3] bg-white/70 p-8 text-center text-sm text-[#6B5B4B]">
                {isZh
                  ? "画布现在是空白的。点击上方的任意“+ 添加积木”按钮，自由开始创作！"
                  : "Your canvas is blank. Click any + Add Block button above to build your story your way!"}
              </div>
            )}

            {canvas.blocks.map((block, index) => (
              <div
                key={block.id}
                className="rounded-2xl border border-[#E5DAC8] bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#F2EAE0] pb-2.5">
                  <span className="text-xs font-bold text-[#1B4332]">
                    {BLOCK_LABELS[block.type].icon}{" "}
                    {isZh ? BLOCK_LABELS[block.type].zh : BLOCK_LABELS[block.type].en}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveBlock(index, -1)}
                      className="rounded-lg border border-[#E5DAC8] px-2 py-1 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] disabled:opacity-35 cursor-pointer"
                      title={isZh ? "上移" : "Move up"}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={index === canvas.blocks.length - 1}
                      onClick={() => moveBlock(index, 1)}
                      className="rounded-lg border border-[#E5DAC8] px-2 py-1 text-xs font-semibold text-[#4E463D] hover:bg-[#F3ECE1] disabled:opacity-35 cursor-pointer"
                      title={isZh ? "下移" : "Move down"}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="rounded-lg border border-[#B5382A]/25 px-2.5 py-1 text-xs font-semibold text-[#B5382A] hover:bg-[#B5382A] hover:text-white transition cursor-pointer"
                    >
                      {isZh ? "删除" : "Delete"}
                    </button>
                  </div>
                </div>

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
                        placeholder={isZh ? "收件人称呼" : "To (Name)"}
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
                        placeholder={isZh ? "你的署名" : "From (Your Name)"}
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
                      placeholder={
                        isZh
                          ? "拆开信封前的开场白……"
                          : "Short teaser before they tap the seal..."
                      }
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {block.type === "photo" && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={block.imageUrl || "/samples/golden-retriever.jpg"}
                        alt="Photo block thumbnail"
                        className="h-16 w-16 rounded-xl object-cover border border-[#DDD3C3] shrink-0 bg-[#EFE7DB]"
                      />
                      <div className="flex-1 flex flex-wrap items-center gap-2">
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
                          {isZh ? "上传照片" : "Upload Photo"}
                        </label>
                        <input
                          type="text"
                          value={block.dateLabel}
                          onChange={(e) =>
                            updateBlock(block.id, (b) =>
                              b.type === "photo" ? { ...b, dateLabel: e.target.value } : b
                            )
                          }
                          placeholder={
                            isZh ? "时间或地点（如 2026 年 8 月）" : "Date or place (e.g. August 2026)"
                          }
                          className="flex-1 min-w-[140px] rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={block.caption}
                      onChange={(e) =>
                        updateBlock(block.id, (b) =>
                          b.type === "photo" ? { ...b, caption: e.target.value } : b
                        )
                      }
                      placeholder={isZh ? "这张照片背后的故事……" : "Story behind this photo..."}
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                    <div className="space-y-2 pt-2 border-t border-[#F2EAE0]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {MAKEOVER_STYLES.map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setMakeoverStyle(st.id)}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                                makeoverStyle === st.id
                                  ? "bg-[#C9973B] text-white"
                                  : "bg-[#FAF6F0] text-[#564D43] border border-[#E5DAC8]"
                              }`}
                            >
                              {isZh ? st.zh : st.en}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={makeoverBlockId === block.id}
                          onClick={() => handlePhotoMakeover(block.id, block.imageUrl)}
                          className="rounded-xl bg-[#B5382A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#992C20] transition disabled:opacity-60 cursor-pointer"
                        >
                          {makeoverBlockId === block.id
                            ? isZh
                              ? "AI 重绘中..."
                              : "Styling..."
                            : isZh
                              ? "✨ AI 氛围重绘"
                              : "✨ AI Makeover"}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={customAiPrompt[block.id] || ""}
                        onChange={(e) =>
                          setCustomAiPrompt((prev) => ({
                            ...prev,
                            [block.id]: e.target.value,
                          }))
                        }
                        placeholder={
                          isZh
                            ? "指定画面元素（选填，如：戴红围巾、圣诞树、雪地烟花、极光）"
                            : "Optional custom elements (e.g., red scarf, Christmas tree, fireworks)"
                        }
                        className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-1.5 text-xs"
                      />
                    </div>
                    {makeoverNotice[block.id] && (
                      <p className="text-xs font-medium text-[#1B4332]">
                        {makeoverNotice[block.id]}
                      </p>
                    )}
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
                      placeholder={isZh ? "小标题" : "Heading"}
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
                      placeholder={isZh ? "自由书写你想说的话……" : "Write freely..."}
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
                      placeholder={isZh ? "落款（选填）" : "Signature (optional)"}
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
                      placeholder={isZh ? "时间线标题" : "Timeline title"}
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
                          placeholder={isZh ? "时间" : "When"}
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
                          placeholder={isZh ? "发生了什么……" : "What happened..."}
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
                                    date: isZh ? "新节点" : "New moment",
                                    text: "",
                                  },
                                ],
                              }
                            : b
                        )
                      }
                      className="text-xs font-semibold text-[#1B4332] hover:underline cursor-pointer"
                    >
                      {isZh ? "+ 添加一个瞬间" : "+ Add Moment"}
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
                      placeholder={
                        isZh ? "点开前显示的提示语……" : "Label shown before they tap..."
                      }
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
                      placeholder={
                        isZh ? "点开后揭晓的秘密内容……" : "Hidden message revealed on tap..."
                      }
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
                      placeholder={isZh ? "结尾祝福标题" : "Closing wish headline"}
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
                      placeholder={isZh ? "写给明年的祝福……" : "Final wish..."}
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
                      placeholder={isZh ? "落款" : "Sign-off"}
                      className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          </div>
          )}
        </section>

        {/* RIGHT: Live Interactive Receiver Preview (Instant Toggle on Mobile, Sticky on Desktop) */}
        <aside
          className={`lg:col-span-6 lg:sticky lg:top-20 ${
            mobileView === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
              {isZh
                ? "实时收件人视角（点一下火漆印章试试拆信！）"
                : "Live Receiver Preview (Tap wax seal to test!)"}
            </span>
          </div>
          <MemoryViewer data={canvas} lang={lang} embedded />
        </aside>
      </main>

      {/* Mobile Fixed Bottom Action Bar (Solves 4-Screen Scroll Issue!) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E5DAC8] bg-[#FAF6F0]/95 px-4 py-3 backdrop-blur-md shadow-[0_-8px_24px_rgba(24,40,32,0.08)]">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              setMobileView((v) => (v === "edit" ? "preview" : "edit"))
            }
            className="flex-1 rounded-xl border border-[#1B4332] bg-white py-2.5 text-xs font-bold text-[#1B4332] transition active:scale-[0.98] cursor-pointer"
          >
            {mobileView === "edit"
              ? isZh
                ? "👁 预览作品"
                : "👁 Preview"
              : isZh
                ? "✎ 返回编辑"
                : "✎ Back to Edit"}
          </button>
          <button
            type="button"
            disabled={saving || canvas.blocks.length === 0}
            onClick={() => setShowPublishModal(true)}
            className="flex-[1.35] rounded-xl bg-[#B5382A] py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#992C20] transition disabled:opacity-50 active:scale-[0.98] cursor-pointer"
          >
            {saving
              ? isZh
                ? "正在生成..."
                : "Creating..."
              : isZh
                ? "💌 制作完成，送给 TA →"
                : "💌 Finish & Send →"}
          </button>
        </div>
      </div>

      {/* Pre-Share Privacy & Passcode Confirmation Modal */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-3 sm:p-4 backdrop-blur-xs"
          onClick={() => setShowPublishModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E5DAC8] bg-[#FAF6F0] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#B5382A]">
                  {isZh ? "准备送出你的心意" : "Ready to Share"}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#182820]">
                  {isZh ? "生成专属微信直开短链" : "Create Your Private Link"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="rounded-full px-2 py-1 text-sm font-bold text-[#6B5B4B] hover:bg-[#E8DFD1] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-2xl border border-[#1B4332]/20 bg-white p-3.5 space-y-1.5 text-xs text-[#4E463D]">
              <p className="font-bold text-[#1B4332]">
                {isZh ? "🔒 隐私与有效期说明" : "🔒 Privacy & Retention"}
              </p>
              <p>• {isZh ? "仅收到链接的人可打开，全网不公开、不被搜索" : "Private unlisted link; never indexed"}</p>
              <p>• {isZh ? "短链与照片语音云端保存 180 天，到期自动清除" : "Stored securely for 180 days"}</p>
              <p>• {isZh ? "AI 氛围重绘仅用于本次作品，绝不外泄原图" : "AI makeover photos stay strictly private"}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#4E463D]">
                {isZh ? "可选：加一道拆信密码（留空则直接打开）" : "Optional passcode (leave blank for none)"}
              </label>
              <input
                type="text"
                maxLength={12}
                value={canvas.accessPasscode || ""}
                onChange={(e) =>
                  setCanvas((prev) => ({ ...prev, accessPasscode: e.target.value }))
                }
                placeholder={isZh ? "例如：0520 或 TA 的生日" : "e.g. 0520"}
                className="w-full rounded-xl border border-[#DDD3C3] bg-white px-3.5 py-2.5 text-sm text-[#182820] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setShowPublishModal(false);
                await handlePublishLink();
                setMobileView("edit");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full rounded-xl bg-[#B5382A] py-3 text-sm font-bold text-white shadow-md hover:bg-[#992C20] transition disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? isZh
                  ? "正在生成微信超短链..."
                  : "Generating link..."
                : isZh
                  ? "确认生成专属链接 →"
                  : "Generate Shareable Link →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
