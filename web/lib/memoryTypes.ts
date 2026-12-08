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
  title: string;
  atmosphere: AtmosphereId;
  blocks: MemoryBlock[];
  createdAt?: string;
};

export type AtmosphereConfig = {
  id: AtmosphereId;
  name: string;
  tagline: string;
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
    tagline: "Soft snowfall & pine candlelight",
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
    tagline: "Amber hearth glow & rising embers",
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
    tagline: "Warm 35mm paper & sepia scrapbook",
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
    tagline: "Midnight velvet & twinkling stars",
    bgClass: "bg-gradient-to-b from-[#0F1028] via-[#1B1D44] to-[#0B0C1E]",
    cardClass: "bg-white/10 border-[#C7D2FE]/20 backdrop-blur-md",
    textClass: "text-[#F5F7FF]",
    mutedClass: "text-[#C5CBEB]",
    accentClass: "text-[#FDE68A]",
    particleType: "star",
  },
];

export function createDefaultCanvas(): MemoryCanvasData {
  return {
    title: "For You, From 2026",
    atmosphere: "snowy-night",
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
