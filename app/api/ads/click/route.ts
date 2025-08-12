import { NextResponse } from "next/server";
import { db } from "@/lib/store";
export async function POST(req: Request) {
  const { adId } = await req.json().catch(()=>({}));
  if (!adId) return NextResponse.json({ error: "adId required" }, { status: 400 });
  db.addAdClick(adId);
  return NextResponse.json({ ok: true });
}
