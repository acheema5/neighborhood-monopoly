import { useEffect } from "react";
import { TileLayer, useMap } from "react-leaflet";

// Esri Light Gray Canvas (no API key): a quiet basemap so the app's pins carry the color.
const BASE_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const LABELS_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
const ATTRIBUTION = "&copy; Esri, HERE, Garmin &middot; &copy; OpenStreetMap";

/** Basemap + street labels. The canvas tops out at z16, so deeper zooms upscale it. */
export function BaseTiles() {
  const map = useMap();
  useEffect(() => {
    map.attributionControl?.setPrefix(false);
  }, [map]);
  return (
    <>
      <TileLayer url={BASE_URL} attribution={ATTRIBUTION} maxNativeZoom={16} maxZoom={19} className="basemap-tiles" />
      <TileLayer url={LABELS_URL} maxNativeZoom={16} maxZoom={19} />
    </>
  );
}
