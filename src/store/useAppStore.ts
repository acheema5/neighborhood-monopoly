import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildRegisteredBusiness, businesses } from "../data/businesses";
import { badges } from "../data/badges";
import { playerSeed } from "../data/player";
import { DEFAULT_NEIGHBORHOOD_ID } from "../data/neighborhoods";
import type { ActivityEntry, ActivityType, Business, BusinessReward, CatalogItem, RegisteredBusiness } from "../data/types";

export interface VisitLogEntry {
  businessId: string;
  timestamp: number;
}

export interface BusinessProfileOverride {
  name?: string;
  category?: string;
  address?: string;
  description?: string;
}

export interface PilotFeedback {
  discoveredNewPlace: boolean | null;
  wouldExploreAgain: boolean | null;
}

interface AppState {
  /** The neighborhood the resident is exploring; remembered between sessions. */
  selectedNeighborhoodId: string;
  pointsBalance: number;
  collectedBusinessIds: string[];
  completedBonusTaskIdsByBusiness: Record<string, string[]>;
  earnedBadgeIds: string[];
  redeemedRewardBusinessIds: string[];
  pendingRedemptionBusinessIds: string[];
  savedEventIds: string[];
  visitLog: VisitLogEntry[];
  discoveryViewedBusinessIds: string[];
  profileOverrides: Record<string, BusinessProfileOverride>;
  catalogOverrides: Record<string, CatalogItem[]>;
  rewardOverrides: Record<string, BusinessReward>;
  pilotFeedback: PilotFeedback;
  /** The storefront photo taken at each check-in (small JPEG data URLs). */
  checkInPhotos: Record<string, string>;
  /** Businesses created through the merchant portal's registration flow. */
  registeredBusinesses: RegisteredBusiness[];
  /** Businesses this merchant has registered or claimed, most recent first. */
  merchantBusinessIds: string[];
  /** Storefront photo or logo a merchant uploaded for their listing. */
  businessPhotos: Record<string, string>;
  merchantChecklist: Record<string, { dismissed?: boolean; previewed?: boolean }>;
  activityLog: ActivityEntry[];

  setSelectedNeighborhood: (neighborhoodId: string) => void;
  checkInBusiness: (businessId: string, photo?: string) => void;
  isCollected: (businessId: string) => boolean;
  completeBonusTask: (businessId: string, taskId: string) => void;
  isBonusTaskCompleted: (businessId: string, taskId: string) => boolean;
  toggleSavedEvent: (eventId: string) => void;
  getEffectiveReward: (businessId: string) => BusinessReward | undefined;
  canRedeem: (businessId: string) => boolean;
  requestRedemption: (businessId: string) => void;
  confirmRedemption: (businessId: string) => void;
  logDiscoveryView: (businessId: string) => void;
  updateBusinessProfile: (businessId: string, patch: BusinessProfileOverride) => void;
  updateCatalog: (businessId: string, catalog: CatalogItem[]) => void;
  updateReward: (businessId: string, reward: BusinessReward) => void;
  setRewardEnabled: (businessId: string, enabled: boolean) => void;
  setPilotFeedback: (patch: Partial<PilotFeedback>) => void;
  registerBusiness: (business: RegisteredBusiness) => void;
  addMerchantBusiness: (businessId: string) => void;
  setBusinessPhoto: (businessId: string, photo: string | null) => void;
  markStorefrontPreviewed: (businessId: string) => void;
  dismissChecklist: (businessId: string) => void;
  resetDemo: () => void;
}

// Seed businesses plus anything registered in the portal; cached per registeredBusinesses array.
let cachedRegistered: RegisteredBusiness[] | null = null;
let cachedAll: Business[] = businesses;
export function allBusinesses(registered: RegisteredBusiness[]): Business[] {
  if (registered !== cachedRegistered) {
    cachedRegistered = registered;
    cachedAll = [...businesses, ...registered.map(buildRegisteredBusiness)];
  }
  return cachedAll;
}

const activity = (log: ActivityEntry[], type: ActivityType, businessId: string, detail?: string): ActivityEntry[] =>
  [...log, { type, businessId, timestamp: Date.now(), ...(detail ? { detail } : {}) }].slice(-200);

