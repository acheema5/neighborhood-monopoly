import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { latLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import { neighborhoods } from "../data/neighborhoods";
import { businesses } from "../data/businesses";
import { useBusinesses } from "../hooks/useBusinesses";
import type { Neighborhood } from "../data/types";
import { useNeighborhoodProgress } from "../hooks/useBusinesses";
import { ChevronRightIcon, SearchIcon } from "./icons";
import { neighborhoodIcon, placeLabels } from "./mapLabels";
import { BaseTiles } from "./mapTiles";
import { StorefrontArt } from "./StorefrontArt";

interface NeighborhoodPickerProps {
  onSelect: (neighborhoodId: string) => void;
  /** The neighborhood the user is currently in, marked "Current". */
  currentId?: string;
  /** Residents see their collection progress; merchants don't. */
  showProgress?: boolean;
  showMap?: boolean;
}

/** A few of the neighborhood's own storefronts, used as card imagery. */
const storefrontsFor = (id: string, count: number) => businesses.filter((b) => b.neighborhoodId === id).slice(0, count);

const MANHATTAN_BOUNDS = latLngBounds(neighborhoods.map((n) => [n.center.lat, n.center.lng]));

/** Neighborhood pills with collision avoidance; crowded ones shrink to count dots until you zoom in. */
function NeighborhoodMarkers({
  items,
  counts,
  previewId,
  onPreview,
}: {
  items: Neighborhood[];
  counts: Record<string, number>;
  previewId: string | null;
  onPreview: (id: string) => void;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const labeled = placeLabels(
    map,
    zoom,
    items.map((n) => ({
      id: n.id,
      lat: n.center.lat,
      lng: n.center.lng,
      text: `${n.name} ${counts[n.id] ?? 0}`,
      priority: (n.id === previewId ? 1000 : 0) + (n.featured ? 500 : 0) + (counts[n.id] ?? 0),
    })),
  );
  return (
    <>
      {items.map((n) => (
        <Marker
          key={n.id}
          position={[n.center.lat, n.center.lng]}
          icon={neighborhoodIcon({
            name: n.name,
            count: counts[n.id] ?? 0,
            labeled: labeled.has(n.id),
            active: n.id === previewId,
            featured: n.featured,
          })}
          zIndexOffset={labeled.has(n.id) ? 1000 : 0}
          eventHandlers={{ click: () => onPreview(n.id) }}
        />
      ))}
    </>
  );
}

function FlyToPreview({ preview }: { preview: Neighborhood | null }) {
  const map = useMap();
  useEffect(() => {
    if (preview) map.flyTo([preview.center.lat, preview.center.lng], 14, { duration: 0.7 });
    else map.flyToBounds(MANHATTAN_BOUNDS, { padding: [16, 16], duration: 0.7 });
  }, [map, preview]);
  return null;
}

export function NeighborhoodPicker({ onSelect, currentId, showProgress = false, showMap = true }: NeighborhoodPickerProps) {
  const [query, setQuery] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const { byNeighborhood } = useNeighborhoodProgress();
  const allBusinesses = useBusinesses();
  const preview = neighborhoods.find((n) => n.id === previewId) ?? null;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return neighborhoods.filter((n) => !q || n.name.toLowerCase().includes(q) || n.tagline.toLowerCase().includes(q));
  }, [query]);
  const featured = results.find((n) => n.featured);
  const rest = results.filter((n) => !n.featured);

  function card(n: Neighborhood, variant: "featured" | "row") {
    const progress = byNeighborhood[n.id] ?? { collected: 0, total: 0 };
    const pct = progress.total ? (progress.collected / progress.total) * 100 : 0;
    return (
      <button
        key={n.id}
        type="button"
        className={`hood-card hood-card--${variant}${n.id === previewId ? " hood-card--previewed" : ""}`}
        onClick={() => onSelect(n.id)}
      >
        <span className="hood-card__image" aria-hidden="true">
          {storefrontsFor(n.id, variant === "featured" ? 4 : 2).map((b) => (
            <StorefrontArt key={b.id} business={b} hideSign />
          ))}
        </span>
        <span className="hood-card__body">
          <span className="hood-card__title-row">
            <strong>{n.name}</strong>
            {n.status === "pilot" && <span className="hood-card__tag">Pilot</span>}
            {n.id === currentId && <span className="hood-card__tag hood-card__tag--current">Current</span>}
          </span>
          <span className="hood-card__tagline">{n.tagline}</span>
          <span className="hood-card__meta">
            {progress.total} places
            {showProgress && progress.collected > 0 && ` · ${progress.collected} collected`}
          </span>
          {showProgress && progress.collected > 0 && (
            <span className="hood-card__progress">
              <span style={{ width: `${pct}%` }} />
            </span>
          )}
        </span>
        <ChevronRightIcon className="hood-card__chevron" />
      </button>
    );
  }

  return (
    <div className="hood-picker">
      <div className="explore-page__search-wrap">
        <SearchIcon />
        <input
          type="search"
          className="explore-page__search"
          placeholder="Search neighborhoods"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search neighborhoods"
        />
      </div>

      {showMap && (
        <div className="hood-picker__map">
          <MapContainer
            bounds={MANHATTAN_BOUNDS}
            boundsOptions={{ padding: [16, 16] }}
            scrollWheelZoom={false}
            zoomControl={false}
            className="explore-map__leaflet"
          >
            <BaseTiles />
            <FlyToPreview preview={preview} />
            {allBusinesses.map((b) => (
              <CircleMarker
                key={b.id}
                center={[b.mapPosition.lat, b.mapPosition.lng]}
                radius={3}
                interactive={false}
                pathOptions={{ className: "hood-picker__dot" }}
              />
            ))}
            <NeighborhoodMarkers
              items={results}
              counts={Object.fromEntries(neighborhoods.map((n) => [n.id, byNeighborhood[n.id]?.total ?? 0]))}
              previewId={previewId}
              onPreview={setPreviewId}
            />
          </MapContainer>
          {preview && (
            <div className="hood-picker__preview">
              {card(preview, "row")}
              <button type="button" className="text-button" onClick={() => setPreviewId(null)}>
                Show all of Manhattan
              </button>
            </div>
          )}
        </div>
      )}

      {featured && (
        <>
          <h2>Featured</h2>
          {card(featured, "featured")}
        </>
      )}
      <h2>{query ? "Results" : "All neighborhoods"}</h2>
      <div className="hood-picker__list">
        {rest.map((n) => card(n, "row"))}
        {results.length === 0 && <p className="explore-page__empty">No neighborhoods match "{query}".</p>}
      </div>
    </div>
  );
}
