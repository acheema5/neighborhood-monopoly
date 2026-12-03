import { Navigate, NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { getNeighborhood } from "../data/neighborhoods";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { BusinessLogo } from "./BusinessLogo";
import { ChartIcon, CompassIcon, ListIcon, StorefrontIcon, TagIcon, TicketIcon, ArrowLeftIcon } from "./icons";

const NAV = [
  { to: "", label: "Dashboard", Icon: CompassIcon, end: true },
  { to: "profile", label: "Business profile", Icon: StorefrontIcon },
  { to: "menu", label: "Menu", Icon: ListIcon },
  { to: "offers", label: "Offers", Icon: TagIcon },
  { to: "redemptions", label: "Redemptions", Icon: TicketIcon },
  { to: "reports", label: "Reports", Icon: ChartIcon },
];

/** Shell for one business: sidebar on wide screens, scrollable pill nav on phones. */
export function MerchantBusinessLayout() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const business = useBusiness(businessId);
  const pending = useAppStore((s) => (businessId && s.pendingRedemptionBusinessIds.includes(businessId) ? 1 : 0));
  const markStorefrontPreviewed = useAppStore((s) => s.markStorefrontPreviewed);

  if (!business) return <Navigate to="/merchant/dashboard" replace />;

  function viewStorefront() {
    markStorefrontPreviewed(business!.id);
    navigate(`/app/business/${business!.id}`);
  }

  const links = NAV.map(({ to, label, Icon, end }) => (
    <NavLink
      key={label}
      to={to ? `/merchant/${business.id}/${to}` : `/merchant/${business.id}`}
      end={end}
      className={({ isActive }) => `m-nav__link${isActive ? " m-nav__link--active" : ""}`}
    >
      <Icon />
      <span>{label}</span>
      {to === "redemptions" && pending > 0 && <em className="m-nav__badge">{pending}</em>}
    </NavLink>
  ));

  return (
    <div className="m-business">
      <aside className="m-sidebar">
        <div className="m-sidebar__business">
          <BusinessLogo business={business} className="m-sidebar__logo" />
          <div>
            <strong>{business.name}</strong>
            <span>
              {business.category} · {getNeighborhood(business.neighborhoodId).name}
            </span>
          </div>
        </div>
        <nav className="m-nav" aria-label="Merchant">
          {links}
        </nav>
        <div className="m-sidebar__footer">
          <button type="button" className="m-button m-button--primary m-button--block" onClick={viewStorefront}>
            View my storefront
          </button>
          <NavLink to="/merchant/dashboard" className="m-sidebar__switch">
            <ArrowLeftIcon /> Switch business
          </NavLink>
        </div>
      </aside>
      <div className="m-business__main">
        <Outlet context={{ viewStorefront }} />
      </div>
    </div>
  );
}
