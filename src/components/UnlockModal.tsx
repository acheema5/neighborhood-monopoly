import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { Badge, Business } from "../data/types";
import { getNeighborhood } from "../data/neighborhoods";
import { useNeighborhoodProgress } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { CATEGORY_ICON_BY_RAW_CATEGORY, CheckIcon, MapPinIcon, StarIcon, TagIcon } from "./icons";
import { Portal } from "./Portal";

interface UnlockModalProps {
  business: Business;
  newBadges: Badge[];
  onViewCollection: () => void;
  onExploreMore: () => void;
}

/** Counts up from 0 to `target` over ~`duration` ms. */
function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

const CONFETTI_COLORS = ["#2f6b4f", "#d39b2a", "#b85a35", "#34557d", "#7cc49c", "#c98f82"];
// Deterministic spread so every celebration looks the same (and renders purely).
const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 9) * 45,
  drift: ((i * 53) % 120) - 60,
  spin: ((i * 71) % 540) + 180,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  round: i % 3 === 0,
}));

export function UnlockModal({ business, newBadges, onViewCollection, onExploreMore }: UnlockModalProps) {
  const totalPoints = business.checkInTask.points + business.unlockPointsBonus;
  const shownPoints = useCountUp(totalPoints);
  const pointsBalance = useAppStore((s) => s.pointsBalance);
  const { byNeighborhood } = useNeighborhoodProgress();
  const hood = getNeighborhood(business.neighborhoodId);
  const local = byNeighborhood[hood.id] ?? { collected: 0, total: 0 };
  const reward = useAppStore((s) => s.getEffectiveReward(business.id));
  const CategoryIcon = CATEGORY_ICON_BY_RAW_CATEGORY[business.category] ?? StarIcon;

  const rewardEnabled = reward && reward.enabled !== false;
  const pointsShort = reward && !reward.instant ? Math.max(reward.pointsCost - pointsBalance, 0) : 0;

  return (
    <Portal>
      <div className="unlock-modal__overlay" role="dialog" aria-modal="true">
        <div className="confetti" aria-hidden="true">
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className={c.round ? "confetti__piece confetti__piece--round" : "confetti__piece"}
              style={
                {
                  left: `${c.left}%`,
                  background: c.color,
                  animationDelay: `${c.delay}ms`,
                  "--drift": `${c.drift}px`,
                  "--spin": `${c.spin}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="unlock-modal">
          <span className="unlock-modal__check">
            <CheckIcon />
          </span>
          <p className="unlock-modal__eyebrow">{local.collected} of {local.total} in {hood.name}</p>
          <h2 className="unlock-modal__name">{business.name}</h2>
          <p className="unlock-modal__reward">+{shownPoints} pts</p>

          <ul className="unlock-modal__perks">
            {newBadges.map((badge, i) => (
              <li key={badge.id} style={{ animationDelay: `${450 + i * 120}ms` }}>
                <span className="unlock-modal__perk-icon">
                  {badge.type === "milestone" ? <StarIcon /> : badge.neighborhoodId ? <MapPinIcon /> : <CategoryIcon />}
                </span>
                <span>
                  <strong>{badge.title}</strong>
                  <small>{badge.type === "milestone" ? "Milestone badge" : badge.neighborhoodId ? "Neighborhood badge" : "Badge earned"}</small>
                </span>
              </li>
            ))}
            {rewardEnabled && (
              <li style={{ animationDelay: `${450 + newBadges.length * 120}ms` }}>
                <span className="unlock-modal__perk-icon">
                  <TagIcon />
                </span>
                <span>
                  <strong>{reward!.title}</strong>
                  <small>
                    {reward!.instant
                      ? "Reward unlocked · ready to redeem"
                      : pointsShort > 0
                        ? `Reward · ${pointsShort} more pts to redeem`
                        : `Reward · ready to redeem for ${reward!.pointsCost} pts`}
                  </small>
                </span>
              </li>
            )}
          </ul>

          <div className="unlock-modal__actions">
            <button type="button" onClick={onViewCollection}>
              View my collection
            </button>
            <button type="button" onClick={onExploreMore}>
              Keep exploring
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
