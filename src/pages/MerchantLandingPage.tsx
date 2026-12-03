import { Link } from "react-router-dom";
import { neighborhoods } from "../data/neighborhoods";
import { useBusinesses } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { BusinessImage } from "../components/BusinessImage";
import { BusinessLogo } from "../components/BusinessLogo";
import {
  ChartIcon,
  CheckIcon,
  ChevronRightIcon,
  MapPinIcon,
  SearchIcon,
  StorefrontIcon,
  TagIcon,
} from "../components/icons";

const BENEFITS = [
  {
    Icon: MapPinIcon,
    title: "Get discovered",
    body: "Your shop appears on the map and in search the moment a resident explores your neighborhood.",
  },
  {
    Icon: TagIcon,
    title: "Turn visits into regulars",
    body: "Offer a reward for checking in. Residents earn points around the neighborhood and spend them at your counter.",
  },
  {
    Icon: ChartIcon,
    title: "See what's working",
    body: "Follow discoveries, check-ins and redemptions as they happen, and confirm rewards with a code.",
  },
];

const STEPS = [
  { title: "List your shop", body: "Name, category, address and a photo. About two minutes." },
  { title: "Create a reward", body: "Pick a template like a first-visit treat or 10% off, or write your own." },
  { title: "Welcome neighbors", body: "Residents check in with a photo; you confirm rewards from your dashboard." },
];

export function MerchantLandingPage() {
  const businesses = useBusinesses();
  const merchantBusinessIds = useAppStore((s) => s.merchantBusinessIds);
  const myBusiness = businesses.find((b) => b.id === merchantBusinessIds[0]);
  const showcase = businesses.find((b) => b.id === "la-cabra") ?? businesses[0];

  return (
    <div className="m-landing">
      <section className="m-landing__hero">
        <div className="m-landing__hero-copy">
          <span className="m-kicker">For independent shops in Manhattan</span>
          <h1>Bring your neighbors through the door.</h1>
          <p>
            Residents explore Manhattan block by block, collecting local shops with a quick check-in. List yours and
            reward the people who walk in.
          </p>
          <div className="m-landing__ctas">
            <Link to="/merchant/register" className="m-button m-button--primary">
              Register my business
            </Link>
            <Link to="/merchant/claim" className="m-button m-button--ghost">
              Claim an existing listing
            </Link>
          </div>
          <ul className="m-landing__facts">
            <li>
              <strong>{neighborhoods.length}</strong> Manhattan neighborhoods
            </li>
            <li>
              <strong>{businesses.length}</strong> local businesses listed
            </li>
            <li>
              <strong>3 steps</strong> to go live
            </li>
          </ul>
        </div>

        <div className="m-landing__showcase" aria-hidden="true">
          <div className="m-showcase__card">
            <BusinessImage business={showcase} className="m-showcase__image" />
            <div className="m-showcase__body">
              <BusinessLogo business={showcase} className="m-showcase__logo" />
              <div>
                <strong>{showcase.name}</strong>
                <span>{showcase.category} · East Village</span>
              </div>
            </div>
          </div>
          <span className="m-showcase__toast m-showcase__toast--one">
            <CheckIcon /> New check-in with a photo
          </span>
          <span className="m-showcase__toast m-showcase__toast--two">
            <TagIcon /> Reward redeemed · NM-KALU
          </span>
        </div>
      </section>

      <section className="m-landing__section">
        <h2 className="m-section-title">Why shops join</h2>
        <div className="m-benefits">
          {BENEFITS.map(({ Icon, title, body }) => (
            <div key={title} className="m-benefit">
              <span className="m-benefit__icon">
                <Icon />
              </span>
              <strong>{title}</strong>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="m-landing__section">
        <h2 className="m-section-title">How it works</h2>
        <ol className="m-steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="m-steps__number">{i + 1}</span>
              <div>
                <strong>{step.title}</strong>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="m-landing__section">
        <h2 className="m-section-title">Get started</h2>
        <div className="m-entry-grid">
          <Link to="/merchant/register" className="m-entry m-entry--primary">
            <span className="m-entry__icon">
              <StorefrontIcon />
            </span>
            <strong>Register my business</strong>
            <span>New to Neighborhood Monopoly? Create your listing and first reward.</span>
            <ChevronRightIcon className="m-entry__chevron" />
          </Link>
          <Link to="/merchant/claim" className="m-entry">
            <span className="m-entry__icon">
              <SearchIcon />
            </span>
            <strong>Claim an existing listing</strong>
            <span>Your shop may already be on the map. Find it and take it over.</span>
            <ChevronRightIcon className="m-entry__chevron" />
          </Link>
          <Link to="/merchant/dashboard" className="m-entry">
            <span className="m-entry__icon">
              <ChartIcon />
            </span>
            <strong>Go to my dashboard</strong>
            <span>{myBusiness ? `Continue managing ${myBusiness.name}.` : "Already set up? Pick up where you left off."}</span>
            <ChevronRightIcon className="m-entry__chevron" />
          </Link>
        </div>
      </section>
    </div>
  );
}
