import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BUSINESS_CATEGORIES, buildRegisteredBusiness, sampleItemsFor } from "../data/businesses";
import { CATEGORY_GROUP_BY_RAW_CATEGORY } from "../data/categoryGroups";
import { neighborhoods, getNeighborhood, DEFAULT_NEIGHBORHOOD_ID } from "../data/neighborhoods";
import { findPossibleDuplicates } from "../data/duplicates";
import { slugify } from "../data/slug";
import type { BusinessReward, CategoryGroup } from "../data/types";
import { useBusinesses } from "../hooks/useBusinesses";
import { useAppStore } from "../store/useAppStore";
import { BusinessImage } from "../components/BusinessImage";
import { BusinessLogo } from "../components/BusinessLogo";
import { LocationPicker } from "../components/LocationPicker";
import { PhotoField } from "../components/PhotoField";
import { RewardBuilder } from "../components/RewardBuilder";
import { draftFromReward, rewardFromDraft } from "../components/rewardDraft";
import { toast } from "../components/toast";
import { MerchantStepper } from "../components/MerchantStepper";
import { ArrowLeftIcon, MapPinIcon, StarIcon, TagIcon } from "../components/icons";

const STEPS = ["Your business", "First reward", "Preview & publish"];
const GROUPS: CategoryGroup[] = ["Food & Drink", "Culture", "Fashion"];

