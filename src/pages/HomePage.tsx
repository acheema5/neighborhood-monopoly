import { useNavigate } from "react-router-dom";
import { ChevronRightIcon, CompassIcon, StorefrontIcon } from "../components/icons";
import { neighborhoods } from "../data/neighborhoods";
import { businesses } from "../data/businesses";
import { StorefrontArt } from "../components/StorefrontArt";

const STREET = ["veselka", "a1-records", "coffee-project", "east-village-books", "venieros"];

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="home-page home-page--landing">
      <div className="home-page__street" aria-hidden="true">
        {businesses
          .filter((b) => STREET.includes(b.id))
          .map((b) => (
            <StorefrontArt key={b.id} business={b} className="home-page__storefront" hideSign />
          ))}
      </div>
      <div className="home-page__card">
        <span className="home-page__kicker">Local discovery · New York City</span>
        <h1>
          Neighborhood
          <br />
          Monopoly
        </h1>
        <p>Discover local businesses across New York City, collect them as properties, and earn rewards.</p>

        <div className="home-page__options">
          <button type="button" className="home-page__option home-page__option--primary" onClick={() => navigate("/resident")}>
            <span className="home-page__option-icon">
              <CompassIcon />
            </span>
            <span className="home-page__option-body">
              <strong>I'm a resident</strong>
              <span>Explore {neighborhoods.length} Manhattan neighborhoods and collect properties</span>
            </span>
            <ChevronRightIcon className="home-page__option-arrow" />
          </button>

          <button type="button" className="home-page__option" onClick={() => navigate("/merchant")}>
            <span className="home-page__option-icon">
              <StorefrontIcon />
            </span>
            <span className="home-page__option-body">
              <strong>I'm a merchant</strong>
              <span>Manage your listing, offers, and redemptions</span>
            </span>
            <ChevronRightIcon className="home-page__option-arrow" />
          </button>
        </div>
      </div>
    </div>
  );
}
