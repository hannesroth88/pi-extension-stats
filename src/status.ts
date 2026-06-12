import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { computeCacheStats, renderCacheStatus } from "./context/cache";

const STATUS_KEY = "cache-hit-rate";

/**
 * Registers an always-on footer segment showing the live prompt-cache hit
 * rate, sitting next to pi's built-in token/context display. Refreshes after
 * every assistant turn and on session lifecycle changes.
 */
export function registerCacheStatus(pi: ExtensionAPI) {
  const refresh = (ctx: { ui: { theme: any; setStatus: (k: string, v: string) => void }; sessionManager: { getBranch: () => any[] } }) => {
    try {
      const stats = computeCacheStats(ctx.sessionManager.getBranch());
      ctx.ui.setStatus(STATUS_KEY, renderCacheStatus(stats, ctx.ui.theme));
    } catch {
      // Never let a status update break the session.
    }
  };

  pi.on("session_start", async (_event, ctx) => refresh(ctx as any));
  pi.on("message_end", async (event, ctx) => {
    if ((event as any).message?.role !== "assistant") return;
    refresh(ctx as any);
  });
  pi.on("session_compact", async (_event, ctx) => refresh(ctx as any));
}
