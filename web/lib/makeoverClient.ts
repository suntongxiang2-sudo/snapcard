export type MakeoverStyleId =
  | "watercolor"
  | "snowglobe"
  | "fireplace"
  | "oilpainting";

export const MAKEOVER_STYLES: {
  id: MakeoverStyleId;
  en: string;
  zh: string;
}[] = [
  { id: "watercolor", en: "Watercolor", zh: "温暖水彩" },
  { id: "snowglobe", en: "Snowy Studio", zh: "雪景大片" },
  { id: "fireplace", en: "Fireplace Glow", zh: "暖炉绘本" },
  { id: "oilpainting", en: "Oil Painting", zh: "经典油画" },
];

async function imageUrlToBase64(
  src: string
): Promise<{ base64: string; mimeType: string }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not read current photo."));
    el.src = src;
  });

  const maxDim = 1024;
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
  if (!ctx) throw new Error("Canvas unavailable.");
  ctx.drawImage(img, 0, 0, w, h);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
  const [, base64] = dataUrl.split(",");
  return { base64, mimeType: "image/jpeg" };
}

export async function requestAiMakeover(
  photoUrl: string,
  style: MakeoverStyleId,
  customElements?: string
): Promise<{ ok: true; dataUrl: string; provider: string } | { ok: false; error: string }> {
  try {
    const { base64, mimeType } = await imageUrlToBase64(photoUrl);
    const res = await fetch("/api/makeover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageBase64: base64,
        mimeType,
        style,
        customElements: customElements?.trim() || "",
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.dataUrl) {
      return {
        ok: false,
        error: data?.error || "AI Makeover failed. Please try again.",
      };
    }
    return { ok: true, dataUrl: data.dataUrl, provider: data.provider || "ai" };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error during AI Makeover.",
    };
  }
}
