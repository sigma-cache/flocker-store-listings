// A feed card and its details share their event cast. Other shots can stage a cast of their own.
window.flockerCast = {
  record(data, route) {
    const [type, id] = route.split("/");
    if (type === "feed" || type === "event") return data.events.find((event) => event.id === id);
    if (type === "post") return data.posts.find((post) => post.id === id);
    return data.listing.find((shot) => shot.route === route);
  },
  current(record, id) {
    return record?.cast?.[id] || id;
  },
  swap(data, record, from, to) {
    const people = data.people;
    if (record.cast && Object.entries(record.cast).some(([id, replacement]) =>
      !Object.hasOwn(people, id) || !Object.hasOwn(people, replacement),
    )) {
      const previous = record.cast;
      const repaired = {};
      // Remove retired people from a chain without breaking the surviving assignments.
      for (const [id, first] of Object.entries(previous)) {
        if (!Object.hasOwn(people, id)) continue;
        const visited = new Set();
        let replacement = first;
        while (!Object.hasOwn(people, replacement) && Object.hasOwn(previous, replacement) && !visited.has(replacement)) {
          visited.add(replacement);
          replacement = previous[replacement];
        }
        if (id !== replacement && Object.hasOwn(people, replacement)) repaired[id] = replacement;
      }
      if (Object.keys(repaired).length) record.cast = repaired;
      else delete record.cast;
    }
    const current = this.current(record, from);
    if (current === to) return;
    const other = Object.keys(people).find((id) => this.current(record, id) === to);
    const cast = record.cast ||= {};
    if (from === to) delete cast[from];
    else cast[from] = to;
    if (other === current) delete cast[other];
    else if (other) cast[other] = current;
  },
};
