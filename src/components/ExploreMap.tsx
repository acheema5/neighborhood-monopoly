import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { divIcon, latLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Business, Neighborhood } from "../data/types";
import { neighborhoods } from "../data/neighborhoods";
import { useAppStore } from "../store/useAppStore";
import { markerGlyphSvg } from "../data/markerGlyphs";
import { neighborhoodIcon, placeLabels } from "./mapLabels";
import { BaseTiles } from "./mapTiles";

interface ExploreMapProps {
  businesses: Business[];
  neighborhood: Neighborhood;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSelectNeighborhood?: (id: string) => void;
  /** Changing this flies the map to the selected neighborhood (switching, or the recenter button). */
  flyKey: number;
}

/** Below this zoom, nearby pins merge into count bubbles. */
const CLUSTER_UNTIL_ZOOM = 15;
const CLUSTER_CELL_PX = 56;
/** At or below this zoom, each neighborhood collapses into one tappable bubble. */
const NEIGHBORHOODS_UNTIL_ZOOM = 13;

function markerIcon(category: string, collected: boolean, selected: boolean) {
  const size = selected ? 44 : 34;
  return divIcon({
    html: `<span class="business-marker-pin${collected ? " business-marker-pin--collected" : ""}${selected ? " business-marker-pin--selected" : ""}">${markerGlyphSvg(category)}</span>`,
    className: "business-marker-icon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function clusterIcon(count: number, collected: number) {
  const size = count >= 10 ? 46 : count >= 5 ? 40 : 34;
  const state = collected === count ? " cluster-pin--collected" : collected > 0 ? " cluster-pin--partial" : "";
  return divIcon({
    html: `<span class="cluster-pin${state}">${count}</span>`,
    className: "business-marker-icon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

/** Flies to the selected neighborhood whenever `flyKey` changes (not on first render). */
function FocusNeighborhood({ neighborhood, flyKey }: { neighborhood: Neighborhood; flyKey: number }) {
  const map = useMap();
  const first = useRef(true);
  const target = useRef(neighborhood);
  useEffect(() => {
    target.current = neighborhood;
  });
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const n = target.current;
    map.flyTo([n.center.lat, n.center.lng], n.zoom, { duration: 0.9 });
  }, [map, flyKey]);
  return null;
}

/** Brings the selected place into view, zooming in past the cluster level if needed. */
function FollowSelection({ businesses, selectedId }: { businesses: Business[]; selectedId: string | null }) {
  const map = useMap();
  const list = useRef(businesses);
  useEffect(() => {
    list.current = businesses;
  });
  useEffect(() => {
    const business = list.current.find((b) => b.id === selectedId);
    if (!business) return;
    const point: [number, number] = [business.mapPosition.lat, business.mapPosition.lng];
    if (map.getZoom() < CLUSTER_UNTIL_ZOOM) map.flyTo(point, 16, { duration: 0.6 });
    else if (!map.getBounds().pad(-0.3).contains(point)) map.panTo(point, { duration: 0.5 });
  }, [map, selectedId]);
  return null;
}

function ClusteredMarkers({ businesses, selectedId, onSelect, neighborhood, onSelectNeighborhood }: Omit<ExploreMapProps, "flyKey">) {
  const map = useMap();
  const isCollected = useAppStore((s) => s.isCollected);
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });

  // City view: one bubble per neighborhood, tap to switch to it.
  if (zoom <= NEIGHBORHOODS_UNTIL_ZOOM) {
    const counts = new Map<string, number>();
    for (const b of businesses) counts.set(b.neighborhoodId, (counts.get(b.neighborhoodId) ?? 0) + 1);
    const visible = neighborhoods.filter((n) => counts.get(n.id));
    const labeled = placeLabels(
      map,
      zoom,
      visible.map((n) => ({
        id: n.id,
        lat: n.center.lat,
        lng: n.center.lng,
        text: `${n.name} ${counts.get(n.id)}`,
        priority: (n.id === neighborhood.id ? 1000 : 0) + (n.featured ? 500 : 0) + (counts.get(n.id) ?? 0),
      })),
    );
    return (
      <>
        {visible.map((n) => (
          <Marker
            key={`hood-${n.id}`}
            position={[n.center.lat, n.center.lng]}
            icon={neighborhoodIcon({
              name: n.name,
              count: counts.get(n.id) ?? 0,
              labeled: labeled.has(n.id),
              active: n.id === neighborhood.id,
              featured: n.featured,
            })}
            zIndexOffset={labeled.has(n.id) ? 1000 : 0}
            eventHandlers={{
              click: () =>
                onSelectNeighborhood && n.id !== neighborhood.id
                  ? onSelectNeighborhood(n.id)
                  : map.flyTo([n.center.lat, n.center.lng], n.zoom, { duration: 0.8 }),
            }}
          />
        ))}
      </>
    );
  }

  const singles: Business[] = [];
  const clusters: Business[][] = [];
  if (zoom >= CLUSTER_UNTIL_ZOOM) {
    singles.push(...businesses);
  } else {
    const cells = new Map<string, Business[]>();
    for (const b of businesses) {
      const p = map.project([b.mapPosition.lat, b.mapPosition.lng], zoom);
      const key = `${Math.floor(p.x / CLUSTER_CELL_PX)}:${Math.floor(p.y / CLUSTER_CELL_PX)}`;
      cells.set(key, [...(cells.get(key) ?? []), b]);
    }
    for (const group of cells.values()) {
      if (group.length === 1) singles.push(group[0]);
      else clusters.push(group);
    }
  }

  return (
    <>
      {clusters.map((group) => {
        const lat = group.reduce((sum, b) => sum + b.mapPosition.lat, 0) / group.length;
        const lng = group.reduce((sum, b) => sum + b.mapPosition.lng, 0) / group.length;
        const collected = group.filter((b) => isCollected(b.id)).length;
        return (
          <Marker
            key={group.map((b) => b.id).join(",")}
            position={[lat, lng]}
            icon={clusterIcon(group.length, collected)}
            eventHandlers={{
              click: () =>
                map.flyToBounds(
                  latLngBounds(group.map((b) => [b.mapPosition.lat, b.mapPosition.lng])),
                  { padding: [48, 48], maxZoom: 17, duration: 0.6 },
                ),
            }}
          />
        );
      })}
      {singles.map((business) => (
        <Marker
          key={business.id}
          position={[business.mapPosition.lat, business.mapPosition.lng]}
          icon={markerIcon(business.category, isCollected(business.id), business.id === selectedId)}
          zIndexOffset={business.id === selectedId ? 2000 : 0}
          eventHandlers={{ click: () => onSelect(business.id) }}
        />
      ))}
    </>
  );
}

export function ExploreMap({ flyKey, ...props }: ExploreMapProps) {
  const { neighborhood } = props;
  return (
    <div className="explore-map">
      <MapContainer
        center={[neighborhood.center.lat, neighborhood.center.lng]}
        zoom={neighborhood.zoom}
        minZoom={12}
        maxZoom={18}
        zoomControl={false}
        className="explore-map__leaflet"
      >
        <BaseTiles />
        <FocusNeighborhood neighborhood={neighborhood} flyKey={flyKey} />
        <FollowSelection businesses={props.businesses} selectedId={props.selectedId} />
        <ClusteredMarkers {...props} />
      </MapContainer>
    </div>
  );
}
