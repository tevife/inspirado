import { NextResponse } from "next/server";
import { db } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const source = (searchParams.get("source") as "seed" | "upload" | null) ?? undefined;
  const authorId = searchParams.get("authorId") ?? undefined;
  const offset = Math.max(parseInt(searchParams.get("offset") ?? "0"), 0);
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") ?? "30"), 1), 60);

  const pins = db.getAllPins().filter(p => {
    if (source && p.source !== source) return false;
    if (authorId && p.authorId !== authorId) return false;
    if (q) {
      const title = (p.title||"").toLowerCase();
      const tagstr = (p.tags||[]).join(" ").toLowerCase();
      if (!(title.includes(q) || tagstr.includes(q))) return false;
    }
    return true;
  });
  const total = pins.length;
  const items = pins.slice(offset, offset + limit);
  const nextOffset = offset + limit < total ? offset + limit : null;
  return NextResponse.json({ items, total, nextOffset });
}
