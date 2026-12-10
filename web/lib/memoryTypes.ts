export type Lang = "en" | "zh";

export type ParticleOverride =
  | "auto"
  | "snow"
  | "petals"
  | "hearts"
  | "stars"
  | "embers"
  | "none";

export type SealColorId = "crimson" | "gold" | "emerald" | "indigo";

export type AmbientMusicOption = "none" | "music-box" | "warm-piano" | "fireplace";

export type CustomElementsConfig = {
  music: AmbientMusicOption;
  bgmUrl?: string;
  bgmArtwork?: string;
  songTitle?: string;
  songArtist?: string;
  songUrl?: string;
  voiceAudioUrl?: string;
  voiceLabel?: string;
  particle: ParticleOverride;
  sealColor: SealColorId;
  sealSymbol: string;
};

export type AtmosphereId =
  | "snowy-night"
  | "warm-fireplace"
  | "nostalgic-film"
  | "starry-sky";

export type BlockType =
  | "envelope"
  | "photo"
  | "letter"
  | "timeline"
  | "secret"
  | "keepsake";

export type TimelineItem = {
  id: string;
  date: string;
  text: string;
};

export type MemoryBlock =
  | {
      id: string;
      type: "envelope";
      toName: string;
      fromName: string;
      teaser: string;
    }
  | {
      id: string;
      type: "photo";
      imageUrl: string;
      dateLabel: string;
      caption: string;
    }
  | {
      id: string;
      type: "letter";
      heading: string;
      body: string;
      signature: string;
    }
  | {
      id: string;
      type: "timeline";
      title: string;
      items: TimelineItem[];
    }
  | {
      id: string;
      type: "secret";
      promptLabel: string;
      hiddenMessage: string;
    }
  | {
      id: string;
      type: "keepsake";
      badge: string;
      wishTitle: string;
      wishNote: string;
      fromName: string;
    };

export type MemoryCanvasData = {
  id?: string;
  lang?: Lang;
  title: string;
  atmosphere: AtmosphereId;
  elements?: CustomElementsConfig;
  blocks: MemoryBlock[];
  createdAt?: string;
};

export type AtmosphereConfig = {
  id: AtmosphereId;
  name: string;
  nameZh: string;
  tagline: string;
  taglineZh: string;
  bgClass: string;
  cardClass: string;
  textClass: string;
  mutedClass: string;
  accentClass: string;
  particleType: "snow" | "ember" | "star" | "dust";
};

export const ATMOSPHERES: AtmosphereConfig[] = [
  {
    id: "snowy-night",
    name: "Snowy Night",
    nameZh: "冬夜飘雪",
    tagline: "Soft snowfall & pine candlelight",
    taglineZh: "轻柔飘雪与松林暖光",
    bgClass: "bg-gradient-to-b from-[#0E1E25] via-[#152D35] to-[#0B171D]",
    cardClass: "bg-white/10 border-white/15 backdrop-blur-md",
    textClass: "text-[#F8F5EE]",
    mutedClass: "text-[#C5D5D9]",
    accentClass: "text-[#F4D58D]",
    particleType: "snow",
  },
  {
    id: "warm-fireplace",
    name: "Warm Fireplace",
    nameZh: "暖炉木屋",
    tagline: "Amber hearth glow & rising embers",
    taglineZh: "琥珀炉火与飘升微光",
    bgClass: "bg-gradient-to-b from-[#2A1510] via-[#3E1D15] to-[#1D0E0A]",
    cardClass: "bg-[#FFF6EC]/10 border-[#F4C08A]/20 backdrop-blur-md",
    textClass: "text-[#FFF6EB]",
    mutedClass: "text-[#E6C7AE]",
    accentClass: "text-[#F7B267]",
    particleType: "ember",
  },
  {
    id: "nostalgic-film",
    name: "Nostalgic Film",
    nameZh: "复古胶片",
    tagline: "Warm 35mm paper & sepia scrapbook",
    taglineZh: "暖调胶片纸感与手账风",
    bgClass: "bg-gradient-to-b from-[#F4EBDD] via-[#EFE3CF] to-[#E8D8BE]",
    cardClass: "bg-[#FFFDF9]/90 border-[#D5C3A8] shadow-md",
    textClass: "text-[#2A221B]",
    mutedClass: "text-[#6E5D4B]",
    accentClass: "text-[#A63D2F]",
    particleType: "dust",
  },
  {
    id: "starry-sky",
    name: "Starry Sky",
    nameZh: "星空夜景",
    tagline: "Midnight velvet & twinkling stars",
    taglineZh: "静谧深蓝与闪烁星光",
    bgClass: "bg-gradient-to-b from-[#0F1028] via-[#1B1D44] to-[#0B0C1E]",
    cardClass: "bg-white/10 border-[#C7D2FE]/20 backdrop-blur-md",
    textClass: "text-[#F5F7FF]",
    mutedClass: "text-[#C5CBEB]",
    accentClass: "text-[#FDE68A]",
    particleType: "star",
  },
];

