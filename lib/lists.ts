export type StarterListKey =
  | "movies"
  | "places_eat"
  | "places_visit"
  | "activities"
  | "tv";

export type StarterListDef = {
  key: StarterListKey;
  title: string;
  emoji: string;
  accent: string;
  hint: string;
  /** Placeholder for the add field, e.g. "Movie name". */
  itemPlaceholder: string;
  /** Done button + vault verb, e.g. "Watched". */
  doneLabel: string;
  /** Vault folder title, e.g. "Movies watched". */
  vaultTitle: string;
};

/** Built-in couple lists — seeded once per couple. */
export const STARTER_LISTS: StarterListDef[] = [
  {
    key: "movies",
    title: "Movies to watch",
    emoji: "🎬",
    accent: "#FF6B4A",
    hint: "Date-night films, rewatches, cinema picks",
    itemPlaceholder: "Movie name",
    doneLabel: "Watched",
    vaultTitle: "Movies watched",
  },
  {
    key: "places_eat",
    title: "Places to eat",
    emoji: "🍜",
    accent: "#FFB020",
    hint: "Restaurants, food trucks, that bakery you keep meaning to try",
    itemPlaceholder: "Place name",
    doneLabel: "Went",
    vaultTitle: "Places we ate",
  },
  {
    key: "places_visit",
    title: "Places to visit",
    emoji: "🗺️",
    accent: "#2EC4B6",
    hint: "Day trips, cities, viewpoints, weekend escapes",
    itemPlaceholder: "Place name",
    doneLabel: "Visited",
    vaultTitle: "Places visited",
  },
  {
    key: "activities",
    title: "Activities to try",
    emoji: "🎯",
    accent: "#5B8CFF",
    hint: "Classes, hobbies, adventures, spontaneous plans",
    itemPlaceholder: "Activity name",
    doneLabel: "Tried",
    vaultTitle: "Activities tried",
  },
  {
    key: "tv",
    title: "TV shows to watch",
    emoji: "📺",
    accent: "#C084FC",
    hint: "Series to binge together, one episode at a time",
    itemPlaceholder: "Show name",
    doneLabel: "Watched",
    vaultTitle: "Shows watched",
  },
];

export const CUSTOM_LIST_ACCENTS = [
  "#FF6B4A",
  "#FFB020",
  "#2EC4B6",
  "#5B8CFF",
  "#F472B6",
  "#34D399",
  "#FBBF24",
  "#60A5FA",
];

export type ListFieldCopy = {
  itemPlaceholder: string;
  doneLabel: string;
  vaultTitle: string;
};

export function starterDef(key: string | null | undefined) {
  if (!key) return null;
  return STARTER_LISTS.find((row) => row.key === key) ?? null;
}

/** Placeholder + done verb + vault folder title for a list (starter or custom). */
export function listFieldCopy(input: {
  starterKey?: string | null;
  title?: string;
}): ListFieldCopy {
  const starter = starterDef(input.starterKey);
  if (starter) {
    return {
      itemPlaceholder: starter.itemPlaceholder,
      doneLabel: starter.doneLabel,
      vaultTitle: starter.vaultTitle,
    };
  }
  const title = (input.title ?? "").trim();
  const lower = title.toLowerCase();
  if (lower.includes("movie") || lower.includes("film")) {
    return {
      itemPlaceholder: "Movie name",
      doneLabel: "Watched",
      vaultTitle: title ? `${title} · watched` : "Movies watched",
    };
  }
  if (lower.includes("tv") || lower.includes("show")) {
    return {
      itemPlaceholder: "Show name",
      doneLabel: "Watched",
      vaultTitle: title ? `${title} · watched` : "Shows watched",
    };
  }
  if (lower.includes("eat") || lower.includes("food") || lower.includes("restaurant")) {
    return {
      itemPlaceholder: "Place name",
      doneLabel: "Went",
      vaultTitle: title ? `${title} · done` : "Places we ate",
    };
  }
  if (lower.includes("visit") || lower.includes("travel") || lower.includes("trip")) {
    return {
      itemPlaceholder: "Place name",
      doneLabel: "Visited",
      vaultTitle: title ? `${title} · visited` : "Places visited",
    };
  }
  if (lower.includes("activ") || lower.includes("try") || lower.includes("do")) {
    return {
      itemPlaceholder: "Activity name",
      doneLabel: "Tried",
      vaultTitle: title ? `${title} · tried` : "Activities tried",
    };
  }
  return {
    itemPlaceholder: "Name",
    doneLabel: "Done",
    vaultTitle: title ? `${title} · done` : "Done together",
  };
}

