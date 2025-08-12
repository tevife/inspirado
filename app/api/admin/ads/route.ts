import { NextResponse } from "next/server";
import { db } from "@/lib/store";

export async function GET() {
  try { return NextResponse.json(db.listAds()); }
  catch (err) {
    console.error("GET /api/admin/ads error:", err);
    return NextResponse.json({ error: "Erro interno ao listar Ads" }, { status: 500 });
  }
}
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(()=>null);
    if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
    const { name, imageUrl, targetUrl, isActive } = body;
    if (!name || !imageUrl || !targetUrl) {
      return NextResponse.json({ error: "Campos obrigatórios: name, imageUrl, targetUrl" }, { status: 400 });
    }
    const ad = db.createAd({ name, imageUrl, targetUrl, isActive });
    return NextResponse.json(ad, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/ads error:", err);
    return NextResponse.json({ error: "Erro interno ao criar Ad" }, { status: 500 });
  }
}
