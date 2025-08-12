"use client";

import useSWRInfinite from "swr/infinite";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MotionImage from "@/components/MotionImage";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function SearchPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const qParam = sp.get("q") ?? "";
  const sortParam = sp.get("sort") ?? "relevance";
  const tagParams = sp.getAll("tag");
  const authorParam = sp.get("author") ?? "";

  const [q, setQ] = useState(qParam);
  const [tags, setTags] = useState<string[]>(tagParams);
  const [author, setAuthor] = useState(authorParam);
  const [sort, setSort] = useState(sortParam);

  useEffect(() => { setQ(qParam); }, [qParam]);
  useEffect(() => { setTags(tagParams); }, [tagParams.join("|")]);
  useEffect(() => { setAuthor(authorParam); }, [authorParam]);
  useEffect(() => { setSort(sortParam); }, [sortParam]);

  const queryKey = useMemo(
    () => JSON.stringify({ q: qParam, author: authorParam, tags: tagParams, sort: sortParam }),
    [qParam, authorParam, tagParams, sortParam]
  );

  const buildUrl = useCallback((cursor?: number) => {
    const params = new URLSearchParams();
    if (qParam) params.set("q", qParam);
    if (authorParam) params.set("author", authorParam);
    if (sortParam) params.set("sort", sortParam);
    for (const t of tagParams) params.append("tag", t);
    params.set("limit", "40");
    if (cursor != null) params.set("cursor", String(cursor));
    return `/api/search?${params.toString()}`;
  }, [qParam, authorParam, sortParam, tagParams]);

  const getKey = (pageIndex: number, prev: any) => {
    if (prev && !prev.nextCursor) return null;
    const cursor = pageIndex === 0 ? undefined : prev.nextCursor;
    return `${buildUrl(cursor)}&__k=${encodeURIComponent(queryKey)}`;
  };

  const { data, size, setSize, isLoading, mutate } = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: true,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    keepPreviousData: true,
    dedupingInterval: 30_000,
  });

  const items = useMemo(() => data?.flatMap((d: any) => d.items) ?? [], [data]);
  const nextCursor = data?.[data.length - 1]?.nextCursor;
  const total = data?.[0]?.total ?? 0;

  const loaderRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!loaderRef.current) return;
    const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting && nextCursor != null) setSize((s) => s + 1); });
    io.observe(loaderRef.current);
    return () => io.disconnect();
  }, [nextCursor, setSize]);

  useEffect(() => {
    setSize(1);
    mutate(undefined, { revalidate: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [queryKey, setSize, mutate]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (author.trim()) p.set("author", author.trim());
    if (sort) p.set("sort", sort);
    for (const t of tags) p.append("tag", t);
    router.push(`${pathname}?${p.toString()}`);
    setSize(1);
    mutate(undefined, { revalidate: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addTag = (t: string) => { const v = t.trim(); if (!v || tags.includes(v)) return; setTags([...tags, v]); };
  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  return (
    <div className="grid gap-4">
      <form onSubmit={submit} className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
        <input className="input" placeholder='Buscar (ex.: "design café" ou tag:natureza author:ana)' value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex gap-2">
          <input className="input" placeholder="Adicionar tag…" onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const target = e.currentTarget as HTMLInputElement;
              const v = target.value;
              if (v) { addTag(v); target.value = ""; }
            }
          }} />
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Mais relevantes</option>
            <option value="recent">Mais recentes</option>
          </select>
        </div>
        <div className="flex gap-2">
          <input className="input" placeholder="author: username (ex.: ana)" value={author} onChange={(e) => setAuthor(e.target.value)} />
          <button className="btn" type="submit">Buscar</button>
        </div>
      </form>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <button key={t} onClick={() => removeTag(t)} className="badge hover:bg-neutral-200" title="Remover tag">
              #{t} ✕
            </button>
          ))}
        </div>
      )}

      {(qParam || authorParam || tagParams.length > 0) && (
        <div className="text-sm text-neutral-600">
          {isLoading ? "Procurando…" : `${total} resultado(s)`}
        </div>
      )}

      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {items.map((p: any) => (
          <Link key={p.id} href={`/pin/${p.id}`} className="block card">
            <MotionImage src={p.imageUrl} alt={p.title} width={800} height={1000} rounded className="w-full h-auto" />
            <div className="p-3 text-sm leading-snug min-h-[2.25rem]">{p.title}</div>
          </Link>
        ))}
        </div>
      </div>

      <div ref={loaderRef} className="py-6 text-center text-sm text-neutral-500">
        {isLoading ? "Carregando..." : nextCursor != null ? "Carregar mais..." : "Fim"}
      </div>
    </div>
  );
}