function buildInitialState() {
  const collectedBusinessIds = [...playerSeed.initialCollectedBusinessIds];
  const visitLog: VisitLogEntry[] = collectedBusinessIds.map((businessId) => ({
    businessId,
    timestamp: Date.now(),
  }));
  const earnedBadgeIds = evaluateGlobalBadges(
    { collectedBusinessIds, earnedBadgeIds: [...playerSeed.badgeIds] },
    businesses,
  );

  return {
    selectedNeighborhoodId: DEFAULT_NEIGHBORHOOD_ID,
    pointsBalance: playerSeed.startingPoints,
    collectedBusinessIds,
    completedBonusTaskIdsByBusiness: {} as Record<string, string[]>,
    earnedBadgeIds,
    redeemedRewardBusinessIds: [] as string[],
    pendingRedemptionBusinessIds: [] as string[],
    savedEventIds: [] as string[],
    visitLog,
    discoveryViewedBusinessIds: [] as string[],
    profileOverrides: {} as Record<string, BusinessProfileOverride>,
    catalogOverrides: {} as Record<string, CatalogItem[]>,
    rewardOverrides: {} as Record<string, BusinessReward>,
    pilotFeedback: { discoveredNewPlace: null, wouldExploreAgain: null } as PilotFeedback,
    checkInPhotos: {} as Record<string, string>,
    registeredBusinesses: [] as RegisteredBusiness[],
    merchantBusinessIds: [] as string[],
    businessPhotos: {} as Record<string, string>,
    merchantChecklist: {} as Record<string, { dismissed?: boolean; previewed?: boolean }>,
    activityLog: [] as ActivityEntry[],
  };
}

