import { NextResponse } from "next/server";
import { parseMusicShareText } from "@/lib/musicParser";

export type MusicSearchTrack = {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  previewUrl: string;
};

type ItunesItem = {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
};

async function queryItunes(term: string, country: string): Promise<MusicSearchTrack[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    term
  )}&country=${country}&entity=song&limit=6`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];

  const data = (await res.json().catch(() => null)) as { results?: ItunesItem[] } | null;
  if (!data?.results?.length) return [];

  return data.results
    .filter((item) => Boolean(item.previewUrl && item.trackName))
    .slice(0, 5)
    .map((item) => ({
      id: String(item.trackId || Math.random()),
      title: item.trackName || "",
      artist: item.artistName || "",
      album: item.collectionName || "",
      artwork: item.artworkUrl100 || "",
      previewUrl: `/api/music/stream?u=${encodeURIComponent(item.previewUrl || "")}`,
    }));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = (searchParams.get("q") || "").trim();
  if (!raw) {
    return NextResponse.json({ error: "请输入歌名或粘贴音乐分享文案" }, { status: 400 });
  }

  // If the user pasted a Qishui / NetEase / QQ share block, extract clean song title + artist first
  const parsed = parseMusicShareText(raw);
  const cleanedTerm =
    parsed && (parsed.title || parsed.artist)
      ? `${parsed.title} ${parsed.artist}`.trim()
      : raw.replace(/https?:\/\/\S+/gi, "").trim();

  if (!cleanedTerm) {
    return NextResponse.json(
      {
        error: "只识别到链接没有歌名，请直接输入歌名（如：晴天 周杰伦）再点搜索。",
        tracks: [],
      },
      { status: 200 }
    );
  }

  try {
    // HK store has the richest Chinese + global catalog; fall back to US if empty
    let tracks = await queryItunes(cleanedTerm, "HK");
    if (tracks.length === 0) {
      tracks = await queryItunes(cleanedTerm, "US");
    }

    return NextResponse.json({
      query: cleanedTerm,
      parsed: parsed || null,
      tracks,
    });
  } catch {
    return NextResponse.json(
      { error: "音乐曲库暂时响应较慢，请稍后再试或直接上传本地音频。", tracks: [] },
      { status: 502 }
    );
  }
}
