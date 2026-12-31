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
    // The preview falls back to the original person if a saved replacement left the repo.
    // Repair that substitution and its reverse without transferring the missing ID.
    if (record.cast) {
      if (!Object.hasOwn(people, this.current(record, from))) delete record.cast[from];
      for (const [id, replacement] of Object.entries(record.cast)) {
        if (replacement === from && !Object.hasOwn(people, id)) delete record.cast[id];
      }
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
