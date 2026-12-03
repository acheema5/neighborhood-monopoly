import type { Business, BusinessTask, CatalogItem, RegisteredBusiness } from "./types";
import seed from "./eastVillageSeed.json";
import nyc from "./nyc/businesses.json";
import { neighborhoods } from "./neighborhoods";
import { businessCoordinates } from "./coordinates";
import { CATEGORY_GROUP_BY_RAW_CATEGORY } from "./categoryGroups";
import { slugify } from "./slug";

// East Village: the fully developed pilot neighborhood, built from its detailed seed.
const eastVillageBusinesses: Business[] = seed.businesses.map((b): Business => {
  const allTasks = b.collection.requiredTasks as Business["bonusTasks"];
  const checkInTask = allTasks.find((t) => t.type === "photo_checkin") ?? allTasks[allTasks.length - 1];
  const bonusTasks = allTasks.filter((t) => t.id !== checkInTask.id);

  return {
    id: b.id,
    neighborhoodId: seed.neighborhood.id,
    name: b.name,
    category: b.category,
    categoryGroup: CATEGORY_GROUP_BY_RAW_CATEGORY[b.category] ?? "Food & Drink",
    address: b.address,
    description: b.description,
    dataStatus: b.dataStatus,
    mapPosition: businessCoordinates[b.id],
    catalogLabel: b.catalogLabel,
    catalog: b.catalog as Business["catalog"],
    checkInTask,
    bonusTasks,
    unlockPointsBonus: b.collection.unlockPointsBonus,
    badgeId: slugify(b.collection.badge),
    badgeTitle: b.collection.badge,
    reward: { enabled: true, ...(b.reward as Business["reward"]) },
  };
});

// Every other neighborhood: real names, addresses and coordinates from nyc/businesses.json,
// with lightweight mock menus and rewards filled in from the templates below.
type Template = { label: string; items: Array<[string, number]>; reward: string };

const TEMPLATES: Record<string, Template> = {
  Coffee: { label: "Sample menu", items: [["Espresso", 4], ["Latte", 5.5], ["Pastry", 4.25]], reward: "Free drip coffee refill" },
  Bakery: { label: "Sample menu", items: [["House pastry", 4.5], ["Loaf of bread", 7], ["Coffee", 3.5]], reward: "Free pastry with a coffee" },
  Dessert: { label: "Sample menu", items: [["Signature treat", 6], ["Box of six", 15], ["Hot chocolate", 5]], reward: "10% off a treat" },
  "Ice Cream": { label: "Sample menu", items: [["Single scoop", 6], ["Double scoop", 8.5], ["Pint", 12]], reward: "Free topping" },
  Pizza: { label: "Sample menu", items: [["Cheese slice", 4], ["Pepperoni slice", 4.75], ["Whole pie", 28]], reward: "Free garlic knots with a pie" },
  Bar: { label: "Sample menu", items: [["Draft beer", 8], ["House cocktail", 15], ["Bar snack", 9]], reward: "$3 off your first drink" },
  Deli: { label: "Sample menu", items: [["Classic sandwich", 18], ["Soup", 9], ["Pickle plate", 6]], reward: "Free pickle plate with a sandwich" },
  "Specialty Food": { label: "Sample shop items", items: [["House specialty", 14], ["Sampler box", 25], ["Coffee", 4]], reward: "10% off your purchase" },
  Market: { label: "Sample vendors", items: [["Lunch special", 15], ["Coffee", 4.5], ["Dessert", 6]], reward: "$5 off a $25 purchase" },
  Books: { label: "Sample shelf", items: [["New paperback", 18], ["Used paperback", 8], ["Tote bag", 20]], reward: "$5 off a book" },
  Music: { label: "Sample tickets", items: [["General admission", 35], ["Table seat", 55], ["Drink minimum", 20]], reward: "Free drink with a ticket" },
  Comedy: { label: "Sample tickets", items: [["Weeknight show", 20], ["Weekend show", 30], ["Drink minimum", 15]], reward: "$5 off a weeknight show" },
  Theater: { label: "Sample tickets", items: [["Preview ticket", 45], ["Standard ticket", 85], ["Program", 5]], reward: "Free drink at intermission" },
  Museum: { label: "Sample tickets", items: [["Guided tour", 30], ["Student tour", 25], ["Gift shop item", 15]], reward: "10% off in the gift shop" },
  Gifts: { label: "Sample shop items", items: [["Mug", 18], ["Notebook", 14], ["Gift card", 25]], reward: "10% off one item" },
  Fashion: { label: "Sample shop items", items: [["Accessory", 45], ["Gift card", 50]], reward: "10% off one item" },
  Vintage: { label: "Sample shop items", items: [["Vintage print", 40], ["Framing", 60]], reward: "10% off a print" },
  Diner: { label: "Sample menu", items: [["Burger", 16], ["Milkshake", 9], ["Pancakes", 14]], reward: "Free milkshake upgrade" },
  "Noodle Shop": { label: "Sample menu", items: [["Noodle bowl", 15], ["Dumplings", 9], ["Iced tea", 4]], reward: "Free side of dumplings" },
  Restaurant: { label: "Sample menu", items: [["House special", 22], ["Starter", 12], ["Dessert", 10]], reward: "Free dessert with an entrée" },
};

