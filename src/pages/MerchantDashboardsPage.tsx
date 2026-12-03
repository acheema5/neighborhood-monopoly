import { Link, Navigate } from "react-router-dom";
import { getNeighborhood } from "../data/neighborhoods";
import { useBusinesses } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { BusinessLogo } from "../components/BusinessLogo";
import { ArrowLeftIcon, ChevronRightIcon, SearchIcon, StorefrontIcon } from "../components/icons";

/** "Access my dashboard": with no login, the businesses this browser registered or claimed. */
export function MerchantDashboardsPage() {
  const merchantBusinessIds = useAppStore((s) => s.merchantBusinessIds);
  const businesses = useBusinesses();
  const mine = merchantBusinessIds
    .map((id) => businesses.find((b) => b.id === id))
    .filter((b): b is (typeof businesses)[number] => !!b);

  if (mine.length === 1) return <Navigate to={`/merchant/${mine[0].id}`} replace />;

  return (
    <div className="m-flow">
      <div className="m-flow__top">
        <Link to="/merchant" className="m-back">
          <ArrowLeftIcon /> Merchant home
        </Link>
      </div>
      <section className="m-card m-flow__card">
        {mine.length === 0 ? (
          <>
            <h1>No businesses yet</h1>
            <p className="m-lede">
              Your dashboards appear here once you register a new business or claim an existing listing on this device.
            </p>
            <div className="m-entry-grid m-entry-grid--two">
              <Link to="/merchant/register" className="m-entry m-entry--primary">
                <span className="m-entry__icon">
                  <StorefrontIcon />
                </span>
                <strong>Register my business</strong>
                <span>Create a new listing and first reward.</span>
              </Link>
              <Link to="/merchant/claim" className="m-entry">
                <span className="m-entry__icon">
                  <SearchIcon />
                </span>
                <strong>Claim an existing listing</strong>
                <span>Find your shop among the businesses already on the map.</span>
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1>Your businesses</h1>
            <p className="m-lede">Pick a business to manage.</p>
            <ul className="m-results">
              {mine.map((b) => (
                <li key={b.id}>
                  <Link to={`/merchant/${b.id}`} className="m-result">
                    <BusinessLogo business={b} className="m-result__logo" />
                    <span className="m-result__body">
                      <strong>{b.name}</strong>
                      <small>
                        {b.category} · {getNeighborhood(b.neighborhoodId).name}
                      </small>
                    </span>
                    <span className="m-result__action m-result__action--mine">
                      Open <ChevronRightIcon />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/merchant/register" className="text-button">
              + Add another business
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
