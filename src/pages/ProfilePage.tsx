import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBusinesses, useNeighborhoodProgress, useSelectedNeighborhood } from "../hooks/useBusinesses";
import { neighborhoods } from "../data/neighborhoods";
import { playerSeed } from "../data/player";
import { useAppStore } from "../store/useAppStore";
import { ProgressBar } from "../components/ProgressBar";
import { ConfirmModal } from "../components/ConfirmModal";
import { toast } from "../components/toast";
import { levelFor, timeAgo } from "../data/levels";
import { ChevronRightIcon, StorefrontIcon, CheckIcon, StarIcon } from "../components/icons";
import { BusinessLogo } from "../components/BusinessLogo";

export function ProfilePage() {
  const navigate = useNavigate();
  const collectedBusinessIds = useAppStore((s) => s.collectedBusinessIds);
  const pointsBalance = useAppStore((s) => s.pointsBalance);
  const earnedBadgeIds = useAppStore((s) => s.earnedBadgeIds);
  const visitLog = useAppStore((s) => s.visitLog);
  const checkInPhotos = useAppStore((s) => s.checkInPhotos);
  const redeemedRewardBusinessIds = useAppStore((s) => s.redeemedRewardBusinessIds);
  const pilotFeedback = useAppStore((s) => s.pilotFeedback);
  const setPilotFeedback = useAppStore((s) => s.setPilotFeedback);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const getEffectiveReward = useAppStore((s) => s.getEffectiveReward);
  const businesses = useBusinesses();
  const neighborhood = useSelectedNeighborhood();
  const setSelectedNeighborhood = useAppStore((s) => s.setSelectedNeighborhood);
  const { byNeighborhood, nyc } = useNeighborhoodProgress();
  // Neighborhoods with progress, plus the current one, most complete first.
  const myNeighborhoods = neighborhoods
    .filter((n) => n.id === neighborhood.id || (byNeighborhood[n.id]?.collected ?? 0) > 0)
    .sort((a, b) => (byNeighborhood[b.id]?.collected ?? 0) - (byNeighborhood[a.id]?.collected ?? 0));

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const recentVisits = [...visitLog]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 4)
    .map((v) => ({ visit: v, business: businesses.find((b) => b.id === v.businessId) }))
    .filter((r): r is { visit: (typeof visitLog)[number]; business: (typeof businesses)[number] } => !!r.business);
  const level = levelFor(collectedBusinessIds.length);
  const hoodsVisited = neighborhoods.filter((n) => (byNeighborhood[n.id]?.collected ?? 0) > 0).length;

  function answerFeedback(answer: Parameters<typeof setPilotFeedback>[0]) {
    setPilotFeedback(answer);
    toast("Thanks for the feedback");
  }

  return (
    <div className="profile-page">
      <div className="member-card">
        <div className="member-card__top">
          <span className="member-card__avatar">{playerSeed.name.charAt(0)}</span>
          <div>
            <h1 className="member-card__name">{playerSeed.name}</h1>
            <span className="member-card__level">
              <StarIcon /> Level {level.number} · {level.title}
            </span>
          </div>
        </div>
        <div className="member-card__progress">
          <span style={{ width: `${Math.max(level.progress * 100, 4)}%` }} />
        </div>
        <p className="member-card__next">
          {level.next
            ? `${level.next.min - collectedBusinessIds.length} more ${level.next.min - collectedBusinessIds.length === 1 ? "property" : "properties"} to ${level.next.title}`
            : "Top level reached"}
          {" · "}
          {hoodsVisited} of {neighborhoods.length} neighborhoods
        </p>
        <div className="member-card__stats">
          <div>
            <strong>{collectedBusinessIds.length}</strong>
            <span>Properties</span>
          </div>
          <div>
            <strong>{pointsBalance.toLocaleString()}</strong>
            <span>Points</span>
          </div>
          <div>
            <strong>{earnedBadgeIds.length}</strong>
            <span>Badges</span>
          </div>
        </div>
      </div>

      <h2>My NYC</h2>
      <p>
        {nyc.collected} / {nyc.total} properties collected across {neighborhoods.length} neighborhoods
      </p>
      <ProgressBar value={nyc.collected} max={nyc.total} />

      <ul className="hood-progress-list">
        {myNeighborhoods.map((n) => {
          const p = byNeighborhood[n.id] ?? { collected: 0, total: 0 };
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedNeighborhood(n.id);
                  navigate("/app");
                }}
              >
                <span className="hood-progress-list__name">
                  {n.name}
                  {n.id === neighborhood.id && <span className="hood-card__tag hood-card__tag--current">Current</span>}
                </span>
                <span className="hood-progress-list__count">
                  {p.collected} / {p.total}
                </span>
                <ProgressBar value={p.collected} max={p.total} />
              </button>
            </li>
          );
        })}
      </ul>

      <ul className="settings-list">
        <li>
          <button type="button" onClick={() => navigate("/app/collection")}>
            <span>Collection history</span>
            <ChevronRightIcon />
          </button>
        </li>
        <li>
          <button type="button" onClick={() => navigate("/app/collection?tab=rewards")}>
            <span>My rewards</span>
            <ChevronRightIcon />
          </button>
        </li>
      </ul>

      <h2>Recent activity</h2>
      {recentVisits.length === 0 ? (
        <p className="profile-page__empty">No check-ins yet — collect a property to get started.</p>
      ) : (
        <ul className="activity-list">
          {recentVisits.map(({ visit, business }) => (
            <li key={`${business.id}-${visit.timestamp}`} className="activity-list__item">
              {checkInPhotos[business.id] ? (
                <img src={checkInPhotos[business.id]} alt="" className="activity-list__art activity-list__photo" />
              ) : (
                <BusinessLogo business={business} className="activity-list__art" />
              )}
              <span className="activity-list__text">
                <strong>{business.name}</strong>
                <small>
                  Collected · +{business.checkInTask.points + business.unlockPointsBonus} pts
                </small>
              </span>
              <span className="activity-list__time">{timeAgo(visit.timestamp)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2>Reward history</h2>
      {redeemedRewardBusinessIds.length === 0 ? (
        <p className="profile-page__empty">No rewards redeemed yet.</p>
      ) : (
        <ul className="activity-list">
          {redeemedRewardBusinessIds.map((id) => {
            const business = businesses.find((b) => b.id === id);
            if (!business) return null;
            return (
              <li key={id} className="activity-list__item">
                <span className="activity-list__icon">
                  <CheckIcon />
                </span>
                <span>
                  Redeemed {getEffectiveReward(id)?.title ?? business.reward.title} at {business.name}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <h2>Pilot feedback</h2>
      <div className="pilot-feedback">
        <div className="pilot-feedback__row">
          <span>Did this app help you discover a place you hadn't visited before?</span>
          <div className="pilot-feedback__buttons">
            <button
              type="button"
              className={pilotFeedback.discoveredNewPlace === true ? "pilot-feedback__btn pilot-feedback__btn--active" : "pilot-feedback__btn"}
              onClick={() => answerFeedback({ discoveredNewPlace: true })}
            >
              Yes
            </button>
            <button
              type="button"
              className={pilotFeedback.discoveredNewPlace === false ? "pilot-feedback__btn pilot-feedback__btn--active" : "pilot-feedback__btn"}
              onClick={() => answerFeedback({ discoveredNewPlace: false })}
            >
              No
            </button>
          </div>
        </div>
        <div className="pilot-feedback__row">
          <span>Would you use this to explore your neighborhood again?</span>
          <div className="pilot-feedback__buttons">
            <button
              type="button"
              className={pilotFeedback.wouldExploreAgain === true ? "pilot-feedback__btn pilot-feedback__btn--active" : "pilot-feedback__btn"}
              onClick={() => answerFeedback({ wouldExploreAgain: true })}
            >
              Yes
            </button>
            <button
              type="button"
              className={pilotFeedback.wouldExploreAgain === false ? "pilot-feedback__btn pilot-feedback__btn--active" : "pilot-feedback__btn"}
              onClick={() => answerFeedback({ wouldExploreAgain: false })}
            >
              No
            </button>
          </div>
        </div>
      </div>

      <h2>For business owners</h2>
      <ul className="settings-list">
        <li>
          <button type="button" onClick={() => navigate("/merchant")}>
            <span>
              <StorefrontIcon /> I am a merchant
            </span>
            <ChevronRightIcon />
          </button>
        </li>
      </ul>

      <h2>Settings</h2>
      <ul className="settings-list">
        <li>
          <button type="button" onClick={() => setShowResetConfirm(true)}>
            <span>Reset progress</span>
            <ChevronRightIcon />
          </button>
        </li>
      </ul>

      {showResetConfirm && (
        <ConfirmModal
          title="Reset your progress?"
          body={`Clears every check-in, point, badge, redemption and merchant edit, and starts over in the East Village.`}
          confirmLabel="Reset progress"
          onConfirm={() => {
            resetDemo();
            setShowResetConfirm(false);
          }}
          onCancel={() => setShowResetConfirm(false)}
        />
      )}
    </div>
  );
}
