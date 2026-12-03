import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRightIcon } from "./icons";

export function MerchantShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const landing = pathname === "/merchant";

  return (
    <div className={`merchant-shell${landing ? " merchant-shell--landing" : ""}`} data-theme="merchant">
      <header className="merchant-shell__header">
        <Link to="/merchant" className="merchant-shell__brand">
          <img src="/favicon.svg" alt="" className="merchant-shell__mark" />
          <span>
            Neighborhood Monopoly <em>for Business</em>
          </span>
        </Link>
        <Link to="/app/profile" className="merchant-shell__exit">
          Resident app <ChevronRightIcon />
        </Link>
      </header>
      <main className="merchant-shell__content">{children}</main>
    </div>
  );
}
