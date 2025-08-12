"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";

export default function SearchClient({
  items,
  isLoading,
  nextCursor,
  loaderRef
}: any) {
  return (
    <div className="grid gap-4">
      {/* topo/controles de busca - coloque aqui seu form se tiver */}
      {/* DICA: pra debug */}
      {console.log("items[0] =", items?.[0])}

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
                p.imageUrl ??
                p.image_url ??
                p.image?.url ??
                p.url ??
                "";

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
        {isLoading ? "Carregando..." : nextCursor != null ? "Carregar mais..." : "Fim"}
      </div>
    </div>
  );
}