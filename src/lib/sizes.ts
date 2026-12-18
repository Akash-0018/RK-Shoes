/**
 * Parses a size range like "6 - 10", "4-8", or "6, 7, 9, 10"
 * into an ordered array of size labels ["6", "7", "8", "9", "10"].
 */
export function parseSizeList(sizeRange: string): string[] {
  const raw = (sizeRange || "").trim();
  if (!raw) return ["6", "7", "8", "9", "10"];

  // Match range like "6 - 10" or "6-10"
  const rangeMatch = raw.match(/^(\d+)\s*[-–to]+\s*(\d+)$/i);
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start && end - start <= 20) {
      const list: string[] = [];
      for (let s = start; s <= end; s++) {
        list.push(String(s));
      }
      return list;
    }
  }

  // Match comma-separated sizes like "6, 7, 8, 10"
  const parts = raw
    .split(/[,|]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length > 0) return parts;

  return ["6", "7", "8", "9", "10"];
}

export function sumSizeQuantities(sizeQuantities: Record<string, number>): number {
  return Object.values(sizeQuantities).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );
}
