import type { SessionEntry, Theme } from "@earendil-works/pi-coding-agent";

export type CacheStats = {
  /** Tokens read from the provider prompt cache (cheap hits). */
  cacheRead: number;
  /** Tokens written to the provider prompt cache (cache creation). */
  cacheWrite: number;
  /** Fresh (uncached) input tokens. */
  input: number;
  /** cacheRead / (cacheRead + cacheWrite + input). 0..1, or null if no data. */
  hitRate: number | null;
  /** Number of assistant turns counted. */
  turns: number;
};

/**
 * Walk every successful assistant message in the branch and sum its usage.
 * The "hit rate" is the share of prompt-input tokens that were served from the
 * provider's prompt cache instead of being processed fresh.
 *
 *   hitRate = cacheRead / (cacheRead + cacheWrite + input)
 *
 * cacheWrite (cache creation) is counted as a "miss" because those tokens were
 * not served from cache on this turn — they were paid for to populate it.
 */
export function computeCacheStats(entries: SessionEntry[]): CacheStats {
  let cacheRead = 0;
  let cacheWrite = 0;
  let input = 0;
  let turns = 0;

  for (const entry of entries) {
    if (entry.type !== "message") continue;
    const message = entry.message as any;
    if (message.role !== "assistant" || !message.usage) continue;
    if (message.stopReason === "aborted" || message.stopReason === "error") continue;

    const usage = message.usage;
    cacheRead += usage.cacheRead || 0;
    cacheWrite += usage.cacheWrite || 0;
    input += usage.input || 0;
    turns += 1;
  }

  const denom = cacheRead + cacheWrite + input;
  const hitRate = denom > 0 ? cacheRead / denom : null;

  return { cacheRead, cacheWrite, input, hitRate, turns };
}

export function formatHitRate(stats: CacheStats): string {
  if (stats.hitRate === null) return "?%";
  return `${Math.round(stats.hitRate * 100)}%`;
}

/** Color the percentage: green when caching well, yellow mid, red when cold. */
export function colorForHitRate(hitRate: number | null, theme: Theme): (s: string) => string {
  if (hitRate === null) return (s) => theme.fg("dim", s);
  if (hitRate >= 0.7) return (s) => theme.fg("success", s);
  if (hitRate >= 0.4) return (s) => theme.fg("warning", s);
  return (s) => theme.fg("error", s);
}

/** Footer segment, e.g. "⚡ cache 87%". Safe to call with no data. */
export function renderCacheStatus(stats: CacheStats, theme: Theme): string {
  const color = colorForHitRate(stats.hitRate, theme);
  const label = theme.fg("muted", "cache ");
  return `${color("⚡")}${label}${color(formatHitRate(stats))}`;
}
