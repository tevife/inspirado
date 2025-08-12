import { NextResponse } from "next/server";
import { db } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const qRaw = (searchParams.get("q") ?? "").trim();
  const explicitTags = searchParams.getAll("tag").map((t) => t.toLowerCase());
  const authorParam = (searchParams.get("author") ?? "").toLowerCase();
  const sort = (searchParams.get("sort") ?? "relevance").toLowerCase();
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "40"), 80);
  const cursor = Math.max(parseInt(searchParams.get("cursor") ?? "0"), 0);

  const tokens = qRaw.split(/\s+/).filter(Boolean);
  const tagsInQ: string[] = [];
  let authorInQ: string | null = null;
  const freeTerms: string[] = [];
  for (const t of tokens) {
    const mTag = t.match(/^tag:(.+)$/i);
    const mAuthor = t.match(/^author:(.+)$/i);
    if (mTag) tagsInQ.push(mTag[1].toLowerCase());
    else if (mAuthor) authorInQ = mAuthor[1].toLowerCase();
    else freeTerms.push(t.toLowerCase());
  }

  const allTags = Array.from(new Set([...explicitTags, ...tagsInQ]));
  const author = (authorInQ || authorParam || "").trim();
  const allPins = db.getAllPins();

  if (!qRaw && allTags.length === 0 && !author) {
    const total = allPins.length;
    const slice = allPins.slice(cursor, cursor + limit);
    const nextCursor = cursor + limit < total ? cursor + limit : null;
    return NextResponse.json({ items: slice, total, nextCursor, applied: { sort: "recent" } });
  }

  type Scored = { score: number; pin: any };
  const scored: Scored[] = [];

  for (const p of allPins) {
    const title = (p.title||"").toLowerCase();
    const tagList = (p.tags||[]).map((x: string) => x.toLowerCase());
    const createdAt = p.createdAt ?? 0;

    // match por ID exato
    if (qRaw && p.id.toLowerCase() === qRaw.toLowerCase()) {
      scored.push({ score: 9999, pin: p });
      continue;
    }

    if (author) {
      const users = (db as any).users as any[];
      const user = users?.find((u) => u.username.toLowerCase() === author);
      if (!user || p.authorId !== user.id) continue;
    }

    if (allTags.length) {
      const tagOk = allTags.every((t) => tagList.some((x: string) => x.includes(t)));
      if (!tagOk) continue;
    }

    let s = 0;
    for (const term of freeTerms) {
      if (title === term) s += 50;
      else if (title.startsWith(term)) s += 25;
      else if (title.includes(term)) s += 10;
      for (const t of tagList) { if (t.includes(term)) s += 8; }
    }
    const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
    const age = Date.now() - createdAt;
    const recencyBoost = Math.max(0, 1 - age / SEVEN_DAYS) * 10;
    const score = s + recencyBoost;

    if (score > 0 || allTags.length > 0 || author) { scored.push({ score, pin: p }); }
  }

  if (sort === "recent") {
    scored.sort((a, b) => (b.pin.createdAt ?? 0) - (a.pin.createdAt ?? 0));
  } else {
    scored.sort((a, b) => { if (b.score !== a.score) return b.score - a.score; return (b.pin.createdAt ?? 0) - (a.pin.createdAt ?? 0); });
  }

  const total = scored.length;
  const slice = scored.slice(cursor, cursor + limit).map((x) => x.pin);
  const nextCursor = cursor + limit < total ? cursor + limit : null;

  return NextResponse.json({ items: slice, total, nextCursor, applied: { q: qRaw, tags: allTags, author, sort } });
}
