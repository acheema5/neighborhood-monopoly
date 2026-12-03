import { useState } from "react";
import type { Business } from "../data/types";
import { redemptionCode } from "../data/redemptionCode";
import { useAppStore } from "../store/useAppStore";
import { toast } from "./toast";
import { CheckIcon, TicketIcon } from "./icons";

const clean = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^NM/, "");

/** A pending reward request: the merchant types the code from the customer's phone to confirm it. */
export function RedemptionConfirm({ business }: { business: Business }) {
  const confirmRedemption = useAppStore((s) => s.confirmRedemption);
  const reward = useAppStore((s) => s.getEffectiveReward(business.id));
  const [code, setCode] = useState("");
  const expected = redemptionCode(business.id);
  const matches = clean(code).length >= 4 && clean(code) === clean(expected);
  const wrong = clean(code).length >= 4 && !matches;

  return (
    <div className="m-redeem">
      <span className="m-redeem__icon">
        <TicketIcon />
      </span>
      <div className="m-redeem__body">
        <strong>{reward?.title ?? business.reward.title}</strong>
        <span>A resident is at your counter. Ask to see the code on their phone.</span>
        <div className="m-redeem__row">
          <input
            className={`m-redeem__input${matches ? " m-redeem__input--match" : ""}${wrong ? " m-redeem__input--wrong" : ""}`}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="NM-XXXX"
            aria-label="Redemption code"
            maxLength={8}
          />
          <button
            type="button"
            className="m-button m-button--primary"
            disabled={!matches}
            onClick={() => {
              confirmRedemption(business.id);
              toast("Redemption confirmed");
            }}
          >
            {matches && <CheckIcon />} Confirm
          </button>
        </div>
        <span className={`m-redeem__status${wrong ? " m-redeem__status--wrong" : ""}`}>
          {matches ? "Code matches. Hand over the reward and confirm." : wrong ? "That code doesn't match this request." : `Expected format: NM-XXXX`}
        </span>
      </div>
    </div>
  );
}
