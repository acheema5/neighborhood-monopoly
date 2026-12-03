import { useNavigate } from "react-router-dom";
import { useBusinesses, useSelectedNeighborhood } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { CheckIcon, ChevronRightIcon, MapPinIcon } from "./icons";
import { Portal } from "./Portal";
import { BusinessLogo } from "./BusinessLogo";

/** "Where are you?" — quick check-in from the tab bar, listing spots in the current neighborhood. */
export function CheckInSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const neighborhood = useSelectedNeighborhood();
  const isCollected = useAppStore((s) => s.isCollected);
  const places = useBusinesses()
    .filter((b) => b.neighborhoodId === neighborhood.id)
    .sort((a, b) => Number(isCollected(a.id)) - Number(isCollected(b.id)));

  function choose(id: string) {
    onClose();
    navigate(`/app/business/${id}?checkin=1`);
  }

  return (
    <Portal>
      <div className="sheet__overlay" role="dialog" aria-modal="true" aria-label="Check in" onClick={onClose}>
        <div className="sheet" onClick={(e) => e.stopPropagation()}>
          <span className="sheet__grabber" aria-hidden="true" />
          <div className="sheet__header">
            <div>
              <h2 className="sheet__title">Where are you?</h2>
              <p className="sheet__subtitle">
                <MapPinIcon /> Spots in {neighborhood.name}
              </p>
            </div>
            <button type="button" className="text-button" onClick={onClose}>
              Close
            </button>
          </div>
          <ul className="checkin-list">
            {places.map((b) => {
              const collected = isCollected(b.id);
              return (
                <li key={b.id}>
                  <button type="button" className="checkin-list__row" onClick={() => choose(b.id)} disabled={collected}>
                    <BusinessLogo business={b} className="checkin-list__art" />
                    <span className="checkin-list__text">
                      <strong>{b.name}</strong>
                      <small>{b.category} · {b.address.split(",")[0]}</small>
                    </span>
                    {collected ? (
                      <span className="checkin-list__done">
                        <CheckIcon /> Collected
                      </span>
                    ) : (
                      <span className="checkin-list__pts">
                        +{b.checkInTask.points + b.unlockPointsBonus}
                        <ChevronRightIcon />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Portal>
  );
}
