import { businesses as baseBusinesses } from "../data/businesses";
import { getNeighborhood } from "../data/neighborhoods";
import { useAppStore } from "../store/useAppStore";
import type { Business, Neighborhood } from "../data/types";

export function useBusinesses(): Business[] {
  const profileOverrides = useAppStore((s) => s.profileOverrides);
  const catalogOverrides = useAppStore((s) => s.catalogOverrides);
  const rewardOverrides = useAppStore((s) => s.rewardOverrides);

  return baseBusinesses.map((b) => ({
    ...b,
    ...profileOverrides[b.id],
    catalog: catalogOverrides[b.id] ?? b.catalog,
    reward: rewardOverrides[b.id] ?? b.reward,
  }));
}

export function useBusiness(businessId: string | undefined): Business | undefined {
  const businesses = useBusinesses();
  return businesses.find((b) => b.id === businessId);
}

export function useSelectedNeighborhood(): Neighborhood {
  const id = useAppStore((s) => s.selectedNeighborhoodId);
  return getNeighborhood(id);
}

/** Collected / total counts per neighborhood, plus NYC-wide totals. */
export function useNeighborhoodProgress() {
  const collectedBusinessIds = useAppStore((s) => s.collectedBusinessIds);
  const byNeighborhood: Record<string, { collected: number; total: number }> = {};
  for (const b of baseBusinesses) {
    const entry = (byNeighborhood[b.neighborhoodId] ??= { collected: 0, total: 0 });
    entry.total += 1;
    if (collectedBusinessIds.includes(b.id)) entry.collected += 1;
  }
  return {
    byNeighborhood,
    nyc: { collected: collectedBusinessIds.length, total: baseBusinesses.length },
  };
}
