type Place = { level: number; tab: number };

export type Travel = { axis: "x" | "y"; sign: number };

const places: Partial<Record<string, Place>> = {
  "/": { level: 0, tab: 0 },
  "/profile": { level: 0, tab: 1 },
  "/preview": { level: 1, tab: 0 },
  "/login": { level: 2, tab: 0 },
  "/create-account": { level: 2, tab: 1 },
};

const placeAt = (path: string) => places[path.replace(/(?<=.)\/$/, "")];

export function travelBetween(from: string, to: string): Travel | null {
  const start = placeAt(from);
  const end = placeAt(to);
  if (!start || !end) return null;
  if (start.level !== end.level) {
    return { axis: "y", sign: Math.sign(end.level - start.level) };
  }
  if (start.tab !== end.tab) {
    return { axis: "x", sign: Math.sign(end.tab - start.tab) };
  }
  return null;
}
