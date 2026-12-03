import { useEffect, useState } from "react";

/** The current time as "h:mm" (with seconds when `withSeconds`), ticking live. */
export function useClock(withSeconds = false) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), withSeconds ? 1000 : 15_000);
    return () => window.clearInterval(timer);
  }, [withSeconds]);
  const text = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: withSeconds ? "2-digit" : undefined });
  return withSeconds ? text : text.replace(/\s?[AP]M$/i, "");
}