export function MerchantRegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const allBusinesses = useBusinesses();
  const registerBusiness = useAppStore((s) => s.registerBusiness);
  const updateReward = useAppStore((s) => s.updateReward);
  const setBusinessPhoto = useAppStore((s) => s.setBusinessPhoto);
  const addMerchantBusiness = useAppStore((s) => s.addMerchantBusiness);

  const initialHood = getNeighborhood(params.get("neighborhood") ?? DEFAULT_NEIGHBORHOOD_ID);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(params.get("name") ?? "");
  const [category, setCategory] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState(initialHood.id);
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [ignoreDuplicates, setIgnoreDuplicates] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [draft, setDraft] = useState(() => draftFromReward(undefined, ""));
  const [reward, setReward] = useState<BusinessReward | null>(null);

  const hood = getNeighborhood(neighborhoodId);
  // Until the merchant places the pin, it sits at the neighborhood's center.
  const point = location ?? hood.center;
  const focus = useMemo(() => ({ ...hood.center, zoom: Math.max(hood.zoom, 15) }), [hood]);
  const duplicates = ignoreDuplicates ? [] : findPossibleDuplicates(name, address, allBusinesses);
  const items = sampleItemsFor(category || "Restaurant");

  const missing = {
    name: !name.trim(),
    category: !category,
    address: !address.trim(),
  };
  const stepOneValid = !missing.name && !missing.category && !missing.address;

  // A stable id (it also seeds the storefront art), with a numeric suffix if the name is taken.
  const baseId = slugify(name.replace(/[’']/g, "")) || "my-business";
  let id = baseId;
  for (let n = 2; allBusinesses.some((b) => b.id === id); n++) id = `${baseId}-${n}`;

  const fullAddress = /new york|ny\b/i.test(address) ? address.trim() : `${address.trim()}, New York, NY`;
  const registered = {
    id,
    neighborhoodId,
    name: name.trim(),
    category: category || "Restaurant",
    address: fullAddress,
    description: description.trim() || `A neighborhood ${category.toLowerCase() || "business"} in ${hood.name}.`,
    lat: point.lat,
    lng: point.lng,
    createdAt: 0,
  };
  const preview = buildRegisteredBusiness(registered);

  function nextFromDetails() {
    if (!stepOneValid) {
      setShowErrors(true);
      return;
    }
    if (!draft.item) setDraft({ ...draft, item: items[0] });
    setStep(1);
  }

  function publish() {
    registerBusiness({ ...registered, createdAt: Date.now() });
    if (reward) updateReward(id, reward);
    if (photo) setBusinessPhoto(id, photo);
    addMerchantBusiness(id);
    toast(`${registered.name} is live in ${hood.name}`);
    navigate(`/merchant/${id}?welcome=1`);
  }

  return (
    <div className="m-flow">
      <div className="m-flow__top">
        {step === 0 ? (
          <Link to="/merchant" className="m-back">
            <ArrowLeftIcon /> Merchant home
          </Link>
        ) : (
          <button type="button" className="m-back" onClick={() => setStep(step - 1)}>
            <ArrowLeftIcon /> Back
          </button>
        )}
        <MerchantStepper steps={STEPS} step={step} />
      </div>

      {step === 0 && (
        <section className="m-card m-flow__card">
          <h1>Tell us about your business</h1>
          <p className="m-lede">This is what residents see when they find you on the map.</p>

          <div className="m-form">
            <label className="field">
              <span className="field__label">Business name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setIgnoreDuplicates(false);
                }}
                placeholder="e.g. Ninth Street Espresso"
                autoFocus
              />
              {showErrors && missing.name && <span className="field__error">Add your business name.</span>}
            </label>

            {duplicates.length > 0 && (
              <div className="m-duplicate" role="status">
                <strong>Is this you? It looks like you might already be listed.</strong>
                {duplicates.map((b) => (
                  <div key={b.id} className="m-duplicate__row">
                    <BusinessLogo business={b} className="m-duplicate__logo" />
                    <span>
                      <strong>{b.name}</strong>
                      <small>
                        {b.address.split(",")[0]} · {getNeighborhood(b.neighborhoodId).name}
                      </small>
                    </span>
                    <Link to={`/merchant/claim/${b.id}`} className="m-button m-button--small">
                      Claim it
                    </Link>
                  </div>
                ))}
                <button type="button" className="text-button" onClick={() => setIgnoreDuplicates(true)}>
                  No, mine is a different business
                </button>
              </div>
            )}

            <div className="m-form__row">
              <label className="field">
                <span className="field__label">Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="" disabled>
                    Choose a category
                  </option>
                  {GROUPS.map((group) => (
                    <optgroup key={group} label={group}>
                      {BUSINESS_CATEGORIES.filter((c) => (CATEGORY_GROUP_BY_RAW_CATEGORY[c] ?? "Food & Drink") === group).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {showErrors && missing.category && <span className="field__error">Pick the closest category.</span>}
              </label>
              <label className="field">
                <span className="field__label">Neighborhood</span>
                <select
                  value={neighborhoodId}
                  onChange={(e) => {
                    setNeighborhoodId(e.target.value);
                    setLocation(null);
                  }}
                >
                  {neighborhoods.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field">
              <span className="field__label">Street address</span>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. 341 E 10th St" />
              {showErrors && missing.address && <span className="field__error">Add the street address residents walk to.</span>}
            </label>

            <LocationPicker
              value={point}
              onChange={setLocation}
              focus={focus}
              address={address}
              neighborhoodName={hood.name}
            />

            <label className="field">
              <span className="field__label">
                Short description <em>{description.length}/160</em>
              </span>
              <textarea
                rows={3}
                maxLength={160}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What makes your shop worth the walk?"
              />
            </label>

            <PhotoField value={photo} onChange={setPhoto} />
          </div>

          <div className="m-flow__actions">
            <button type="button" className="m-button m-button--primary" onClick={nextFromDetails}>
              Continue
            </button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="m-card m-flow__card">
          <h1>Create your first reward</h1>
          <p className="m-lede">
            A reward gives residents a reason to choose you, and to come back. You can change it anytime.
          </p>
          <RewardBuilder draft={draft} onChange={setDraft} items={items} businessName={registered.name} />
          <div className="m-flow__actions">
            <button
              type="button"
              className="m-button m-button--quiet"
              onClick={() => {
                setReward(null);
                setStep(2);
              }}
            >
              Skip for now
            </button>
            <button
              type="button"
              className="m-button m-button--primary"
              disabled={!rewardFromDraft(draft)}
              onClick={() => {
                setReward(rewardFromDraft(draft));
                setStep(2);
              }}
            >
              Continue
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="m-card m-flow__card">
          <h1>Here's how residents will see you</h1>
          <p className="m-lede">Check everything over, then publish. You'll land on your dashboard.</p>

          <div className="m-preview">
            <div className="m-preview__phone">
              <span className="m-preview__caption">Explore map card</span>
              <div className="place-card place-card--static">
                <span className="place-card__art-wrap">
                  <BusinessImage business={preview} photo={photo} hideSign className="place-card__art" />
                  <BusinessLogo business={preview} className="place-card__logo" />
                </span>
                <span className="place-card__body">
                  <span className="place-card__category">{preview.category}</span>
                  <strong className="place-card__name">{preview.name}</strong>
                  {reward && (
                    <span className="place-card__reward">
                      <TagIcon /> {reward.title}
                    </span>
                  )}
                  <span className="place-card__footer">
                    <span className="place-card__points">
                      <StarIcon /> +250 pts
                    </span>
                  </span>
                </span>
              </div>

              <span className="m-preview__caption">Your storefront page</span>
              <div className="m-preview__storefront">
                <div className="m-preview__hero">
                  <BusinessImage business={preview} photo={photo} className="m-preview__hero-image" />
                </div>
                <div className="m-preview__sheet">
                  <BusinessLogo business={preview} className="detail__logo" />
                  <span className="detail__eyebrow">
                    {preview.category} · {hood.name}
                  </span>
                  <h2 className="m-preview__title">{preview.name}</h2>
                  <p className="detail__address">
                    <MapPinIcon /> {address.trim()}
                  </p>
                  <p className="m-preview__description">{registered.description}</p>
                  {reward && (
                    <div className="reward-preview-card reward-preview-card--locked">
                      <div className="reward-preview-card__row">
                        <div>
                          <span className="reward-preview-card__eyebrow">
                            {reward.instant ? "Reward · unlocked on collection" : "Reward · redeem with points"}
                          </span>
                          <strong>{reward.title}</strong>
                        </div>
                        <span className="reward-preview-card__cost">{reward.instant ? "Free" : `${reward.pointsCost} pts`}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <dl className="m-review">
              <div>
                <dt>Business</dt>
                <dd>
                  {preview.name}
                  <small>{preview.category}</small>
                </dd>
                <button type="button" className="text-button" onClick={() => setStep(0)}>
                  Edit
                </button>
              </div>
              <div>
                <dt>Location</dt>
                <dd>
                  {address.trim()}
                  <small>{hood.name}, Manhattan</small>
                </dd>
                <button type="button" className="text-button" onClick={() => setStep(0)}>
                  Edit
                </button>
              </div>
              <div>
                <dt>Photo</dt>
                <dd>{photo ? "Your storefront photo" : "Illustrated storefront (add a photo anytime)"}</dd>
                <button type="button" className="text-button" onClick={() => setStep(0)}>
                  Edit
                </button>
              </div>
              <div>
                <dt>Reward</dt>
                <dd>
                  {reward ? reward.title : "No reward yet"}
                  {reward && <small>{reward.instant ? "Instant on check-in" : `${reward.pointsCost} points`}</small>}
                </dd>
                <button type="button" className="text-button" onClick={() => setStep(1)}>
                  {reward ? "Edit" : "Add"}
                </button>
              </div>
            </dl>
          </div>

          <div className="m-flow__actions">
            <button type="button" className="m-button m-button--primary m-button--wide" onClick={publish}>
              Publish my business
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
