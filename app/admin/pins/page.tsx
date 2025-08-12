"use client";
import useSWRInfinite from "swr/infinite";
import { useEffect, useMemo, useRef, useState } from "react";

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function AdminPinsPage() {
  const [q, setQ] = useState("");
  const [source, setSource] = useState<"" | "upload" | "seed">("");
  const [authorId, setAuthorId] = useState<string>("");

  const authors = [
    { id: "u1", name: "Ana" }, { id: "u2", name: "Bruno" }, { id: "u3", name: "Clara" }, { id: "u4", name: "Diego" }, { id: "u5", name: "Eva" },
  ];

  const buildUrl = (offset?: number) => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (source) p.set("source", source);
    if (authorId) p.set("authorId", authorId);
    p.set("limit", "30");
    if (offset) p.set("offset", String(offset));
    return `/api/admin/pins?${p.toString()}`;
  };

  const getKey = (pageIndex: number, prev: any) => {
    if (prev && prev.nextOffset == null) return null;
    const offset = pageIndex === 0 ? undefined : prev.nextOffset;
    return buildUrl(offset);
  };

  const { data, size, setSize, isLoading, mutate } = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: true,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    keepPreviousData: true,
    dedupingInterval: 10_000,
  });

  const items = useMemo(() => data?.flatMap((d:any)=>d.items) ?? [], [data]);
  const nextOffset = data?.[data.length-1]?.nextOffset;
  const total = data?.[0]?.total ?? 0;

  const loaderRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!loaderRef.current) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && nextOffset != null) setSize(s => s + 1);
    });
    io.observe(loaderRef.current);
    return () => io.disconnect();
  }, [nextOffset, setSize]);

  const onFilter = (e: React.FormEvent) => {
    e.preventDefault();
    mutate([], { revalidate: false });
    setSize(1);
  };

  const del = async (id: string) => {
    if (!confirm("Remover este pin?")) return;
    const res = await fetch(`/api/pins/${id}`, { method: "DELETE" });
    if (res.ok) { mutate(); } else { alert("Falha ao deletar"); }
  };

  return (
    <div className="grid gap-4">
      <h1 className="text-lg font-semibold">Pins (Admin)</h1>
      <form onSubmit={onFilter} className="grid gap-2 md:grid-cols-[1fr_auto_auto_auto]">
        <input className="input" placeholder="Buscar (título/tags)" value={q} onChange={(e)=>setQ(e.target.value)} />
        <select className="input" value={source} onChange={(e)=>setSource(e.target.value as any)}>
          <option value="">Origem: todas</option>
          <option value="upload">Envios</option>
          <option value="seed">Seed</option>
        </select>
        <select className="input" value={authorId} onChange={(e)=>setAuthorId(e.target.value)}>
          <option value="">Autor: todos</option>
          {authors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <button className="btn" type="submit">Filtrar</button>
      </form>
      <div className="text-sm text-neutral-600">{isLoading ? "Carregando…" : `${total} item(ns)`}</div>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map((p:any) => (
          <div key={p.id} className="card">
            <img src={p.imageUrl} alt={p.title} className="w-full h-auto" />
            <div className="p-3 text-sm">
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-neutral-500 mt-1">{p.tags?.map((t:string)=>`#${t}`).join(" · ")}</div>
              <div className="text-xs text-neutral-500 mt-1">Origem: <b>{p.source || "seed"}</b> · Autor: {p.authorId}</div>
              <div className="mt-2 flex gap-2">
                <a className="btn" href={`/pin/${p.id}`} target="_blank" rel="noreferrer">Abrir</a>
                <button className="btn" onClick={() => del(p.id)}>Excluir</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div ref={loaderRef} className="py-6 text-center text-sm text-neutral-500">
        {isLoading ? "Carregando..." : nextOffset != null ? "Carregar mais..." : "Fim"}
      </div>
    </div>
  );
}
