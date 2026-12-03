import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { BottomNav } from "./BottomNav";

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  // Explore (full-bleed map) and business pages (full-bleed hero) manage their own padding.
  const flush = pathname === "/app" || pathname.startsWith("/app/business/");

  return (
    <div className="app-shell">
      <main key={pathname} className={`app-shell__content page-enter${flush ? " app-shell__content--flush" : ""}`}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
