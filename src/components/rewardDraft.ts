import type { BusinessReward } from "../data/types";

export type TemplateId = "first-visit" | "free-item" | "percent" | "dollar" | "loyalty" | "custom";

export interface RewardTemplate {
  id: TemplateId;
  label: string;
  hint: string;
  instant: boolean;
  cost: number;
}

export const REWARD_TEMPLATES: RewardTemplate[] = [
  { id: "first-visit", label: "First-visit reward", hint: "A thank-you for walking in", instant: true, cost: 250 },
  { id: "free-item", label: "Free item with purchase", hint: "Add something on the house", instant: false, cost: 350 },
  { id: "percent", label: "Percentage discount", hint: "A simple % off", instant: false, cost: 350 },
  { id: "dollar", label: "Dollars off", hint: "$ off a minimum spend", instant: false, cost: 500 },
  { id: "loyalty", label: "Loyalty reward", hint: "Something big for regulars", instant: false, cost: 750 },
  { id: "custom", label: "Write my own", hint: "Any offer you like", instant: true, cost: 350 },
];

export const POINT_OPTIONS = [250, 350, 500, 750];
/** What one new check-in earns a resident (check-in + unlock bonus). */
export const POINTS_PER_CHECK_IN = 250;

export interface RewardDraft {
  template: TemplateId;
  item: string;
  percent: number;
  dollars: number;
  minimum: number;
  custom: string;
  instant: boolean;
  cost: number;
}

export function draftFromReward(reward: BusinessReward | undefined, fallbackItem: string): RewardDraft {
  const base: RewardDraft = {
    template: "first-visit",
    item: fallbackItem,
    percent: 10,
    dollars: 5,
    minimum: 25,
    custom: "",
    instant: true,
    cost: 250,
  };
  if (!reward || !reward.title || reward.enabled === false) return base;
  return { ...base, template: "custom", custom: reward.title, instant: !!reward.instant, cost: reward.pointsCost || 350 };
}

export function rewardTitle(d: RewardDraft) {
  const item = d.item.trim() || "treat";
  switch (d.template) {
    case "first-visit":
      return `Free ${item.toLowerCase()} on your first visit`;
    case "free-item":
      return `Free ${item.toLowerCase()} with any purchase`;
    case "percent":
      return `${d.percent}% off your order`;
    case "dollar":
      return `$${d.dollars} off a $${d.minimum}+ purchase`;
    case "loyalty":
      return `Free ${item.toLowerCase()} for regulars`;
    case "custom":
      return d.custom.trim();
  }
}

export function rewardFromDraft(d: RewardDraft): BusinessReward | null {
  const title = rewardTitle(d);
  if (!title) return null;
  return { title, pointsCost: d.instant ? 0 : d.cost, mockOnly: true, enabled: true, ...(d.instant ? { instant: true as const } : {}) };
}
