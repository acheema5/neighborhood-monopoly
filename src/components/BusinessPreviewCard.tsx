import { Link } from "react-router-dom";
import type { Business } from "../data/types";
import { useAppStore } from "../store/useAppStore";
import { BusinessImage } from "./BusinessImage";
import { CheckIcon, StarIcon, TagIcon } from "./icons";
import { BusinessLogo } from "./BusinessLogo";

/** A place card in the Explore carousel. */
export function BusinessPreviewCard({ business, selected }: { business: Business; selected?: boolean }) {
  const isCollected = useAppStore((s) => s.isCollected(business.id));
  const reward = useAppStore((s) => s.getEffectiveReward(business.id));
  const points = business.checkInTask.points + business.unlockPointsBonus;

  return (
    <Link
      to={`/app/business/${business.id}`}
      data-id={business.id}
      className={`place-card${selected ? " place-card--selected" : ""}${isCollected ? " place-card--collected" : ""}`}
    >
      <span className="place-card__art-wrap">
        <BusinessImage business={business} hideSign className="place-card__art" />
        <BusinessLogo business={business} className="place-card__logo" />
        {isCollected && (
          <span className="place-card__stamp" aria-label="Collected">
            <CheckIcon />
          </span>
        )}
      </span>
      <span className="place-card__body">
        <span className="place-card__category">{business.category}</span>
        <strong className="place-card__name">{business.name}</strong>
        {reward && reward.enabled !== false && (
          <span className="place-card__reward">
            <TagIcon /> {reward.title}
          </span>
        )}
        <span className="place-card__footer">
          {isCollected ? (
            <span className="place-card__collected">
              <CheckIcon /> In your collection
            </span>
          ) : (
            <span className="place-card__points">
              <StarIcon /> +{points} pts
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}
