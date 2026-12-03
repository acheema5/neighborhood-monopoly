import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { Business } from "../data/types";
import { StorefrontArt } from "./StorefrontArt";
import { CameraIcon } from "./icons";
import { Portal } from "./Portal";

interface VisitConfirmModalProps {
  business: Business;
  onCancel: () => void;
  onConfirm: () => void;
}

const VERIFY_DELAY_MS = 900;

/** Photo check-in: the resident adds a storefront photo, then the visit is (simulated) verified. */
export function VisitConfirmModal({ business, onCancel, onConfirm }: VisitConfirmModalProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [useSample, setUseSample] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const onConfirmRef = useRef(onConfirm);

  useEffect(() => {
    onConfirmRef.current = onConfirm;
  }, [onConfirm]);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  useEffect(() => {
    if (!verifying) return;
    const timer = window.setTimeout(() => onConfirmRef.current(), VERIFY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [verifying]);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
    setUseSample(false);
  }

  const hasPhoto = !!photoUrl || useSample;

  return (
    <Portal>
      <div className="visit-confirm-modal__overlay" role="dialog" aria-modal="true">
        <div className="visit-confirm-modal">
          <p className="visit-confirm-modal__eyebrow">Photo check-in</p>
          <h2 className="visit-confirm-modal__name">{business.name}</h2>

          <button
            type="button"
            className={`photo-drop${hasPhoto ? " photo-drop--filled" : ""}`}
            onClick={() => inputRef.current?.click()}
            disabled={verifying}
          >
            {photoUrl ? (
              <img src={photoUrl} alt="Your storefront photo" className="photo-drop__image" />
            ) : useSample ? (
              <StorefrontArt business={business} className="photo-drop__image" />
            ) : (
              <span className="photo-drop__empty">
                <CameraIcon />
                Take or choose a storefront photo
              </span>
            )}
            {verifying && (
              <span className="photo-drop__verifying">
                <span className="spinner" aria-hidden="true" />
                Verifying visit…
              </span>
            )}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="visually-hidden"
            onChange={handleFile}
            aria-label="Storefront photo"
          />

          {!hasPhoto && (
            <button type="button" className="text-button" onClick={() => setUseSample(true)}>
              No camera? Use a sample photo
            </button>
          )}

          <div className="visit-confirm-modal__actions">
            <button type="button" disabled={!hasPhoto || verifying} onClick={() => setVerifying(true)}>
              {verifying ? "Checking in…" : "Check in & collect"}
            </button>
            <button type="button" onClick={onCancel} disabled={verifying}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