const CHECK_IN_TASK: BusinessTask = { id: "checkin", label: "Check in with a photo", type: "photo_checkin", points: 100 };
const DISCOVER_TASK: BusinessTask = { id: "discover", label: "Discover this business", type: "tap", points: 25 };
const REWARD_COSTS = [350, 450, 550, 650];

const neighborhoodBusinesses: Business[] = nyc.businesses.map((b, i): Business => {
  const template = TEMPLATES[b.category] ?? TEMPLATES.Restaurant;
  const hood = neighborhoods.find((n) => n.id === b.neighborhoodId)!;
  const catalog: CatalogItem[] = template.items.map(([name, priceUSD], j) => ({
    id: `${b.id}-${j + 1}`,
    name,
    priceUSD,
    isMock: true,
  }));

  return {
    id: b.id,
    neighborhoodId: b.neighborhoodId,
    name: b.name,
    category: b.category,
    categoryGroup: CATEGORY_GROUP_BY_RAW_CATEGORY[b.category] ?? "Food & Drink",
    address: b.address,
    description: b.description,
    dataStatus: "Name, category, address and location from public listings (OpenStreetMap). Menu and reward are illustrative.",
    mapPosition: { lat: b.lat, lng: b.lng },
    catalogLabel: template.label,
    catalog,
    checkInTask: CHECK_IN_TASK,
    bonusTasks: [DISCOVER_TASK],
    unlockPointsBonus: 150,
    badgeId: `${hood.id}-explorer`,
    badgeTitle: `${hood.name} Explorer`,
    reward: { title: template.reward, pointsCost: REWARD_COSTS[i % REWARD_COSTS.length], mockOnly: true, enabled: true },
  };
});

export const businesses: Business[] = [...eastVillageBusinesses, ...neighborhoodBusinesses];

/** Category templates exposed for the merchant portal (category list, suggested reward items). */
export const BUSINESS_CATEGORIES = Object.keys(TEMPLATES).sort();
export const sampleItemsFor = (category: string) => (TEMPLATES[category] ?? TEMPLATES.Restaurant).items.map(([name]) => name);

/** Turns a merchant registration into a full Business that the resident app, map and game logic use as-is. */
export function buildRegisteredBusiness(r: RegisteredBusiness): Business {
  const template = TEMPLATES[r.category] ?? TEMPLATES.Restaurant;
  return {
    id: r.id,
    neighborhoodId: r.neighborhoodId,
    name: r.name,
    category: r.category,
    categoryGroup: CATEGORY_GROUP_BY_RAW_CATEGORY[r.category] ?? "Food & Drink",
    address: r.address,
    description: r.description,
    dataStatus: "Registered by the business owner in the merchant portal.",
    mapPosition: { lat: r.lat, lng: r.lng },
    catalogLabel: template.label,
    catalog: template.items.map(([name, priceUSD], j) => ({ id: `${r.id}-${j + 1}`, name, priceUSD, isMock: true })),
    checkInTask: CHECK_IN_TASK,
    bonusTasks: [DISCOVER_TASK],
    unlockPointsBonus: 150,
    badgeId: "early-supporter",
    badgeTitle: "Early Supporter",
    // No reward until the merchant creates one; the store's reward override supplies it.
    reward: { title: "", pointsCost: 0, mockOnly: true, enabled: false },
  };
}

export function businessesIn(neighborhoodId: string, list: Business[] = businesses): Business[] {
  return list.filter((b) => b.neighborhoodId === neighborhoodId);
}
