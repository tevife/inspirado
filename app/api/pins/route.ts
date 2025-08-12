import { NextResponse } from "next/server";
import { db } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { authorId, imageUrl, title } = body ?? {};
    if (!authorId || !imageUrl || !title) {
      return NextResponse.json({ error: "Campos obrigatórios: authorId, imageUrl, title" }, { status: 400 });
    }
    const tags: string[] = Array.isArray(body.tags)
      ? body.tags
      : typeof body.tags === "string"
        ? body.tags.split(",").map((s: string) => s.trim()).filter(Boolean)
        : [];
    const pin = db.createPin({ authorId, imageUrl, title, tags });
    return NextResponse.json(pin, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/pins erro:", err);
    return NextResponse.json({ error: "Erro interno ao criar pin" }, { status: 500 });
  }
}
