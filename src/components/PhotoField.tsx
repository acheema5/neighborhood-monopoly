import { useRef, useState } from "react";
import { fileToPhoto } from "./photo";
import { ImageIcon } from "./icons";

interface PhotoFieldProps {
  value: string | null;
  onChange: (photo: string | null) => void;
  label?: string;
}

/** Optional storefront photo or logo upload with a preview. */
export function PhotoField({ value, onChange, label = "Storefront photo or logo" }: PhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="field">
      <span className="field__label">
        {label} <em>Optional</em>
      </span>
      <div className="photo-field">
        <button type="button" className="photo-field__preview" onClick={() => inputRef.current?.click()} aria-label="Choose a photo">
          {value ? <img src={value} alt="" /> : <ImageIcon />}
        </button>
        <div className="photo-field__body">
          <span>{value ? "Looking good. Residents will see this on your listing." : "Shops with a real photo get recognized from the street."}</span>
          <span className="photo-field__actions">
            <button type="button" className="choice choice--active" onClick={() => inputRef.current?.click()}>
              {value ? "Replace" : "Upload photo"}
            </button>
            {value && (
              <button type="button" className="choice" onClick={() => onChange(null)}>
                Remove
              </button>
            )}
          </span>
          {error && <span className="field__error">{error}</span>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        aria-label={label}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            onChange(await fileToPhoto(file));
            setError(null);
          } catch {
            setError("That file isn't a photo we can read. Try a JPG or PNG.");
          }
        }}
      />
    </div>
  );
}
