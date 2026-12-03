import { useEffect, useState } from "react";
import { CheckIcon } from "./icons";
import { subscribeToToasts } from "./toast";
import type { ToastItem } from "./toast";

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    return subscribeToToasts((item) => {
      setItems((current) => [...current.slice(-1), item]);
      window.setTimeout(() => setItems((current) => current.filter((t) => t.id !== item.id)), 2200);
    });
  }, []);

  return (
    <div className="toaster" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className="toast">
          <span className="toast__icon">
            <CheckIcon />
          </span>
          {item.message}
        </div>
      ))}
    </div>
  );
}
