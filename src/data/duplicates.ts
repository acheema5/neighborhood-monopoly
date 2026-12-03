import type { Business } from "./types";

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'`]/g, "")
    .replace(/\b(the|nyc|new york|inc|llc|co)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const streetKey = (address: string) => normalize(address.split(",")[0] ?? "").replace(/\b(street|st|avenue|ave|place|pl)\b/g, "").trim();

/** Listings that look like the business being registered: same/overlapping name, or the same street address. */
export function findPossibleDuplicates(name: string, address: string, list: Business[]): Business[] {
  const n = normalize(name);
  const street = streetKey(address);
  if (n.length < 3 && street.length < 5) return [];
  return list
    .filter((b) => {
      const bn = normalize(b.name);
      const nameMatch = n.length >= 3 && (bn === n || (n.length >= 4 && (bn.includes(n) || n.includes(bn))));
      const addressMatch = street.length >= 5 && streetKey(b.address) === street;
      return nameMatch || addressMatch;
    })
    .slice(0, 3);
}
