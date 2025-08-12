import Link from "next/link";
import { headers } from "next/headers";
import MotionImage from "@/components/MotionImage";

async function getPin(id: string) {
  const host = headers().get("host") || "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  const res = await fetch(`${protocol}://${host}/api/pins/${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}
async function getRelated(id: string) {
  const host = headers().get("host") || "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  const res = await fetch(`${protocol}://${host}/api/pins/${id}/related?take=16`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export default async function PinPage({ params }: { params: { id: string } }) {
  const pin = await getPin(params.id);
  if (!pin) return <div className="card p-4">Pin não encontrado</div>;
  const related = await getRelated(params.id);
  return (
    <div className="max-w-5xl mx-auto grid gap-6">
      <div className="card">
        <MotionImage src={pin.imageUrl} alt={pin.title} width={1600} height={1000} rounded className="w-full h-auto" />
        <div className="p-4">
          <h1 className="text-xl font-semibold">{pin.title}</h1>
          <div className="mt-2 flex gap-2 flex-wrap">{pin.tags.map((t: string) => <span key={t} className="badge">#{t}</span>)}</div>
        </div>
      </div>
      <section>
        <h2 className="text-lg font-semibold mb-3">Relacionadas</h2>
        <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {related.map((p: any) => (
            <Link key={p.id} href={`/pin/${p.id}`} className="block card">
              <MotionImage src={p.imageUrl} alt={p.title} width={800} height={1000} rounded className="w-full h-auto" />
              <div className="p-3 text-sm leading-snug min-h-[2.25rem]">{p.title}</div>
            </Link>
          ))}
          </div>
        </div>
      </section>
    </div>
  );
}
