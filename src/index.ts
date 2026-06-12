import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerContextCommand } from "./context";
import { registerCacheStatus } from "./status";

export * from "./context/tokens";
export * from "./context/grid";
export * from "./context/breakdown";
export * from "./context/cache";

export default function (pi: ExtensionAPI) {
  registerContextCommand(pi);
  registerCacheStatus(pi);
}
