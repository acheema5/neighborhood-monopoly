import { BusinessLogo } from "../components/BusinessLogo";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { badges } from "../data/badges";
import { getNeighborhood } from "../data/neighborhoods";
import type { Badge } from "../data/types";
import { BonusActivities } from "../components/BonusActivities";
import { UnlockModal } from "../components/UnlockModal";
import { RedeemConfirmModal } from "../components/RedeemConfirmModal";
import { VisitConfirmModal } from "../components/VisitConfirmModal";
import { BusinessImage } from "../components/BusinessImage";
import { toast } from "../components/toast";
import {
  ArrowLeftIcon,
  CameraIcon,
  CheckIcon,
  DirectionsIcon,
  ListIcon,
  MapPinIcon,
  ShareIcon,
  StarIcon,
  TagIcon,
} from "../components/icons";

export function BusinessDetailPage() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const business = useBusiness(businessId);

  const isCollected = useAppStore((s) => (business ? s.isCollected(business.id) : false));
  const canRedeem = useAppStore((s) => (business ? s.canRedeem(business.id) : false));
  const isRedeemed = useAppStore((s) =>
    business ? s.redeemedRewardBusinessIds.includes(business.id) : false,
  );
  const isPendingRedemption = useAppStore((s) =>
    business ? s.pendingRedemptionBusinessIds.includes(business.id) : false,
  );
  const pointsBalance = useAppStore((s) => s.pointsBalance);
  const reward = useAppStore((s) => (business ? s.getEffectiveReward(business.id) : undefined));
  const checkInBusiness = useAppStore((s) => s.checkInBusiness);
  const logDiscoveryView = useAppStore((s) => s.logDiscoveryView);
  const merchantReward = useAppStore((s) =>
    business ? !!s.rewardOverrides[business.id] || s.registeredBusinesses.some((r) => r.id === business.id) : false,
  );
  const checkInPhoto = useAppStore((s) => (business ? s.checkInPhotos[business.id] : undefined));
  const visitedAt = useAppStore((s) =>
    business ? s.visitLog.find((v) => v.businessId === business.id)?.timestamp : undefined,
  );

  // The tab bar's quick check-in links here with ?checkin=1 to open the camera step straight away.
  const [showCheckInConfirm, setShowCheckInConfirm] = useState(() => searchParams.get("checkin") === "1" && !isCollected);
  const [unlockedBadges, setUnlockedBadges] = useState<Badge[] | null>(null);
  const [showRedeem, setShowRedeem] = useState(false);

  useEffect(() => {
    if (business) logDiscoveryView(business.id);
  }, [business, logDiscoveryView]);

  useEffect(() => {
    if (searchParams.has("checkin")) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  if (!business) {
    return (
      <div className="detail__missing">
        <h1>Place not found</h1>
        <p>This listing may have moved.</p>
        <Link to="/app" className="text-button">
          Back to Explore
        </Link>
      </div>
    );
  }

  const hood = getNeighborhood(business.neighborhoodId);

  function handleConfirmCheckIn(photo?: string) {
    const before = useAppStore.getState().earnedBadgeIds;
    checkInBusiness(business!.id, photo);
    const after = useAppStore.getState().earnedBadgeIds;
    setShowCheckInConfirm(false);
    navigator.vibrate?.(40);
    setUnlockedBadges(badges.filter((b) => after.includes(b.id) && !before.includes(b.id)));
  }

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: business!.name, text: `${business!.name} on Neighborhood Monopoly`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
    } catch {
      // Share sheet dismissed or clipboard unavailable — still confirm below.
    }
    toast("Link copied");
  }

  const totalCheckInPoints = business.checkInTask.points + business.unlockPointsBonus;
  const rewardEnabled = reward && reward.enabled !== false;
  const pointsShort = reward && !reward.instant ? Math.max(reward.pointsCost - pointsBalance, 0) : 0;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business.name}, ${business.address}`)}`;
  const canRedeemNow = isCollected && rewardEnabled && !isRedeemed && !isPendingRedemption && canRedeem;

  return (
    <div className="detail">
      <div className="detail__hero">
        <BusinessImage business={business} className="detail__art" />
        <div className="detail__hero-bar">
          <button type="button" className="detail__round" onClick={() => navigate(-1)} aria-label="Back">
            <ArrowLeftIcon />
          </button>
          <button type="button" className="detail__round" onClick={handleShare} aria-label="Share">
            <ShareIcon />
          </button>
        </div>
        {isCollected && (
          <span className="business-detail__collected-badge">
            <CheckIcon /> Collected
          </span>
        )}
      </div>

      <div className="detail__sheet">
        <BusinessLogo business={business} className="detail__logo" />
        <span className="detail__eyebrow">
          {business.category} · {hood.name}
        </span>
        <h1 className="detail__title">{business.name}</h1>
        <p className="detail__address">
          <MapPinIcon /> {business.address.replace(/, New York, NY( \d+)?$/, "")}
        </p>

        <div className="detail__actions">
          <a href={directionsUrl} target="_blank" rel="noreferrer" className="detail__action">
            <DirectionsIcon />
            Directions
          </a>
          <button type="button" className="detail__action" onClick={handleShare}>
            <ShareIcon />
            Share
          </button>
          <a href="#catalog" className="detail__action">
            <ListIcon />
            {business.catalogLabel.replace(/^Sample (\w)/, (_, c: string) => c.toUpperCase())}
          </a>
        </div>

        <p className="detail__description">{business.description}</p>

        {!isCollected ? (
          <div className="checkin-module">
            <p className="checkin-module__title">Collect this property</p>
            <ul className="perk-chips">
              <li>
                <StarIcon /> +{totalCheckInPoints} pts
              </li>
              <li>
                <CheckIcon /> {business.badgeTitle} badge
              </li>
              {rewardEnabled && (
                <li>
                  <TagIcon /> {reward!.instant ? "Instant reward" : "Points reward"}
                </li>
              )}
            </ul>
          </div>
        ) : checkInPhoto ? (
          <div className="visit-photo">
            <img src={checkInPhoto} alt={`Your photo at ${business.name}`} />
            <div className="visit-photo__caption">
              <span className="visit-photo__badge">
                <CheckIcon /> Your check-in
              </span>
              <span>
                {visitedAt ? new Date(visitedAt).toLocaleDateString([], { month: "short", day: "numeric" }) : ""} · +
                {totalCheckInPoints} pts earned
              </span>
            </div>
          </div>
        ) : (
          <div className="checkin-module checkin-module--done">
            <CheckIcon />
            <span>In your collection · +{totalCheckInPoints} pts earned</span>
          </div>
        )}

        {rewardEnabled && (
          <div className={`reward-preview-card${isCollected ? "" : " reward-preview-card--locked"}`}>
            <div className="reward-preview-card__row">
              <div>
                <span className="reward-preview-card__eyebrow">
                  {reward!.instant ? "Reward · unlocked on collection" : "Reward · redeem with points"}
                  {!merchantReward && <span className="example-tag">Sample</span>}
                </span>
                <strong>{reward!.title}</strong>
              </div>
              <span className="reward-preview-card__cost">
                {reward!.instant ? "Free" : `${reward!.pointsCost} pts`}
              </span>
            </div>
            <p className="reward-preview-card__hint">
              {!isCollected
                ? "Check in to unlock this reward."
                : isRedeemed
                  ? "Redeemed — thanks for shopping local."
                  : isPendingRedemption
                    ? "Waiting for the shop to confirm your request."
                    : pointsShort > 0
                      ? `${pointsShort} more pts to redeem.`
                      : "Ready to redeem at the counter."}
            </p>
          </div>
        )}

        {business.bonusTasks.length > 0 && (
          <>
            <h2>Bonus points · optional</h2>
            <BonusActivities business={business} />
          </>
        )}

        <h2 id="catalog">{business.catalogLabel}</h2>
        <ul className="business-detail__catalog">
          {business.catalog.map((item) => (
            <li key={item.id}>
              <span>{item.name}</span>
              <span>${item.priceUSD.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="detail__cta-bar">
        {!isCollected ? (
          <button type="button" className="detail__cta" onClick={() => setShowCheckInConfirm(true)}>
            <CameraIcon /> Check in with a photo
            <span className="detail__cta-pts">+{totalCheckInPoints}</span>
          </button>
        ) : canRedeemNow ? (
          <button type="button" className="detail__cta" onClick={() => setShowRedeem(true)}>
            <TagIcon /> Redeem reward
          </button>
        ) : (
          <button type="button" className="detail__cta detail__cta--quiet" onClick={() => navigate("/app/collection")}>
            <CheckIcon /> Collected · view collection
          </button>
        )}
      </div>

      {showCheckInConfirm && (
        <VisitConfirmModal
          business={business}
          onCancel={() => setShowCheckInConfirm(false)}
          onConfirm={handleConfirmCheckIn}
        />
      )}

      {unlockedBadges && (
        <UnlockModal
          business={business}
          newBadges={unlockedBadges}
          onViewCollection={() => navigate("/app/collection")}
          onExploreMore={() => {
            setUnlockedBadges(null);
            navigate("/app");
          }}
        />
      )}

      {showRedeem && (
        <RedeemConfirmModal business={business} onClose={() => setShowRedeem(false)} />
      )}
    </div>
  );
}
