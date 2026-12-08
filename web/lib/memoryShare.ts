import { MemoryCanvasData } from "@/lib/memoryTypes";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const clean = str.trim().replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (clean.length % 4)) % 4;
  const padded = clean + "=".repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encodeMemoryPayload(
  data: MemoryCanvasData
): Promise<{ payload: string; strippedCustomPhoto: boolean }> {
  let strippedCustomPhoto = false;

  // Keep URL short & 100% WeChat-safe by replacing large inline base64 uploads with sample photo
  const safeBlocks = data.blocks.map((block) => {
    if (
      block.type === "photo" &&
      block.imageUrl.startsWith("data:image/") &&
      block.imageUrl.length > 2500
    ) {
      strippedCustomPhoto = true;
      return {
        ...block,
        imageUrl: "/samples/golden-retriever.jpg",
      };
    }
    return block;
  });

  const json = JSON.stringify({
    lang: data.lang || "en",
    title: data.title,
    atmosphere: data.atmosphere,
    blocks: safeBlocks,
  });
  const inputBytes = new TextEncoder().encode(json);

  // Use simple base64url (works in ALL mobile WebViews including WeChat without DecompressionStream)
  return {
    payload: `v1.${bytesToBase64Url(inputBytes)}`,
    strippedCustomPhoto,
  };
}

export async function decodeMemoryPayload(payload: string): Promise<MemoryCanvasData | null> {
  try {
    if (!payload) return null;

    if (payload.startsWith("v1.")) {
      const bytes = base64UrlToBytes(payload.slice(3));
      const text = new TextDecoder().decode(bytes);
      return JSON.parse(text) as MemoryCanvasData;
    }

    if (payload.startsWith("gz.") && typeof DecompressionStream !== "undefined") {
      const bytes = base64UrlToBytes(payload.slice(3));
      const ds = new DecompressionStream("gzip");
      const writer = ds.writable.getWriter();
      writer.write(new Uint8Array(bytes));
      writer.close();
      const text = await new Response(ds.readable).text();
      return JSON.parse(text) as MemoryCanvasData;
    }

    const rawPart = payload.startsWith("raw.") ? payload.slice(4) : payload;
    const bytes = base64UrlToBytes(rawPart);
    const text = new TextDecoder().decode(bytes);
    return JSON.parse(text) as MemoryCanvasData;
  } catch {
    return null;
  }
}
