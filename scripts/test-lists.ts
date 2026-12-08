import {
  collapseDuplicateStarterLists,
  findListByRouteId,
  listIdsForOpen,
  listRouteId,
  resolveRouteListId,
} from "../lib/lists";

let failed = 0;
function assert(name: string, ok: boolean) {
  if (!ok) {
    failed += 1;
    console.error(`FAIL ${name}`);
  } else {
    console.log(`ok   ${name}`);
  }
}

const moviesA = {
  id: "aaaa-1111-2222-3333-444444444444",
  coupleId: "couple",
  title: "Movies to watch",
  starterKey: "movies" as string | null,
  createdAt: "2026-01-01T00:00:00.000Z",
  hiddenAt: null as string | null,
};
const moviesB = {
  id: "bbbb-1111-2222-3333-444444444444",
  coupleId: "couple",
  title: "Movies to watch",
  starterKey: "movies" as string | null,
  createdAt: "2026-02-01T00:00:00.000Z",
  hiddenAt: null as string | null,
};
const eat = {
  id: "cccc-1111-2222-3333-444444444444",
  coupleId: "couple",
  title: "Places to eat",
  starterKey: "places_eat" as string | null,
  createdAt: "2026-01-01T00:00:00.000Z",
  hiddenAt: null as string | null,
};

const collapsed = collapseDuplicateStarterLists(
  [moviesA, moviesB, eat],
  [
    { listId: moviesB.id, title: "Past Lives" },
    { listId: moviesB.id, title: "Dune" },
    { listId: moviesA.id, title: "Old leftover" },
  ]
);
const keeper = collapsed.lists.find((row) => row.starterKey === "movies" && !row.hiddenAt);
assert(
  "duplicate movie lists collapse onto the list with the films",
  keeper?.id === moviesB.id &&
    collapsed.entries.every((row) => row.listId === moviesB.id || row.listId === eat.id) &&
    collapsed.lists.some((row) => row.id === moviesA.id && row.hiddenAt)
);

assert(
  "route /hub/list/[id] uses the param, not the template",
  resolveRouteListId("/hub/list/[id]", moviesA.id) === moviesA.id
);
assert(
  "hyphenated uuid in the path still wins",
  resolveRouteListId(`/hub/list/${moviesA.id}`, moviesA.id) === moviesA.id
);
assert(
  "movies starter key opens the keeper",
  findListByRouteId(collapsed.lists, "movies")?.id === moviesB.id
);
assert(
  "old movie list uuid still opens the keeper",
  findListByRouteId(collapsed.lists, moviesA.id)?.id === moviesB.id
);
assert(
  "clicking movie by title finds the list",
  findListByRouteId(collapsed.lists, "movie")?.starterKey === "movies"
);
assert(
  "list route id for a starter is the key",
  listRouteId(moviesA) === "movies"
);

const openIds = listIdsForOpen(collapsed.lists, moviesB);
assert(
  "open movie pad includes both seeded ids",
  openIds.has(moviesA.id) && openIds.has(moviesB.id)
);

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("all ok");
