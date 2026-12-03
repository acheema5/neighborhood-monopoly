import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { BUSINESS_CATEGORIES } from "../data/businesses";
import { getNeighborhood } from "../data/neighborhoods";
import { useBusiness } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { BusinessImage } from "../components/BusinessImage";
import { BusinessLogo } from "../components/BusinessLogo";
import { MerchantStepper } from "../components/MerchantStepper";
import { PhotoField } from "../components/PhotoField";
import { RewardBuilder } from "../components/RewardBuilder";
import { draftFromReward, rewardFromDraft } from "../components/rewardDraft";
import { toast } from "../components/toast";
import { ArrowLeftIcon } from "../components/icons";

const STEPS = ["Confirm your listing", "First reward"];

export function MerchantClaimConfirmPage() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const business = useBusiness(businessId);
  const storedPhoto = useAppStore((s) => (businessId ? s.businessPhotos[businessId] : undefined));
  const updateBusinessProfile = useAppStore((s) => s.updateBusinessProfile);
  const updateReward = useAppStore((s) => s.updateReward);
  const setBusinessPhoto = useAppStore((s) => s.setBusinessPhoto);
  const addMerchantBusiness = useAppStore((s) => s.addMerchantBusiness);

  const [step, setStep] = useState(0);
  const [name, setName] = useState(business?.name ?? "");
  const [category, setCategory] = useState(business?.category ?? "");
  const [address, setAddress] = useState(business?.address ?? "");
  const [description, setDescription] = useState(business?.description ?? "");
  const [photo, setPhoto] = useState<string | null>(storedPhoto ?? null);
  const [draft, setDraft] = useState(() => draftFromReward(undefined, business?.catalog[0]?.name ?? ""));

  if (!business) return <Navigate to="/merchant/claim" replace />;

  const hood = getNeighborhood(business.neighborhoodId);
  const categories = BUSINESS_CATEGORIES.includes(business.category)
    ? BUSINESS_CATEGORIES
    : [business.category, ...BUSINESS_CATEGORIES];

  function finish(withReward: boolean) {
    updateBusinessProfile(business!.id, {
      name: name.trim() || business!.name,
      category,
      address: address.trim() || business!.address,
      description: description.trim(),
    });
    const reward = withReward ? rewardFromDraft(draft) : null;
    if (reward) updateReward(business!.id, reward);
    setBusinessPhoto(business!.id, photo);
    addMerchantBusiness(business!.id);
    toast(`You manage ${name.trim() || business!.name} now`);
    navigate(`/merchant/${business!.id}?welcome=claimed`);
  }

  return (
    <div className="m-flow">
      <div className="m-flow__top">
        {step === 0 ? (
          <Link to="/merchant/claim" className="m-back">
            <ArrowLeftIcon /> Back to search
          </Link>
        ) : (
          <button type="button" className="m-back" onClick={() => setStep(0)}>
            <ArrowLeftIcon /> Back
          </button>
        )}
        <MerchantStepper steps={STEPS} step={step} />
      </div>

      {step === 0 && (
        <section className="m-card m-flow__card">
          <div className="m-claim-header">
            <BusinessImage business={business} photo={photo} className="m-claim-header__image" />
            <BusinessLogo business={business} className="m-claim-header__logo" />
          </div>
          <h1>Is this your business?</h1>
          <p className="m-lede">
            {business.name} is listed in {hood.name}. Check the details residents see and fix anything that's off.
          </p>

          <div className="m-form">
            <label className="field">
              <span className="field__label">Business name</span>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="m-form__row">
              <label className="field">
                <span className="field__label">Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field__label">Neighborhood</span>
                <input type="text" value={hood.name} disabled />
              </label>
            </div>
            <label className="field">
              <span className="field__label">Street address</span>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">
                Short description <em>{description.length}/160</em>
              </span>
              <textarea rows={3} maxLength={160} value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <PhotoField value={photo} onChange={setPhoto} />
          </div>

          <div className="m-flow__actions">
            <button type="button" className="m-button m-button--primary" onClick={() => setStep(1)}>
              Yes, this is my business
            </button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="m-card m-flow__card">
          <h1>Set up your first reward</h1>
          <p className="m-lede">
            {business.reward.enabled !== false && business.reward.title
              ? `Residents currently see a sample reward ("${business.reward.title}"). Replace it with an offer you'll honor.`
              : "Give residents a reason to pick you. You can change it anytime."}
          </p>
          <RewardBuilder
            draft={draft}
            onChange={setDraft}
            items={business.catalog.map((i) => i.name)}
            businessName={name.trim() || business.name}
          />
          <div className="m-flow__actions">
            <button type="button" className="m-button m-button--quiet" onClick={() => finish(false)}>
              Skip for now
            </button>
            <button
              type="button"
              className="m-button m-button--primary"
              disabled={!rewardFromDraft(draft)}
              onClick={() => finish(true)}
            >
              Save & go to dashboard
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
