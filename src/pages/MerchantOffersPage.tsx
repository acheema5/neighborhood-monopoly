import { useState } from "react";
import { useParams } from "react-router-dom";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { RewardBuilder } from "../components/RewardBuilder";
import { draftFromReward, rewardFromDraft } from "../components/rewardDraft";
import { toast } from "../components/toast";

export function MerchantOffersPage() {
  const { businessId } = useParams();
  const business = useBusiness(businessId);
  const updateReward = useAppStore((s) => s.updateReward);
  const setRewardEnabled = useAppStore((s) => s.setRewardEnabled);
  const hasOwnReward = useAppStore((s) => (businessId ? !!s.rewardOverrides[businessId] : false));
  const [draft, setDraft] = useState(() =>
    // Seed rewards are placeholders, so start a fresh template instead of editing them.
    draftFromReward(hasOwnReward ? business?.reward : undefined, business?.catalog[0]?.name ?? ""),
  );

  if (!business) return null;

  const live = business.reward.enabled !== false && !!business.reward.title;

  function save() {
    const reward = rewardFromDraft(draft);
    if (!reward) return;
    updateReward(business!.id, reward);
    toast("Offer saved · live for residents");
  }

  return (
    <div className="m-page">
      <header className="m-page__header">
        <div>
          <h1>Offers</h1>
          <p className="m-lede">The reward residents unlock at {business.name}.</p>
        </div>
      </header>

      {business.reward.title && (
        <section className="m-card m-offer-status">
          <div>
            <span className="m-card__sub">Current offer</span>
            <strong>{business.reward.title}</strong>
            <span className={`m-pill${live ? " m-pill--live" : ""}`}>{live ? (hasOwnReward ? "Active" : "Sample placeholder") : "Paused"}</span>
          </div>
          <button
            type="button"
            className={live ? "toggle toggle--on" : "toggle"}
            role="switch"
            aria-checked={live}
            aria-label="Offer enabled"
            onClick={() => setRewardEnabled(business.id, !live)}
          >
            <span className="toggle__thumb" />
          </button>
        </section>
      )}

      <section className="m-card">
        <h2 className="m-card__title">{hasOwnReward ? "Edit your offer" : "Create your offer"}</h2>
        <RewardBuilder draft={draft} onChange={setDraft} items={business.catalog.map((i) => i.name)} businessName={business.name} />
        <div className="m-flow__actions">
          <button type="button" className="m-button m-button--primary" disabled={!rewardFromDraft(draft)} onClick={save}>
            Save offer
          </button>
        </div>
      </section>
    </div>
  );
}