/** Clamp a 0–10 score to one decimal place. */
export function clampScore(value: number) {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(0, Math.min(10, value));
  return Math.round(clamped * 10) / 10;
}

export function averageScore(ratings: { stars: number }[]) {
  if (ratings.length === 0) return null;
  const sum = ratings.reduce((acc, row) => acc + row.stars, 0);
  return clampScore(sum / ratings.length);
}

export function scoreLabel(value: number | null) {
  if (value == null) return "Unrated";
  return Number.isInteger(value) ? `${value}/10` : `${value.toFixed(1)}/10`;
}

/** @deprecated use averageScore */
export function averageStars(ratings: { stars: number }[]) {
  return averageScore(ratings);
}

/** @deprecated use scoreLabel */
export function starsLabel(value: number | null) {
  return scoreLabel(value);
}

/** Expo Router can split a hyphenated id into an array — join it back. */
export function routeParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.filter(Boolean).join("-");
  return typeof value === "string" ? value.trim() : "";
}

function isRouteTemplate(value: string) {
  return !value || value.includes("[") || value.includes("]");
}

/**
 * Expo web sometimes leaves `/hub/list/[id]` in the path and puts the real id
 * in search params. Prefer a real param over that template segment.
 */
export function resolveRouteListId(
  pathname: string,
  param: string | string[] | undefined
): string {
  const fromParam = routeParam(param);
  const rawPath = decodeURIComponent(
    pathname.match(/\/list\/([^/?#]+)/)?.[1] ?? ""
  );
  const pathId = isRouteTemplate(rawPath) ? "" : rawPath;
  const paramId = isRouteTemplate(fromParam) ? "" : fromParam;
  if (pathId && paramId) {
    if (paramId.length > pathId.length && paramId.startsWith(pathId)) return paramId;
    return pathId;
  }
  return pathId || paramId;
}

export function listRouteId(list: { id: string; starterKey?: string | null }) {
  return list.starterKey || list.id;
}

export function listIdsForOpen<
  T extends { id: string; starterKey?: string | null; coupleId?: string },
>(lists: T[], list: T): Set<string> {
  const ids = new Set<string>([list.id]);
  if (!list.starterKey) return ids;
  for (const row of lists) {
    if (row.starterKey !== list.starterKey) continue;
    if (list.coupleId && row.coupleId && row.coupleId !== list.coupleId) continue;
    ids.add(row.id);
  }
  return ids;
}

function starterKeyFromNeedle(needle: string): StarterListKey | null {
  const text = needle.replace(/[-_]/g, " ").trim().toLowerCase();
  if (!text) return null;
  const exact = STARTER_LISTS.find((row) => row.key === needle || row.key.replace(/_/g, " ") === text);
  if (exact) return exact.key;
  if (text.includes("movie") || text.includes("film")) return "movies";
  if (text.includes("tv") || text.includes("show")) return "tv";
  if (text.includes("eat") || text.includes("food") || text.includes("restaurant")) {
    return "places_eat";
  }
  if (text.includes("visit") || text.includes("travel") || text.includes("trip")) {
    return "places_visit";
  }
  if (text.includes("activ") || text.includes("try")) return "activities";
  return null;
}

function pickStarterKeeper<
  T extends { id: string; createdAt?: string },
>(lists: T[], entryCount: (id: string) => number): T {
  return [...lists].sort((a, b) => {
    const byCount = entryCount(b.id) - entryCount(a.id);
    if (byCount) return byCount;
    const byAge = (a.createdAt ?? "").localeCompare(b.createdAt ?? "");
    if (byAge) return byAge;
    return a.id.localeCompare(b.id);
  })[0]!;
}

/** Two phones each seed Movies — keep one list and point every row at it. */
export function collapseDuplicateStarterLists<
  L extends {
    id: string;
    coupleId: string;
    starterKey: string | null;
    createdAt: string;
    hiddenAt: string | null;
  },
  E extends { listId: string },
>(lists: L[], entries: E[]): { lists: L[]; entries: E[] } {
  const countByList = new Map<string, number>();
  for (const row of entries) {
    countByList.set(row.listId, (countByList.get(row.listId) ?? 0) + 1);
  }
  const remap = new Map<string, string>();
  const nextLists = lists.map((row) => row);
  const groups = new Map<string, L[]>();
  for (const row of nextLists) {
    if (!row.starterKey) continue;
    const key = `${row.coupleId}:${row.starterKey}`;
    const group = groups.get(key) ?? [];
    group.push(row);
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const keeper = pickStarterKeeper(group, (id) => countByList.get(id) ?? 0);
    for (const extra of group) {
      if (extra.id === keeper.id) continue;
      remap.set(extra.id, keeper.id);
      const index = nextLists.findIndex((row) => row.id === extra.id);
      if (index >= 0) {
        nextLists[index] = {
          ...nextLists[index],
          hiddenAt: nextLists[index].hiddenAt ?? extra.createdAt,
        };
      }
    }
  }
  if (!remap.size) return { lists: nextLists, entries };
  return {
    lists: nextLists,
    entries: entries.map((row) => {
      const listId = remap.get(row.listId);
      return listId && listId !== row.listId ? { ...row, listId } : row;
    }),
  };
}

export function findListByRouteId<
  T extends {
    id: string;
    starterKey?: string | null;
    title?: string;
    coupleId?: string;
    createdAt?: string;
    hiddenAt?: string | null;
  },
>(lists: T[], routeId: string): T | null {
  if (!routeId || isRouteTemplate(routeId)) return null;
  const decoded = (() => {
    try {
      return decodeURIComponent(routeId);
    } catch {
      return routeId;
    }
  })();
  const exact =
    lists.find((row) => row.id === routeId || row.id === decoded) ??
    lists.find((row) => row.starterKey === routeId || row.starterKey === decoded);
  const prefixed =
    exact ??
    (() => {
      const hits = lists.filter(
        (row) => row.id.startsWith(routeId) || routeId.startsWith(row.id)
      );
      return hits.length === 1 ? hits[0]! : null;
    })();
  const byTitle = prefixed
    ? prefixed
    : (() => {
        const key = starterKeyFromNeedle(decoded);
        if (key) {
          const hit = lists.find((row) => row.starterKey === key);
          if (hit) return hit;
        }
        const needle = decoded.replace(/[-_]/g, " ").trim().toLowerCase();
        if (needle.length < 3) return null;
        const titled = lists.filter((row) =>
          (row.title ?? "").toLowerCase().includes(needle)
        );
        return titled.length === 1 ? titled[0]! : null;
      })();
  if (!byTitle) return null;
  if (!byTitle.starterKey) return byTitle;
  const group = lists.filter((row) => {
    if (row.starterKey !== byTitle.starterKey) return false;
    if (byTitle.coupleId && row.coupleId && row.coupleId !== byTitle.coupleId) {
      return false;
    }
    return true;
  });
  if (group.length <= 1) return byTitle;
  const visible = group.filter((row) => !row.hiddenAt);
  const pool = visible.length ? visible : group;
  return pickStarterKeeper(pool, () => 0);
}

export function formatDoneDate(iso: string | null | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
