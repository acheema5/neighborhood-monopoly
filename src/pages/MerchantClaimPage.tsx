import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useBusinesses } from "../hooks/useBusinesses";
import { getNeighborhood } from "../data/neighborhoods";
import { ArrowLeftIcon, SearchIcon } from "../components/icons";
import { BusinessLogo } from "../components/BusinessLogo";

export function MerchantClaimPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const neighborhood = getNeighborhood(params.get("neighborhood") ?? undefined);
  const allBusinesses = useBusinesses();
  const businesses = useMemo(
    () => allBusinesses.filter((b) => b.neighborhoodId === neighborhood.id),
    [allBusinesses, neighborhood.id],
  );
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter(
      (b) => b.name.toLowerCase().includes(q) || b.address.toLowerCase().includes(q),
    );
  }, [businesses, query]);

  return (
    <div className="merchant-page">
      <Link to="/merchant" className="merchant-dashboard__switch">
        <ArrowLeftIcon /> {neighborhood.name} · Change neighborhood
      </Link>

      <h1>Claim your business</h1>
      <p>
        {businesses.length} businesses in {neighborhood.name}. Search by name or address to claim your listing.
      </p>

      <div className="explore-page__search-wrap">
        <SearchIcon />
        <input
          type="search"
          className="explore-page__search"
          placeholder="Search by name or address"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <ul className="merchant-picker-list">
        {results.length === 0 && <li className="merchant-page__empty">No matching businesses found.</li>}
        {results.map((business) => (
          <li key={business.id}>
            <div className="merchant-picker-row">
              <BusinessLogo business={business} className="merchant-picker-row__image" />
              <div className="merchant-picker-row__body">
                <span className="business-card__category">{business.category}</span>
                <strong>{business.name}</strong>
                <span className="merchant-picker-row__address">{business.address}</span>
              </div>
              <button type="button" onClick={() => navigate(`/merchant/${business.id}`)}>
                Claim this listing
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
