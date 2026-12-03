import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Toaster } from "./Toaster";
import { useClock } from "./useClock";

/** iOS-style status bar, only visible inside the desktop phone frame. */
function StatusBar() {
  const time = useClock();
  return (
    <div className="status-bar" aria-hidden="true">
      <span className="status-bar__time">{time}</span>
      <span className="status-bar__island" />
      <span className="status-bar__icons">
        <svg viewBox="0 0 18 12" width="18" height="12">
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 16 12" width="16" height="12">
          <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .5 10.2 10.2 0 0 0 .8 3.4L2 4.6a8.6 8.6 0 0 1 6-2.4Z" fill="currentColor" />
          <path d="M8 5.6c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.9 6.9 0 0 0 8 3.9a6.9 6.9 0 0 0-4.8 1.9L4.4 7c1-.9 2.2-1.4 3.6-1.4Z" fill="currentColor" />
          <path d="M8 9c.6 0 1.1.2 1.5.6L8 11.2 6.5 9.6C6.9 9.2 7.4 9 8 9Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 27 13" width="27" height="13">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
          <rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" />
          <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

/**
 * On a laptop or projector the app renders inside a phone frame so it reads as the mobile app it is.
 * On a real phone the frame styles don't apply and the app fills the screen.
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Every navigation starts at the top, like pushing a new screen.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [pathname]);

  const dark = pathname === "/";

  // The merchant portal is a web dashboard: on a laptop it uses the full window instead of the phone frame.
  if (pathname.startsWith("/merchant")) {
    return (
      <div className="web-app">
        {children}
        <div id="overlay-root" />
        <Toaster />
      </div>
    );
  }

  return (
    <div className="device">
      <aside className="device__caption">
        <img className="device__mark" src="/favicon.svg" alt="" />
        <strong>Neighborhood Monopoly</strong>
        <span>Collect your city, one local spot at a time.</span>
      </aside>
      <div className={`device__screen${dark ? " device__screen--dark" : ""}`}>
        <StatusBar />
        <div className="device__scroll" ref={scrollRef}>
          {children}
        </div>
        <div id="overlay-root" />
        <Toaster />
        <span className="device__home-indicator" aria-hidden="true" />
      </div>
    </div>
  );
}
