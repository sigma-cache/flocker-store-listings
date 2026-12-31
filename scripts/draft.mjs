import { isDeepStrictEqual } from "node:util";

const recordKeys = { events: "id", posts: "id", listing: "route" };

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function rebaseDraft({ base, content }, defaults) {
  let conflicts = false;

  function merge(previous, saved, latest, path = []) {
    if (isDeepStrictEqual(saved, previous)) return latest;
    if (isDeepStrictEqual(latest, previous) || isDeepStrictEqual(saved, latest)) return saved;

    const key = path.length === 1 ? recordKeys[path[0]] : undefined;
    if (key && [previous, saved, latest].every(Array.isArray)) {
      const index = (rows) => new Map(rows.map((row) => [row[key], row]));
      const before = index(previous);
      const edited = index(saved);
      const current = index(latest);
      const ids = new Set([...current.keys(), ...edited.keys()]);
      return [...ids].map((id) => merge(before.get(id), edited.get(id), current.get(id), [...path, id]))
        .filter((row) => row !== undefined);
    }

    // Cast substitutions are a set. Mixing two sets member by member can duplicate faces.
    if (path.at(-1) !== "cast" && [previous, saved, latest].every(isObject)) {
      const keys = new Set([...Object.keys(latest), ...Object.keys(previous), ...Object.keys(saved)]);
      const own = (object, key) => Object.hasOwn(object, key) ? object[key] : undefined;
      return Object.fromEntries([...keys].map((key) => [
        key,
        merge(own(previous, key), own(saved, key), own(latest, key), [...path, key]),
      ]).filter(([, value]) => value !== undefined));
    }

    conflicts = true;
    return saved;
  }

  return { content: merge(base, content, defaults), conflicts };
}
