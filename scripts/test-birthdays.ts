import {
  collapseBirthdays,
  mergeBirthdays,
  preferBirthday,
  removeBirthday,
  type Birthday,
} from "../lib/birthdays";

function row(partial: Partial<Birthday> & Pick<Birthday, "id" | "name">): Birthday {
  return {
    circle: "family",
    month: 2,
    day: 14,
    year: 1988,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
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

const folded = collapseBirthdays([
  row({ id: "jeroen-a", name: "Jeroen" }),
  row({
    id: "jeroen-b",
    name: "Jeroen",
    createdAt: "2026-02-01T00:00:00.000Z",
    updatedAt: "2026-02-01T00:00:00.000Z",
  }),
]);
assert(
  "two Jeroens on the same day fold into one",
  folded.filter((item) => !item.deletedAt).length === 1
);

const afterRemove = removeBirthday(
  [
    row({ id: "jeroen-a", name: "Jeroen" }),
    row({ id: "jeroen-b", name: "Jeroen", updatedAt: "2026-02-01T00:00:00.000Z" }),
  ],
  "jeroen-a"
);
assert(
  "removing one Jeroen tombs the duplicate too",
  afterRemove.every((item) => Boolean(item.deletedAt))
);

const bounced = mergeBirthdays(
  [
    row({
      id: "jeroen-a",
      name: "Jeroen",
      deletedAt: "2026-12-08T11:00:00.000Z",
      updatedAt: "2026-12-08T11:00:00.000Z",
    }),
  ],
  [row({ id: "jeroen-a", name: "Jeroen" })]
);
assert("a deleted birthday stays gone after sync", Boolean(bounced[0]?.deletedAt));

const otherPhone = mergeBirthdays(
  [
    row({
      id: "jeroen-a",
      name: "Jeroen",
      deletedAt: "2026-12-08T11:00:00.000Z",
      updatedAt: "2026-12-08T11:00:00.000Z",
    }),
  ],
  [row({ id: "jeroen-b", name: "Jeroen", updatedAt: "2026-02-01T00:00:00.000Z" })]
);
assert(
  "the other phone’s extra Jeroen does not come back",
  otherPhone.every((item) => Boolean(item.deletedAt)) ||
    otherPhone.filter((item) => !item.deletedAt).length === 0
);

const readd = preferBirthday(
  row({
    id: "jeroen-a",
    name: "Jeroen",
    deletedAt: "2026-12-08T11:00:00.000Z",
    updatedAt: "2026-12-08T11:00:00.000Z",
  }),
  row({
    id: "jeroen-c",
    name: "Jeroen",
    createdAt: "2026-12-08T12:00:00.000Z",
    updatedAt: "2026-12-08T12:00:00.000Z",
  })
);
assert("adding Jeroen again after a delete is allowed", !readd.deletedAt);

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("all ok");
