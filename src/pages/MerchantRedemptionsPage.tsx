import { useParams } from "react-router-dom";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { RedemptionConfirm } from "../components/RedemptionConfirm";
import { redemptionCode } from "../data/redemptionCode";
import { timeAgo } from "../data/levels";

export function MerchantRedemptionsPage() {
  const { businessId } = useParams();
  const business = useBusiness(businessId);
  const isPending = useAppStore((s) => (business ? s.pendingRedemptionBusinessIds.includes(business.id) : false));
  const activityLog = useAppStore((s) => s.activityLog);
  const confirmed = activityLog.filter((a) => a.businessId === businessId && a.type === "redeem_confirmed").reverse();

  if (!business) return null;

  return (
    <div className="m-page">
      <header className="m-page__header">
        <div>
          <h1>Redemptions</h1>
          <p className="m-lede">When a resident shows you their pass, match the code and confirm.</p>
        </div>
      </header>

      <section className="m-card">
        <h2 className="m-card__title">Waiting for you</h2>
        {isPending ? <RedemptionConfirm business={business} /> : <p className="m-empty">No pending requests right now.</p>}
      </section>

      <section className="m-card">
        <h2 className="m-card__title">Confirmed</h2>
        {confirmed.length === 0 ? (
          <p className="m-empty">Confirmed redemptions will appear here.</p>
        ) : (
          <ul className="m-feed">
            {confirmed.map((a) => (
              <li key={a.timestamp} className="m-feed__item">
                <span className="merchant-page__code">{redemptionCode(business.id)}</span>
                <span className="m-feed__text">{a.detail}</span>
                <time className="m-feed__time">{timeAgo(a.timestamp)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
