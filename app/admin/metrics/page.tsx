import { db } from "@/lib/store";
export default function MetricsPage() {
  const ads = db.listAds();
  const views = ads.reduce((acc, a) => acc + (a.views || 0), 0);
  const clicks = ads.reduce((acc, a) => acc + (a.clicks || 0), 0);
  const ctr = views ? ((clicks/views) * 100).toFixed(2) : "0.00";
  return (
    <div className="card p-4">
      <h2 className="font-semibold text-lg mb-4">Métricas</h2>
      <div className="grid grid-cols-3 gap-3">
        <div><div className="text-2xl font-bold">{views}</div><div className="text-sm text-neutral-600">Views</div></div>
        <div><div className="text-2xl font-bold">{clicks}</div><div className="text-sm text-neutral-600">Clicks</div></div>
        <div><div className="text-2xl font-bold">{ctr}%</div><div className="text-sm text-neutral-600">CTR</div></div>
      </div>
      <p className="text-xs text-neutral-500 mt-3">* Persistência simples em arquivo (data/runtime.json)</p>
    </div>
  );
}
