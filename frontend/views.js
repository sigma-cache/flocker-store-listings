(() => {
  // Screen layout and wording adapted from the Flocker app. Edit people, photos,
  // events, and sample conversations in content.js.
  // SVG geometry copied from flocker-app/src/components/ui/icons.tsx: [viewBox, default stroke width, drawing].
  const paths = {
    arrow: ["0 0 24 24", 2.0, '<path d="M19 12H5M12 19l-7-7 7-7"/>'],
    add: [
      "0 0 24 24",
      1.5,
      '<g stroke="none"><path d="M10 11.5C11.7949 11.5 13.25 10.0449 13.25 8.25C13.25 6.45507 11.7949 5 10 5C8.20507 5 6.75 6.45507 6.75 8.25C6.75 10.0449 8.20507 11.5 10 11.5Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.25 19C4.25 16.1005 6.82436 13.75 10 13.75C11.2249 13.75 12.3607 14.0995 13.2954 14.6958" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 14.5V20M20.25 17.25H14.75" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></g>',
    ],
    more: [
      "0 0 24 24",
      0,
      '<circle cx="12" cy="5" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="19" r="1.9" fill="currentColor"/>',
    ],
    pencil: [
      "0 0 24 24",
      2.0,
      '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    ],
    calendar: [
      "0 0 24 24",
      2.0,
      '<path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    ],
    host: [
      "0 0 24 24",
      2.0,
      '<circle cx="8" cy="7.5" r="3.25"/><path d="M2 20v-.5a6 6 0 0 1 8.2-5.58"/><path d="M18 9.5v3.5" stroke-width="3.5"/><path d="M14 13a4 4 0 0 0 8 0M18 17v3"/>',
    ],
    grid: ["0 0 24 24", 2.0, '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'],
    bookmark: [
      "0 0 24 24",
      2.0,
      '<path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4.5L5 20V5a1 1 0 0 1 1-1z"/>',
    ],
    heart: [
      "0 0 24 24",
      2.0,
      '<path d="M12 20.5 4.3 13a4.8 4.8 0 0 1 6.8-6.8l.9.9.9-.9A4.8 4.8 0 0 1 19.7 13z"/>',
    ],
    heartFilled: [
      "0 0 24 24",
      0,
      '<path d="M12 20.5 4.3 13a4.8 4.8 0 0 1 6.8-6.8l.9.9.9-.9A4.8 4.8 0 0 1 19.7 13z" fill="currentColor"/>',
    ],
    chat: [
      "0 0 21 21",
      1.5,
      '<g stroke="none"><path d="M3.58809 15.5887C3.63731 15.409 3.52944 15.1592 3.42649 14.9792C3.39457 14.9254 3.3598 14.8734 3.32231 14.8233C2.43935 13.4843 1.96874 11.9156 1.96879 10.3116C1.95403 5.70761 5.77176 1.9715 10.4927 1.9715C14.6098 1.9715 18.0469 4.82372 18.8496 8.60987C18.9701 9.1712 19.031 9.74366 19.0313 10.3178C19.0313 14.9283 15.3608 18.7231 10.6399 18.7231C9.88891 18.7231 8.87623 18.5344 8.32375 18.3798C7.77127 18.2252 7.21961 18.0201 7.07729 17.9651C6.93159 17.9092 6.77686 17.8804 6.62078 17.8802C6.45059 17.8796 6.28204 17.9135 6.12532 17.9799L3.34282 18.984C3.28201 19.0102 3.21756 19.0271 3.15168 19.034C3.09957 19.0338 3.04801 19.0233 2.99998 19.0031C2.95195 18.9829 2.90841 18.9534 2.87187 18.9162C2.83532 18.8791 2.80651 18.8351 2.7871 18.7867C2.76768 18.7383 2.75805 18.6866 2.75875 18.6345C2.76218 18.5888 2.77042 18.5435 2.78336 18.4996L3.58809 15.5887Z" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10"/><path d="M6.5625 11.8137C7.28737 11.8137 7.875 11.226 7.875 10.5012C7.875 9.77629 7.28737 9.18866 6.5625 9.18866C5.83763 9.18866 5.25 9.77629 5.25 10.5012C5.25 11.226 5.83763 11.8137 6.5625 11.8137Z" fill="currentColor"/><path d="M10.5 11.8137C11.2249 11.8137 11.8125 11.226 11.8125 10.5012C11.8125 9.77629 11.2249 9.18866 10.5 9.18866C9.77513 9.18866 9.1875 9.77629 9.1875 10.5012C9.1875 11.226 9.77513 11.8137 10.5 11.8137Z" fill="currentColor"/><path d="M14.4376 11.8137C15.1624 11.8137 15.7501 11.226 15.7501 10.5012C15.7501 9.77629 15.1624 9.18866 14.4376 9.18866C13.7127 9.18866 13.1251 9.77629 13.1251 10.5012C13.1251 11.226 13.7127 11.8137 14.4376 11.8137Z" fill="currentColor"/></g>',
    ],
    question: [
      "0 0 24 24",
      2.0,
      '<path d="M8.1 9a3.9 3.9 0 1 1 5.4 3.6c-1.05.5-1.6 1.45-1.6 2.5v.5"/><path d="M12 18.6h.01"/>',
    ],
    wing: [
      "0 0 23 23",
      0,
      '<path d="M12.1799 10.9606C9.59001 11.8526 6.99444 12.72 4.46523 13.7543C6.92429 11.3369 14.4626 8.73469 17.0658 6.87665C17.7682 6.37517 17.9303 6.25667 18.3645 5.88222C21.38 3.54545 22.1157 0 22.1157 0C21.8758 0.124185 19.0073 2.26188 11.2499 5.63195C10.4204 5.99218 6.15169 7.81516 3.74855 9.65424C3.01292 10.2173 2.09812 11.1483 1.67911 11.6583C1.07146 12.3986 0.303592 13.7884 0.0419495 15.5431C0.00213435 15.8076 -0.0158773 16.2237 0.017302 16.5527C0.0504814 16.8816 0.0495334 17.2646 0.147175 17.6277C0.467593 18.8297 1.262 19.9427 2.28487 20.4678C6.45788 22.6103 9.61371 19.9209 9.69998 19.8431C9.70472 19.8479 5.80852 20.1749 3.94289 19.2724C3.92583 19.2639 3.87938 19.2525 3.89644 19.2535C4.15998 19.2724 4.43679 19.335 4.72023 19.3454C7.2229 19.4374 9.94835 18.9881 12.306 18.1643C13.2957 17.8182 14.0493 17.2589 14.8352 16.6134C15.3831 16.1631 15.804 15.6303 16.2581 15.0862C16.2951 15.0416 16.3245 14.926 16.351 14.8672C15.8505 15.0236 15.3518 15.1923 14.8504 15.3459C14.6958 15.3933 14.5612 15.4426 14.4039 15.4824C11.9818 16.0948 9.67154 16.3318 7.13474 16.6399C6.50054 16.7167 5.39994 16.7963 4.69748 16.8409C6.79821 16.2512 9.04492 15.5033 11.121 14.9297C12.3809 14.5818 13.4056 14.2463 14.51 13.65C15.896 12.902 16.9634 12.1067 18.0422 10.8866C19.1201 9.66656 19.9126 8.08533 20.5458 6.53159C20.5686 6.47566 20.5875 6.27373 20.5961 6.20074C18.2944 8.39437 15.7111 9.67793 12.7458 10.7634C12.5525 10.8345 12.3742 10.8951 12.1827 10.9606H12.1799Z" fill="currentColor"/>',
    ],
    downCaret: ["0 0 24 24", 2.0, '<path d="m6 9 6 6 6-6"/>'],
    next: ["0 0 24 24", 2.0, '<path d="m9 18 6-6-6-6"/>'],
    menu: ["0 0 24 24", 2.0, '<path d="M3 5.5h18M3 12h18M3 18.5h18"/>'],
    people: [
      "0 0 24 24",
      1.5,
      '<g stroke="none"><path d="M5.49325 5.66667C6.78191 5.66667 7.82658 4.622 7.82658 3.33333C7.82658 2.04467 6.78191 1 5.49325 1C4.20458 1 3.15991 2.04467 3.15991 3.33333C3.15991 4.622 4.20458 5.66667 5.49325 5.66667Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.49342 23H6.22542C6.93609 23 7.52142 22.4427 7.55742 21.7333L7.82675 16.3333L9.50142 15.8547C9.86275 15.752 10.0668 15.3707 9.95342 15.0133L8.39342 10.0747C8.24142 9.596 7.82809 9.24267 7.33342 9.156C6.60409 9.02934 5.98275 8.99867 5.49342 9.004C5.00409 8.99867 4.38275 9.02934 3.65342 9.156C3.15875 9.24267 2.74409 9.596 2.59342 10.0747L1.03342 15.0133C0.920086 15.3707 1.12542 15.752 1.48542 15.8547L3.16009 16.3333L3.42942 21.7333C3.46542 22.4427 4.05075 23 4.76142 23H5.49342Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.8746 5.66667C19.1633 5.66667 20.2079 4.622 20.2079 3.33333C20.2079 2.04467 19.1633 1 17.8746 1C16.5859 1 15.5413 2.04467 15.5413 3.33333C15.5413 4.622 16.5859 5.66667 17.8746 5.66667Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.9759 18.156L20.7599 10.1213C20.6212 9.62133 20.2159 9.244 19.7039 9.15733C19.1732 9.068 18.5586 9.004 17.8759 9.004C17.1932 9.004 16.5799 9.068 16.0479 9.15733C15.5359 9.244 15.1292 9.62 14.9919 10.1213C14.2532 12.8 13.5146 15.4787 12.7759 18.156C12.6586 18.58 12.9786 19 13.4186 19H15.5426L15.7746 21.7773C15.8319 22.468 16.4092 23 17.1039 23H18.6506C19.3439 23 19.9212 22.468 19.9799 21.7773L20.2119 19H22.3359C22.7759 19 23.0959 18.58 22.9786 18.156H22.9759Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></g>',
    ],
    lock: [
      "0 0 24 24",
      2.0,
      '<path d="M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    ],
    search: ["0 0 24 24", 2.0, '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>'],
    sort: [
      "0 0 24 24",
      2.0,
      '<path d="M7 4v16"/><path d="m3.5 7.5 3.5-3.5 3.5 3.5"/><path d="M17 20V4"/><path d="m13.5 16.5 3.5 3.5 3.5-3.5"/>',
    ],
    camera: [
      "0 0 24 24",
      1.8,
      '<path d="M3 9a2 2 0 0 1 2-2h1.6a2 2 0 0 0 1.7-1l.5-.9a2 2 0 0 1 1.7-1h3a2 2 0 0 1 1.7 1l.5.9a2 2 0 0 0 1.7 1H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.4"/>',
    ],
    image: [
      "0 0 24 24",
      2.0,
      '<path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    ],
    document: [
      "0 0 24 24",
      2.0,
      '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    ],
    info: [
      "0 0 24 24",
      1.8,
      '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.01"/>',
    ],
    up: [
      "0 0 24 24",
      2.0,
      '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    ],
    down: [
      "0 0 24 24",
      2.0,
      '<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
    ],
    close: ["0 0 24 24", 2.0, '<path d="M18 6 6 18M6 6l12 12"/>'],
    pin: [
      "0 0 24 24",
      2.0,
      '<path d="M20 10.5c0 5.2-8 11.5-8 11.5s-8-6.3-8-11.5a8 8 0 0 1 16 0z"/><circle cx="12" cy="10.3" r="2.8"/>',
    ],
    check: ["0 0 24 24", 2.5, '<path d="M20 6 9 17l-5-5"/>'],
    plus: ["0 0 24 24", 2.5, '<path d="M5 12h14M12 5v14"/>'],
    share: [
      "0 0 24 24",
      2.0,
      '<path d="M13.5 4.6 21.4 11.8 13.5 19V15.1C8.4 15.1 5.1 16.7 2.6 19.6 3.4 13 7.4 9.1 13.5 8.5Z"/>',
    ],
    send: ["0 0 24 24", 2.0, '<path d="M21 3 10.5 13.5"/><path d="M21 3l-6.8 18-3.7-7.5L3 9.8z"/>'],
    flag: ["0 0 24 24", 2.0, '<path d="M5 21V4"/><path d="M5 5h11l-2 3.5L16 12H5z"/>'],
  };

  function icon(name, size = 20, strokeWidth) {
    const [viewBox, stroke, ink] = paths[name];
    return `<svg width="${size}" height="${size}" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="${stroke && (strokeWidth ?? stroke)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ink}</svg>`;
  }

  // The app's own short date, "Aug 16 · 4pm" (lib/dates.ts dayAndTime), from "Sun, Aug 16 at 4:00 PM".
  const START = /^(\w+, )(\w+ \d+) at (\d+)(:\d+) (AM|PM)$/;
  const hour = (h, m, half) => `${h}${m === ":00" ? "" : m}${half.toLowerCase()}`;
  function dayAndTime(item) {
    const at = START.exec(item.start ?? "");
    return at ? `${at[2]} · ${hour(at[3], at[4], at[5])}` : (item.when ?? "");
  }
  // "Tue, Aug 18 · 7–9pm" (whenLine).
  function whenLine(item) {
    const at = START.exec(item.start ?? "");
    const end = /^(\d+)(:\d+) (AM|PM)$/.exec(item.end ?? "");
    if (!at) return item.when ?? "";
    const from = hour(at[3], at[4], end && end[3] === at[5] ? "" : at[5]);
    return `${at[1]}${at[2]} · ${from}${end ? `–${hour(end[1], end[2], end[3])}` : ""}`;
  }
  const mutualsLabel = (count) => `${count} mutual${count === 1 ? "" : "s"}`;

  const button = (action, label, body, attributes = "") =>
    `<button type="button" class="zoe-icon-button" aria-label="${label}" data-action="${action}" ${attributes}>${body}</button>`;
  const back = () => button("secondary-back", "Back", icon("arrow", 24));
  const picture = (src, e, className = "") =>
    src ? `<img class="${className}" src="${e(src)}" alt="">` : "";
  function identifiable(person, id) {
    const entry = person(id);
    return entry && { ...entry, id };
  }
  const profileLink = (id) => `#profile/${encodeURIComponent(id)}`;
  const eventLink = (id) => `#event/${encodeURIComponent(id)}`;
  const chatLink = (id) => `#chat/${encodeURIComponent(id)}`;

  function header(title, { left = "", right = "", beside = "", layout = "" } = {}) {
    return `<header class="zoe-header ${layout}">${left}
      <div class="zoe-header-title"><h1>${title}</h1>${beside}</div>
      <div class="zoe-header-actions">${right}</div>
    </header>`;
  }

  function search(value, placeholder, kind, e) {
    return `<label class="zoe-search">${icon("search", 18)}
      <input type="search" data-search="${kind}" value="${e(value ?? "")}" placeholder="${placeholder}" aria-label="${placeholder}">
    </label>`;
  }

  function tab(action, value, label, active, contents = label) {
    return `<button type="button" data-action="${action}" data-value="${value}" aria-label="${label}" aria-pressed="${active}">${contents}</button>`;
  }

  function menu(label, entries, glyph = "more", size = 20) {
    return `<details class="zoe-menu"><summary class="zoe-icon-button" aria-label="${label}">${icon(glyph, size)}</summary><div class="zoe-menu-items">${entries}</div></details>`;
  }

  const profileTabs = [
    ["calendar", "Calendar", "calendar"],
    ["rsvp", "Events", "wing"],
    ["hosting", "Hosting", "host"],
    ["posts", "Posts", "grid"],
    ["saved", "Saved", "bookmark"],
    ["liked", "Liked", "heart"],
  ];

  function tile(item, answer, saved, ctx) {
    const { e, person, state } = ctx;
    const isPost = Boolean(item.author);
    const glyph = { going: ["wing", 0.6], maybe: ["question", 0.64], cant: ["close", 0.56] };
    // The corner says your answer; on Saved, what kind it is where there is none (ContentGrid `fold`).
    const [name, scale] =
      (!isPost && glyph[answer]) || (saved ? [isPost ? "grid" : "calendar", 0.56] : []);
    const label = isPost ? person(item.author)?.name : item.title;
    const count = (glyphName, value, strokeWidth) =>
      `${icon(glyphName, 10, strokeWidth)}<b>${e(value)}</b>`;
    return `<a class="zoe-tile${item.status === "ended" ? " zoe-tile-ended" : ""}" href="${isPost ? `#post/${encodeURIComponent(item.id)}` : eventLink(item.id)}">
      <img src="${e(item.images[0])}" style="object-position:${e(item.positions?.[0] ?? "50% 50%")}" alt=""><i class="zoe-tile-tone"></i>
      ${name ? `<span class="zoe-tile-badge" aria-label="${answer ?? (isPost ? "Post" : "Event")}">${icon(name, 22 * scale, 2.4)}</span>` : ""}
      <span class="zoe-tile-caption">
        <strong>${e(label)}</strong>${isPost ? "" : `<small>${e(dayAndTime(item))}</small>`}
        <span class="zoe-tile-counts${isPost ? " is-post" : ""}">${
          isPost
            ? count("heartFilled", (item.likes ?? 0) + (state.likes[item.id] ? 1 : 0)) +
              count("chat", item.comments ?? 0, 2.2)
            : count("wing", item.guests?.length ?? 0) +
              count("question", item.maybe?.length ?? 0, 2.6)
        }</span>
      </span>
    </a>`;
  }

  function eventCalendar(events, e) {
    return `<div class="zoe-plans">${events
      .map(
        (item) => `
      <a class="zoe-plan" href="${eventLink(item.id)}">
        ${picture(item.images[0], e)}
        <span><small>${e(item.when ?? item.start ?? "")}</small><strong>${e(item.title)}</strong><small>${e(item.place)}</small></span>
        ${icon("next", 16)}
      </a>`,
      )
      .join("")}</div>`;
  }

  function profile(ctx) {
    const { data, state, id, person, e } = ctx;
    const owner = identifiable(person, id ?? data.me);
    const own = owner.id === data.me;
    const key = own ? (state.profileTab ?? "rsvp") : (state.guestProfileTabs?.[owner.id] ?? "rsvp");
    const tabs = own ? profileTabs : profileTabs.slice(1, 4);
    const collection =
      own && profileTabs.some(([tab]) => window.location.hash === profileLink(tab));
    const all = [...data.events, ...data.posts];
    const isAttending = (item) =>
      own ? ["going", "maybe"].includes(state.rsvp[item.id]) : item.guests.includes(owner.id);
    const items =
      {
        calendar: data.events.filter((item) => isAttending(item) || item.host === owner.id),
        rsvp: data.events.filter(isAttending),
        hosting: data.events.filter((item) => item.host === owner.id),
        posts: data.posts.filter((item) => item.author === owner.id),
        saved: all.filter((item) => state.saved[item.id]),
        liked: all.filter((item) => state.likes[item.id]),
      }[key] ?? [];
    const thread = data.threads.find((item) => item.person === owner.id);
    const alreadyFollowing =
      state.followingPeople?.[owner.id] ?? data.following?.includes(owner.id);
    const alreadyFriends = state.friendsPeople?.[owner.id] || data.friends?.includes(owner.id);
    const followName = alreadyFollowing ? "Following" : "Follow";
    const relationName = state.friendRequests?.[owner.id] ? "Requested" : "Add friend";
    const photoActions = own
      ? `<div class="zoe-profile-photo-actions">
      <a class="zoe-icon-button" href="edit.html" aria-label="Edit profile">${icon("pencil", 24)}<span>Edit</span></a>
      <a class="zoe-icon-button" href="edit.html" aria-label="Add a profile video">${icon("plus", 24)}<span>Add video</span></a>
      ${button("share-profile", "Share profile", icon("share", 24) + "<span>Share</span>")}
    </div>`
      : `<div class="zoe-profile-photo-actions">
      ${alreadyFriends ? '<span class="zoe-photo-relation"><span aria-hidden="true">✓</span>Friends</span>' : button("friend-request", relationName, icon("add", 23) + `<span>${relationName}</span>`, `data-id="${e(owner.id)}"`)}
      ${button("follow-person", followName, icon("plus", 23) + `<span>${followName}</span>`, `data-id="${e(owner.id)}"`)}
      ${thread ? `<a class="zoe-icon-button" href="${chatLink(thread.id)}" aria-label="Message">${icon("chat", 22)}<span>Message</span></a>` : ""}
    </div>`;
    const profileActions = own
      ? menu(
          "Profile options",
          `<a href="#friends">${icon("add", 16)} Friends</a><a href="#inbox">${icon("chat", 16)} Inbox</a>`,
          "menu",
          24,
        )
      : thread
        ? `<a class="zoe-icon-button" href="${chatLink(thread.id)}" aria-label="Message">${icon("chat", 22)}</a>`
        : "";
    const firstStats = `
        <a href="#friends"><strong>${e(owner.friendsCount ?? (own ? (data.friends?.length ?? 0) + Object.keys(state.friendsPeople ?? {}).length : (owner.mutuals ?? 0)))}</strong>Friends</a>
        <a href="#friends" data-action="friend-jump" data-value="following"><strong>${e(owner.followingCount ?? (own ? data.following?.length : undefined) ?? 0)}</strong>Following</a>
        <a href="#friends" data-action="friend-jump" data-value="followers"><strong>${e(owner.followersCount ?? (own ? data.followers?.length : undefined) ?? 0)}</strong>Followers</a>`;
    const eventStats = `
        <button type="button" data-action="profile-tab" data-value="rsvp"><strong>${e(owner.eventsCount ?? data.events.filter(isAttending).length)}</strong>Events</button>
        <button type="button" data-action="profile-tab" data-value="hosting"><strong>${e(owner.hostedCount ?? data.events.filter((item) => item.host === owner.id).length)}</strong>Hosting</button>
        <button type="button" data-action="profile-tab" data-value="posts"><strong>${e(owner.postsCount ?? data.posts.filter((item) => item.author === owner.id).length)}</strong>Posts</button>`;
    const name = `<strong>${e(owner.name)}</strong>${owner.place ? `<span>${e(owner.place)}</span>` : ""}`;
    const hero = `<section class="zoe-profile-hero">
        <div class="zoe-profile-photo">
          ${picture(owner.profilePhoto ?? owner.photo, e)}
          <div class="zoe-profile-foot">${photoActions}
            <div class="zoe-profile-name">${name}</div>
            ${owner.bio ? `<p class="zoe-profile-bio">${e(owner.bio)}</p>` : ""}
          </div>
        </div>
        <div class="zoe-profile-stats">${firstStats}${eventStats}</div>
        ${button(own ? "profile-tab" : "profile-content", "Show posts and events", icon("downCaret", 22), `data-value="${key}"`)}
      </section>`;
    const compact = `<section class="zoe-profile-compact">
      <a href="#profile" aria-label="Show profile photo">${picture(owner.profilePhoto ?? owner.photo, e)}</a>
      <div class="zoe-profile-compact-text">
        <div class="zoe-profile-name">${name}</div>
        <div class="zoe-profile-stats">${firstStats}</div>
        ${owner.bio ? `<p class="zoe-profile-bio" data-folded-bio="${e(owner.bio)}">${e(owner.bio)}</p>` : ""}
        ${own ? '<div class="zoe-fold-actions"><a class="zoe-row-button is-quiet" href="edit.html">Edit</a><button type="button" class="zoe-row-button is-quiet" data-action="share-profile">Share</button></div>' : ""}
      </div>
    </section>`;
    return `${header(e(owner.handle || owner.name), { left: own ? "" : back(), right: profileActions, layout: "profile-header" })}
      <div class="scroll zoe-scroll zoe-profile${own ? " own-profile" : ""}">
        ${collection ? compact : hero}
        <nav class="zoe-profile-tabs" aria-label="Profile content">
          ${tabs.map(([value, label, glyph]) => tab("profile-tab", value, label, key === value, key === value ? `<span>${label}</span>` : icon(glyph, 20))).join("")}
        </nav>
        ${
          items.length
            ? key === "calendar"
              ? eventCalendar(items, e)
              : `<div class="zoe-tiles">${items.map((item) => tile(item, state.rsvp[item.id], key === "saved", ctx)).join("")}</div>`
            : `<p class="zoe-empty">${{ rsvp: "No events to show.", saved: "No saved events or posts yet.", hosting: "No hosted events yet.", liked: "No likes yet.", posts: "No posts yet.", calendar: "No events on the calendar yet." }[key]}</p>`
        }
      </div>
      ${
        collection && ["calendar", "rsvp", "hosting"].includes(key)
          ? `<div class="zoe-inbox-search"><label class="zoe-search">${icon("search", 18)}<input type="search" placeholder="Search ${{ calendar: "calendar", rsvp: "events", hosting: "hosting" }[key]}" aria-label="Search events"></label></div>`
          : ""
      }`;
  }

  const friendTabs = [
    ["friends", "Friends"],
    ["following", "Following"],
    ["followers", "Followers"],
    ["pending", "Pending"],
  ];

  function row(
    { image, name, detail, detailEnd, right, href, unread, time, compact, small, match = name },
    e,
  ) {
    return `<div class="zoe-row${compact ? " zoe-row-compact" : ""}${small ? " zoe-row-small" : ""}" data-match="${e(match)}">
      <a class="zoe-row-link" href="${href}">
        <span class="zoe-row-avatar">${picture(image, e)}</span>
        <span class="zoe-row-copy">
          <span class="zoe-row-heading"><strong${unread ? ' class="zoe-unread"' : ""}>${e(name)}</strong>${unread ? '<i class="zoe-dot" aria-label="Unread"></i>' : ""}${time ? `<time>${e(time)}</time>` : ""}</span>
          ${detail ? `<small>${e(detail)}${detailEnd ? ` <b>${e(detailEnd)}</b>` : ""}</small>` : ""}
        </span>
      </a>
      ${right ?? ""}
    </div>`;
  }

  function friends(ctx) {
    const { data, state, e } = ctx;
    const people = Object.keys(data.people)
      .filter((id) => id !== data.me)
      .map((id) => identifiable(ctx.person, id));
    const [, , third, ...rest] = people;
    const seed = data.connections ?? {
      friends: data.friends ?? rest.slice(0, 7).map((person) => person.id),
      following: data.following ?? people.slice(2, 9).map((person) => person.id),
      followers: data.followers ?? people.slice(4, 12).map((person) => person.id),
      pending: data.pending ?? (third ? [third.id] : []),
      suggestions:
        data.suggestions ??
        people
          .filter(
            (person) => !data.friends?.includes(person.id) && !data.pending?.includes(person.id),
          )
          .slice(0, 2)
          .map((person) => person.id),
    };
    const key = state.friendsTab ?? "friends";
    const peopleIn = (ids) => ids.map((id) => identifiable(ctx.person, id)).filter(Boolean);
    const countIn = (value) => seed[value]?.length ?? 0;
    const active = (seed[key] ?? []).filter(
      (id) =>
        !(key === "pending" && state.pendingResponses?.[id]) &&
        !(key === "following" && state.followingPeople?.[id] === false),
    );
    if (key === "friends") {
      active.push(
        ...people
          .filter((person) => state.friendsPeople?.[person.id] && !active.includes(person.id))
          .map((person) => person.id),
      );
    }
    if (key === "following") {
      active.push(
        ...people
          .filter((person) => state.followingPeople?.[person.id] && !active.includes(person.id))
          .map((person) => person.id),
      );
    }
    const isFriend = (id) => Boolean(state.friendsPeople?.[id] || data.friends?.includes(id));
    // PersonActions: Message and the dots where two people may talk, else the follow.
    const actionsFor = (person) => {
      const thread = data.threads.find((item) => item.person === person.id && !item.event);
      const follows = state.followingPeople?.[person.id] ?? data.following?.includes(person.id);
      const followsMe = data.followers?.includes(person.id);
      if (isFriend(person.id) || (follows && followsMe))
        return `<a class="zoe-row-button is-outline" href="${thread ? chatLink(thread.id) : profileLink(person.id)}">Message</a>${menu(`More for ${e(person.name)}`, `<a href="${profileLink(person.id)}">View profile</a>`)}`;
      const requested = state.friendRequests?.[person.id];
      return `<button type="button" class="zoe-row-button ${follows ? "is-quiet" : "is-primary"}" data-action="follow-person" data-id="${e(person.id)}">${follows ? "Following" : followsMe ? "Follow back" : "Follow"}</button>${button("friend-request", requested ? "Cancel friend request" : "Send friend request", icon(requested ? "check" : "add", 20), `data-id="${e(person.id)}"`)}`;
    };
    const personRow = (person, right = actionsFor(person), detail = person.name) =>
      row(
        {
          image: person.photo,
          name: person.handle || person.name,
          detail,
          href: profileLink(person.id),
          match: [person.name, person.handle, person.place].filter(Boolean).join(" "),
          right,
        },
        e,
      );
    const suggestions = peopleIn(seed.suggestions ?? []).filter(
      (person) => !state.friendsPeople?.[person.id],
    );
    const looking = Boolean(state.peopleSearch);
    const sort = (people) =>
      [...people].sort((left, right) => {
        const result = (left.handle || left.name).localeCompare(right.handle || right.name);
        return state.friendSortDesc ? -result : result;
      });
    return `${header(looking ? "Find people" : "Friends", {
      left: looking ? button("people-search", "Back to Friends", icon("arrow", 24)) : back(),
      layout: "friends-header",
      right: looking ? "" : button("people-search", "Search people", icon("add", 26)),
    })}
      ${looking ? "" : `<nav class="zoe-line-tabs" aria-label="Friend lists">${friendTabs.map(([value, label]) => tab("friends-tab", value, label, value === key, `${label}<span>· ${countIn(value)}</span>`)).join("")}</nav>`}
      <div class="scroll zoe-scroll zoe-friends" data-filter-list="friends">
        ${
          !looking && key === "friends" && suggestions.length
            ? `<section class="zoe-suggestions" data-filter-section>
          <h2 class="zoe-list-title">People you may know</h2>
          ${suggestions
            .map((person) => {
              const asked = state.friendRequests?.[person.id];
              return personRow(
                person,
                `${asked ? "" : `<span class="zoe-suggest-close" aria-hidden="true">${icon("close", 18, 2.2)}</span>`}<button type="button" class="zoe-row-button is-narrow ${asked ? "is-quiet" : "is-primary"}" data-action="friend-request" data-id="${e(person.id)}">${asked ? "Requested" : "Add Friend"}</button>`,
                person.mutuals
                  ? `${person.mutuals} mutual ${person.mutuals === 1 ? "friend" : "friends"}`
                  : "Follows you",
              );
            })
            .join("")}
        </section>`
            : ""
        }
        <section class="zoe-people" data-filter-section>
          ${!looking && key === "friends" && suggestions.length ? '<h2 class="zoe-list-title">Your friends</h2>' : ""}
          ${sort(looking ? people : peopleIn(active))
            .map((person) =>
              personRow(
                person,
                !looking && key === "pending"
                  ? `<span class="zoe-friend-decisions">
            ${button("friend-response", "Ignore friend request", icon("close", 18), `data-id="${e(person.id)}" data-value="ignore"`)}
            ${button("friend-response", "Accept friend request", icon("check", 21), `data-id="${e(person.id)}" data-value="accept"`)}
          </span>`
                  : undefined,
              ),
            )
            .join("")}
        </section>
        <p class="zoe-empty" data-no-results hidden>${key === "pending" ? "No pending friend requests." : "Nobody found."}</p>
      </div>
      <div class="zoe-inbox-search">${search(state.friendSearch, looking ? "Search people" : key === "pending" ? "Search pending requests" : `Search ${key}`, "friends", e)}
        ${button("friend-sort", state.friendSortDesc ? "Sort A to Z" : "Sort Z to A", icon("sort", 18))}
      </div>`;
  }

  function inbox(ctx) {
    const { data, state, e, person, event } = ctx;
    const campfire = event("campfire") ?? data.events[0];
    const tacos = event("tacos") ?? data.events[1] ?? campfire;
    // Every row is one the app writes itself (inbox/lib/activityText.ts).
    const soccer = event("soccer") ?? campfire;
    const activity = data.activity ?? [
      {
        event: tacos.id,
        title: tacos.title,
        detail: `Tomorrow at 7pm · ${tacos.place}`,
        time: "8m",
        unread: true,
      },
      {
        event: soccer.id,
        person: "theo",
        detail: `Accepted your invite to ${tacos.title}`,
        time: "42m",
        unread: true,
      },
      { event: campfire.id, person: "izzy", detail: "Commented on your post", time: "2h" },
      {
        event: soccer.id,
        title: soccer.title,
        detail: "Moved to Aug 21 · 6:30pm",
        time: "1d",
        day: "Yesterday",
      },
      {
        person: "malik",
        detail: "Accepted your friend request",
        time: "1d",
        day: "Yesterday",
      },
      {
        event: campfire.id,
        title: campfire.title,
        detail: "You're in!",
        time: "3d",
        day: "Last 7 days",
      },
      {
        event: campfire.id,
        person: "dev",
        detail: "Reacted to your post",
        time: "4d",
        day: "Last 7 days",
      },
    ];
    const mode = state.inboxTab;
    const presence = state.inboxPresence ?? "Available";
    const status = `<details class="zoe-menu zoe-presence">
      <summary class="zoe-presence-pill" data-presence="${presence.toLowerCase()}" aria-label="Status: ${presence}">${presence}</summary>
      <div class="zoe-menu-items">${["Available", "Snoozed", "Offline"].map((value) => `<button type="button" data-action="inbox-presence" data-value="${value}">${value}</button>`).join("")}</div>
    </details>`;
    // The time itself, with its date once it is not today's (conversationStamp).
    const chatStamp = (thread, sent) => {
      const clock = thread.messages.at(-1)?.time ?? thread.time;
      return sent ? "Now" : /d$/.test(thread.time) ? `Aug 16, ${clock}` : clock;
    };
    const threadRows = data.threads
      .map((thread) => {
        const participant = thread.person ? identifiable(person, thread.person) : null;
        const item = thread.event ? event(thread.event) : null;
        const sent = state.chatMessages?.[thread.id]?.at(-1)?.text;
        const title = thread.title ?? participant?.name ?? item?.title;
        return row(
          {
            image: item?.images[0] ?? participant?.photo,
            name: title,
            detail: sent ?? thread.preview,
            href: chatLink(thread.id),
            match: `${title} ${thread.preview ?? ""} ${sent ?? ""}`,
            unread: thread.unread && !state.readChats?.[thread.id],
            time: chatStamp(thread, sent),
          },
          e,
        );
      })
      .join("");
    const newCount = (items) => {
      const count = items.filter((item) => item.unread && !state.readChats?.[item.id]).length;
      return count ? `<span>·</span><b>${count}</b>` : "";
    };
    const activityRow = (item, compact) => {
      const who = item.person ? person(item.person) : null;
      const name = item.title ?? who?.name;
      return row(
        {
          image: item.title ? event(item.event)?.images[0] : who?.photo,
          name,
          detail: item.detail,
          href: item.review
            ? `#review/${encodeURIComponent(item.event)}`
            : item.event
              ? eventLink(item.event)
              : profileLink(item.person),
          match: `${name} ${who?.name ?? ""} ${item.detail}`,
          time: item.time,
          unread: item.unread,
          compact,
          small: true,
        },
        e,
      );
    };
    return `${header(mode === "activity" ? "Activity" : mode === "new" ? "New message" : "Inbox", {
      beside: mode === "activity" || mode === "new" ? "" : status,
      left:
        mode === "activity" || mode === "new"
          ? button("inbox-tab", "Back to Inbox", icon("arrow", 24), 'data-value="all"')
          : "",
      right:
        mode === "activity"
          ? `<span class="zoe-activity-filter">All ${icon("downCaret", 14)}</span>`
          : mode === "new"
            ? ""
            : button("inbox-tab", "New message", icon("pencil"), 'data-value="new"'),
      layout: mode === "activity" || mode === "new" ? "" : "inbox-header",
    })}
      <div class="scroll zoe-scroll zoe-inbox" data-filter-list="inbox">
        ${
          mode !== "new"
            ? `<section data-filter-section>
          ${
            mode === "activity"
              ? ["Today", "Yesterday", "Last 7 days"]
                  .map((day) => [day, activity.filter((item) => (item.day ?? "Today") === day)])
                  .filter(([, items]) => items.length)
                  .map(
                    ([day, items]) =>
                      `<div class="zoe-day"><h2 class="zoe-list-title">${day}</h2>${items.map((item) => activityRow(item, false)).join("")}</div>`,
                  )
                  .join("")
              : `<div class="zoe-section-bar"><h2 class="zoe-list-title">Activity${newCount(activity)}</h2><button type="button" data-action="inbox-tab" data-value="activity">See all</button></div>${activity
                  .slice(0, 5)
                  .map((item) => activityRow(item, true))
                  .join("")}`
          }
        </section>`
            : ""
        }
        ${
          mode !== "activity"
            ? `<section data-filter-section>
          <h2 class="zoe-list-title">${mode === "new" ? "Conversations" : `Chats${newCount(data.threads)}`}</h2>
          ${threadRows}
        </section>`
            : ""
        }
        <p class="zoe-empty" data-no-results hidden>No matches.</p>
      </div>
      ${mode === "activity" ? "" : `<div class="zoe-inbox-search">${search(state.inboxSearch, mode === "new" ? "Search conversations" : "Search inbox", "inbox", e)}</div>`}`;
  }

  function chat(ctx) {
    const { data, state, id, e, person, event } = ctx;
    const thread = data.threads.find((item) => item.id === id) ?? data.threads[0];
    const participant = thread.person ? identifiable(person, thread.person) : null;
    const item = thread.event ? event(thread.event) : null;
    const image = item?.images[0] ?? participant?.photo;
    const title = thread.title ?? participant?.name ?? item?.title;
    const shared = thread.sharedEvent ? event(thread.sharedEvent) : null;
    const host = item ? person(item.host) : null;
    const headerDetail = host ? `${host.name} · Host` : null;
    const titleNote = item ? whenLine(item) : participant?.place;
    const memberIds = item ? [...new Set([item.host, ...item.guests])] : [];
    const memberControl = item
      ? `<details class="zoe-menu zoe-chat-members">
      <summary class="zoe-icon-button" aria-label="${memberIds.length} members"><span>${memberIds.length}</span>${icon("people", 19)}</summary>
      <div class="zoe-menu-items">${memberIds.map((id) => `<a href="${profileLink(id)}">${e(person(id)?.name)}</a>`).join("")}</div>
    </details>`
      : "";
    const target = item ? eventLink(item.id) : participant ? profileLink(participant.id) : "#inbox";
    const messages = [...thread.messages, ...(state.chatMessages?.[thread.id] ?? [])];
    const body = messages
      .map(
        (message, index) => `
      <div class="zoe-chat-line ${message.mine ? "mine" : "theirs"}${Boolean(messages[index - 1]?.mine) === Boolean(message.mine) && index ? "" : " starts"}${messages[index + 1] && Boolean(messages[index + 1].mine) === Boolean(message.mine) ? "" : " ends"}">
        ${message.mine ? "" : `<a class="zoe-chat-avatar" href="${target}" aria-label="${e(title)}">${picture(participant?.photo ?? image, e)}</a>`}
        <button class="zoe-bubble" type="button" data-action="message-time" aria-expanded="false">${e(message.text)}</button>
        <small class="zoe-message-time" hidden>${e(message.time ?? "Now")}</small>
        ${message.mine && index === messages.length - 1 ? '<small class="zoe-sent">Sent</small>' : ""}
      </div>`,
      )
      .join("");
    return `${header(
      `<a class="zoe-chat-header-link" href="${target}">${picture(image, e)}<span><strong>${e(title)}</strong>${headerDetail ? `<small>${e(headerDetail)}</small>` : ""}</span></a>`,
      {
        left: back(),
        layout: "chat-header",
        right:
          memberControl +
          menu(
            "Conversation options",
            `<a href="${target}">${icon(item ? "calendar" : "add", 16)} ${item ? "View event" : "View profile"}</a><a href="#inbox">${icon("chat", 16)} Inbox</a>`,
            "menu",
          ),
      },
    )}
      <div class="scroll zoe-scroll zoe-chat" data-chat-scroll>
        <div class="zoe-chat-intro">
          <a href="${target}" aria-label="${e(title)}">${picture(image, e)}</a>
          <strong>${e(title)}</strong>
          ${titleNote ? `<small>${e(titleNote)}</small>` : ""}
          <div class="zoe-encryption" title="A sample of the notice shown in the Flocker app">${icon("lock", 20)} <span>Your messages are end-to-end encrypted.<br>Not even Flocker can read them.</span></div>
        </div>
        ${
          shared && thread.showSharedCard !== false
            ? `<a class="zoe-shared-card" href="${eventLink(shared.id)}">
          ${picture(shared.images[0], e)}
          <span class="zoe-open-card">${icon("upRight", 16)}</span>
          <span class="zoe-shared-caption"><strong>${e(shared.title)}</strong><small>${e(shared.when ?? shared.start ?? "")}<br>${e(shared.place)}</small></span>
        </a>`
            : ""
        }
        ${body}
      </div>
      <form class="zoe-compose" data-form="chat" data-id="${e(thread.id)}">
        <div class="zoe-compose-field">
          ${button("chat-camera", "Take a photo or video", icon("camera", 18))}
          <input type="file" accept="image/*,video/*" data-chat-attachment hidden>
          <input type="text" name="message" required maxlength="1000" autocomplete="off" placeholder="Message" aria-label="Message">
          <span class="zoe-compose-tools" aria-hidden="true"><i>${icon("image", 26)}</i><i>${icon("document", 26)}</i></span>
          <button class="zoe-icon-button" type="submit" aria-label="Send message" disabled>${icon("send", 21)}</button>
        </div>
      </form>`;
  }

  const questions = [
    ["vibe", "What was the vibe?", true, ["Electric", "Chill", "Cozy", "Wild", "Awkward", "Flat"]],
    [
      "crowd",
      "How was the crowd?",
      true,
      ["Welcoming", "My people", "Good mix", "Cliquey", "Too packed", "Too empty"],
    ],
    [
      "venue",
      "How was the spot?",
      true,
      ["Great spot", "Easy to find", "Good sound", "Too loud", "Cramped", "Hard to find"],
    ],
    [
      "hosting",
      "How was it run?",
      true,
      [
        "Well planned",
        "On time",
        "As described",
        "Disorganized",
        "Started late",
        "Not as described",
      ],
    ],
    [
      "met_people",
      "Did you meet anyone?",
      false,
      ["Made new friends", "Met a few people", "Stuck with my group", "Kept to myself"],
    ],
    ["would_go_again", "Would you go again?", false, ["Absolutely", "Probably", "Not sure", "No"]],
  ];

  function thumbs(id, label, ctx, large = false) {
    const { state, e } = ctx;
    const value = state.rating[id];
    const controls = ["up", "down"]
      .map(
        (choice) => `
      <button type="button" class="zoe-thumb" data-action="rating" data-id="${e(id)}" data-value="${choice}" aria-pressed="${value === choice}" aria-label="Thumbs ${choice} for ${e(label)}">
        ${icon(choice, large ? 26 : 18)}
      </button>`,
      )
      .join("");
    return `<div class="zoe-thumbs${large ? " zoe-thumbs-large" : ""}">${controls}</div>`;
  }

  function reason(id, ctx) {
    const { state, e } = ctx;
    return state.rating[id]
      ? `<textarea class="zoe-reason" maxlength="200" rows="2" aria-label="Reason (optional)" data-reason="${e(id)}" placeholder="${state.rating[id] === "up" ? (id === "event" ? "What made it great? (optional)" : "What made them great? (optional)") : "What happened? (optional)"}">${e(state.reasons?.[id] ?? "")}</textarea>`
      : "";
  }

  function reportMenu(id, label, e) {
    return menu(
      `Report options for ${e(label)}`,
      `<button type="button" data-action="show-report" data-id="${e(id)}" data-value="${e(label)}">${icon("flag", 16)} Report</button>`,
    );
  }

  function review(ctx) {
    const { data, state, id, e, person, event } = ctx;
    const item = event(id || "campfire") ?? data.events[0];
    const head = `<div class="zoe-review-head">
      <div class="zoe-review-title"><h2>${e(item.title)}</h2>${reportMenu("event", item.title, e)}</div>
      <div class="zoe-review-summary">
        ${picture(item.images[0], e)}
        <dl>
          <div class="zoe-review-time zoe-review-start"><span aria-hidden="true"></span><dt>Started</dt><dd>${e(item.start ?? item.when)}</dd></div>
          ${item.end ? `<div class="zoe-review-time zoe-review-end"><span aria-hidden="true"></span><dt>Ended</dt><dd>${e(item.end)}</dd></div>` : ""}
          <div class="zoe-review-place">${icon("pin", 13)}<dt hidden>Where</dt><dd><a href="${eventLink(item.id)}">${e(item.place)}</a>${item.distance ? `<small> · ${e(item.distance.replace(/ miles?$/, " mi"))}</small>` : ""}</dd></div>
        </dl>
      </div>
    </div>`;
    const people = [...new Set([item.host, ...item.guests, ...(item.maybe ?? [])])]
      .filter((id) => id !== data.me)
      .map((id) => identifiable(person, id))
      .filter(Boolean);
    const rank = (person) =>
      2 * (data.friends?.includes(person.id) ? 0 : data.following?.includes(person.id) ? 1 : 2) +
      Number(person.id !== item.host);
    people.sort((left, right) => rank(left) - rank(right));
    const questionSection = `<div class="zoe-review-questions">${questions
      .map(
        ([id, prompt, multi, options]) => `
      <section>
        <h2>${prompt}</h2>
        <div class="zoe-chips">${options
          .map(
            (option) => `
          <button type="button" data-action="review-answer" data-id="${id}" data-value="${option}" data-multi="${multi}" aria-pressed="${Boolean(state.answers[id]?.includes(option))}">${option}</button>
        `,
          )
          .join("")}</div>
      </section>`,
      )
      .join("")}</div>`;
    const peopleSection = people.length
      ? `<section class="zoe-review-people">
      <h2>And the people? ${button("review-info", "Who is notified?", icon("info", 16))}</h2>
      ${people
        .map(
          (person) => `<div class="zoe-review-person">
        <div class="zoe-review-person-row">
          <a href="${profileLink(person.id)}" aria-label="${e(person.name)}">${picture(person.photo, e)}</a>
          <div><div class="zoe-review-person-name"><strong>${e(person.name)}</strong><span>&nbsp;· ${person.id === item.host ? "Host" : "Guest"}${person.mutuals ? ` · <small>${mutualsLabel(person.mutuals)}</small>` : ""}</span>
          </div>${thumbs(person.id, person.name, ctx)}</div>
          ${reportMenu(person.id, person.name, e)}
        </div>
        ${reason(person.id, ctx)}
      </div>`,
        )
        .join("")}
    </section>`
      : "";
    const canSubmit = Object.values(state.rating).some(Boolean);
    if (state.reviews?.[item.id] || state.reviewSubmitted === item.id) {
      return `${header("Event Review", { right: button("secondary-back", "Close review", icon("close", 22)) })}
        <div class="scroll zoe-scroll zoe-review">${head}<p class="zoe-review-complete">${icon("check", 22)} Review submitted</p></div>
        <div class="zoe-review-foot"><a class="zoe-primary" href="${eventLink(item.id)}">Back to event</a></div>`;
    }
    return `${header("Event Review", {
      left: state.reviewQuestions
        ? button("review-questions", "Back to ratings", icon("arrow", 24))
        : button("review-close", "Back", icon("arrow", 24)),
      right: button("review-close", "Close review", icon("close", 22)),
    })}
      ${state.reviewQuestions ? `<div class="zoe-review-fixed">${head}</div>` : ""}
      <div class="scroll zoe-scroll zoe-review" data-review-scroll>
        ${state.reviewQuestions ? questionSection : head + thumbs("event", item.title, ctx, true) + reason("event", ctx) + peopleSection}
      </div>
      <form class="zoe-review-foot" data-form="review" data-id="${e(item.id)}">
        ${state.reviewQuestions ? "" : `<button type="button" class="zoe-ghost" data-action="review-questions" ${state.rating.event ? "" : "disabled"}>Additional Questions (optional) ${icon("next", 16)}</button>`}
        <div class="zoe-review-submit">
          ${state.reviewQuestions ? '<button type="button" class="zoe-outline" data-action="review-questions">Back</button>' : ""}
          <button type="submit" class="zoe-primary" ${canSubmit ? "" : "disabled"}>Submit</button>
        </div>
      </form>
      <dialog class="zoe-dialog" data-review-dialog></dialog>`;
  }

  function filter(root, input) {
    const list = root.querySelector(`[data-filter-list="${input.dataset.search}"]`);
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    for (const group of list.querySelectorAll("[data-filter-section]")) {
      let count = 0;
      for (const item of group.querySelectorAll("[data-match]")) {
        item.hidden = !item.dataset.match.toLowerCase().includes(query);
        count += Number(!item.hidden);
      }
      group.hidden = count === 0;
      visible += count;
    }
    list.querySelector("[data-no-results]").hidden = visible !== 0;
  }

  function dialog(root, title, contents) {
    const panel = root.querySelector("[data-review-dialog]");
    panel.innerHTML = `<div class="zoe-dialog-head"><h2>${title}</h2>
      <form method="dialog"><button class="zoe-icon-button" aria-label="Close">${icon("close", 22)}</button></form>
    </div>${contents}`;
    panel.showModal();
    return panel;
  }

  function localReport(root, id, name, ctx) {
    const { state, e, save } = ctx;
    const reasons = [
      "Harassment or abuse",
      "Sexual content",
      ...(id === "event"
        ? ["This event wasn't real", "I felt unsafe in person"]
        : ["Spam or scam", "Sharing personal information"]),
    ];
    const panel = dialog(
      root,
      `Report ${e(name)}`,
      `<form data-local-report>
      ${[...reasons, "Other"].map((reason, index) => `<label><input type="checkbox" value="${index}"> ${e(reason)}</label>`).join("")}
      <textarea rows="2" maxlength="200" aria-label="Other reason" hidden></textarea>
      <button class="zoe-primary" type="submit" disabled>Send report</button>
    </form>`,
    );
    const form = panel.querySelector("[data-local-report]");
    form.addEventListener("input", () => {
      const picked = [...form.querySelectorAll("input:checked")];
      const other = form.querySelector("textarea");
      other.hidden = !picked.some((input) => Number(input.value) === reasons.length);
      form.querySelector("button").disabled =
        picked.length === 0 || (!other.hidden && !other.value.trim());
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selected = [...form.querySelectorAll("input:checked")].map(
        (input) => reasons[Number(input.value)] ?? "Other",
      );
      const other = form.querySelector("textarea");
      (state.reports ??= []).push({
        id,
        reasons: selected,
        detail: other.hidden ? "" : other.value.trim(),
      });
      save();
      panel.close();
      dialog(root, "Report saved", "<p>This report was recorded for the demo.</p>");
    });
  }

  // ProfileHeader's folded sizes: the photo keeps its card's shape at the column's height, and a
  // bio past two lines ends in "… more".
  function foldProfile(root) {
    const fold = root.querySelector(".zoe-profile-compact");
    if (!fold) return;
    const photo = fold.querySelector("img");
    const column = fold.querySelector(".zoe-profile-compact-text");
    const page = root.querySelector(".zoe-profile");
    const bio = fold.querySelector("[data-folded-bio]");
    const measure = () => {
      if (!fold.isConnected) return;
      // Use the same starting geometry even when a tab was opened before the font loaded.
      photo.removeAttribute("style");
      if (bio) bio.textContent = bio.dataset.foldedBio;
      const cardWidth = page.clientWidth - 20;
      const cardHeight = page.clientHeight - 89;
      if (cardWidth <= 0 || cardHeight <= 0) return;
      const size = () => {
        const width = Math.min(
          (cardWidth * column.offsetHeight) / cardHeight,
          page.clientWidth - 10 - 9 - 140,
        );
        photo.style.width = `${width}px`;
        photo.style.height = `${(width * cardHeight) / cardWidth}px`;
        photo.style.borderRadius = `${width * 0.24}px`;
      };
      size();
      if (bio && bio.offsetHeight > 37) {
        const words = bio.dataset.foldedBio.split(" ");
        const more = document.createElement("b");
        more.textContent = "more";
        do {
          words.pop();
          bio.textContent = `${words.join(" ")}… `;
          bio.append(more);
        } while (bio.offsetHeight > 37 && words.length > 1);
      }
      size();
    };
    measure();
    document.fonts?.ready.then(() => requestAnimationFrame(measure));
  }

  function bind(root, ctx) {
    const { data, state, id, save, render, back: goBack } = ctx;
    const scroller = root.querySelector(".zoe-scroll");
    const refresh = (restoreScroll = true) => {
      const scrollTop = scroller?.scrollTop ?? 0;
      save();
      render();
      const nextScroller = root.querySelector(".zoe-scroll");
      if (nextScroller) {
        nextScroller.scrollTop = restoreScroll
          ? scrollTop
          : nextScroller.hasAttribute("data-chat-scroll")
            ? nextScroller.scrollHeight
            : 0;
      }
    };
    const clearReview = () => {
      state.rating = {};
      state.answers = {};
      state.reasons = {};
      state.reviewQuestions = false;
    };
    const actions = {
      "secondary-back": goBack,
      "review-close": () => {
        clearReview();
        save();
        goBack();
      },
      "profile-tab": ({ value }) => {
        if (!id || id === data.me) {
          state.profileTab = value;
          window.history.replaceState(null, "", profileLink(value));
        } else {
          (state.guestProfileTabs ??= {})[id] = value;
        }
        refresh();
      },
      "profile-content": () =>
        root.querySelector(".zoe-profile-tabs")?.scrollIntoView({ block: "start" }),
      "share-profile": () => {
        navigator.clipboard?.writeText(window.location.href).then(
          () => ctx.toast?.("Link copied"),
          () => ctx.toast?.("Copy the profile URL from the address bar."),
        );
      },
      "friend-sort": () => {
        state.friendSortDesc = !state.friendSortDesc;
        refresh(false);
      },
      "inbox-presence": ({ value }) => {
        state.inboxPresence = value;
        refresh();
      },
      "chat-camera": () => root.querySelector("[data-chat-attachment]")?.click(),
      "friend-jump": ({ value }) => {
        state.friendsTab = value;
        save();
      },
      "friends-tab": ({ value }) => {
        state.friendsTab = value;
        state.friendSearch = "";
        refresh(false);
      },
      "people-search": () => {
        state.peopleSearch = !state.peopleSearch;
        state.friendSearch = "";
        refresh(false);
        if (state.peopleSearch) root.querySelector('[data-search="friends"]')?.focus();
      },
      "friend-request": ({ id }) => {
        const requests = (state.friendRequests ??= {});
        requests[id] = !requests[id];
        refresh();
      },
      "friend-response": ({ id, value }) => {
        (state.pendingResponses ??= {})[id] = value;
        if (value === "accept") (state.friendsPeople ??= {})[id] = true;
        refresh();
      },
      "follow-person": ({ id }) => {
        const following = (state.followingPeople ??= {});
        following[id] = !(following[id] ?? data.following?.includes(id));
        refresh();
      },
      "inbox-tab": ({ value }) => {
        const address = value === "all" ? "messages" : value;
        state.inboxTab = value === "all" ? "chats" : value;
        state.inboxSearch = "";
        window.history.replaceState(null, "", `#inbox/${address}`);
        refresh(false);
        if (value === "new") root.querySelector('[data-search="inbox"]')?.focus();
      },
      "message-time": (_, button) => {
        const time = button.parentElement.querySelector(".zoe-message-time");
        time.hidden = !time.hidden;
        button.setAttribute("aria-expanded", String(!time.hidden));
      },
      rating: ({ id, value }) => {
        if (state.rating[id] === value) {
          delete state.rating[id];
          delete state.reasons?.[id];
          if (id === "event") state.answers = {};
        } else {
          state.rating[id] = value;
        }
        refresh();
      },
      "review-questions": () => {
        state.reviewQuestions = !state.reviewQuestions;
        refresh(false);
      },
      "review-answer": ({ id, value, multi }) => {
        const picked = state.answers[id] ?? [];
        if (picked.includes(value)) {
          state.answers[id] = picked.filter((answer) => answer !== value);
        } else {
          state.answers[id] = multi === "true" ? [...picked, value] : [value];
        }
        refresh();
      },
      "review-info": () =>
        dialog(root, "Who is notified?", "<p>Only people you give a thumbs up are told.</p>"),
      "show-report": ({ id, value }, button) => {
        button.closest("details").open = false;
        localReport(root, id, value, ctx);
      },
    };
    foldProfile(root);
    for (const control of root.querySelectorAll("[data-action]")) {
      const action = actions[control.dataset.action];
      if (action) control.addEventListener("click", () => action(control.dataset, control));
    }
    for (const search of root.querySelectorAll("[data-search]")) {
      filter(root, search);
      search.addEventListener("input", () => {
        const key = search.dataset.search === "friends" ? "friendSearch" : "inboxSearch";
        state[key] = search.value;
        filter(root, search);
      });
    }
    for (const input of root.querySelectorAll("[data-reason]")) {
      input.addEventListener("input", () => {
        (state.reasons ??= {})[input.dataset.reason] = input.value;
      });
    }
    const composer = root.querySelector('[data-form="chat"]');
    if (composer) {
      const thread = composer.dataset.id;
      const field = composer.elements.message;
      const submit = composer.querySelector('button[type="submit"]');
      field.addEventListener("input", () => {
        submit.disabled = !field.value.trim();
        composer.classList.toggle("is-typing", !submit.disabled);
      });
      composer.querySelector("[data-chat-attachment]").addEventListener("change", (event) => {
        if (!event.target.files.length) return;
        field.value = event.target.files[0].name;
        submit.disabled = false;
        field.focus();
      });
      (state.readChats ??= {})[thread] = true;
      save();
      const chatScroll = root.querySelector("[data-chat-scroll]");
      if (state.chatMessages?.[thread]?.length) chatScroll.scrollTop = chatScroll.scrollHeight;
      composer.addEventListener("submit", (event) => {
        event.preventDefault();
        const value = composer.elements.message.value.trim();
        if (!value) return;
        const messages = (state.chatMessages ??= {});
        (messages[thread] ??= []).push({
          text: value,
          mine: true,
          time: "Now",
        });
        refresh(false);
        root.querySelector('[name="message"]')?.focus({ preventScroll: true });
      });
    }
    const form = root.querySelector('[data-form="review"]');
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!Object.values(state.rating).some(Boolean)) return;
        (state.reviews ??= {})[form.dataset.id] = {
          ratings: state.rating,
          reasons: state.reasons ?? {},
          answers: state.answers,
        };
        state.reviewSubmitted = form.dataset.id;
        clearReview();
        refresh(false);
      });
    }
  }

  window.secondaryViews = { profile, friends, inbox, chat, review, bind, whenLine };
})();
