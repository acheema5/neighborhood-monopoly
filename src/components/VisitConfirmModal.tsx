import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { Business } from "../data/types";
import { StorefrontArt } from "./StorefrontArt";
import { CameraIcon, ImageIcon } from "./icons";
import { Portal } from "./Portal";
import { fileToPhoto, snapshot } from "./photo";

interface VisitConfirmModalProps {
  business: Business;
  onCancel: () => void;
  /** Called with the captured photo (data URL), or undefined when the sample photo was used. */
  onConfirm: (photo?: string) => void;
}

const VERIFY_DELAY_MS = 1100;

type Mode = "camera" | "no-camera" | "preview";

/** Live viewfinder. Reports failure (no camera, permission denied, insecure origin) so the sheet can fall back to upload. */
function Viewfinder({ onCapture, onUnavailable }: { onCapture: (photo: string) => void; onUnavailable: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [mirrored, setMirrored] = useState(false);
  const [flash, setFlash] = useState(false);
  const unavailableRef = useRef(onUnavailable);

  useEffect(() => {
    unavailableRef.current = onUnavailable;
  }, [onUnavailable]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      unavailableRef.current();
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        // Laptop webcams face the user, so mirror the preview like every camera app does.
        setMirrored(s.getVideoTracks()[0]?.getSettings().facingMode !== "environment");
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => {
        if (!cancelled) unavailableRef.current();
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function shoot() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    setFlash(true);
    navigator.vibrate?.(20);
    const photo = snapshot(video, video.videoWidth, video.videoHeight, mirrored);
    window.setTimeout(() => onCapture(photo), 180);
  }

  return (
    <div className="viewfinder">
      <video
        ref={videoRef}
        className={`viewfinder__video${mirrored ? " viewfinder__video--mirrored" : ""}`}
        autoPlay
        playsInline
        muted
        onLoadedData={() => setReady(true)}
      />
      {!ready && (
        <span className="viewfinder__status">
          <span className="spinner spinner--light" aria-hidden="true" /> Opening camera…
        </span>
      )}
      <span className="viewfinder__frame" aria-hidden="true" />
      <span className="viewfinder__hint">Get the storefront sign in frame</span>
      {flash && <span className="viewfinder__flash" aria-hidden="true" />}
      <button type="button" className="viewfinder__shutter" onClick={shoot} disabled={!ready} aria-label="Take photo">
        <span />
      </button>
    </div>
  );
}

/** Photo check-in: the camera opens straight away; the visit is then (simulated) verified. */
export function VisitConfirmModal({ business, onCancel, onConfirm }: VisitConfirmModalProps) {
  const [mode, setMode] = useState<Mode>("camera");
  const [photo, setPhoto] = useState<string | null>(null);
  const [useSample, setUseSample] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onConfirmRef = useRef(onConfirm);
  const photoRef = useRef(photo);

  useEffect(() => {
    onConfirmRef.current = onConfirm;
    photoRef.current = photo;
  }, [onConfirm, photo]);

  useEffect(() => {
    if (!verifying) return;
    const timer = window.setTimeout(() => onConfirmRef.current(photoRef.current ?? undefined), VERIFY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [verifying]);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setPhoto(await fileToPhoto(file));
      setUseSample(false);
      setUploadError(null);
      setMode("preview");
    } catch {
      setUploadError("That file isn't a photo we can read — try a JPG or PNG.");
    }
  }

  function pickSamplePhoto() {
    setPhoto(null);
    setUseSample(true);
    setMode("preview");
  }

  function retake() {
    setPhoto(null);
    setUseSample(false);
    setMode("camera");
  }

  return (
    <Portal>
      <div className="visit-confirm-modal__overlay" role="dialog" aria-modal="true">
        <div className="visit-confirm-modal">
          <p className="visit-confirm-modal__eyebrow">Photo check-in</p>
          <h2 className="visit-confirm-modal__name">{business.name}</h2>

          {mode === "camera" && (
            <Viewfinder
              onCapture={(p) => {
                setPhoto(p);
                setUseSample(false);
                setMode("preview");
              }}
              onUnavailable={() => setMode("no-camera")}
            />
          )}

          {mode === "no-camera" && (
            <button type="button" className="photo-drop" onClick={() => inputRef.current?.click()}>
              <span className="photo-drop__empty">
                <ImageIcon />
                <strong>Upload a storefront photo</strong>
                <small>Camera isn't available here — choose a photo instead.</small>
              </span>
            </button>
          )}

          {mode === "preview" && (
            <div className="photo-drop photo-drop--filled">
              {photo ? (
                <img src={photo} alt="Your storefront photo" className="photo-drop__image" />
              ) : (
                useSample && <StorefrontArt business={business} className="photo-drop__image" />
              )}
              {verifying && (
                <span className="photo-drop__verifying">
                  <span className="spinner" aria-hidden="true" />
                  Verifying visit…
                </span>
              )}
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="visually-hidden"
            onChange={handleFile}
            aria-label="Upload storefront photo"
          />
          {uploadError && <p className="visit-confirm-modal__error">{uploadError}</p>}

          {mode !== "preview" ? (
            <div className="photo-options">
              <button type="button" className="photo-options__button" onClick={() => inputRef.current?.click()}>
                <ImageIcon /> Upload photo
              </button>
              {mode === "no-camera" && (
                <button type="button" className="photo-options__button" onClick={() => setMode("camera")}>
                  <CameraIcon /> Try camera again
                </button>
              )}
              <button type="button" className="text-button" onClick={pickSamplePhoto}>
                No camera? Use a sample photo
              </button>
            </div>
          ) : (
            !verifying && (
              <button type="button" className="text-button photo-retake" onClick={retake}>
                Retake photo
              </button>
            )
          )}

          <div className="visit-confirm-modal__actions">
            <button type="button" disabled={mode !== "preview" || verifying} onClick={() => setVerifying(true)}>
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