export function createDefaultCanvas(lang: Lang = "en"): MemoryCanvasData {
  const defaultElements: CustomElementsConfig = {
    music: "music-box",
    songTitle: "",
    songArtist: "",
    songUrl: "",
    particle: "auto",
    sealColor: "crimson",
    sealSymbol: "✦",
  };

  if (lang === "zh") {
    return {
      lang: "zh",
      title: "写给你的 2026 年度回忆",
      atmosphere: "snowy-night",
      elements: defaultElements,
      blocks: [
        {
          id: "blk-envelope",
          type: "envelope",
          toName: "最好的你",
          fromName: "我",
          teaser: "这一年里，有几个关于我们的瞬间，我一直想认真留下来。",
        },
        {
          id: "blk-photo",
          type: "photo",
          imageUrl: "/samples/golden-retriever.jpg",
          dateLabel: "2026 年 12 月",
          caption: "今年最让我嘴角上扬的画面之一。",
        },
        {
          id: "blk-timeline",
          type: "timeline",
          title: "我们一起走过的小片段",
          items: [
            {
              id: "tl-1",
              date: "春天",
              text: "谢谢你在我最迷茫的时候，二话不说陪我聊了很久。",
            },
            {
              id: "tl-2",
              date: "秋天",
              text: "深夜一起吃宵夜，为了一点小事笑到停不下来。",
            },
          ],
        },
        {
          id: "blk-secret",
          type: "secret",
          promptLabel: "点开看一个留给 2027 的小秘密",
          hiddenMessage:
            "下次见面的咖啡和晚饭我全包，不许抢单！很庆幸这一年有你在身边。",
        },
        {
          id: "blk-keepsake",
          type: "keepsake",
          badge: "年度珍藏 · 2026 → 2027",
          wishTitle: "愿新的一年，我们继续同行",
          wishNote:
            "愿你的 2027 有睡到自然醒的清晨、放肆大笑的夜晚，和所有你期待的好消息。",
          fromName: "一直为你加油的我",
        },
      ],
    };
  }

  return {
    lang: "en",
    title: "For You, From 2026",
    atmosphere: "snowy-night",
    elements: defaultElements,
    blocks: [
      {
        id: "blk-envelope",
        type: "envelope",
        toName: "Alex",
        fromName: "Sam",
        teaser: "A few moments from 2026 I didn't want to let slip away.",
      },
      {
        id: "blk-photo",
        type: "photo",
        imageUrl: "/samples/golden-retriever.jpg",
        dateLabel: "December 2026",
        caption: "Still one of my favorite smiles from this entire year.",
      },
      {
        id: "blk-timeline",
        type: "timeline",
        title: "Little moments that meant a lot",
        items: [
          {
            id: "tl-1",
            date: "Spring",
            text: "Thank you for showing up when I really needed someone to talk to.",
          },
          {
            id: "tl-2",
            date: "Autumn",
            text: "Late-night food runs and laughing way too hard at nothing.",
          },
        ],
      },
      {
        id: "blk-secret",
        type: "secret",
        promptLabel: "Tap to reveal a small secret for 2027",
        hiddenMessage:
          "Next coffee & dinner is 100% on me—no arguing allowed. So glad you're in my life.",
      },
      {
        id: "blk-keepsake",
        type: "keepsake",
        badge: "KEEPSAKE · 2026 → 2027",
        wishTitle: "Here's to another year together",
        wishNote:
          "May 2027 bring you calm mornings, loud laughs, and everything you've been hoping for.",
        fromName: "Always rooting for you, Sam",
      },
    ],
  };
}
