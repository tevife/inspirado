import { NextResponse } from "next/server";
import { db } from "@/lib/store";

export async function GET(req: Request, ctx: { params: { id: string } }) {
  const { searchParams } = new URL(req.url);
  const take = Math.min(parseInt(searchParams.get("take") ?? "16"), 40);
  const items = db.relatedPins(ctx.params.id, take);
  return NextResponse.json(items);
}
