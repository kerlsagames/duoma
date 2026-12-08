import {
  collapseErrandDuplicates,
  mergeErrandItems,
  preferErrandItem,
} from "../lib/errands";
import type { ErrandItem } from "../lib/types";

function row(partial: Partial<ErrandItem> & Pick<ErrandItem, "id" | "title">): ErrandItem {
  return {
    coupleId: "couple",
    kind: "grocery",
    notes: "",
    createdBy: "craig",
    createdAt: "2026-11-15T00:00:00.000Z",
    updatedAt: "2026-11-15T00:00:00.000Z",
    doneAt: null,
    doneBy: null,
    deletedAt: null,
    ...partial,
  };
}

let failed = 0;
function assert(name: string, ok: boolean) {
  if (!ok) {
    failed += 1;
    console.error(`FAIL ${name}`);
  } else {
    console.log(`ok   ${name}`);
  }
}

const ticked = preferErrandItem(
  row({
    id: "milk-a",
    title: "Milk",
    doneAt: "2026-11-15T10:02:00.000Z",
    updatedAt: "2026-11-15T10:02:00.000Z",
  }),
  row({
    id: "milk-b",
    title: "Milk",
    createdAt: "2026-11-15T10:03:00.000Z",
    updatedAt: "2026-11-15T10:03:00.000Z",
  })
);
assert("a later open duplicate does not untick milk", Boolean(ticked.doneAt));

const unticked = preferErrandItem(
  row({
    id: "bread",
    title: "Bread",
    doneAt: "2026-11-15T10:00:00.000Z",
    updatedAt: "2026-11-15T10:00:00.000Z",
  }),
  row({
    id: "bread",
    title: "Bread",
    updatedAt: "2026-11-15T10:05:00.000Z",
  })
);
assert("an explicit later untick reopens bread", !unticked.doneAt);

const collapsed = collapseErrandDuplicates([
  row({
    id: "eggs-a",
    title: "Eggs",
    doneAt: "2026-11-15T10:02:00.000Z",
    updatedAt: "2026-11-15T10:02:00.000Z",
  }),
  row({
    id: "eggs-b",
    title: "Eggs",
    createdAt: "2026-11-15T10:04:00.000Z",
    updatedAt: "2026-11-15T10:04:00.000Z",
  }),
]);
assert("duplicate eggs collapse to the ticked copy", collapsed.length === 1 && Boolean(collapsed[0]?.doneAt));

const removed = mergeErrandItems(
  [
    row({
      id: "apples",
      title: "Apples",
      deletedAt: "2026-11-15T10:06:00.000Z",
      updatedAt: "2026-11-15T10:06:00.000Z",
    }),
  ],
  [row({ id: "apples", title: "Apples" })]
);
assert("a removed grocery stays removed after sync", Boolean(removed[0]?.deletedAt));

const bounced = mergeErrandItems(
  [
    row({
      id: "milk",
      title: "Milk",
      doneAt: "2026-12-08T10:02:00.000Z",
      updatedAt: "2026-12-08T10:02:00.000Z",
    }),
  ],
  [
    row({
      id: "milk",
      title: "Milk",
      createdAt: "2026-12-08T09:00:00.000Z",
      updatedAt: "2026-12-08T10:01:00.000Z",
    }),
  ]
);
assert(
  "a live tick is not undone by an older open cloud copy",
  Boolean(bounced[0]?.doneAt)
);

const liveThenDisk = mergeErrandItems(
  [
    row({
      id: "bread-open",
      title: "Bread",
      createdAt: "2026-12-08T09:00:00.000Z",
      updatedAt: "2026-12-08T09:00:00.000Z",
    }),
  ],
  [
    row({
      id: "bread-open",
      title: "Bread",
      doneAt: "2026-12-08T10:02:00.000Z",
      updatedAt: "2026-12-08T10:02:00.000Z",
    }),
  ]
);
assert("pushing a tick over a stale open disk copy keeps it done", Boolean(liveThenDisk[0]?.doneAt));

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("all ok");
