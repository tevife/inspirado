"use client";

import React, { useMemo, useRef } from "react";
import Link from "next/link";
import useSWRInfinite from "swr/infinite";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function SearchClient() {
  const loaderRef = useRef(null);

  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.items.length) return null;
    return `/api/search?page=${pageIndex + 1}`;
  };

  const { data, size, setSize, isLoading } = useSWRInfinite(getKey, fetcher, {
    revalidateFirstPage: true,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    keepPreviousData: true,
    dedupingInterval: 30_000,
  });

  // Processa os resultados
  const items = useMemo(() => data?.flatMap((d: any) => d.items) ?? [], [data]);
  const nextCursor = data?.[data.length - 1]?.nextCursor;
  const total = data?.[0]?.total ?? 0;

  // Debug no console
  console.log("items[0] =", items?.[0]);

  return (
    <div className="grid gap-4">
      {/* estado vazio */}
      {items.length === 0 && (
        <div className="text-sm text-neutral-600">Nenhum resultado.</div>
      )}

      {/* grade de resultados */}
      {items.length > 0 && (
        <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {items.map((p: any) => {
              const src =
                p.imageUrl ?? p.image_url ?? p.image?.url ?? p.url ?? "";

              return (
                <Link key={p.id} href={`/pin/${p.id}`} className="block card">
                  <img
                    src={src}
                    alt={p.title ?? ""}
                    className="w-full h-auto rounded-lg object-cover"
                    loading="lazy"
                  />
                  <div className="p-3 text-sm leading-snug min-h-[2.25rem]">
                    {p.title ?? ""}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* loader/infinite scroll */}
      <div ref={loaderRef} className="py-6 text-center text-sm text-neutral-500">
        {isLoading
          ? "Carregando..."
          : nextCursor != null
          ? "Carregar mais..."
          : "Fim"}
      </div>
    </div>
  );
}