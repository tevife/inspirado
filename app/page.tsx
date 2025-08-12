"use client";

import useSWRInfinite from "swr/infinite";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import MotionImage from "@/components/MotionImage";

type FeedItem = { type: "pin" | "ad"; pin?: any; ad?: any };
const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function FeedPage() {
  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.nextCursor) return null;
    const cursor = pageIndex === 0 ? "" : `&cursor=${previousPageData.nextCursor}`;
    return `/api/feed?limit=40${cursor}`;
  };

  const { data, size, setSize, isLoading, mutate } = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 30_000,
    keepPreviousData: true,
  });

  const items: FeedItem[] = useMemo(() => data?.flatMap((d: any) => d.items) ?? [], [data]);
  const nextCursor = data?.[data.length - 1]?.nextCursor;

  const loaderRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!loaderRef.current) return;
    const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting && nextCursor) setSize((s) => s + 1); });
    io.observe(loaderRef.current);
    return () => io.disconnect();
  }, [nextCursor, setSize]);

  // refresh pós-upload
  useEffect(() => {
    const doRefresh = () => {
      if (localStorage.getItem("inspire-refresh") === "1") {
        localStorage.removeItem("inspire-refresh");
        setSize(1);
        mutate();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    doRefresh();
    window.addEventListener("focus", doRefresh);
    return () => window.removeEventListener("focus", doRefresh);
  }, [mutate, setSize]);

  useEffect(() => {
    const adIds = Array.from(new Set(items.filter(i => i.type === "ad" && i.ad?.id).map(i => i.ad!.id)));
    if (adIds.length) { fetch("/api/ads/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ adIds }) }); }
  }, [items]);

  return (
    <div>
      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {items.map((it) => it.type === "pin" ? (
          <Link key={`pin-${it.pin.id}`} href={`/pin/${it.pin.id}`} className="block card">
            <MotionImage src={it.pin.imageUrl} alt={it.pin.title || "Pin"} width={800} height={1000} rounded className="w-full h-auto" />
            <div className="p-3 text-sm leading-snug min-h-[2.25rem]">{it.pin.title || "Sem título"}</div>
          </Link>
        ) : (
          <a key={`ad-${it.ad.id}`} href={it.ad.targetUrl} target="_blank" rel="noreferrer" className="block card" onClick={() => {
            fetch("/api/ads/click", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ adId: it.ad.id }) }).catch(() => {});
          }}>
            <MotionImage src={it.ad.imageUrl} alt={it.ad.name} width={800} height={1000} rounded className="w-full h-auto" />
            <div className="p-3 text-xs text-neutral-600">Patrocinado · {it.ad.name}</div>
          </a>
        ))}
        </div>
      </div>
      <div ref={loaderRef} className="py-6 text-center text-sm text-neutral-500">
        {isLoading ? "Carregando..." : nextCursor ? "Carregar mais..." : "Fim"}
      </div>
    </div>
  );
}
