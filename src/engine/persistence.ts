import type { ExperiencePackage, PlayerState } from "../types";
import { migrateState } from "./state";

function key(packageId: string): string {
  return `serendipity:save:${packageId}`;
}

export function loadState(pkg: ExperiencePackage): PlayerState | null {
  try {
    const raw = localStorage.getItem(key(pkg.id));
    if (!raw) return null;
    return migrateState(pkg, JSON.parse(raw) as PlayerState);
  } catch {
    return null;
  }
}

export function saveState(state: PlayerState): void {
  state.updatedAt = Date.now();
  localStorage.setItem(key(state.packageId), JSON.stringify(state));
}

export function clearState(packageId: string): void {
  localStorage.removeItem(key(packageId));
}
