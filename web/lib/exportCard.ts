export type ExportCardStyleId =
  | "gold-foil"
  | "evergreen-arch"
  | "cranberry"
  | "polaroid"
  | "postage"
  | "snowfall";

export type ExportCardOptions = {
  styleId: ExportCardStyleId;
  side: "front" | "back";
  format: "print" | "story";
  fontId: string;
  stampSymbol: string;
  headline: string;
  signature: string;
  backNote: string;
  photoUrl: string;
  watermark: boolean;
};

type StylePalette = {
  bg: string;
  border: string;
  accent: string;
  title: string;
  sub: string;
  isFullBleed?: boolean;
  isArch?: boolean;
  isDashed?: boolean;
};

const PALETTES: Record<ExportCardStyleId, StylePalette> = {
  "gold-foil": {
    bg: "#FFFDF8",
    border: "#C9973B",
    accent: "#C9973B",
    title: "#1B4332",
    sub: "#7A6648",
  },
  "evergreen-arch": {
    bg: "#1B4332",
    border: "#4A7C59",
    accent: "#F4D58D",
    title: "#FAF6F0",
    sub: "#D8E2DC",
    isArch: true,
  },
  cranberry: {
    bg: "#8E2426",
    border: "#D4A359",
    accent: "#F4D58D",
    title: "#FFF8EC",
    sub: "#F4D58D",
  },
  polaroid: {
    bg: "#FFFFFF",
    border: "#E5E0D8",
    accent: "#B5382A",
    title: "#262320",
    sub: "#78716C",
  },
  postage: {
    bg: "#F7EFE1",
    border: "#B79D78",
    accent: "#B5382A",
    title: "#1B4332",
    sub: "#8B5E34",
    isDashed: true,
  },
  snowfall: {
    bg: "#18222B",
    border: "#314152",
    accent: "#F4D58D",
    title: "#FFFFFF",
    sub: "#E2E8F0",
    isFullBleed: true,
  },
};

