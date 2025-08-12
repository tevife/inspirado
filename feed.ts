import { db } from "@/lib/store";
export function buildFeedChunk(cursor?: string, limit=20) {
  const { items: pins, nextCursor } = db.listPinsPaginated(cursor, limit);
  const ads = db.listAds();
  const out: Array<{type:"pin"|"ad"; pin?: any; ad?: any}> = [];
  let adIndex = 0;
  pins.forEach((p, i) => {
    out.push({ type: "pin", pin: p });
    if ((i+1) % 4 === 0 && ads.length) {
      out.push({ type: "ad", ad: ads[adIndex] });
      adIndex = (adIndex + 1) % ads.length;
    }
  });
  return { items: out, nextCursor };
}
