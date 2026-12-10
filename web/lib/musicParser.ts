export type ParsedMusicShare = {
  url: string;
  title: string;
  artist: string;
  platform: string;
  neteaseId: string;
};

export function extractNeteaseSongId(url: string): string {
  if (!url) return "";
  const match = url.match(/music\.163\.com\/.*[?&]id=(\d+)/i);
  return match ? match[1] : "";
}

export function detectMusicPlatform(url: string): string {
  if (!url) return "音乐链接";
  if (/qishui\.douyin\.com|music\.douyin\.com|luna\.douyin/i.test(url)) {
    return "汽水音乐";
  }
  if (/music\.163\.com|163cn\.tv/i.test(url)) {
    return "网易云音乐";
  }
  if (/y\.qq\.com|qq\.com/i.test(url)) {
    return "QQ 音乐";
  }
  if (/open\.spotify\.com/i.test(url)) {
    return "Spotify";
  }
  if (/music\.apple\.com/i.test(url)) {
    return "Apple Music";
  }
  return "专属音乐";
}

/**
 * Parses messy share text copied directly from 汽水音乐, 网易云音乐, QQ音乐, etc.
 * Example: "分享周杰伦的单曲《晴天》https://y.music.163.com/m/song?id=186016 (@网易云音乐)"
 */
export function parseMusicShareText(raw: string): ParsedMusicShare {
  const text = raw.trim();
  const urlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
  const url = urlMatch ? urlMatch[0].replace(/[。，,！!）)]+$/, "") : "";

  // Extract 《Song Title》
  const titleMatch = text.match(/《([^》]{1,60})》/);
  let title = titleMatch ? titleMatch[1].trim() : "";

  // Extract artist from common Chinese share patterns: "分享XXX的单曲《YYY》" or "《YYY》- XXX"
  let artist = "";
  const shareArtistMatch = text.match(/分享\s*([^的\s《]{1,24})\s*的(?:单曲|歌曲|专辑)/);
  if (shareArtistMatch) {
    artist = shareArtistMatch[1].trim();
  } else {
    const dashArtistMatch = text.match(/》\s*[-—·]\s*([^\s(（https]{1,24})/);
    if (dashArtistMatch) {
      artist = dashArtistMatch[1].trim();
    }
  }

  // Fallback if user pasted "晴天 - 周杰伦" without 《》
  if (!title && !url && text.includes("-")) {
    const [t, a] = text.split("-").map((s) => s.trim());
    if (t) title = t.slice(0, 40);
    if (a) artist = a.slice(0, 24);
  }

  const platform = detectMusicPlatform(url);
  const neteaseId = extractNeteaseSongId(url);

  return { url, title, artist, platform, neteaseId };
}
