import { NextResponse } from "next/server";
import { db } from "@/lib/store";
export async function POST(req: Request) {
  const { adIds } = await req.json().catch(()=>({}));
  if (!Array.isArray(adIds) || adIds.length === 0) {
    return NextResponse.json({ error: "adIds required" }, { status: 400 });
  }
  db.addAdViews(adIds);
  return NextResponse.json({ ok: true });
}
