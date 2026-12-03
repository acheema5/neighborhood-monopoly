import { divIcon } from "leaflet";
import type { Map as LeafletMap } from "leaflet";

export interface LabelItem {
  id: string;
  lat: number;
  lng: number;
  text: string;
  /** Higher priority labels are placed first; lower ones that would overlap become dots. */
  priority: number;
}

const LABEL_HEIGHT = 26;
const labelWidth = (text: string) => Math.round(text.length * 7.2 + 34);

/** Greedy collision avoidance: returns the ids that have room for a full text label. */
export function placeLabels(map: LeafletMap, zoom: number, items: LabelItem[]): Set<string> {
  const placed: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  const labeled = new Set<string>();
  for (const item of [...items].sort((a, b) => b.priority - a.priority)) {
    const p = map.project([item.lat, item.lng], zoom);
    const w = labelWidth(item.text) + 6;
    const box = { x0: p.x - w / 2, y0: p.y - LABEL_HEIGHT / 2 - 3, x1: p.x + w / 2, y1: p.y + LABEL_HEIGHT / 2 + 3 };
    if (placed.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0)) continue;
    placed.push(box);
    labeled.add(item.id);
  }
  return labeled;
}

/** A neighborhood bubble: a "Name  count" pill when there's room, otherwise a count dot. */
export function neighborhoodIcon(opts: { name: string; count: number; labeled: boolean; active: boolean; featured?: boolean }) {
  const state = `${opts.active ? " hood-pill--active" : ""}${opts.featured ? " hood-pill--featured" : ""}`;
  if (!opts.labeled) {
    return divIcon({
      html: `<span class="hood-dot${state}" title="${opts.name}">${opts.count}</span>`,
      className: "hood-label-icon",
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });
  }
  const w = labelWidth(`${opts.name} ${opts.count}`);
  return divIcon({
    html: `<span class="hood-pill${state}">${opts.name}<em>${opts.count}</em></span>`,
    className: "hood-label-icon",
    iconSize: [w, LABEL_HEIGHT],
    iconAnchor: [w / 2, LABEL_HEIGHT / 2],
  });
}
