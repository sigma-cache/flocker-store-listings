import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { listingCast, rebaseDraft, unavailableCastIds } from "./draft.mjs";

test("keeps explicit edits and adopts current defaults by record identity", () => {
  const base = {
    events: [{ id: "pool", headline: "Pool", images: ["old.jpg"] }, { id: "tacos", headline: "Tacos" }],
    people: { maya: { name: "Maya", photo: "old-photo.jpg" } },
  };
  const content = structuredClone(base);
  content.events[0].headline = "My pool";
  content.people.maya.name = "My Maya";

  const defaults = structuredClone(base);
  defaults.events.reverse();
  defaults.events[1].images = ["new.jpg"];
  defaults.events.push({ id: "campfire", headline: "Campfire" });
  defaults.people.maya.photo = "new-photo.jpg";

  assert.deepEqual(rebaseDraft({ base, content }, defaults), {
    conflicts: false,
    content: {
      events: [
        { id: "tacos", headline: "Tacos" },
        { id: "pool", headline: "My pool", images: ["new.jpg"] },
        { id: "campfire", headline: "Campfire" },
      ],
      people: { maya: { name: "My Maya", photo: "new-photo.jpg" } },
    },
  });
});

test("keeps and flags conflicting edits, including an edited shot the repo removed", () => {
  const base = {
    listing: [{ route: "feed/pool", headline: "Pool" }, { route: "feed/tacos", headline: "Tacos" }],
    people: { maya: { name: "Maya" }, kai: { name: "Kai" } },
  };
  const content = {
    listing: [{ route: "feed/pool", headline: "My pool" }, { route: "feed/tacos", headline: "My tacos" }],
    people: base.people,
  };
  const defaults = {
    listing: [{ route: "feed/pool", headline: "New pool" }],
    people: { maya: { name: "Maya" } },
  };
  assert.deepEqual(rebaseDraft({ base, content }, defaults), {
    conflicts: true,
    content: { ...defaults, listing: content.listing },
  });
});

test("treats a cast substitution as one choice instead of combining two swaps", () => {
  const base = { events: [{ id: "pool", cast: { maya: "nina" } }] };
  const content = { events: [{ id: "pool", cast: { maya: "ava" } }] };
  const defaults = { events: [{ id: "pool", cast: { maya: "nina", lena: "ava" } }] };
  assert.deepEqual(rebaseDraft({ base, content }, defaults), { conflicts: true, content });
});

test("keeps an explicit field removal while picking up untouched defaults", () => {
  const base = { posts: [{ id: "pool", note: "Old", count: 2 }] };
  const content = { posts: [{ id: "pool", count: 2 }] };
  const defaults = { posts: [{ id: "pool", note: "New", count: 3 }] };
  assert.deepEqual(rebaseDraft({ base, content }, defaults), {
    conflicts: true,
    content: { posts: [{ id: "pool", count: 3 }] },
  });
});

test("keeps the unavailable swap visible without reintroducing a removed person", () => {
  const base = {
    people: { malik: { name: "Malik" }, leo: { name: "Leo" } },
    events: [{ id: "pool" }],
  };
  const content = {
    people: { malik: { name: "Malik" }, leo: { name: "My Leo" } },
    events: [{ id: "pool", cast: { malik: "leo", leo: "malik" } }],
  };
  const defaults = { people: { malik: { name: "Malik" } }, events: base.events };
  const result = rebaseDraft({ base, content }, defaults);
  assert.deepEqual(result, { content: { people: defaults.people, events: content.events }, conflicts: true });
  assert.deepEqual([...unavailableCastIds(listingCast(result.content, "feed/pool"), result.content.people)], ["leo"]);
});

const castContext = { window: {} };
runInNewContext(readFileSync(new URL("../frontend/cast.js", import.meta.url), "utf8"), castContext);
const casting = castContext.window.flockerCast;

test("one new selection clears a retired person in a chain of saved cast swaps", () => {
  const data = { people: { malik: {}, ben: {}, ari: {} } };
  const record = { cast: { malik: "ben", leo: "malik", ben: "leo" } };
  casting.swap(data, record, "malik", "ari");
  assert.equal(casting.current(record, "malik"), "ari");
  assert.equal(casting.current(record, "ari"), "ben");
  assert.equal(casting.current(record, "ben"), "malik");
  assert.equal(unavailableCastIds(record, data.people).size, 0);
});

test("one new selection clears a swap whose original person was retired", () => {
  const data = { people: { leo: {}, ben: {} } };
  const record = { cast: { malik: "leo", leo: "malik" } };
  casting.swap(data, record, "leo", "ben");
  assert.equal(casting.current(record, "leo"), "ben");
  assert.equal(casting.current(record, "ben"), "leo");
  assert.equal(unavailableCastIds(record, data.people).size, 0);
});
