import { NextResponse } from "next/server";

export const maxDuration = 60;

const STYLE_PROMPTS: Record<string, string> = {
  watercolor:
    "Transform this photo into a warm, cozy watercolor Christmas greeting card illustration, preserving the exact subject face and likeness, softly glowing Christmas tree bokeh in the background, boutique storybook lighting, no text or watermarks.",
  snowglobe:
    "Transform this photo into a magical snowy winter portrait with gentle falling snowflakes, pine branches, and warm golden fairy lights, preserving the exact face and likeness, studio quality, no text or watermarks.",
  fireplace:
    "Transform this photo into a cozy winter portrait beside a softly glowing fireplace with warm knit textures and pine garlands, preserving the exact face and likeness, cinematic warm lighting, no text or watermarks.",
  oilpainting:
    "Transform this photo into a charming classic oil-painting holiday portrait with rich painterly brushstrokes, warm candlelight glow, and timeless festive elegance, preserving the exact face and likeness, no text or watermarks.",
};

// Simple in-memory IP rate limit to protect API balance (max 5 requests / hour / IP)
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    return false;
  }
  bucket.count += 1;
  return true;
}

async function runDoubaoSeedream(
  apiKey: string,
  prompt: string,
  imageBase64: string,
  mimeType: string
): Promise<string> {
  const baseUrl =
    process.env.ARK_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3";
  const candidates = process.env.ARK_IMAGE_MODEL
    ? [process.env.ARK_IMAGE_MODEL]
    : [
        "doubao-seedream-5-5-261028",
        "doubao-seedream-5-0-flash-260915",
        "doubao-seedream-5-0-pro-260628",
        "doubao-seedream-5-0-260128",
        "doubao-seedream-4-0-20260415",
      ];
  const dataUri = `data:${mimeType};base64,${imageBase64}`;
  let lastError = "Doubao Seedream returned no image.";

  for (const model of candidates) {
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        prompt,
        image: dataUri,
        size: "2K",
        response_format: "url",
        watermark: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      if (errText.includes("AccountOverdueError")) {
        throw new Error("火山引擎账户余额不足或已欠费，请先在费用中心充值后再试。");
      }
      lastError = `Doubao Seedream error (${res.status} on ${model}): ${errText.slice(0, 180)}`;
      if (res.status !== 404) {
        throw new Error(lastError);
      }
      continue;
    }

    const data = await res.json();
    const b64 = data?.data?.[0]?.b64_json;
    const url = data?.data?.[0]?.url;
    if (b64) return `data:image/png;base64,${b64}`;
    if (url) return url;
    lastError = `Doubao Seedream (${model}) returned no image.`;
  }

  throw new Error(lastError);
}

async function runGeminiImage(
  apiKey: string,
  prompt: string,
  imageBase64: string,
  mimeType: string
): Promise<string> {
  const candidates = process.env.GEMINI_IMAGE_MODEL
    ? [process.env.GEMINI_IMAGE_MODEL]
    : ["gemini-2.5-flash-image", "gemini-3.1-flash-image"];

  let lastError = "Gemini returned no image.";

  for (const model of candidates) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType, data: imageBase64 } },
              ],
            },
          ],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      lastError = `Gemini Image error (${res.status} on ${model}): ${errText.slice(0, 160)}`;
      continue;
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find(
      (p: { inlineData?: { data?: string; mimeType?: string } }) => p?.inlineData?.data
    );

    if (imgPart?.inlineData?.data) {
      const outMime = imgPart.inlineData.mimeType || "image/png";
      return `data:${outMime};base64,${imgPart.inlineData.data}`;
    }
    lastError = `Gemini (${model}) returned no image.`;
  }

  throw new Error(lastError);
}

async function runOpenAiImage(
  apiKey: string,
  prompt: string,
  imageBase64: string,
  mimeType: string
): Promise<string> {
  const bytes = Buffer.from(imageBase64, "base64");
  const blob = new Blob([bytes], { type: mimeType || "image/jpeg" });
  const form = new FormData();
  form.append("model", process.env.OPENAI_IMAGE_MODEL || "gpt-image-1");
  form.append("prompt", prompt);
  form.append("size", "1024x1536");
  form.append("image", blob, "photo.jpg");

  const res = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI Image error (${res.status}): ${errText.slice(0, 160)}`);
  }

  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  const url = data?.data?.[0]?.url;
  if (b64) return `data:image/png;base64,${b64}`;
  if (url) return url;
  throw new Error("OpenAI returned no image.");
}

export async function POST(request: Request) {
  try {
    const arkKey = process.env.ARK_API_KEY?.trim();
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const openaiKey = process.env.OPENAI_API_KEY?.trim();

    if (!arkKey && !geminiKey && !openaiKey) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "AI Style Makeover is ready! Add any ONE key to web/.env.local (ARK_API_KEY for Doubao Seedream, GEMINI_API_KEY, or OPENAI_API_KEY) to turn it on.",
        },
        { status: 503 }
      );
    }

    const forwarded = request.headers.get("x-forwarded-for") || "local";
    const ip = forwarded.split(",")[0].trim();
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Rate limit reached (5 makeovers/hour). Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64 : "";
    const mimeType = typeof body?.mimeType === "string" ? body.mimeType : "image/jpeg";
    const style = typeof body?.style === "string" ? body.style : "watercolor";
    const customElements =
      typeof body?.customElements === "string" ? body.customElements.trim().slice(0, 200) : "";

    if (!imageBase64) {
      return NextResponse.json({ error: "Please upload a photo first." }, { status: 400 });
    }

    const basePrompt = STYLE_PROMPTS[style] || STYLE_PROMPTS.watercolor;
    const prompt = customElements
      ? `${basePrompt} Incorporate these specific requested elements naturally into the scene: ${customElements}.`
      : basePrompt;

    let dataUrl = "";
    let provider = "";

    if (arkKey) {
      provider = "doubao-seedream";
      dataUrl = await runDoubaoSeedream(arkKey, prompt, imageBase64, mimeType);
    } else if (geminiKey) {
      provider = "gemini";
      dataUrl = await runGeminiImage(geminiKey, prompt, imageBase64, mimeType);
    } else if (openaiKey) {
      provider = "openai";
      dataUrl = await runOpenAiImage(openaiKey, prompt, imageBase64, mimeType);
    }

    return NextResponse.json({
      ok: true,
      provider,
      dataUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Something went wrong during photo makeover.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
