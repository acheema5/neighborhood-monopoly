import { createPortal } from "react-dom";
import type { ReactNode } from "react";

/** Renders sheets and modals at the screen level so page containers and the tab bar can't clip or cover them. */
export function Portal({ children }: { children: ReactNode }) {
  const host = document.getElementById("overlay-root");
  return host ? createPortal(children, host) : children;
}
