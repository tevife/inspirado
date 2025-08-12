import { NextResponse } from "next/server";
import { db } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: { id: string } }) {
  const pin = db.getPin(ctx.params.id);
  if (!pin) return NextResponse.json({ error: "Pin não encontrado" }, { status: 404 });
  return NextResponse.json(pin);
}

export async function DELETE(_req: Request, ctx: { params: { id: string } }) {
  const ok = db.deletePin(ctx.params.id);
  if (!ok) return NextResponse.json({ error: "Pin não encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
