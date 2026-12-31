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
    const current = this.current(record, from);
    if (current === to) return;
    const other = Object.keys(data.people).find((id) => this.current(record, id) === to);
    const cast = record.cast ||= {};
    if (from === to) delete cast[from];
    else cast[from] = to;
    if (other === current) delete cast[other];
    else if (other) cast[other] = current;
  },
};
