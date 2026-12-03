import { Link } from "react-router-dom";
import type { Business } from "../data/types";
import { useAppStore } from "../store/useAppStore";
import { BusinessImage } from "./BusinessImage";
import { CheckIcon } from "./icons";
import { BusinessLogo } from "./BusinessLogo";

export function BusinessCard({ business, index }: { business: Business; index?: number }) {
  const isCollected = useAppStore((s) => s.isCollected(business.id));

  return (
    <Link
      to={`/app/business/${business.id}`}
      className={`collectible-card${isCollected ? " collectible-card--collected" : ""}`}
    >
      <div className="collectible-card__image-wrap">
        <BusinessImage business={business} hideSign className="collectible-card__image" />
        {isCollected && (
          <span className="collectible-card__stamp" aria-label="Collected">
            <CheckIcon />
          </span>
        )}
        {typeof index === "number" && (
          <span className="collectible-card__index">{String(index + 1).padStart(2, "0")}</span>
        )}
      </div>
      <div className="collectible-card__body">
        <div className="collectible-card__title-row">
          <BusinessLogo business={business} className="collectible-card__logo" />
          <div>
            <span className="collectible-card__category">{business.category}</span>
            <h3 className="collectible-card__name">{business.name}</h3>
          </div>
        </div>
        {isCollected ? (
          <span className="status-pill status-pill--collected">Collected</span>
        ) : (
          <span className="collectible-card__pts">+{business.checkInTask.points + business.unlockPointsBonus} pts</span>
        )}
      </div>
    </Link>
  );
}
