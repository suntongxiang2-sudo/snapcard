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
  accessPasscode?: string;
  elements?: CustomElementsConfig;
  blocks: MemoryBlock[];
  createdAt?: string;
};

export type SceneTemplateId =
  | "love"
  | "birthday"
  | "graduation"
  | "long-distance"
  | "pet"
  | "holiday";

export type SceneTemplateMeta = {
  id: SceneTemplateId;
  icon: string;
  nameZh: string;
  nameEn: string;
  audienceZh: string;
  audienceEn: string;
};

export const SCENE_TEMPLATES: SceneTemplateMeta[] = [
  {
    id: "love",
    icon: "💌",
    nameZh: "写给最爱的你",
    nameEn: "For My Favorite Person",
    audienceZh: "情侣 / 告白",
    audienceEn: "Couples",
  },
  {
    id: "birthday",
    icon: "🎂",
    nameZh: "今天你最大",
    nameEn: "Happy Birthday",
    audienceZh: "生日惊喜",
    audienceEn: "Birthday",
  },
  {
    id: "graduation",
    icon: "🎓",
    nameZh: "那年夏天",
    nameEn: "That Summer",
    audienceZh: "毕业 / 挚友",
    audienceEn: "Graduation",
  },
  {
    id: "long-distance",
    icon: "🌙",
    nameZh: "我们相隔的距离",
    nameEn: "Miles Apart",
    audienceZh: "异地恋",
    audienceEn: "Long Distance",
  },
  {
    id: "pet",
    icon: "🐾",
    nameZh: "毛孩子的日记",
    nameEn: "Paws & Memories",
    audienceZh: "宠物纪念",
    audienceEn: "Pet Diary",
  },
  {
    id: "holiday",
    icon: "🎄",
    nameZh: "这一年，谢谢有你",
    nameEn: "Thank You, 2026",
    audienceZh: "圣诞 / 跨年",
    audienceEn: "Holiday",
  },
];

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

