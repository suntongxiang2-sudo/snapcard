import { NextResponse } from "next/server";

const STYLE_PROMPTS: Record<string, string> = {
  watercolor:
    "Transform this photo into a warm, cozy watercolor Christmas greeting card illustration, preserving the subject's exact face and likeness, soft glowing Christmas tree lights in background, no text.",
  snowglobe:
    "Place the subject from this photo inside a charming vintage snowy winter scene with soft falling snowflakes and warm golden fairy lights, keeping the exact likeness, no text.",
  fireplace:
    "Transform this photo into a cozy storybook winter portrait beside a softly glowing fireplace with pine garlands and warm holiday sweater tones, keeping the exact likeness, no text.",
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "AI Portrait Makeover needs a GEMINI_API_KEY in web/.env.local. Your 300 DPI Studio Card download already works 100% locally!",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const imageBase64 = typeof body?.imageBase64 === "string" ? body.imageBase64 : "";
    const mimeType = typeof body?.mimeType === "string" ? body.mimeType : "image/jpeg";
    const style = typeof body?.style === "string" ? body.style : "watercolor";

    if (!imageBase64) {
      return NextResponse.json({ error: "Please upload a photo first." }, { status: 400 });
    }

    const prompt = STYLE_PROMPTS[style] || STYLE_PROMPTS.watercolor;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${encodeURIComponent(apiKey)}`,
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

    if (!response.ok) {
      return NextResponse.json(
        { error: "Image service is temporarily busy. Please try again in a moment." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find(
      (p: { inlineData?: { data?: string; mimeType?: string } }) => p?.inlineData?.data
    );

    if (!imgPart?.inlineData?.data) {
      return NextResponse.json(
        { error: "No image returned. Try another clear photo." },
        { status: 502 }
      );
    }

    const outMime = imgPart.inlineData.mimeType || "image/png";
    return NextResponse.json({
      ok: true,
      dataUrl: `data:${outMime};base64,${imgPart.inlineData.data}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong during photo makeover." },
      { status: 500 }
    );
  }
}
