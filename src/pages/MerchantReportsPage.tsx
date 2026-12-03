import { useParams } from "react-router-dom";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { ActivityFeed } from "../components/ActivityFeed";
import type { ActivityType } from "../data/types";

const ROWS: Array<{ type: ActivityType; label: string }> = [
  { type: "discovered", label: "Listing discoveries" },
  { type: "checked_in", label: "Photo check-ins" },
  { type: "bonus", label: "Bonus activities completed" },
  { type: "redeem_requested", label: "Rewards requested" },
  { type: "redeem_confirmed", label: "Rewards redeemed" },
];

export function MerchantReportsPage() {
  const { businessId } = useParams();
  const business = useBusiness(businessId);
  const activityLog = useAppStore((s) => s.activityLog);

  if (!business) return null;
  const mine = activityLog.filter((a) => a.businessId === business.id);

  return (
    <div className="m-page">
      <header className="m-page__header">
        <div>
          <h1>Reports</h1>
          <p className="m-lede">Every resident interaction with {business.name}, as it was recorded.</p>
        </div>
        <span className="m-pill">Prototype data</span>
      </header>

      <section className="m-card">
        <ul className="m-report">
          {ROWS.map((row) => (
            <li key={row.type}>
              <span>{row.label}</span>
              <strong>{mine.filter((a) => a.type === row.type).length}</strong>
            </li>
          ))}
        </ul>
        <p className="m-footnote">Recorded from residents using this prototype on this device. These aren't verified customer visits.</p>
      </section>

      <section className="m-card">
        <h2 className="m-card__title">Activity log</h2>
        <ActivityFeed businessId={business.id} limit={50} />
      </section>
    </div>
  );
}
