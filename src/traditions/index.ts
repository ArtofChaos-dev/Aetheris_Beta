// Tradition registry and the user's saved choice of paths.
// Packs are listed alphabetically by name: equal cards, no ranking, nothing
// preselected. An empty choice means "Secular / just the tools".
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import type { TraditionId, TraditionPack } from './types';
import { buddhistPack } from './buddhist';
import { christianContemplativePack } from './christianContemplative';
import { hermeticPack } from './hermetic';
import { qliphothicPack } from './qliphothic';

export type { TraditionId, TraditionPack, PackArea, PackCard, PackContext, Quote, SourceCredit } from './types';

export const TRADITION_PACKS: readonly TraditionPack[] = [
  buddhistPack,
  christianContemplativePack,
  hermeticPack,
  qliphothicPack,
].sort((a, b) => a.name.localeCompare(b.name));

const BY_ID = new Map<string, TraditionPack>(TRADITION_PACKS.map((p) => [p.id, p]));

export const getPack = (id: TraditionId): TraditionPack | undefined => BY_ID.get(id);

export const STORAGE_KEY = 'aetheris_paths_v1';

/** The saved choice. `paths: []` = Secular / just the tools. */
export interface PathChoice {
  paths: TraditionId[];
}

/** Keep known ids only, in registry order, without duplicates. */
export function normalisePaths(ids: readonly unknown[]): TraditionId[] {
  const wanted = new Set(ids.filter((x): x is string => typeof x === 'string'));
  return TRADITION_PACKS.filter((p) => wanted.has(p.id)).map((p) => p.id);
}

/** Read the saved choice; null when there is none yet (show the picker). */
export function loadPathChoice(storage: Pick<Storage, 'getItem'> | null | undefined): PathChoice | null {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.paths)) return null;
    return { paths: normalisePaths(parsed.paths) };
  } catch {
    return null;
  }
}

/** Save the choice. Returns false if storage is blocked (the choice then lasts for the session). */
export function savePathChoice(storage: Pick<Storage, 'setItem'> | null | undefined, choice: PathChoice): boolean {
  try {
    if (!storage) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, paths: normalisePaths(choice.paths) }));
    return true;
  } catch {
    return false;
  }
}

/** localStorage, or null where it is blocked. */
export function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
