import type { Badge } from "./types";
import { businesses } from "./businesses";
import { neighborhoods } from "./neighborhoods";
import { slugify } from "./slug";

// East Village (pilot) businesses each have their own badge.
const businessBadges: Badge[] = businesses
  .filter((b) => b.neighborhoodId === "east-village")
  .map((b) => ({
    id: b.badgeId,
    title: b.badgeTitle,
    description: `Collect ${b.name} to earn this badge.`,
    type: "collection",
    associatedBusinessId: b.id,
  }));

// Every other neighborhood shares one badge, earned with its first collected property.
const neighborhoodBadges: Badge[] = neighborhoods
  .filter((n) => n.status !== "pilot")
  .map((n) => ({
    id: `${n.id}-explorer`,
    title: `${n.name} Explorer`,
    description: `Collect any property in ${n.name}.`,
    type: "collection",
    neighborhoodId: n.id,
  }));

const milestoneBadges: Badge[] = [
  {
    id: slugify("First Steps"),
    title: "First Steps",
    description: "Awarded for joining Neighborhood Monopoly.",
    type: "milestone",
  },
  {
    id: slugify("Block Explorer"),
    title: "Block Explorer",
    description: "Unlock any 3 properties.",
    type: "milestone",
  },
  {
    id: slugify("Local Legend"),
    title: "Local Legend",
    description: "Unlock all 22 East Village properties.",
    type: "milestone",
  },
  {
    id: slugify("Culture Collector"),
    title: "Culture Collector",
    description: "Unlock one bookstore and two music spots.",
    type: "milestone",
  },
  {
    id: "early-supporter",
    title: "Early Supporter",
    description: "Collect a business that just joined Neighborhood Monopoly.",
    type: "milestone",
  },
  {
    id: slugify("Neighborhood Hopper"),
    title: "Neighborhood Hopper",
    description: "Collect properties in 3 different neighborhoods.",
    type: "milestone",
  },
];

export const badges: Badge[] = [...milestoneBadges, ...businessBadges, ...neighborhoodBadges];
