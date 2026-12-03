import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { getNeighborhood } from "../data/neighborhoods";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { ActivityFeed } from "../components/ActivityFeed";
import { BusinessImage } from "../components/BusinessImage";
import { BusinessLogo } from "../components/BusinessLogo";
import { RedemptionConfirm } from "../components/RedemptionConfirm";
import { CheckIcon, ChevronRightIcon, TagIcon } from "../components/icons";

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export function MerchantOverviewPage() {
  const { businessId } = useParams();
  const [params, setParams] = useSearchParams();
  const { viewStorefront } = useOutletContext<{ viewStorefront: () => void }>();
  const business = useBusiness(businessId);

  const activityLog = useAppStore((s) => s.activityLog);
  const visitLog = useAppStore((s) => s.visitLog);
  const isPending = useAppStore((s) => (business ? s.pendingRedemptionBusinessIds.includes(business.id) : false));
  const redeemed = useAppStore((s) => (business ? s.redeemedRewardBusinessIds.includes(business.id) : false));
  const hasPhoto = useAppStore((s) => (business ? !!s.businessPhotos[business.id] : false));
  const hasOwnReward = useAppStore((s) => (business ? !!s.rewardOverrides[business.id] : false));
  const profileDone = useAppStore((s) =>
    business ? !!s.profileOverrides[business.id] || s.registeredBusinesses.some((r) => r.id === business.id) : false,
  );
  const checklistState = useAppStore((s) => (business ? s.merchantChecklist[business.id] : undefined));
  const dismissChecklist = useAppStore((s) => s.dismissChecklist);
  const setRewardEnabled = useAppStore((s) => s.setRewardEnabled);

  if (!business) return null;

  const mine = activityLog.filter((a) => a.businessId === business.id);
  const stats = [
    { label: "Discoveries", value: mine.filter((a) => a.type === "discovered").length, hint: "Residents who opened your listing" },
    { label: "Check-ins", value: visitLog.filter((v) => v.businessId === business.id).length, hint: "Verified with a storefront photo" },
    { label: "Rewards redeemed", value: redeemed ? 1 : 0, hint: "Confirmed at your counter" },
    { label: "Pending", value: isPending ? 1 : 0, hint: "Waiting for your confirmation" },
  ];

  const reward = business.reward;
  const rewardLive = reward.enabled !== false && !!reward.title;

  const checklist = [
    { label: "Complete your business profile", done: profileDone, to: "profile" },
    { label: "Add a storefront photo", done: hasPhoto, to: "profile" },
    { label: "Create your first reward", done: hasOwnReward && rewardLive, to: "offers" },
    { label: "Preview your storefront", done: !!checklistState?.previewed, action: viewStorefront },
  ];
  const completed = checklist.filter((c) => c.done).length;
  const welcome = params.get("welcome");

  return (
    <div className="m-dashboard">
      {welcome && (
        <div className="m-welcome" role="status">
          <span className="m-welcome__icon">
            <CheckIcon />
          </span>
          <div>
            <strong>{welcome === "claimed" ? "Your listing is claimed." : `You're live in ${getNeighborhood(business.neighborhoodId).name}!`}</strong>
            <span>Residents exploring the map can now discover {business.name}, check in and earn your reward.</span>
          </div>
          <button type="button" className="m-welcome__close" aria-label="Dismiss" onClick={() => setParams({}, { replace: true })}>
            ×
          </button>
        </div>
      )}

      <header className="m-dashboard__header">
        <div className="m-dashboard__identity">
          <BusinessLogo business={business} className="m-dashboard__logo" />
          <div>
            <span className="m-kicker m-kicker--dark">{greeting()}</span>
            <h1>{business.name}</h1>
            <span className="m-live">
              <span className="redeem-pass__dot" /> Live on Neighborhood Monopoly
            </span>
          </div>
        </div>
        <button type="button" className="m-button m-button--secondary" onClick={viewStorefront}>
          View my storefront
        </button>
      </header>

      {!checklistState?.dismissed && (
        <section className="m-card m-checklist">
          <div className="m-card__head">
            <div>
              <h2 className="m-card__title">Get set up</h2>
              <span className="m-card__sub">
                {completed} of {checklist.length} done
                {completed === checklist.length && ". You're all set!"}
              </span>
            </div>
            <button type="button" className="m-icon-button" aria-label="Dismiss checklist" onClick={() => dismissChecklist(business.id)}>
              ×
            </button>
          </div>
          <div className="m-progress">
            <span style={{ width: `${(completed / checklist.length) * 100}%` }} />
          </div>
          <ul className="m-checklist__list">
            {checklist.map((item) => {
              const content = (
                <>
                  <span className={`m-check${item.done ? " m-check--done" : ""}`}>{item.done && <CheckIcon />}</span>
                  <span className="m-checklist__label">{item.label}</span>
                  {!item.done && <ChevronRightIcon className="m-checklist__chevron" />}
                </>
              );
              return (
                <li key={item.label}>
                  {item.done ? (
                    <span className="m-checklist__row m-checklist__row--done">{content}</span>
                  ) : item.action ? (
                    <button type="button" className="m-checklist__row" onClick={item.action}>
                      {content}
                    </button>
                  ) : (
                    <Link to={`/merchant/${business.id}/${item.to}`} className="m-checklist__row">
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {isPending && (
        <section className="m-card m-card--attention">
          <div className="m-card__head">
            <h2 className="m-card__title">Redemption waiting</h2>
            <span className="m-pill m-pill--attention">Action needed</span>
          </div>
          <RedemptionConfirm business={business} />
        </section>
      )}

      <section>
        <div className="m-section-head">
          <h2 className="m-section-title">Customer engagement</h2>
          <span className="m-pill" title="Counts come from residents using this prototype on this device. They are not verified customer visits.">
            Prototype data
          </span>
        </div>
        <div className="m-stats">
          {stats.map((s) => (
            <div key={s.label} className="m-stat">
              <span className="m-stat__label">{s.label}</span>
              <strong className="m-stat__value">{s.value}</strong>
              <span className="m-stat__hint">{s.hint}</span>
            </div>
          ))}
        </div>
        <p className="m-footnote">
          Counts come from residents using this prototype on this device. They aren't verified customer visits.
        </p>
      </section>

      <div className="m-dashboard__grid">
        <section className="m-card">
          <div className="m-card__head">
            <h2 className="m-card__title">Your offer</h2>
            {rewardLive && hasOwnReward && <span className="m-pill m-pill--live">Active</span>}
            {rewardLive && !hasOwnReward && <span className="m-pill">Sample</span>}
          </div>
          {rewardLive ? (
            <>
              <div className="reward-preview-card">
                <div className="reward-preview-card__row">
                  <div>
                    <span className="reward-preview-card__eyebrow">
                      {reward.instant ? "Reward · unlocked on collection" : "Reward · redeem with points"}
                    </span>
                    <strong>{reward.title}</strong>
                  </div>
                  <span className="reward-preview-card__cost">{reward.instant ? "Free" : `${reward.pointsCost} pts`}</span>
                </div>
              </div>
              {!hasOwnReward && (
                <p className="m-footnote">This is a placeholder we added. Replace it with an offer you'll honor.</p>
              )}
              <div className="m-card__actions">
                <Link to={`/merchant/${business.id}/offers`} className="m-button m-button--secondary">
                  {hasOwnReward ? "Edit offer" : "Create my reward"}
                </Link>
                <button type="button" className="m-button m-button--quiet" onClick={() => setRewardEnabled(business.id, false)}>
                  Pause
                </button>
              </div>
            </>
          ) : (
            <div className="m-empty-offer">
              <span className="m-benefit__icon">
                <TagIcon />
              </span>
              <p>
                {reward.title
                  ? "Your offer is paused. Residents won't see it until you turn it back on."
                  : "No reward yet. Shops with a reward give residents a reason to pick them."}
              </p>
              {reward.title ? (
                <button type="button" className="m-button m-button--primary" onClick={() => setRewardEnabled(business.id, true)}>
                  Turn offer back on
                </button>
              ) : (
                <Link to={`/merchant/${business.id}/offers`} className="m-button m-button--primary">
                  Create your first reward
                </Link>
              )}
            </div>
          )}
        </section>

        <section className="m-card">
          <div className="m-card__head">
            <h2 className="m-card__title">Recent activity</h2>
            <Link to={`/merchant/${business.id}/reports`} className="text-button">
              See all
            </Link>
          </div>
          <ActivityFeed businessId={business.id} limit={6} />
        </section>
      </div>

      <section className="m-card m-storefront-card">
        <BusinessImage business={business} className="m-storefront-card__image" />
        <div>
          <h2 className="m-card__title">How residents see you</h2>
          <p className="m-footnote">
            {business.address.split(",")[0]} · {business.category}
          </p>
          <button type="button" className="m-button m-button--secondary" onClick={viewStorefront}>
            View my storefront
          </button>
        </div>
      </section>
    </div>
  );
}
