import fs from "node:fs";
import path from "node:path";
import seed from "@/data/seed.json";

export type User = { id: string; name: string; username: string; avatar: string };
export type Pin = {
  id: string;
  authorId: string;
  title: string;
  tags: string[];
  imageUrl: string;
  createdAt?: number;
  source?: "seed" | "upload";
};
export type Ad = { id: string; name: string; imageUrl: string; targetUrl: string; views?: number; clicks?: number; isActive?: boolean };

type RuntimeData = { pins: Pin[]; ads: Ad[] };
const DATA_DIR = path.join(process.cwd(), "data");
const RUNTIME_PATH = path.join(DATA_DIR, "runtime.json");

function ensureRuntimeFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(RUNTIME_PATH)) fs.writeFileSync(RUNTIME_PATH, JSON.stringify({ pins: [], ads: [] }, null, 2), "utf-8");
}
function readRuntime(): RuntimeData {
  ensureRuntimeFile();
  try { return JSON.parse(fs.readFileSync(RUNTIME_PATH, "utf-8")); } catch { return { pins: [], ads: [] }; }
}
function writeRuntime(next: RuntimeData) {
  ensureRuntimeFile();
  fs.writeFileSync(RUNTIME_PATH, JSON.stringify(next, null, 2), "utf-8");
}
function fixUrl(url: string, id: string, w=1200, h=800) {
  try { const u = new URL(url); if (u.hostname === "images.unsplash.com") return `https://picsum.photos/seed/${encodeURIComponent(id)}/${w}/${h}`; } catch {}
  return url;
}

export class FileDB {
  get users(): User[] { return JSON.parse(JSON.stringify(seed.users)); }
  getAllPins(): Pin[] {
    const rt = readRuntime();
    const seedPins: Pin[] = (seed.pins as Pin[]).map((p, i) => ({
      ...p, imageUrl: fixUrl(p.imageUrl, p.id), createdAt: Date.now() - (i+1)*60000, source: "seed",
    }));
    const uploaded: Pin[] = (rt.pins ?? []).map(p => ({ ...p, imageUrl: fixUrl(p.imageUrl, p.id), source: "upload" }));
    return [...uploaded.sort((a,b)=>(b.createdAt??0)-(a.createdAt??0)), ...seedPins];
  }
  getAllAds(): Ad[] {
    const rt = readRuntime();
    const seedAds: Ad[] = (seed.ads as Ad[]).map(a => ({ ...a, imageUrl: fixUrl(a.imageUrl, a.id), isActive: true, views: 0, clicks: 0 }));
    const upAds: Ad[] = (rt.ads ?? []).map(a => ({ ...a, imageUrl: fixUrl(a.imageUrl, a.id), isActive: a.isActive ?? true }));
    return [...upAds, ...seedAds];
  }
  listPinsPaginated(cursor?: string, limit=20) {
    const pins = this.getAllPins();
    let idx = 0;
    if (cursor) { const i = pins.findIndex(p => p.id === cursor); idx = i >= 0 ? i + 1 : 0; }
    const slice = pins.slice(idx, idx + limit);
    const nextCursor = idx + limit < pins.length ? pins[idx + limit - 1].id : null;
    return { items: slice, nextCursor };
  }
  getPin(id: string) { return this.getAllPins().find(p => p.id === id) || null; }
  listAds() { return this.getAllAds().filter(a => a.isActive !== false); }
  createPin(data: Omit<Pin, "id" | "createdAt" | "source">) {
    const rt = readRuntime();
    const id = "p" + (this.getAllPins().length + 1);
    const pin: Pin = { ...data, id, imageUrl: fixUrl(data.imageUrl, id), createdAt: Date.now(), source: "upload" };
    rt.pins = [pin, ...(rt.pins ?? [])];
    writeRuntime(rt);
    return pin;
  }
  deletePin(id: string) {
    const rt = readRuntime();
    const before = rt.pins?.length ?? 0;
    rt.pins = (rt.pins ?? []).filter(p => p.id !== id);
    writeRuntime(rt);
    return (rt.pins?.length ?? 0) !== before;
  }
  createAd(data: { name: string; imageUrl: string; targetUrl: string; isActive?: boolean }) {
    const rt = readRuntime();
    const id = "ad" + (this.getAllAds().length + 1);
    const ad: Ad = { id, views: 0, clicks: 0, isActive: true, ...data, imageUrl: fixUrl(data.imageUrl, id) };
    rt.ads = [ad, ...(rt.ads ?? [])];
    writeRuntime(rt);
    return ad;
  }
  addAdViews(ids: string[]) {
    const rt = readRuntime();
    rt.ads = (rt.ads ?? []).map(a => ids.includes(a.id) ? { ...a, views: (a.views ?? 0) + 1 } : a);
    writeRuntime(rt);
  }
  addAdClick(id: string) {
    const rt = readRuntime();
    rt.ads = (rt.ads ?? []).map(a => a.id === id ? { ...a, clicks: (a.clicks ?? 0) + 1 } : a);
    writeRuntime(rt);
  }
  relatedPins(pinId: string, take=16) {
    const pin = this.getPin(pinId); if (!pin) return [];
    const tags = new Set(pin.tags);
    const rel = this.getAllPins().filter(p => p.id !== pinId && p.tags.some(t => tags.has(t)));
    for (let i = rel.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [rel[i], rel[j]] = [rel[j], rel[i]]; }
    return rel.slice(0, take);
  }
}
export const db = new FileDB();
