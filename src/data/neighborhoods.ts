import type { Neighborhood } from "./types";
import data from "./nyc/neighborhoods.json";

// Neighborhood list is data-driven: add an entry to nyc/neighborhoods.json and its
// businesses to nyc/businesses.json, and it shows up everywhere (map, picker, merchant flow).
export const neighborhoods: Neighborhood[] = data.neighborhoods as Neighborhood[];

export const DEFAULT_NEIGHBORHOOD_ID = "east-village";

export function getNeighborhood(id: string | undefined): Neighborhood {
  return (
    neighborhoods.find((n) => n.id === id) ??
    neighborhoods.find((n) => n.id === DEFAULT_NEIGHBORHOOD_ID)!
  );
}
