"use client";
import { useEffect, useState } from "react";
type Ad = { id: string; name: string; imageUrl: string; targetUrl: string; views?: number; clicks?: number; isActive?: boolean };
export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [form, setForm] = useState({ name: "", imageUrl: "", targetUrl: "" });
  useEffect(() => { (async () => {
    const res = await fetch("/api/admin/ads");
    if (!res.ok) { const t = await res.text(); alert("Falha ao carregar ads: " + t); return; }
    const data = await res.json(); setAds(data);
  })(); }, []);
  const create = async () => {
    try {
      const res = await fetch("/api/admin/ads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, isActive: true }) });
      if (!res.ok) { const t = await res.text(); alert("Erro ao criar anúncio: " + t); return; }
      const a = await res.json(); setAds((prev) => [a, ...prev]); setForm({ name: "", imageUrl: "", targetUrl: "" });
    } catch (e:any) { alert(e?.message || "Falha no fetch"); }
  };
  return (
    <div className="grid gap-6">
      <div className="card p-4">
        <h2 className="font-semibold mb-2">Novo anúncio</h2>
        <div className="grid gap-2 md:grid-cols-3">
          <input className="input" placeholder="Nome" value={form.name} onChange={e=>setForm(f=>({ ...f, name: e.target.value }))} />
          <input className="input" placeholder="Imagem (URL)" value={form.imageUrl} onChange={e=>setForm(f=>({ ...f, imageUrl: e.target.value }))} />
          <input className="input" placeholder="URL de destino" value={form.targetUrl} onChange={e=>setForm(f=>({ ...f, targetUrl: e.target.value }))} />
        </div>
        <button className="btn mt-3" onClick={create}>Criar</button>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {ads.map(a => (
          <div key={a.id} className="card">
            <img src={a.imageUrl} className="w-full h-auto" />
            <div className="p-3 text-sm">
              <div className="font-medium">{a.name}</div>
              <div className="text-neutral-600 break-all">{a.targetUrl}</div>
              <div className="text-xs text-neutral-500 mt-1">Views: {a.views ?? 0} · Clicks: {a.clicks ?? 0}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
