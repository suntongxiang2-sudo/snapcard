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
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encodeMemoryPayload(data: MemoryCanvasData): Promise<string> {
  const json = JSON.stringify({
    lang: data.lang || "en",
    title: data.title,
    atmosphere: data.atmosphere,
    blocks: data.blocks,
  });
  const inputBytes = new TextEncoder().encode(json);

  if (typeof CompressionStream !== "undefined") {
    const cs = new CompressionStream("gzip");
    const writer = cs.writable.getWriter();
    writer.write(inputBytes);
    writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return `gz.${bytesToBase64Url(compressed)}`;
  }

  return `raw.${bytesToBase64Url(inputBytes)}`;
}

export async function decodeMemoryPayload(payload: string): Promise<MemoryCanvasData | null> {
  try {
    if (!payload) return null;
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
