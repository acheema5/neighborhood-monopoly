import { useParams } from "react-router-dom";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { MerchantBackLink } from "../components/MerchantBackLink";
import { timeAgo } from "../data/levels";

export function MerchantReportsPage() {
  const { businessId } = useParams();
  const business = useBusiness(businessId);
  const isCollected = useAppStore((s) => (business ? s.isCollected(business.id) : false));
  const isPending = useAppStore((s) =>
    business ? s.pendingRedemptionBusinessIds.includes(business.id) : false,
  );
  const isRedeemed = useAppStore((s) =>
    business ? s.redeemedRewardBusinessIds.includes(business.id) : false,
  );
  const visitLog = useAppStore((s) => s.visitLog);
  const photo = useAppStore((s) => (business ? s.checkInPhotos[business.id] : undefined));
  const visits = business ? visitLog.filter((v) => v.businessId === business.id) : [];
  const visitCount = visits.length;

  if (!business) {
    return <p>Business not found.</p>;
  }

  return (
    <div className="merchant-page">
      <MerchantBackLink businessId={business.id} businessName={business.name} />

      <h1>Reports</h1>

      <ul className="settings-list settings-list--readonly">
        <li>
          <span>Check-ins</span>
          <strong>{visitCount}</strong>
        </li>
        <li>
          <span>Property collected</span>
          <strong>{isCollected ? "Yes" : "Not yet"}</strong>
        </li>
        <li>
          <span>Reward redemptions</span>
          <strong>{isRedeemed ? "1 confirmed" : isPending ? "1 pending" : "0"}</strong>
        </li>
      </ul>

      <h2>Recent activity</h2>
      {visits.length === 0 ? (
        <p className="merchant-page__empty">No resident check-ins yet. They'll show up here the moment they happen.</p>
      ) : (
        <ul className="settings-list settings-list--readonly">
          {[...visits].reverse().map((v) => (
            <li key={v.timestamp}>
              <span className="merchant-activity">
                {photo && <img src={photo} alt="Resident's check-in photo" className="merchant-activity__photo" />}
                Resident checked in with a photo
              </span>
              <strong>{timeAgo(v.timestamp)}</strong>
            </li>
          ))}
          {isRedeemed && (
            <li>
              <span>Reward redeemed at the counter</span>
              <strong>Confirmed</strong>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
