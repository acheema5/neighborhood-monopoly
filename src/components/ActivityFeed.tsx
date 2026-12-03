import type { ActivityEntry } from "../data/types";
import { timeAgo } from "../data/levels";
import { useAppStore } from "../store/useAppStore";
import { CameraIcon, CheckIcon, CompassIcon, StarIcon, TagIcon } from "./icons";

const LABELS: Record<ActivityEntry["type"], { text: (d?: string) => string; Icon: typeof CheckIcon }> = {
  discovered: { text: () => "A resident discovered your listing", Icon: CompassIcon },
  checked_in: { text: () => "Resident checked in with a photo", Icon: CameraIcon },
  bonus: { text: (d) => `Bonus activity: ${d ?? "completed"}`, Icon: StarIcon },
  redeem_requested: { text: (d) => `Reward requested: ${d ?? ""}`, Icon: TagIcon },
  redeem_confirmed: { text: (d) => `Reward redeemed: ${d ?? ""}`, Icon: CheckIcon },
};

export function ActivityFeed({ businessId, limit = 8 }: { businessId: string; limit?: number }) {
  const activityLog = useAppStore((s) => s.activityLog);
  const photo = useAppStore((s) => s.checkInPhotos[businessId]);
  const entries = activityLog
    .filter((a) => a.businessId === businessId)
    .slice(-limit)
    .reverse();

  if (entries.length === 0) {
    return (
      <p className="m-empty">
        No activity yet. Open your storefront as a resident and check in. It'll show up here right away.
      </p>
    );
  }

  return (
    <ul className="m-feed">
      {entries.map((entry) => {
        const { text, Icon } = LABELS[entry.type];
        return (
          <li key={`${entry.type}-${entry.timestamp}`} className={`m-feed__item m-feed__item--${entry.type}`}>
            {entry.type === "checked_in" && photo ? (
              <img src={photo} alt="Resident's check-in photo" className="m-feed__photo" />
            ) : (
              <span className="m-feed__icon">
                <Icon />
              </span>
            )}
            <span className="m-feed__text">{text(entry.detail)}</span>
            <time className="m-feed__time">{timeAgo(entry.timestamp)}</time>
          </li>
        );
      })}
    </ul>
  );
}
