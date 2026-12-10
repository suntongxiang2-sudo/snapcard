import { MemoryBlock, MemoryCanvasData } from "@/lib/memoryTypes";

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

// Compact tuple serialization to shrink WeChat URLs by ~60%
function packCanvas(data: MemoryCanvasData): unknown[] {
  const blocks = data.blocks.map((b) => {
    switch (b.type) {
      case "envelope":
        return ["e", b.toName, b.fromName, b.teaser];
      case "photo": {
        const img =
          b.imageUrl === "/samples/golden-retriever.jpg" ? "" : b.imageUrl;
        return ["p", img, b.dateLabel, b.caption];
      }
      case "letter":
        return ["l", b.heading, b.body, b.signature];
      case "timeline":
        return ["t", b.title, b.items.map((it) => [it.date, it.text])];
      case "secret":
        return ["s", b.promptLabel, b.hiddenMessage];
      case "keepsake":
        return ["k", b.badge, b.wishTitle, b.wishNote, b.fromName];
    }
  });
  return [data.lang || "zh", data.title, data.atmosphere, blocks];
}

function unpackCanvas(packed: unknown): MemoryCanvasData | null {
  if (!Array.isArray(packed) || packed.length < 4) return null;
  const [lang, title, atmosphere, rawBlocks] = packed as [
    "en" | "zh",
    string,
    MemoryCanvasData["atmosphere"],
    unknown[],
  ];
  if (!Array.isArray(rawBlocks)) return null;

  const blocks: MemoryBlock[] = rawBlocks
    .map((row, idx): MemoryBlock | null => {
      if (!Array.isArray(row)) return null;
      const tag = row[0];
      const id = `b-${idx}`;
      if (tag === "e") {
        return {
          id,
          type: "envelope",
          toName: String(row[1] ?? ""),
          fromName: String(row[2] ?? ""),
          teaser: String(row[3] ?? ""),
        };
      }
      if (tag === "p") {
        const img = String(row[1] ?? "");
        return {
          id,
          type: "photo",
          imageUrl: img || "/samples/golden-retriever.jpg",
          dateLabel: String(row[2] ?? ""),
          caption: String(row[3] ?? ""),
        };
      }
      if (tag === "l") {
        return {
          id,
          type: "letter",
          heading: String(row[1] ?? ""),
          body: String(row[2] ?? ""),
          signature: String(row[3] ?? ""),
        };
      }
      if (tag === "t") {
        const itemsRaw = Array.isArray(row[2]) ? row[2] : [];
        return {
          id,
          type: "timeline",
          title: String(row[1] ?? ""),
          items: itemsRaw.map((it: unknown, j: number) => {
            const pair = Array.isArray(it) ? it : ["", ""];
            return {
              id: `ti-${idx}-${j}`,
              date: String(pair[0] ?? ""),
              text: String(pair[1] ?? ""),
            };
          }),
        };
      }
      if (tag === "s") {
        return {
          id,
          type: "secret",
          promptLabel: String(row[1] ?? ""),
          hiddenMessage: String(row[2] ?? ""),
        };
      }
      if (tag === "k") {
        return {
          id,
          type: "keepsake",
          badge: String(row[1] ?? ""),
          wishTitle: String(row[2] ?? ""),
          wishNote: String(row[3] ?? ""),
          fromName: String(row[4] ?? ""),
        };
      }
      return null;
    })
    .filter((b): b is MemoryBlock => b !== null);

  return { lang, title, atmosphere, blocks };
}

export async function encodeMemoryPayload(
  data: MemoryCanvasData
): Promise<{ payload: string; strippedCustomPhoto: boolean }> {
  let strippedCustomPhoto = false;

  const safeBlocks = data.blocks.map((block) => {
    if (
      block.type === "photo" &&
      block.imageUrl.startsWith("data:image/") &&
      block.imageUrl.length > 1200
    ) {
      strippedCustomPhoto = true;
      return {
        ...block,
        imageUrl: "/samples/golden-retriever.jpg",
      };
    }
    return block;
  });

  const packed = packCanvas({ ...data, blocks: safeBlocks });
  const inputBytes = new TextEncoder().encode(JSON.stringify(packed));

  // Use deflate-raw when supported (keeps full 5-block link under ~650 chars, WeChat-safe!)
  if (typeof CompressionStream !== "undefined") {
    try {
      const cs = new CompressionStream("deflate-raw");
      const writer = cs.writable.getWriter();
      writer.write(inputBytes);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return {
        payload: `d2_${bytesToBase64Url(compressed)}`,
        strippedCustomPhoto,
      };
    } catch {
      // fall through to uncompressed compact format
    }
  }

  return {
    payload: `p2_${bytesToBase64Url(inputBytes)}`,
    strippedCustomPhoto,
  };
}

export async function decodeMemoryPayload(payload: string): Promise<MemoryCanvasData | null> {
  try {
    if (!payload) return null;

    if (payload.startsWith("d2_") && typeof DecompressionStream !== "undefined") {
      const bytes = base64UrlToBytes(payload.slice(3));
      const ds = new DecompressionStream("deflate-raw");
      const writer = ds.writable.getWriter();
      writer.write(new Uint8Array(bytes));
      writer.close();
      const text = await new Response(ds.readable).text();
      return unpackCanvas(JSON.parse(text));
    }

    if (payload.startsWith("p2_")) {
      const bytes = base64UrlToBytes(payload.slice(3));
      const text = new TextDecoder().decode(bytes);
      return unpackCanvas(JSON.parse(text));
    }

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
