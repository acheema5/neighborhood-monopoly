/** Explorer levels, earned by properties collected across NYC. */
export const LEVELS = [
  { min: 0, title: "Newcomer" },
  { min: 3, title: "Regular" },
  { min: 8, title: "Local" },
  { min: 15, title: "Insider" },
  { min: 30, title: "Legend" },
];

export function levelFor(collected: number) {
  const index = LEVELS.findLastIndex((l) => collected >= l.min);
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const progress = next ? (collected - current.min) / (next.min - current.min) : 1;
  return { number: index + 1, title: current.title, next, progress };
}

export function timeAgo(timestamp: number, now = Date.now()) {
  const minutes = Math.round((now - timestamp) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days}d ago`;
}
