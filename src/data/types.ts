export type CategoryGroup = "Food & Drink" | "Culture" | "Fashion";

export type TaskType = "tap" | "demo_checkin" | "demo_action" | "photo_checkin";

export interface BusinessTask {
  id: string;
  label: string;
  type: TaskType;
  points: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  priceUSD: number;
  isMock: true;
}

export interface BusinessReward {
  title: string;
  pointsCost: number;
  mockOnly: true;
  instant?: true;
  enabled?: boolean;
}

export interface Business {
  id: string;
  neighborhoodId: string;
  name: string;
  category: string;
  categoryGroup: CategoryGroup;
  address: string;
  description: string;
  dataStatus: string;
  mapPosition: { lat: number; lng: number };
  catalogLabel: string;
  catalog: CatalogItem[];
  /** The single required action that collects this property. */
  checkInTask: BusinessTask;
  /** Optional activities that award bonus points but never block collecting. */
  bonusTasks: BusinessTask[];
  unlockPointsBonus: number;
  badgeId: string;
  badgeTitle: string;
  reward: BusinessReward;
}

/** A business a merchant registered in the portal (persisted in the store, built like the NYC businesses). */
export interface RegisteredBusiness {
  id: string;
  neighborhoodId: string;
  name: string;
  category: string;
  address: string;
  description: string;
  lat: number;
  lng: number;
  createdAt: number;
}

export type ActivityType = "discovered" | "checked_in" | "bonus" | "redeem_requested" | "redeem_confirmed";

/** A resident action, tracked as it happens so the merchant dashboard reports real (prototype) events. */
export interface ActivityEntry {
  type: ActivityType;
  businessId: string;
  timestamp: number;
  detail?: string;
}

export interface NeighborhoodEvent {
  id: string;
  title: string;
  dateTimeLabel: string;
  location: string;
  description: string;
  participatingBusinessIds: string[];
  mockOnly: true;
}

export type BadgeType = "collection" | "milestone";

export interface Badge {
  id: string;
  title: string;
  description: string;
  type: BadgeType;
  associatedBusinessId?: string;
  /** Set on a neighborhood's badge, earned by collecting any property there. */
  neighborhoodId?: string;
}

export interface Neighborhood {
  id: string;
  name: string;
  borough: string;
  tagline: string;
  /** "pilot" neighborhoods have full events, badges and menus; "open" ones use lightweight data. */
  status: "pilot" | "open";
  featured: boolean;
  center: { lat: number; lng: number };
  zoom: number;
}

export interface PlayerSeed {
  name: string;
  level: number;
  startingPoints: number;
  streakDays: number;
  initialCollectedBusinessIds: string[];
  badgeIds: string[];
  collectibleGoal: number;
}
