import { NextResponse } from "next/server";
import { buildFeedChunk } from "@/lib/feed";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor") ?? undefined;
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "20"), 50);
  const data = buildFeedChunk(cursor, limit);
  return NextResponse.json(data);
}
