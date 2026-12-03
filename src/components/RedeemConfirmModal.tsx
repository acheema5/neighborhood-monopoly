import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import type { Business } from "../data/types";
import { redemptionCode } from "../data/redemptionCode";
import { useClock } from "./useClock";
import { Portal } from "./Portal";

interface RedeemConfirmModalProps {
  business: Business;
  onClose: () => void;
}

export function RedeemConfirmModal({ business, onClose }: RedeemConfirmModalProps) {
  const requestRedemption = useAppStore((s) => s.requestRedemption);
  const reward = useAppStore((s) => s.getEffectiveReward(business.id)) ?? business.reward;
  const [requested, setRequested] = useState(false);
  const time = useClock(true);

  function handleConfirm() {
    requestRedemption(business.id);
    setRequested(true);
  }

  return (
    <Portal>
      <div className="redeem-modal__overlay" role="dialog" aria-modal="true">
        <div className="redeem-modal">
          {!requested ? (
            <>
              <p className="redeem-modal__eyebrow">Redeem reward</p>
              <h2 className="redeem-modal__name">{reward.title}</h2>
              <p className="redeem-modal__business">{business.name}</p>
              <p className="redeem-modal__cost">
                {reward.instant ? "Free with collection" : `${reward.pointsCost} pts`}
              </p>
              <p className="redeem-modal__business">
                Show your phone at the counter. The shop confirms it in their merchant portal.
              </p>
              <div className="redeem-modal__actions">
                <button type="button" onClick={handleConfirm}>
                  Request redemption
                </button>
                <button type="button" onClick={onClose}>
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="redeem-modal__eyebrow">Show this at the counter</p>
              <div className="redeem-pass">
                <span className="redeem-pass__business">{business.name}</span>
                <strong className="redeem-pass__title">{reward.title}</strong>
                <span className="redeem-pass__code">{redemptionCode(business.id)}</span>
                <span className="redeem-pass__live">
                  <span className="redeem-pass__dot" /> Live · {time}
                </span>
              </div>
              <p className="redeem-modal__business">
                Your request is waiting for the shop to confirm it.
                {!reward.instant && ` ${reward.pointsCost} pts are deducted once it's confirmed.`}
              </p>
              <div className="redeem-modal__actions">
                <button type="button" onClick={onClose}>
                  Done
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Portal>
  );
}
