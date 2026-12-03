import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBusinesses } from "../hooks/useBusinesses";
import { getNeighborhood, neighborhoods } from "../data/neighborhoods";
import { useAppStore } from "../store/useAppStore";
import { ArrowLeftIcon, ChevronRightIcon, SearchIcon, StorefrontIcon } from "../components/icons";
import { BusinessLogo } from "../components/BusinessLogo";

const PREVIEW_LIMIT = 8;

export function MerchantClaimPage() {
  const [params, setParams] = useSearchParams();
  const businesses = useBusinesses();
  const merchantBusinessIds = useAppStore((s) => s.merchantBusinessIds);
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [hoodFilter, setHoodFilter] = useState(params.get("neighborhood") ?? "all");

  const q = query.trim().toLowerCase();
  const results = useMemo(
    () =>
      businesses
        .filter((b) => hoodFilter === "all" || b.neighborhoodId === hoodFilter)
        .filter(
          (b) =>
            !q ||
            b.name.toLowerCase().includes(q) ||
            b.address.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q),
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [businesses, hoodFilter, q],
  );
  const shown = q || hoodFilter !== "all" ? results : results.slice(0, PREVIEW_LIMIT);

  function updateQuery(value: string) {
    setQuery(value);
    setParams(
      (p) => {
        if (value) p.set("q", value);
        else p.delete("q");
        return p;
      },
      { replace: true },
    );
  }

  const registerLink = `/merchant/register?${new URLSearchParams({
    ...(query.trim() ? { name: query.trim() } : {}),
    ...(hoodFilter !== "all" ? { neighborhood: hoodFilter } : {}),
  })}`;

  return (
    <div className="m-flow">
      <div className="m-flow__top">
        <Link to="/merchant" className="m-back">
          <ArrowLeftIcon /> Merchant home
        </Link>
      </div>

      <section className="m-card m-flow__card">
        <h1>Find your business</h1>
        <p className="m-lede">
          We've already mapped {businesses.length} local businesses across {neighborhoods.length} neighborhoods. Search
          for yours to claim it.
        </p>

        <div className="m-search">
          <label className="m-search__input">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="Business name, street or category"
              aria-label="Search businesses"
              autoFocus
            />
          </label>
          <select value={hoodFilter} onChange={(e) => setHoodFilter(e.target.value)} aria-label="Neighborhood">
            <option value="all">All neighborhoods</option>
            {neighborhoods.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </div>

        {!q && hoodFilter === "all" && <p className="m-hint">A few listings to start. Type to search everywhere.</p>}

        <ul className="m-results">
          {shown.map((b) => {
            const mine = merchantBusinessIds.includes(b.id);
            return (
              <li key={b.id}>
                <Link to={mine ? `/merchant/${b.id}` : `/merchant/claim/${b.id}`} className="m-result">
                  <BusinessLogo business={b} className="m-result__logo" />
                  <span className="m-result__body">
                    <strong>{b.name}</strong>
                    <small>
                      {b.category} · {b.address.split(",")[0]} · {getNeighborhood(b.neighborhoodId).name}
                    </small>
                  </span>
                  <span className={`m-result__action${mine ? " m-result__action--mine" : ""}`}>
                    {mine ? "Open dashboard" : "Claim"}
                    <ChevronRightIcon />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {q && results.length === 0 && <p className="m-hint">No listings match “{query.trim()}”.</p>}

        <Link to={registerLink} className={`m-register-cta${q && results.length === 0 ? " m-register-cta--prominent" : ""}`}>
          <span className="m-entry__icon">
            <StorefrontIcon />
          </span>
          <span>
            <strong>{q ? `Don't see “${query.trim()}”?` : "Not on the map yet?"}</strong>
            <small>Register it as a new business. It takes about two minutes.</small>
          </span>
          <ChevronRightIcon />
        </Link>
      </section>
    </div>
  );
}
