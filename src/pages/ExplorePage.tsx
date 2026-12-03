import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useBusinesses, useNeighborhoodProgress, useSelectedNeighborhood } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { ExploreMap } from "../components/ExploreMap";
import { BusinessPreviewCard } from "../components/BusinessPreviewCard";
import { NeighborhoodPicker } from "../components/NeighborhoodPicker";
import { Portal } from "../components/Portal";
import {
  BagIcon,
  BookIcon,
  ChevronDownIcon,
  LocateIcon,
  MapPinIcon,
  SearchIcon,
  StarIcon,
  UtensilsIcon,
} from "../components/icons";
import type { CategoryGroup } from "../data/types";

const CATEGORIES: Array<{ label: "All" | CategoryGroup; Icon?: typeof BookIcon }> = [
  { label: "All" },
  { label: "Food & Drink", Icon: UtensilsIcon },
  { label: "Culture", Icon: BookIcon },
  { label: "Fashion", Icon: BagIcon },
];

export function ExplorePage() {
  const [category, setCategory] = useState<"All" | CategoryGroup>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [flyKey, setFlyKey] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollTimer = useRef<number | undefined>(undefined);
  const pointsBalance = useAppStore((s) => s.pointsBalance);
  const setSelectedNeighborhood = useAppStore((s) => s.setSelectedNeighborhood);
  const neighborhood = useSelectedNeighborhood();
  const { byNeighborhood } = useNeighborhoodProgress();
  const businesses = useBusinesses();

  const local = byNeighborhood[neighborhood.id] ?? { collected: 0, total: 0 };
  const q = query.trim().toLowerCase();

  // Search, chips and the carousel are scoped to the selected neighborhood.
  const filtered = useMemo(
    () =>
      businesses.filter(
        (b) =>
          b.neighborhoodId === neighborhood.id &&
          (category === "All" || b.categoryGroup === category) &&
          (!q || b.name.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)),
      ),
    [businesses, neighborhood.id, category, q],
  );
  // The map stays NYC-wide so zooming out shows the whole city — unless a search narrows it.
  const mapBusinesses = q ? filtered : businesses.filter((b) => category === "All" || b.categoryGroup === category);

  // Keep the selected card centered in the carousel.
  useEffect(() => {
    if (!selectedId) return;
    const card = carouselRef.current?.querySelector<HTMLElement>(`[data-id="${selectedId}"]`);
    const rail = carouselRef.current;
    if (card && rail) rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.clientWidth) / 2, behavior: "smooth" });
  }, [selectedId]);

  function handleCarouselScroll() {
    window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      const rail = carouselRef.current;
      if (!rail) return;
      const center = rail.scrollLeft + rail.clientWidth / 2;
      let closest: HTMLElement | null = null;
      for (const card of rail.querySelectorAll<HTMLElement>("[data-id]")) {
        const mid = card.offsetLeft + card.clientWidth / 2;
        if (!closest || Math.abs(mid - center) < Math.abs(closest.offsetLeft + closest.clientWidth / 2 - center)) {
          closest = card;
        }
      }
      const id = closest?.dataset.id;
      // Only follow swipes once the user has started browsing (or after the first card).
      if (id && (selectedId || rail.scrollLeft > 20)) setSelectedId(id);
    }, 140);
  }

  function selectFromMap(id: string) {
    const business = businesses.find((b) => b.id === id);
    if (business && business.neighborhoodId !== neighborhood.id) {
      // Tapping a pin in another neighborhood moves you there without flying the map.
      setSelectedNeighborhood(business.neighborhoodId);
      setCategory("All");
      setQuery("");
    }
    setSelectedId(id);
  }

  function switchNeighborhood(id: string) {
    setSelectedNeighborhood(id);
    setSelectedId(null);
    setQuery("");
    setShowPicker(false);
    setFlyKey((k) => k + 1);
    carouselRef.current?.scrollTo({ left: 0 });
  }

  return (
    <div className="explore">
      <ExploreMap
        businesses={mapBusinesses}
        neighborhood={neighborhood}
        selectedId={selectedId}
        onSelect={selectFromMap}
        onSelectNeighborhood={switchNeighborhood}
        flyKey={flyKey}
      />

      <div className="explore__top">
        <div className="explore__bar">
          <button type="button" className="explore__hood" onClick={() => setShowPicker(true)}>
            <span className="explore__hood-eyebrow">
              <MapPinIcon /> {neighborhood.borough}
            </span>
            <span className="explore__hood-name">
              {neighborhood.name}
              <ChevronDownIcon />
            </span>
          </button>
          <Link to="/app/collection?tab=rewards" className="explore__points" aria-label={`${pointsBalance} points`}>
            <StarIcon />
            {pointsBalance.toLocaleString()}
          </Link>
        </div>

        <div className="explore__search">
          <SearchIcon />
          <input
            type="search"
            placeholder={`Search ${neighborhood.name}`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedId(null);
            }}
            aria-label="Search businesses"
          />
        </div>

        <div className="explore__chips">
          {CATEGORIES.map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              className={label === category ? "chip chip--floating chip--active" : "chip chip--floating"}
              onClick={() => {
                setCategory(label);
                setSelectedId(null);
              }}
            >
              {Icon && <Icon />}
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="explore__bottom">
        <div className="explore__bottom-row">
          <div className="explore__progress">
            <span className="explore__progress-ring" style={{ "--pct": `${local.total ? (local.collected / local.total) * 100 : 0}%` } as CSSProperties}>
              <span>{local.collected}</span>
            </span>
            <span>
              <strong>
                {local.collected} of {local.total} collected
              </strong>
              <small>{local.collected === 0 ? "Check in anywhere to start" : `in ${neighborhood.name}`}</small>
            </span>
          </div>
          <button
            type="button"
            className="explore__recenter"
            aria-label={`Recenter on ${neighborhood.name}`}
            onClick={() => {
              setSelectedId(null);
              setFlyKey((k) => k + 1);
            }}
          >
            <LocateIcon />
          </button>
        </div>

        <div className="explore__carousel" ref={carouselRef} onScroll={handleCarouselScroll}>
          {filtered.map((business) => (
            <BusinessPreviewCard key={business.id} business={business} selected={business.id === selectedId} />
          ))}
          {filtered.length === 0 && (
            <div className="place-card place-card--empty">
              <strong>No matches in {neighborhood.name}</strong>
              <span>Try another search or category.</span>
            </div>
          )}
        </div>
      </div>

      {showPicker && (
        <Portal>
          <div className="sheet__overlay" role="dialog" aria-modal="true" onClick={() => setShowPicker(false)}>
            <div className="sheet" onClick={(e) => e.stopPropagation()}>
              <span className="sheet__grabber" aria-hidden="true" />
              <div className="sheet__header">
                <h2 className="sheet__title">Switch neighborhood</h2>
                <button type="button" className="text-button" onClick={() => setShowPicker(false)}>
                  Done
                </button>
              </div>
              <NeighborhoodPicker
                currentId={neighborhood.id}
                showProgress
                showMap={false}
                onSelect={switchNeighborhood}
              />
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
