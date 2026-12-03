import { useState } from "react";
import { NavLink } from "react-router-dom";
import { CalendarIcon, CameraIcon, CompassIcon, StackIcon, UserIcon } from "./icons";
import { CheckInSheet } from "./CheckInSheet";

const TABS = [
  { to: "/app", label: "Explore", Icon: CompassIcon },
  { to: "/app/collection", label: "Collection", Icon: StackIcon },
  { to: "/app/events", label: "Events", Icon: CalendarIcon },
  { to: "/app/profile", label: "Profile", Icon: UserIcon },
];

export function BottomNav() {
  const [showCheckIn, setShowCheckIn] = useState(false);

  const tab = ({ to, label, Icon }: (typeof TABS)[number]) => (
    <NavLink
      key={to}
      to={to}
      end={to === "/app"}
      className={({ isActive }) => `bottom-nav__item${isActive ? " bottom-nav__item--active" : ""}`}
    >
      <Icon />
      <span>{label}</span>
    </NavLink>
  );

  return (
    <>
      <nav className="bottom-nav">
        {TABS.slice(0, 2).map(tab)}
        <button type="button" className="bottom-nav__checkin" onClick={() => setShowCheckIn(true)} aria-label="Check in">
          <span className="bottom-nav__checkin-button">
            <CameraIcon />
          </span>
          <span>Check in</span>
        </button>
        {TABS.slice(2).map(tab)}
      </nav>
      {showCheckIn && <CheckInSheet onClose={() => setShowCheckIn(false)} />}
    </>
  );
}