function getCanvasFont(fontId: string, sizePx: number, weight = "600"): string {
  switch (fontId) {
    case "script":
      return `${weight} ${Math.round(sizePx * 1.18)}px "Dancing Script", Georgia, cursive`;
    case "luxury":
      return `${weight} ${sizePx}px "Playfair Display", Georgia, serif`;
    case "modern":
      return `700 ${Math.round(sizePx * 0.92)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    default:
      return `${weight} ${sizePx}px "Fraunces", Georgia, serif`;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load photo for export."));
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTop: number,
  rBottom: number
) {
  ctx.beginPath();
  ctx.moveTo(x + rTop, y);
  ctx.lineTo(x + w - rTop, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTop);
  ctx.lineTo(x + w, y + h - rBottom);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBottom, y + h);
  ctx.lineTo(x + rBottom, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBottom);
  ctx.lineTo(x, y + rTop);
  ctx.quadraticCurveTo(x, y, x + rTop, y);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((-24 * Math.PI) / 180);
  ctx.font = `700 ${Math.round(w * 0.032)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(31, 36, 33, 0.22)";

  for (let row = -2; row <= 2; row++) {
    ctx.fillText("SNAPCARD PREVIEW  ·  SNAPCARD PREVIEW", 0, row * Math.round(h * 0.18));
  }
  ctx.restore();
}

export async function downloadCardPng(options: ExportCardOptions): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // 5x7" at 300 DPI = 1500x2100, Social Story = 1080x1920
  const width = options.format === "print" ? 1500 : 1080;
  const height = options.format === "print" ? 2100 : 1920;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported in this browser.");

  const palette = PALETTES[options.styleId] || PALETTES["gold-foil"];

  // Base paper background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // Decorative inner border
  if (!palette.isFullBleed) {
    ctx.save();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = Math.round(width * 0.008);
    if (palette.isDashed) {
      ctx.setLineDash([28, 18]);
    }
    const inset = Math.round(width * 0.035);
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    ctx.restore();
  }

  if (options.side === "front") {
    const img = await loadImage(options.photoUrl);

    if (palette.isFullBleed) {
      drawCoverImage(ctx, img, 0, 0, width, height);
      const grad = ctx.createLinearGradient(0, height * 0.52, 0, height);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(0,0,0,0.78)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, height * 0.52, width, height * 0.48);

      ctx.textAlign = "center";
      if (options.stampSymbol) {
        ctx.font = `600 ${Math.round(width * 0.055)}px serif`;
        ctx.fillStyle = palette.accent;
        ctx.fillText(options.stampSymbol, width / 2, height * 0.78);
      }

      ctx.font = getCanvasFont(options.fontId, Math.round(width * 0.072));
      ctx.fillStyle = palette.title;
      ctx.fillText(options.headline || "Merry Christmas!", width / 2, height * 0.855);

      ctx.font = `500 ${Math.round(width * 0.03)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = palette.sub;
      ctx.fillText(options.signature || "Love, Your Family", width / 2, height * 0.905);
    } else {
      const padX = Math.round(width * 0.08);
      let topY = Math.round(height * 0.075);

      if (options.styleId === "postage") {
        ctx.font = `700 ${Math.round(width * 0.02)}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = palette.sub;
        ctx.textAlign = "left";
        ctx.fillText("AIR MAIL · HOLIDAY EDITION", padX, topY);
        ctx.textAlign = "right";
        ctx.fillText("DEC 2026", width - padX, topY);
        topY += Math.round(height * 0.03);
      }

      const photoW = width - padX * 2;
      const photoH =
        options.styleId === "polaroid"
          ? Math.round(height * 0.65)
          : Math.round(height * 0.68);
      const rTop = palette.isArch ? Math.round(photoW * 0.5) : Math.round(width * 0.024);
      const rBottom = Math.round(width * 0.02);

      ctx.save();
      drawRoundedRectPath(ctx, padX, topY, photoW, photoH, rTop, rBottom);
      ctx.clip();
      drawCoverImage(ctx, img, padX, topY, photoW, photoH);
      ctx.restore();

      const textStartY = topY + photoH + Math.round(height * 0.055);
      ctx.textAlign = "center";

      if (options.stampSymbol) {
        ctx.font = `600 ${Math.round(width * 0.042)}px serif`;
        ctx.fillStyle = palette.accent;
        ctx.fillText(options.stampSymbol, width / 2, textStartY);
      }

      const headlineY = options.stampSymbol
        ? textStartY + Math.round(height * 0.068)
        : textStartY + Math.round(height * 0.045);

      ctx.font = getCanvasFont(options.fontId, Math.round(width * 0.064));
      ctx.fillStyle = palette.title;
      ctx.fillText(options.headline || "Merry Christmas!", width / 2, headlineY);

      ctx.font = `500 ${Math.round(width * 0.028)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = palette.sub;
      ctx.fillText(
        options.signature || "Love, Your Family",
        width / 2,
        headlineY + Math.round(height * 0.046)
      );
    }
  } else {
    // Back of Card
    ctx.textAlign = "center";
    if (options.stampSymbol) {
      ctx.font = `600 ${Math.round(width * 0.055)}px serif`;
      ctx.fillStyle = palette.accent;
      ctx.fillText(options.stampSymbol, width / 2, height * 0.24);
    }

    ctx.font = getCanvasFont(options.fontId, Math.round(width * 0.06));
    ctx.fillStyle = palette.title;
    ctx.fillText(options.headline || "Merry Christmas!", width / 2, height * 0.32);

    // Divider line
    ctx.fillStyle = palette.accent;
    ctx.fillRect(width * 0.42, height * 0.355, width * 0.16, 4);

    // Personal holiday letter
    const bodySize = Math.round(width * 0.032);
    ctx.font = `400 ${bodySize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = palette.sub;
    const lines = wrapLines(
      ctx,
      options.backNote || "Wishing you warmth and joy this holiday season.",
      width * 0.72
    );

    const lineHeight = Math.round(bodySize * 1.65);
    let y = Math.round(height * 0.43);
    for (const line of lines) {
      ctx.fillText(line, width / 2, y);
      y += lineHeight;
    }

    ctx.font = `600 ${Math.round(width * 0.032)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = palette.title;
    ctx.fillText(`— ${options.signature || "Your Family"}`, width / 2, y + lineHeight * 0.9);

    ctx.font = `600 ${Math.round(width * 0.017)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = palette.sub;
    ctx.globalAlpha = 0.65;
    ctx.fillText("SNAPCARD · 300 DPI PRINT READY", width / 2, height * 0.92);
    ctx.globalAlpha = 1;
  }

  if (options.watermark) {
    drawWatermark(ctx, width, height);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png", 1.0)
  );
  if (!blob) throw new Error("Failed to generate PNG image.");

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const suffix = options.watermark ? "preview" : "300dpi";
  link.href = url;
  link.download = `snapcard-${options.styleId}-${options.side}-${suffix}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