export function createTemplateCanvas(
  templateId: SceneTemplateId,
  lang: Lang = "zh"
): MemoryCanvasData {
  if (templateId === "holiday") {
    return createDefaultCanvas(lang);
  }

  const baseElements: CustomElementsConfig = {
    music: "none",
    particle: "auto",
    sealColor: "crimson",
    sealSymbol: "✦",
  };

  if (templateId === "love") {
    return {
      lang,
      title: lang === "zh" ? "写给最爱的你" : "For My Favorite Person",
      atmosphere: "warm-fireplace",
      elements: { ...baseElements, particle: "hearts", sealColor: "crimson", sealSymbol: "♥" },
      blocks: [
        {
          id: "blk-envelope",
          type: "envelope",
          toName: lang === "zh" ? "最爱的你" : "My Love",
          fromName: lang === "zh" ? "一直想着你的我" : "Yours Always",
          teaser:
            lang === "zh"
              ? "有些平时不好意思当面说出口的话，我都悄悄写进这封信里了。"
              : "A few quiet things I wanted you to open and keep.",
        },
        {
          id: "blk-photo",
          type: "photo",
          imageUrl: "/samples/golden-retriever.jpg",
          dateLabel: lang === "zh" ? "我们的专属瞬间" : "Our Favorite Moment",
          caption:
            lang === "zh"
              ? "翻相册的时候总会被这一刻戳到，有你在身边连普通的一天都在发光。"
              : "Even the most ordinary days glow when I'm with you.",
        },
        {
          id: "blk-letter",
          type: "letter",
          heading: lang === "zh" ? "谢谢你一直偏爱我" : "Thank you for choosing me",
          body:
            lang === "zh"
              ? "谢谢你在我疲惫时接住我的情绪，也谢谢你陪我吃过那么多顿热乎乎的饭。以后的每一个春夏秋冬，我都想继续和你一起慢慢走。"
              : "Thank you for catching me on tired days and laughing with me over late-night meals. I want every season ahead with you.",
          signature: lang === "zh" ? "永远偏心你的我" : "Always yours",
        },
        {
          id: "blk-secret",
          type: "secret",
          promptLabel: lang === "zh" ? "藏了一个只给你看的小秘密" : "Tap for a secret just for you",
          hiddenMessage:
            lang === "zh"
              ? "下一次见面，想先抱你满一分钟，然后再带你去吃你念叨好久的那家店！"
              : "Next time we meet, one full-minute hug first—and dinner is 100% on me.",
        },
      ],
    };
  }

  if (templateId === "birthday") {
    return {
      lang,
      title: lang === "zh" ? "今天你最大 · 生日快乐" : "Happy Birthday!",
      atmosphere: "starry-sky",
      elements: { ...baseElements, particle: "stars", sealColor: "gold", sealSymbol: "✦" },
      blocks: [
        {
          id: "blk-envelope",
          type: "envelope",
          toName: lang === "zh" ? "今日寿星" : "Birthday Star",
          fromName: lang === "zh" ? "你的好朋友" : "Your Friend",
          teaser:
            lang === "zh"
              ? "先许个愿，再点开这枚火漆印章吧！"
              : "Make a wish before you break this wax seal!",
        },
        {
          id: "blk-photo",
          type: "photo",
          imageUrl: "/samples/golden-retriever.jpg",
          dateLabel: lang === "zh" ? "Happy Birthday" : "Happy Birthday",
          caption:
            lang === "zh"
              ? "祝你新一岁永远自由、永远热烈，所有期待都在路上！"
              : "Wishing you a year full of calm mornings, loud laughs, and big wins.",
        },
        {
          id: "blk-keepsake",
          type: "keepsake",
          badge: lang === "zh" ? "生日限定 · HAPPY BIRTHDAY" : "BIRTHDAY KEEPSAKE",
          wishTitle: lang === "zh" ? "岁岁常欢愉，年年皆胜意" : "Here's to your brightest year yet",
          wishNote:
            lang === "zh"
              ? "不管长大几岁，在我这里你永远可以当那个被偏爱的小朋友。生日快乐！"
              : "No matter how many candles are on the cake, you'll always have me in your corner.",
          fromName: lang === "zh" ? "祝你生日快乐" : "With love",
        },
      ],
    };
  }

  if (templateId === "graduation") {
    return {
      lang,
      title: lang === "zh" ? "那年夏天，谢谢并肩同行" : "That Unforgettable Summer",
      atmosphere: "nostalgic-film",
      elements: { ...baseElements, particle: "petals", sealColor: "emerald", sealSymbol: "✦" },
      blocks: [
        {
          id: "blk-envelope",
          type: "envelope",
          toName: lang === "zh" ? "亲爱的老同学" : "Dear Friend",
          fromName: lang === "zh" ? "同窗好友" : "Your Classmate",
          teaser:
            lang === "zh"
              ? "把我们在校园里的那些笑声和晚风，都封存进这封信里。"
              : "Saving the laughter and golden-hour walks we shared.",
        },
        {
          id: "blk-photo",
          type: "photo",
          imageUrl: "/samples/golden-retriever.jpg",
          dateLabel: lang === "zh" ? "青春胶片" : "Film Roll",
          caption:
            lang === "zh"
              ? "以后各自奔赴山海，但回头看时，这段时光永远闪闪发光。"
              : "Wherever life takes us next, these days will always shine.",
        },
        {
          id: "blk-timeline",
          type: "timeline",
          title: lang === "zh" ? "那些一起走过的日子" : "Moments We'll Never Forget",
          items: [
            {
              id: "tl-1",
              date: lang === "zh" ? "初见" : "Day One",
              text: lang === "zh" ? "谁能想到当时随口聊了两句，后来成了最好的朋友。" : "Two strangers who somehow became lifelong friends.",
            },
            {
              id: "tl-2",
              date: lang === "zh" ? "深夜" : "Late Nights",
              text: lang === "zh" ? "熬夜赶作业、操场吹晚风、吐槽一切又笑到肚子痛。" : "Late-night study runs, campus walks, and laughing until it hurt.",
            },
          ],
        },
      ],
    };
  }

  if (templateId === "long-distance") {
    return {
      lang,
      title: lang === "zh" ? "我们相隔的距离，抵不过想你的心" : "Miles Apart, Close at Heart",
      atmosphere: "starry-sky",
      elements: { ...baseElements, particle: "stars", sealColor: "indigo", sealSymbol: "♥" },
      blocks: [
        {
          id: "blk-envelope",
          type: "envelope",
          toName: lang === "zh" ? "另一座城市的你" : "You, Miles Away",
          fromName: lang === "zh" ? "正在想你的我" : "Missing You",
          teaser:
            lang === "zh"
              ? "虽然现在隔着屏幕和距离，但今晚我们看的是同一片星空。"
              : "Different cities tonight, same sky above us.",
        },
        {
          id: "blk-letter",
          type: "letter",
          heading: lang === "zh" ? "给远方的你" : "Across the miles",
          body:
            lang === "zh"
              ? "每次挂掉视频都有点舍不得，但一想到每一次倒计时都在把我们拉近一点点，就觉得所有的等待都值得。照顾好自己，按时吃饭。"
              : "Every countdown brings us one day closer. Take care of yourself until I can hug you again.",
          signature: lang === "zh" ? "数着见面日子的我" : "Counting down the days",
        },
        {
          id: "blk-secret",
          type: "secret",
          promptLabel: lang === "zh" ? "点开查收下一次见面的约定" : "Tap to open our next-reunion promise",
          hiddenMessage:
            lang === "zh"
              ? "见面第一件事：什么都不管，先牵着手去吃一顿热腾腾的火锅！"
              : "First thing when we reunite: drop the bags, hold hands, and grab our favorite dinner!",
        },
      ],
    };
  }

  // pet
  return {
    lang,
    title: lang === "zh" ? "毛孩子的成长日记" : "Paws & Warm Memories",
    atmosphere: "nostalgic-film",
    elements: { ...baseElements, particle: "hearts", sealColor: "gold", sealSymbol: "🐾" },
    blocks: [
      {
        id: "blk-envelope",
        type: "envelope",
        toName: lang === "zh" ? "最爱的铲屎官" : "My Favorite Human",
        fromName: lang === "zh" ? "家里的毛孩子" : "Your Best Buddy",
        teaser:
          lang === "zh"
            ? "汪/喵！我偷偷攒了几张今年最可爱的照片要送给你。"
            : "A few of our happiest tail-wagging moments this year.",
      },
      {
        id: "blk-photo",
        type: "photo",
        imageUrl: "/samples/golden-retriever.jpg",
        dateLabel: lang === "zh" ? "治愈瞬间" : "Pure Joy",
        caption:
          lang === "zh"
            ? "谢谢你每天带我散步、给我准备小零食，你回家开门的那一刻是我最开心的时候。"
            : "Hearing your keys at the door is still the best part of my whole day.",
      },
      {
        id: "blk-keepsake",
        type: "keepsake",
        badge: lang === "zh" ? "毛孩子珍藏 · PAWS & LOVE" : "PAWS & LOVE",
        wishTitle: lang === "zh" ? "新的一年也要一起晒太阳呀" : "Here's to more sunny walks together",
        wishNote:
          lang === "zh"
            ? "愿你每天都有好心情，而我会一直摇着尾巴在家里等你回来。"
            : "May every day ahead bring warm naps, endless treats, and happy walks.",
        fromName: lang === "zh" ? "永远爱你的小家伙" : "Forever your buddy",
      },
    ],
  };
}
