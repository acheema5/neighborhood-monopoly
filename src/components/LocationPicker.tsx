import { useEffect, useState } from "react";
import { MapContainer, Marker, useMap, useMapEvents } from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { BaseTiles } from "./mapTiles";

interface LatLng {
  lat: number;
  lng: number;
}

interface LocationPickerProps {
  value: LatLng;
  onChange: (value: LatLng) => void;
  /** Re-centers the map when it changes (e.g. a different neighborhood was chosen). */
  focus: LatLng & { zoom: number };
  address: string;
  neighborhoodName: string;
}

const PIN = divIcon({
  html: '<span class="location-pin"><span></span></span>',
  className: "business-marker-icon",
  iconSize: [34, 44],
  iconAnchor: [17, 42],
});

function Recenter({ target, zoom }: { target: LatLng; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([target.lat, target.lng], zoom, { duration: 0.6 });
  }, [map, target.lat, target.lng, zoom]);
  return null;
}

function ClickToPlace({ onChange }: { onChange: (v: LatLng) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

type LookupState = "idle" | "searching" | "found" | "not-found";

/** Tap or drag to place the shop; "Find address" does a single lightweight OpenStreetMap lookup. */
export function LocationPicker({ value, onChange, focus, address, neighborhoodName }: LocationPickerProps) {
  const [lookup, setLookup] = useState<LookupState>("idle");
  const [found, setFound] = useState<LatLng | null>(null);

  async function findAddress() {
    if (!address.trim()) return;
    setLookup("searching");
    try {
      const q = encodeURIComponent(`${address}, ${neighborhoodName}, Manhattan, New York`);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=${q}`);
      const [hit] = (await res.json()) as Array<{ lat: string; lon: string }>;
      if (!hit) throw new Error("not found");
      const point = { lat: Number(hit.lat), lng: Number(hit.lon) };
      onChange(point);
      setFound(point);
      setLookup("found");
    } catch {
      setLookup("not-found");
    }
  }

  return (
    <div className="field">
      <span className="field__label">Where residents will find you</span>
      <div className="location-picker">
        <MapContainer center={[focus.lat, focus.lng]} zoom={focus.zoom} zoomControl={false} className="location-picker__map">
          <BaseTiles />
          <Recenter target={focus} zoom={focus.zoom} />
          {found && <Recenter target={found} zoom={17} />}
          <ClickToPlace onChange={onChange} />
          <Marker
            position={[value.lat, value.lng]}
            icon={PIN}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const p = e.target.getLatLng();
                onChange({ lat: p.lat, lng: p.lng });
              },
            }}
          />
        </MapContainer>
        <button type="button" className="location-picker__find" onClick={findAddress} disabled={!address.trim() || lookup === "searching"}>
          {lookup === "searching" ? "Finding…" : "Find my address"}
        </button>
      </div>
      <span className={`field__help${lookup === "not-found" ? " field__help--warn" : ""}`}>
        {lookup === "found"
          ? "Found it. Drag the pin if it's not quite on your door."
          : lookup === "not-found"
            ? "Couldn't find that address. Tap the map or drag the pin to your shop instead."
            : "Tap the map or drag the pin to your entrance, or use Find my address."}
      </span>
    </div>
  );
}
