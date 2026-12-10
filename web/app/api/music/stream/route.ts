import { NextResponse } from "next/server";

const ALLOWED_HOST = "audio-ssl.itunes.apple.com";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const target = (searchParams.get("u") || "").trim();

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(target);
  } catch {
    return NextResponse.json({ error: "Invalid audio URL" }, { status: 400 });
  }

  if (parsedUrl.protocol !== "https:" || parsedUrl.hostname !== ALLOWED_HOST) {
    return NextResponse.json({ error: "Forbidden audio host" }, { status: 403 });
  }

  const upstreamHeaders: Record<string, string> = {};
  const range = request.headers.get("range");
  if (range) {
    upstreamHeaders["Range"] = range;
  }

  try {
    const upstream = await fetch(parsedUrl.toString(), {
      headers: upstreamHeaders,
    });

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json({ error: "Upstream audio unavailable" }, { status: 502 });
    }

    const resHeaders = new Headers();
    resHeaders.set(
      "Content-Type",
      upstream.headers.get("content-type") || "audio/mp4"
    );
    const contentLength = upstream.headers.get("content-length");
    if (contentLength) resHeaders.set("Content-Length", contentLength);
    const contentRange = upstream.headers.get("content-range");
    if (contentRange) resHeaders.set("Content-Range", contentRange);
    resHeaders.set("Accept-Ranges", "bytes");
    resHeaders.set("Cache-Control", "public, max-age=86400");

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: resHeaders,
    });
  } catch {
    return NextResponse.json({ error: "Failed to stream audio" }, { status: 502 });
  }
}
