import { useState } from "react";
import { CheckIcon, StarIcon, TagIcon } from "./icons";
import { POINTS_PER_CHECK_IN, POINT_OPTIONS, REWARD_TEMPLATES, rewardTitle } from "./rewardDraft";
import type { RewardDraft, RewardTemplate } from "./rewardDraft";

interface RewardBuilderProps {
  draft: RewardDraft;
  onChange: (draft: RewardDraft) => void;
  /** Item suggestions, e.g. the business's menu. */
  items: string[];
  businessName: string;
}

/** Guided offer creation: pick a template, tweak it, choose instant vs. points, and see it as residents will. */
export function RewardBuilder({ draft, onChange, items, businessName }: RewardBuilderProps) {
  const [touchedType, setTouchedType] = useState(false);
  const set = (patch: Partial<RewardDraft>) => onChange({ ...draft, ...patch });
  const needsItem = draft.template === "first-visit" || draft.template === "free-item" || draft.template === "loyalty";
  const title = rewardTitle(draft);
  const checkIns = Math.ceil(draft.cost / POINTS_PER_CHECK_IN);

  function pickTemplate(t: RewardTemplate) {
    // Templates suggest a sensible type until the merchant chooses one themselves.
    onChange({ ...draft, template: t.id, ...(touchedType ? {} : { instant: t.instant, cost: t.cost }) });
  }

  return (
    <div className="reward-builder">
      <div className="reward-builder__templates" role="radiogroup" aria-label="Reward type">
        {REWARD_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={draft.template === t.id}
            className={`reward-template${draft.template === t.id ? " reward-template--active" : ""}`}
            onClick={() => pickTemplate(t)}
          >
            <strong>{t.label}</strong>
            <span>{t.hint}</span>
            {draft.template === t.id && <CheckIcon className="reward-template__check" />}
          </button>
        ))}
      </div>

      <div className="reward-builder__fields">
        {needsItem && (
          <label className="field">
            <span className="field__label">Which item?</span>
            <input type="text" value={draft.item} onChange={(e) => set({ item: e.target.value })} placeholder="e.g. drip coffee" />
            {items.length > 0 && (
              <span className="choice-row">
                {items.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`choice${draft.item === item ? " choice--active" : ""}`}
                    onClick={() => set({ item })}
                  >
                    {item}
                  </button>
                ))}
              </span>
            )}
          </label>
        )}
        {draft.template === "percent" && (
          <div className="field">
            <span className="field__label">How much off?</span>
            <span className="choice-row">
              {[5, 10, 15, 20].map((n) => (
                <button key={n} type="button" className={`choice${draft.percent === n ? " choice--active" : ""}`} onClick={() => set({ percent: n })}>
                  {n}%
                </button>
              ))}
            </span>
          </div>
        )}
        {draft.template === "dollar" && (
          <div className="field">
            <span className="field__label">Discount and minimum spend</span>
            <span className="choice-row">
              {[3, 5, 10].map((n) => (
                <button key={n} type="button" className={`choice${draft.dollars === n ? " choice--active" : ""}`} onClick={() => set({ dollars: n })}>
                  ${n} off
                </button>
              ))}
              <span className="choice-row__divider" />
              {[15, 25, 40].map((n) => (
                <button key={n} type="button" className={`choice${draft.minimum === n ? " choice--active" : ""}`} onClick={() => set({ minimum: n })}>
                  ${n}+
                </button>
              ))}
            </span>
          </div>
        )}
        {draft.template === "custom" && (
          <label className="field">
            <span className="field__label">Your offer</span>
            <input
              type="text"
              maxLength={48}
              value={draft.custom}
              onChange={(e) => set({ custom: e.target.value })}
              placeholder="e.g. Free cookie with any coffee"
            />
          </label>
        )}
      </div>

      <div className="field">
        <span className="field__label">How do customers unlock it?</span>
        <div className="unlock-options">
          <button
            type="button"
            className={`unlock-option${draft.instant ? " unlock-option--active" : ""}`}
            onClick={() => {
              setTouchedType(true);
              set({ instant: true });
            }}
          >
            <strong>Instant</strong>
            <span>Unlocks the moment someone checks in at your shop. Best for welcoming first-timers.</span>
          </button>
          <button
            type="button"
            className={`unlock-option${!draft.instant ? " unlock-option--active" : ""}`}
            onClick={() => {
              setTouchedType(true);
              set({ instant: false });
            }}
          >
            <strong>With points</strong>
            <span>Customers spend points they earn checking in around the neighborhood. Best for bringing regulars back.</span>
          </button>
        </div>
        {!draft.instant && (
          <>
            <span className="choice-row">
              {POINT_OPTIONS.map((n) => (
                <button key={n} type="button" className={`choice${draft.cost === n ? " choice--active" : ""}`} onClick={() => set({ cost: n })}>
                  {n} pts
                </button>
              ))}
            </span>
            <span className="field__help">
              Each new place a resident checks in at earns them {POINTS_PER_CHECK_IN} points, so it takes {checkIns}{" "}
              {checkIns === 1 ? "check-in" : "check-ins"} to unlock.
            </span>
          </>
        )}
      </div>

      <div className="reward-builder__preview">
        <span className="field__label">What residents see</span>
        <div className="reward-preview-card">
          <div className="reward-preview-card__row">
            <div>
              <span className="reward-preview-card__eyebrow">
                {draft.instant ? "Reward · unlocked on collection" : "Reward · redeem with points"}
              </span>
              <strong>{title || "Your offer"}</strong>
            </div>
            <span className="reward-preview-card__cost">{draft.instant ? "Free" : `${draft.cost} pts`}</span>
          </div>
          <p className="reward-preview-card__hint">Check in at {businessName || "your shop"} to unlock this reward.</p>
        </div>
        <span className="reward-builder__chips">
          <span>
            <TagIcon /> {title || "Your offer"}
          </span>
          <span>
            <StarIcon /> +250 pts per check-in
          </span>
        </span>
      </div>
    </div>
  );
}
