import Link from "next/link";
export default function AdminHome() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Link href="/admin/pins" className="card p-4">Gerenciar Pins</Link>
      <Link href="/admin/ads" className="card p-4">Gerenciar Anúncios</Link>
      <Link href="/admin/metrics" className="card p-4">Métricas de Anúncios</Link>
    </div>
  );
}