function evaluateGlobalBadges(
  state: { collectedBusinessIds: string[]; earnedBadgeIds: string[] },
  list: Business[],
): string[] {
  const earned = new Set(state.earnedBadgeIds);
  const collected = list.filter((b) => state.collectedBusinessIds.includes(b.id));

  if (collected.length >= 3) earned.add("block-explorer");
  const pilot = businesses.filter((b) => b.neighborhoodId === DEFAULT_NEIGHBORHOOD_ID);
  if (pilot.every((b) => state.collectedBusinessIds.includes(b.id))) earned.add("local-legend");
  if (new Set(collected.map((b) => b.neighborhoodId)).size >= 3) earned.add("neighborhood-hopper");

  const hasBookstore = collected.some((b) => b.category === "Books");
  const musicCount = collected.filter((b) => b.category === "Music").length;
  if (hasBookstore && musicCount >= 2) earned.add("culture-collector");

  for (const business of collected) {
    earned.add(business.badgeId);
    // Newly registered businesses still count toward their neighborhood's badge.
    earned.add(`${business.neighborhoodId}-explorer`);
  }

  return badges.filter((b) => earned.has(b.id)).map((b) => b.id);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...buildInitialState(),

      setSelectedNeighborhood: (neighborhoodId) => set({ selectedNeighborhoodId: neighborhoodId }),

      checkInBusiness: (businessId, photo) => {
        if (get().collectedBusinessIds.includes(businessId)) return;

        const list = allBusinesses(get().registeredBusinesses);
        const business = list.find((b) => b.id === businessId);
        if (!business) return;

        const collectedBusinessIds = [...get().collectedBusinessIds, businessId];
        const pointsBalance =
          get().pointsBalance + business.checkInTask.points + business.unlockPointsBonus;
        const earnedBadgeIds = evaluateGlobalBadges(
          { collectedBusinessIds, earnedBadgeIds: get().earnedBadgeIds },
          list,
        );
        const visitLog = [...get().visitLog, { businessId, timestamp: Date.now() }];

        const checkInPhotos = photo ? { ...get().checkInPhotos, [businessId]: photo } : get().checkInPhotos;

        const activityLog = activity(get().activityLog, "checked_in", businessId);

        set({ collectedBusinessIds, pointsBalance, earnedBadgeIds, visitLog, checkInPhotos, activityLog });
      },

      isCollected: (businessId) => get().collectedBusinessIds.includes(businessId),

      completeBonusTask: (businessId, taskId) => {
        const business = allBusinesses(get().registeredBusinesses).find((b) => b.id === businessId);
        const task = business?.bonusTasks.find((t) => t.id === taskId);
        if (!business || !task) return;

        const existing = get().completedBonusTaskIdsByBusiness[businessId] ?? [];
        if (existing.includes(taskId)) return;

        set({
          completedBonusTaskIdsByBusiness: {
            ...get().completedBonusTaskIdsByBusiness,
            [businessId]: [...existing, taskId],
          },
          pointsBalance: get().pointsBalance + task.points,
          activityLog: activity(get().activityLog, "bonus", businessId, task.label),
        });
      },

      isBonusTaskCompleted: (businessId, taskId) => {
        return (get().completedBonusTaskIdsByBusiness[businessId] ?? []).includes(taskId);
      },

      toggleSavedEvent: (eventId) => {
        const current = get().savedEventIds;
        const savedEventIds = current.includes(eventId)
          ? current.filter((id) => id !== eventId)
          : [...current, eventId];
        set({ savedEventIds });
      },

      getEffectiveReward: (businessId) => {
        const override = get().rewardOverrides[businessId];
        if (override) return override;
        return allBusinesses(get().registeredBusinesses).find((b) => b.id === businessId)?.reward;
      },

      canRedeem: (businessId) => {
        const business = allBusinesses(get().registeredBusinesses).find((b) => b.id === businessId);
        if (!business) return false;
        if (!get().isCollected(businessId)) return false;
        if (get().redeemedRewardBusinessIds.includes(businessId)) return false;
        if (get().pendingRedemptionBusinessIds.includes(businessId)) return false;
        const reward = get().getEffectiveReward(businessId);
        if (!reward || reward.enabled === false) return false;
        if (reward.instant) return true;
        return get().pointsBalance >= reward.pointsCost;
      },

      requestRedemption: (businessId) => {
        if (!get().canRedeem(businessId)) return;
        set({
          pendingRedemptionBusinessIds: [...get().pendingRedemptionBusinessIds, businessId],
          activityLog: activity(get().activityLog, "redeem_requested", businessId, get().getEffectiveReward(businessId)?.title),
        });
      },

      confirmRedemption: (businessId) => {
        if (!get().pendingRedemptionBusinessIds.includes(businessId)) return;
        const reward = get().getEffectiveReward(businessId);
        if (!reward) return;

        set({
          pointsBalance: reward.instant ? get().pointsBalance : get().pointsBalance - reward.pointsCost,
          redeemedRewardBusinessIds: [...get().redeemedRewardBusinessIds, businessId],
          pendingRedemptionBusinessIds: get().pendingRedemptionBusinessIds.filter(
            (id) => id !== businessId,
          ),
          activityLog: activity(get().activityLog, "redeem_confirmed", businessId, reward.title),
        });
      },

      logDiscoveryView: (businessId) => {
        if (get().discoveryViewedBusinessIds.includes(businessId)) return;
        if (get().isCollected(businessId)) return;
        set({
          discoveryViewedBusinessIds: [...get().discoveryViewedBusinessIds, businessId],
          activityLog: activity(get().activityLog, "discovered", businessId),
        });
      },

      updateBusinessProfile: (businessId, patch) => {
        set({
          profileOverrides: {
            ...get().profileOverrides,
            [businessId]: { ...get().profileOverrides[businessId], ...patch },
          },
        });
      },

      updateCatalog: (businessId, catalog) => {
        set({
          catalogOverrides: { ...get().catalogOverrides, [businessId]: catalog },
        });
      },

      updateReward: (businessId, reward) => {
        const current = get().getEffectiveReward(businessId);
        set({
          rewardOverrides: {
            ...get().rewardOverrides,
            [businessId]: { enabled: current?.enabled ?? true, ...reward },
          },
        });
      },

      setRewardEnabled: (businessId, enabled) => {
        const current = get().getEffectiveReward(businessId);
        if (!current) return;
        set({
          rewardOverrides: { ...get().rewardOverrides, [businessId]: { ...current, enabled } },
        });
      },

      setPilotFeedback: (patch) => {
        set({ pilotFeedback: { ...get().pilotFeedback, ...patch } });
      },

      registerBusiness: (business) => {
        set({ registeredBusinesses: [...get().registeredBusinesses.filter((b) => b.id !== business.id), business] });
      },

      addMerchantBusiness: (businessId) => {
        set({ merchantBusinessIds: [businessId, ...get().merchantBusinessIds.filter((id) => id !== businessId)] });
      },

      setBusinessPhoto: (businessId, photo) => {
        const businessPhotos = { ...get().businessPhotos };
        if (photo) businessPhotos[businessId] = photo;
        else delete businessPhotos[businessId];
        set({ businessPhotos });
      },

      markStorefrontPreviewed: (businessId) => {
        const current = get().merchantChecklist[businessId];
        if (current?.previewed) return;
        set({ merchantChecklist: { ...get().merchantChecklist, [businessId]: { ...current, previewed: true } } });
      },

      dismissChecklist: (businessId) => {
        set({
          merchantChecklist: {
            ...get().merchantChecklist,
            [businessId]: { ...get().merchantChecklist[businessId], dismissed: true },
          },
        });
      },

      resetDemo: () => set({ ...buildInitialState() }),
    }),
    { name: "neighborhood-monopoly-store" },
  ),
);
