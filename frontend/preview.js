(() => {
  const params = new URLSearchParams(location.search);
  const embedded = params.has("editor-preview") && window.parent !== window;
  const baseData = embedded ? window.parent.flockerContent : window.flockerContent;
  const data = { ...baseData };
  const icon = window.flockerIcon;
  const nativeIcon = window.flockerNativeIcon;
  const railIcon = window.flockerRailIcon;
  const main = document.querySelector("main");
  const workspace = document.querySelector(".workspace");
  const screen = document.querySelector("#screen");
  const tabs = document.querySelector("#app-tabs");
  const overlay = document.querySelector("#overlay");
  const picker = document.querySelector("#screen-picker");
  const captureLink = document.querySelector("#capture-link");
  const listingLink = document.querySelector("#listing-link");
  const listingCopy = document.querySelector("#listing-copy");
  const storageKey = "flocker-listing-preview-v1";
  const demoRevision = 2;
  const initial = () => ({
    demoRevision,
    saved: { ...data.initial.saved },
    rsvp: { ...data.initial.rsvp },
    likes: {},
    profileTab: "rsvp",
    friendsTab: "friends",
    inboxTab: "chats",
    guestTabs: {},
    photoIndex: {},
    rating: {},
    answers: {},
    reasons: {},
    comments: {},
  });
  const state = initial();
  // Some browsers disable storage for local files. The preview still works for the open session.
  try {
    const stored = embedded ? {} : JSON.parse(localStorage.getItem(storageKey) || "{}");
    Object.assign(state, stored);
    if (stored.demoRevision !== demoRevision) {
      // Older previews had four events. Add the new profile defaults once without losing choices.
      for (const item of data.events.filter((item) => item.profileOnly)) {
        state.saved[item.id] = data.initial.saved[item.id];
        state.rsvp[item.id] = data.initial.rsvp[item.id];
      }
      state.demoRevision = demoRevision;
    }
  } catch {
    // Start with the shared demo defaults.
  }
  const save = () => {
    try {
      if (!embedded) localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* Session state is still active. */
    }
  };
  const e = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const hash = (route) => (route.startsWith("#") ? route : `#${route}`);
  const link = (route, label) => `<a href="${e(hash(route))}">${label}</a>`;
  const person = (id) => data.people[id] || data.people[data.me];
  const event = (id) => data.events.find((item) => item.id === id);
  const avatar = (id, size = 42) => {
    const p = person(id);
    return `<img class="avatar" data-person="${e(id)}" src="${e(p.photo)}" width="${size}" height="${size}" alt="">`;
  };
  const personLink = (id, size) =>
    `<a class="face-link" href="#profile/${e(id)}" aria-label="${e(person(id).name)}">${avatar(id, size)}</a>`;
  const button = (action, label, body, id = "", className = "") =>
    `<button type="button" class="${className}" data-action="${action}" data-id="${e(id)}" aria-label="${e(label)}">${body}</button>`;
  const backButton = () =>
    button("back", "Back", nativeIcon("arrowLeft", 24), "", "icon-control");
  const cardId = (item) => item.id;
  const currentHash = () => location.hash || "#feed";
  const feedEvents = data.events.filter((item) => !item.profileOnly);
  const feedItems = [...feedEvents, ...data.posts];
  const post = (id) => data.posts.find((item) => item.id === id);
  const rsvpLabels = {
    going: "I'm going",
    maybe: "I might go",
    cant: "I can't go",
    request: "Request to join",
    pending: "Request sent",
    pendingMaybe: "Request sent",
  };
  const rsvpShort = { going: "Going", maybe: "Maybe", cant: "Can't go", pending: "Requested", pendingMaybe: "Requested" };
  const rsvpIcon = {
    going: "wing",
    maybe: "question",
    cant: "close",
    pending: "send",
    pendingMaybe: "send",
    request: "send",
  };
  const peopleGoing = (item) => {
    const people = item.guests.filter((id) => id !== data.me);
    if (
      state.rsvp[item.id] === "going" ||
      (item.status === "ended" && item.guests.includes(data.me))
    ) {
      people.splice(people[0] === item.host ? 1 : 0, 0, data.me);
    }
    return people;
  };
  const peopleMaybe = (item) => [
    ...(item.maybe || []).filter((id) => id !== data.me),
    ...(state.rsvp[item.id] === "maybe" ? [data.me] : []),
  ];
  const camera = (item, index = 0, className = "cover") => {
    const position = item.positions?.[index] || "50% 50%";
    return `<img class="${className}" src="${e(item.images[index])}" style="object-position:${e(position)}" alt="">`;
  };
  const railButton = (
    action,
    name,
    symbol,
    item,
    count,
    selected = false,
    disabled = false,
  ) =>
    `<button type="button" class="rail-button ${selected ? "chosen" : ""}" aria-label="${e(name)}"
      data-action="${action}" data-id="${e(item.id)}" ${disabled ? "disabled" : ""}>
      ${railIcon(symbol, selected)}
      ${action === "more" ? "" : `<span class="rail-count" aria-hidden="true">${e(count || "")}</span>`}
    </button>`;
  const eventFact = (symbol, text, friends) =>
    `<span class="event-fact">${nativeIcon(symbol, 13, symbol === "people" ? 2 : undefined)}<span>${e(text)}</span>${friends ? `<small class="roster-friends">${friends} friend${friends === 1 ? "" : "s"}</small>` : ""}</span>`;

  function card(item, single = false) {
    const isEvent = Boolean(item.host);
    const ended = item.status === "ended";
    const author = item.host || item.author;
    const answer = state.rsvp[item.id];
    const going = isEvent ? peopleGoing(item) : [];
    const maybe = isEvent ? peopleMaybe(item) : [];
    const friendsGoing = going.filter((id) => data.friends.includes(id)).length;
    const eventFacts = isEvent
      ? [
          ["clock", window.secondaryViews.whenLine(item)],
          ["pin", [item.city, item.distance].filter(Boolean).join(" · ")],
          [
            "people",
            [
              going.length && going.length + " going",
              maybe.length && maybe.length + " maybe",
            ]
              .filter(Boolean)
              .join(", "),
          ],
        ].filter(([, text]) => text)
      : [];
    const featured = (item.featuredGuests || []).filter((id) =>
      going.includes(id),
    );
    const index = Math.min(
      state.photoIndex[item.id] || 0,
      item.images.length - 1,
    );
    const faces = isEvent
      ? [...new Set([...featured, ...going])]
          .slice(0, 4)
          .map((id) => personLink(id, 100))
          .join("")
      : (item.likers || [])
          .slice(0, 3)
          .map((id) => personLink(id, 50))
          .join("");
    const photoControls =
      item.images.length > 1
        ? `
      <div class="photo-controls" aria-label="Photo ${index + 1} of ${item.images.length}">
        ${item.images.map((_, i) => `<button type="button" aria-label="Photo ${i + 1}" aria-current="${i === index}" data-action="photo" data-id="${e(item.id)}" data-value="${i}"></button>`).join("")}
      </div>`
        : "";
    const phase =
      item.status === "live"
        ? "Live"
        : ended
          ? "Ended"
          : item.daysUntil === 0
            ? "Today"
            : item.daysUntil === 1
              ? "In 1 day"
              : item.daysUntil > 1 && item.daysUntil <= 7
                ? `In ${item.daysUntil} days`
                : "";
    const likeNames = (item.likers || []).slice(0, 3).map((id) => {
      const name = person(id).name;
      return name.length > 10 ? name.slice(0, 10).trimEnd() + "…" : name;
    });
    const likedByViewer = Boolean(state.likes[item.id]);
    if (!likeNames.length && likedByViewer) likeNames.push("You");
    const otherLikes = Math.max(0, (item.likes || 0) + Number(likedByViewer) - likeNames.length);
    const likeWords = `<span class="like-names">${e(likeNames.join(", "))}</span>${otherLikes ? `<span class="like-total">+ ${otherLikes} ${otherLikes === 1 ? "like" : "likes"}</span>` : ""}`;
    const postText = `
      <div class="post-caption">
        ${link(`profile/${author}`, `<span class="card-title">${e(person(author).name)}</span>`)}
        ${item.linkedEvent && event(item.linkedEvent) ? link(`event/${item.linkedEvent}`, `<span class="linked-event">${icon("calendar", 13)} ${e(event(item.linkedEvent).title)} · Ended</span>`) : ""}
        <p>${e(item.description)}</p>
      </div>
      <div class="liker-strip">${faces}${button("likers", "View likes", `${likeWords} ${icon("chevronDown", 12)}`, item.id)}</div>`;
    return `
      <article class="feed-card ${isEvent ? "event-card" : "post-card"}" data-card="${e(item.id)}" aria-label="${e(item.title)}">
        ${camera(item, index)}
        <div class="card-shade" aria-hidden="true"></div>
        ${single ? `<div class="viewer-back">${backButton()}</div>` : ""}
        <div class="card-copy">
          ${
            isEvent
              ? `
            <div class="event-card-facts">
              <a class="details-target" href="#event/${e(item.id)}" aria-label="${e(item.title)}">
                ${phase ? `<span class="phase ${e(item.status)}">${phase}</span>` : ""}
                <span class="card-title">${e(item.title)}</span>
                ${eventFacts.map(([symbol, text]) => eventFact(symbol, text, symbol === "people" ? friendsGoing : 0)).join("")}
              </a>
              <a class="details-label" href="#event/${e(item.id)}">Details ${nativeIcon("chevron", 11)}</a>
            </div>
            <div class="feed-faces">${faces}</div>`
              : postText
          }
        </div>
        <div class="rail" aria-label="${isEvent ? "Event" : "Post"} actions">
          ${personLink(author, 42)}
          ${
            isEvent
              ? railButton(
                  "rsvp",
                  `${rsvpShort[answer] ? rsvpShort[answer] + ", change RSVP" : "RSVP"}${going.length + maybe.length ? `, ${going.length + maybe.length} going or maybe` : ""}`,
                  "wing",
                  item,
                  answer === "going" ? going.length : "",
                  answer === "going",
                  ended,
                )
              : railButton(
                  "like",
                  state.likes[item.id] ? "Unlike" : "Like",
                  "heart",
                  item,
                  item.likes + Number(Boolean(state.likes[item.id])),
                  state.likes[item.id],
                )
          }
          ${railButton("comments", "Comments", "comment", item, (item.comments || 0) + (state.comments[item.id]?.length || 0))}
          ${railButton("save", state.saved[item.id] ? "Remove from saved" : "Save", "bookmark", item, Number(Boolean(state.saved[item.id])), Boolean(state.saved[item.id]), ended)}
          ${railButton("share", isEvent ? "Invite" : "Share", "share", item, "", false, ended)}
          ${railButton("more", "More", "more", item, "")}
        </div>
        ${photoControls}
      </article>`;
  }

  function eventPage(item) {
    const ended = item.status === "ended";
    const answer = state.rsvp[item.id];
    const guests = peopleGoing(item);
    const maybe = peopleMaybe(item);
    const active = state.guestTabs[item.id] || "all";
    const group =
      active === "going"
        ? guests
        : active === "maybe"
          ? maybe
          : [...new Set([...guests, ...maybe])];
    const chat = data.threads.find((thread) => thread.event === item.id);
    const details = [
      [ended ? "Started" : "Start", item.start, "start"],
      [ended ? "Ended" : "End", item.end, "end"],
      ["", item.venue || item.place, "pin"],
      [
        "",
        [
          item.capacity && `${guests.length} of ${item.capacity} spots`,
          item.requiresApproval ? "Host approves requests" : "Open to anyone",
        ]
          .filter(Boolean)
          .join(" · "),
        "people",
      ],
    ];
    const review = ended && item.guests.includes(data.me);
    const mutuals = (id) => {
      const count = Number(person(id).mutuals);
      return count ? `${count} mutual${count === 1 ? "" : "s"}` : "";
    };
    const mark =
      !answer || answer === "going"
        ? nativeIcon("wingMenu", 21)
        : answer === "maybe"
          ? nativeIcon("questionMenu", 21, 2.5)
          : icon(rsvpIcon[answer], 21);
    const rsvpTile = `<button type="button" class="action-tile rsvp-tile ${e(answer)}" data-action="rsvp" data-id="${e(item.id)}" ${ended ? "disabled" : ""}>${mark}<span>${e(rsvpLabels[answer] || "RSVP")}</span></button>`;
    const chatTile =
      chat && (ended || answer === "going")
        ? `<a class="action-tile" href="#chat/${e(chat.id)}">${nativeIcon("inbox", 21)}<span>Chat</span></a>`
        : `<button type="button" class="action-tile locked" data-action="event-chat" data-id="${e(item.id)}">${nativeIcon("inbox", 21)}<span>Chat</span></button>`;
    const inviteTile = `<button type="button" class="action-tile" data-action="share" data-id="${e(item.id)}">${railIcon("share")}<span>Invite</span></button>`;
    const reviewTile = `<a class="action-tile ${state.reviews?.[item.id] ? "" : "review-tile"}" href="#review/${e(item.id)}">${state.reviews?.[item.id] ? icon("check", 21) : nativeIcon("review", 21)}<span>${state.reviews?.[item.id] ? "Reviewed" : "Review"}</span></a>`;
    return `
      <div class="event-page">
        ${camera(item, 0, "event-backdrop")}
        <header class="event-header">
          ${backButton()}
          <a class="event-host" href="#profile/${e(item.host)}">
            ${avatar(item.host)}
            <span><strong>${e(person(item.host).name)} ${mutuals(item.host) ? `<em>· ${e(mutuals(item.host))}</em>` : ""}</strong><small>Hosted ${e(person(item.host).hosted || 4)} events</small></span>
          </a>
          ${button("more", "More", nativeIcon("menu", 22), item.id, "icon-control")}
        </header>
        <div class="event-scroll scroll">
          <div class="event-heading">
            <h1>${e(item.title)}</h1>
            ${button("save", state.saved[item.id] ? "Unsave" : "Save event", icon("bookmark", 22, state.saved[item.id]), item.id, "icon-control")}
          </div>
          <div class="event-details">
            ${details
              .map(
                ([
                  label,
                  value,
                  glyph,
                ]) => `<div class="event-detail ${label ? "event-time" : ""}">
              ${label ? `<span class="time-glyph ${glyph}"></span><span class="detail-label">${label}</span>` : nativeIcon(glyph, 13, glyph === "people" ? 2 : undefined)}
              ${glyph === "pin" ? `<button type="button" data-action="location" data-id="${e(item.id)}">${e(value)}</button>${item.distance ? `<span class="detail-distance">· ${e(item.distance.replace(/ miles?$/, " mi"))}</span>` : ""}` : `<span class="${label ? "detail-value" : ""}">${e(value)}</span>`}
            </div>`,
              )
              .join("")}
          </div>
          <div class="event-about"><h2>About</h2><p>${e(item.description)}</p></div>
          <div class="event-tools">
            ${review ? reviewTile + chatTile + rsvpTile : rsvpTile + (ended ? "" : inviteTile) + chatTile}
          </div>
          <div class="guest-tabs" aria-label="Guest list filters">
            ${[
              ["all", "All"],
              ["going", "Going", guests.length],
              ["maybe", "Maybe", maybe.length],
            ]
              .map(
                ([value, label, count]) =>
                  `<button type="button" data-action="guest-tab" data-id="${e(item.id)}" data-value="${value}" aria-label="${label}" aria-pressed="${active === value}">${label}${count === undefined ? "" : ` <small>· ${count}</small>`}</button>`,
              )
              .join("")}
          </div>
          <div class="guest-grid">
            ${group.map((id) => `<a href="#profile/${e(id)}" data-guest-match="${e(person(id).name.toLowerCase())}">${avatar(id, 105)}<strong>${e(person(id).name)}</strong><small class="${id === item.host ? "" : "mutuals"}">${id === data.me ? "You" : id === item.host ? "Host" : e(mutuals(id))}</small></a>`).join("") || "<p>No guests here yet.</p>"}
          </div>
        </div>
        <label class="event-search">${nativeIcon("search", 18)}<input type="search" data-search-guests placeholder="Search guests" aria-label="Search guests"></label>
      </div>`;
  }

  function feed() {
    return `
      <div class="feed">
        <div class="feed-scroll scroll">${feedItems.map((item) => card(item)).join("")}</div>
        <div class="feed-tools">
          ${button("filter", "Filters", nativeIcon("filter", 24), "", "feed-filter")}
        </div>
      </div>`;
  }

  const navigation = [
    ["feed", "home", "Home"],
    ["inbox", "inbox", "Inbox"],
    ["create", "plus", "Create"],
    ["search", "search", "Search"],
    ["profile", "profile", "Profile"],
  ];
  function renderTabs(route, show) {
    tabs.hidden = !show;
    if (!show) {
      tabs.innerHTML = "";
      return;
    }
    const unread = data.threads.some((thread) => thread.unread && !state.readChats?.[thread.id]);
    const pending = (data.pending || []).some(
      (id) => !state.pendingResponses?.[id],
    );
    tabs.innerHTML = `<nav class="app-tabs" aria-label="Flocker">${navigation
      .map(([name, glyph, label]) => {
        const active = name === route;
        const useFilled =
          active && ["home", "inbox", "profile"].includes(glyph);
        const dot =
          (name === "inbox" && unread) || (name === "profile" && pending);
        return `<a href="#${name}" aria-label="${label}" class="${name === "create" ? "new-tab" : ""}" ${active ? 'aria-current="page"' : ""}>
        <span><span class="tab-glyph">${nativeIcon(useFilled ? glyph + "Active" : glyph, name === "create" ? 22 : 26, active && glyph === "search" ? 2.8 : undefined)}${dot ? '<i class="tab-dot" aria-hidden="true"></i>' : ""}</span></span>
      </a>`;
      })
      .join("")}</nav>`;
  }

  function searchPage() {
    return `<header class="plain-header"><h1>Search</h1></header>
      <div class="scroll search-page">
        <input data-search-events type="search" placeholder="Search events" aria-label="Search events">
        <div class="search-results">${data.events.map((item) => `<a href="#event/${e(item.id)}" data-match="${e(`${item.title} ${item.place}`.toLowerCase())}">${camera(item)}<span><strong>${e(item.title)}</strong><small>${e(item.when)}</small></span>${icon("chevronRight", 17)}</a>`).join("")}</div>
      </div>`;
  }
  const createPage =
    () => `<header class="plain-header"><h1>Create</h1></header><div class="scroll search-page">
    <a class="create-example" href="#event/${e(data.events[0].id)}">${icon("calendar")}<span>Event example</span>${icon("chevronRight", 17)}</a>
    <a class="create-example" href="#post">${icon("image")}<span>Post example</span>${icon("chevronRight", 17)}</a>
  </div>`;

  let previousRoute = "";
  let lastCard = data.events[0].id;
  let routeTrail = [];
  let backing = false;
  let toastTimer;
  const back = () => {
    if (overlay.open) {
      overlay.close();
      return;
    }
    backing = true;
    location.hash = routeTrail.pop() || "#feed";
  };
  const toast = (message) => {
    const element = document.querySelector("#toast");
    element.textContent = message;
    element.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      element.hidden = true;
    }, 2700);
  };
  function render() {
    data.people = baseData.people;
    if (params.has("listing")) {
      const route = location.hash.slice(1);
      const cast = window.flockerCast.record(baseData, route)?.cast;
      if (cast) {
        data.people = { ...baseData.people };
        for (const [from, to] of Object.entries(cast)) {
          if (Object.hasOwn(baseData.people, from) && Object.hasOwn(baseData.people, to)) {
            data.people[from] = baseData.people[to];
          }
        }
      }
    }
    const [route, id, view] = currentHash().slice(1).split("/");
    const key = currentHash();
    if (key !== previousRoute) {
      if (previousRoute && !backing) routeTrail.push(previousRoute);
      backing = false;
      if (overlay.open) overlay.close();
      if (
        route === "profile" &&
        ["rsvp", "saved", "posts", "calendar", "hosting", "liked"].includes(id)
      )
        state.profileTab = id;
      if (route === "inbox" && id === "activity") state.inboxTab = "activity";
      if (route === "inbox" && id === "messages") state.inboxTab = "chats";
      if (route === "inbox" && id === "new") state.inboxTab = "new";
      if (route === "feed" && feedItems.some((item) => item.id === id))
        lastCard = id;
    }
    const actualId = route === "profile" && !data.people[id] ? undefined : id;
    const ctx = {
      data,
      state,
      id: actualId,
      icon,
      e,
      avatar,
      link,
      event,
      person,
      render,
      save,
      back,
      toast,
    };
    const page = window.secondaryViews?.[route];
    const scroll = screen.querySelector(".scroll");
    const keepScroll = key === previousRoute ? scroll?.scrollTop : undefined;
    previousRoute = key;
    main.classList.toggle("photo-page", route === "feed" || route === "post");
    const showTabs =
      navigation.some(([name]) => route === name) &&
      !(route === "inbox" && ["activity", "new"].includes(id)) &&
      !(route === "profile" && actualId && actualId !== data.me);
    main.classList.toggle("has-tabs", showTabs);
    // The folded profile measures its viewport while binding. Set the tab height first.
    renderTabs(route, showTabs);
    if (route === "feed") screen.innerHTML = feed();
    else if (route === "event" && event(id))
      screen.innerHTML = eventPage(event(id));
    else if (route === "post")
      screen.innerHTML = card(post(id) || data.posts.at(-1), true);
    else if (route === "search") screen.innerHTML = searchPage();
    else if (route === "create") screen.innerHTML = createPage();
    else if (page) {
      screen.innerHTML = page(ctx);
      window.secondaryViews.bind?.(screen, ctx);
    } else
      screen.innerHTML =
        '<header class="plain-header"><h1>Screen unavailable</h1></header><a class="return-home" href="#feed">Back to the feed</a>';
    if (route === "feed") {
      const viewport = screen.querySelector(".feed-scroll");
      const cards = [...viewport.children];
      viewport.scrollTop =
        keepScroll ??
        (cards.find((item) => item.dataset.card === lastCard)?.offsetTop || 0);
      viewport.addEventListener(
        "scroll",
        () => {
          lastCard =
            cards[Math.round(viewport.scrollTop / viewport.clientHeight)]
              ?.dataset.card || lastCard;
          updatePreviewLinks(`#feed/${lastCard}`);
        },
        { passive: true },
      );
    } else if (keepScroll !== undefined) {
      const target = screen.querySelector(".scroll");
      if (target) target.scrollTop = keepScroll;
    }
    updatePreviewLinks(route === "feed" ? `#feed/${lastCard}` : key);
    if (route === "event" && event(id) && view === "rsvp" && !overlay.open) {
      showRsvp(event(id), screen.querySelector(".rsvp-tile"));
    }
  }

  const overlayClose = () =>
    button("dismiss", "Close", icon("close"), "", "icon-control");
  function positionSheet() {
    if (!overlay.open || !overlay.classList.contains("sheet")) return;
    const bounds = main.getBoundingClientRect();
    const zoom = Number.parseFloat(getComputedStyle(main).zoom) || 1;
    const frame = parseFloat(getComputedStyle(main).borderLeftWidth) * zoom;
    overlay.style.left = `${(bounds.left + frame) / zoom}px`;
    overlay.style.width = `${(bounds.width - frame * 2) / zoom}px`;
    overlay.style.top = `${(bounds.bottom - frame - overlay.getBoundingClientRect().height) / zoom}px`;
  }
  function showOverlay(title, body, trigger, kind = "sheet") {
    const popup = kind === "popup" || kind === true;
    if (overlay.open) overlay.close();
    overlay.style.width = "";
    const zoom = Number.parseFloat(getComputedStyle(main).zoom) || 1;
    overlay.className = popup ? "popup" : kind === "rsvp-sheet" ? "sheet rsvp-sheet" : "sheet";
    overlay.setAttribute("aria-label", title);
    overlay.innerHTML = `${popup || kind === "rsvp-sheet" ? "" : `<header><h2>${e(title)}</h2>${overlayClose()}</header>`}${body}`;
    overlay.showModal();
    if (popup || kind === "rsvp-sheet") overlay.focus({ preventScroll: true });
    if (popup && trigger) {
      const bounds = main.getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      const panel = overlay.getBoundingClientRect();
      const x =
        anchor.right + panel.width + 8 < bounds.right
          ? anchor.right + 6
          : anchor.left - panel.width - 6;
      const y = trigger.classList.contains("rail-button")
        ? anchor.top - 8
        : anchor.bottom + 6;
      overlay.style.left = `${Math.max(bounds.left + 8, Math.min(x, bounds.right - panel.width - 8)) / zoom}px`;
      overlay.style.top = `${Math.max(bounds.top + 8, Math.min(y, bounds.bottom - panel.height - 8)) / zoom}px`;
    } else {
      positionSheet();
      requestAnimationFrame(positionSheet);
    }
  }
  const menuItem = (action, glyph, label, id, value, extra = "") =>
    `<button type="button" class="menu-item ${extra}" data-action="${action}" data-id="${e(id)}" data-value="${e(value)}">${glyph === "wing" ? nativeIcon("wingMenu", 20) : glyph === "question" ? nativeIcon("questionMenu", 20, 2.5) : glyph === "trash" ? nativeIcon("trash", 20) : icon(glyph, 20)}<span>${e(label)}</span></button>`;
  function showRsvp(item, trigger) {
    if (item.status === "ended") return;
    const popup = trigger?.classList.contains("rail-button");
    const approval = item.requiresApproval && !item.invited;
    const choices = item.invited
      ? ["going", "maybe", "cant"]
      : approval
        ? ["request", "maybe"]
        : ["going", "maybe"];
    const answer = state.rsvp[item.id];
    const body = choices
      .filter((choice) =>
        answer === "pending"
          ? choice === "maybe"
          : answer === "pendingMaybe"
            ? choice === "request"
            : choice !== answer,
      )
      .map((choice) =>
        menuItem(
          "answer",
          approval && choice === "maybe" ? "send" : rsvpIcon[choice],
          approval && choice === "maybe" ? "Request maybe" : rsvpLabels[choice],
          item.id,
          approval && choice === "maybe" ? "request-maybe" : choice,
          choice === "going" ? "blue-ink" : choice === "maybe" ? "maybe-ink" : choice === "cant" ? "cant-ink" : "",
        ),
      )
      .join("");
    showOverlay(
      "RSVP options",
      body +
        (answer
          ? menuItem(
              "answer",
              "trash",
              ["pending", "pendingMaybe"].includes(answer)
                ? "Cancel request"
                : "Remove my RSVP",
              item.id,
              "remove",
              popup ? "menu-separator" : "destructive",
            )
          : ""),
      trigger,
      popup ? "popup" : "rsvp-sheet",
    );
  }
  function showComments(item, trigger) {
    const items = [
      ...(!item.host
        ? [
            { author: "lena", text: "Already planning another one." },
            { author: "izzy", text: "The last song was so good." },
          ]
        : [
            {
              author: item.host,
              text:
                item.status === "ended"
                  ? "Thanks for coming out, everyone!"
                  : "Drop any questions here!",
            },
          ]),
      ...(state.comments[item.id] || []),
    ];
    showOverlay(
      "Comments",
      `<div class="sheet-scroll">${items
        .map(
          ({ author, text }) =>
            `<div class="comment-row">${avatar(author, 38)}<div><strong>${e(person(author).name)}</strong><p>${e(text)}</p></div></div>`,
        )
        .join("")}</div>
      <form class="comment-form" data-id="${e(item.id)}"><input aria-label="Write a comment" name="message" placeholder="Write a comment…" required maxlength="300"><button type="submit" class="icon-control blue-ink" aria-label="Send comment">${icon("send")}</button></form>`,
      trigger,
    );
  }
  function showShare(item, trigger) {
    const label = item.host ? "Invite" : "Share";
    showOverlay(
      label,
      `<div class="sheet-scroll">
      <div class="share-people">${(data.friends || [])
        .slice(0, 8)
        .map(
          (id) =>
            `<label><input type="checkbox" value="${e(id)}">${avatar(id, 68)}<span>${e(person(id).name.split(" ")[0])}</span></label>`,
        )
        .join("")}</div>
      </div><div class="sheet-footer">
        ${button("copy", "Copy preview link", "Copy link", item.id, "subtle-button")}
        ${button("send-share", label, label, item.id, "primary-button")}
      </div>`,
      trigger,
    );
  }
  const openGallery = (item, index, trigger) => {
    showOverlay(
      "Photos",
      `<div class="gallery-preview">${camera(item, index)}
      <div class="gallery-controls">
        ${button("gallery-prev", "Previous photo", icon("back"), item.id, "icon-control")}
        <span>${index + 1} / ${item.images.length}</span>
        ${button("gallery-next", "Next photo", icon("chevronRight"), item.id, "icon-control")}
      </div></div>`,
      trigger,
    );
    overlay.dataset.photo = index;
  };
  const jumpPhoto = (item, index) => {
    if (index >= item.images.length && item.host) {
      location.hash = `#event/${item.id}`;
      return;
    }
    if (index >= item.images.length && item.author) {
      location.hash = `#profile/${item.author}`;
      return;
    }
    state.photoIndex[item.id] = Math.max(0, index);
    render();
  };

  const actions = {
    back,
    dismiss: () => overlay.close(),
    reset: () => {
      for (const key of Object.keys(state)) delete state[key];
      Object.assign(state, initial());
      save();
      render();
      toast("Demo activity reset");
    },
    rsvp: (item, trigger) => showRsvp(item, trigger),
    answer: (item, trigger) => {
      const value = trigger.dataset.value;
      if (value === "remove") delete state.rsvp[item.id];
      else
        state.rsvp[item.id] =
          value === "request"
            ? "pending"
            : value === "request-maybe"
              ? "pendingMaybe"
              : value;
      overlay.close();
      if (currentHash().endsWith("/rsvp"))
        history.replaceState(null, "", `#event/${item.id}`);
      save();
      render();
    },
    save: (item) => {
      state.saved[item.id] = !state.saved[item.id];
      save();
      render();
    },
    like: (item) => {
      state.likes[item.id] = !state.likes[item.id];
      save();
      render();
    },
    photo: (item, trigger) => jumpPhoto(item, Number(trigger.dataset.value)),
    "guest-tab": (item, trigger) => {
      state.guestTabs[item.id] = trigger.dataset.value;
      render();
    },
    comments: (item, trigger) => showComments(item, trigger),
    share: (item, trigger) => showShare(item, trigger),
    more: (item, trigger) =>
      showOverlay(
        "More",
        [
          menuItem("comments", "chat", "Comments", item.id),
          menuItem("share", "share", item.host ? "Invite" : "Share", item.id),
          ...(item.host && item.images.length > 1
            ? [menuItem("gallery", "image", "Event gallery", item.id, 0)]
            : []),
        ].join(""),
        trigger,
        true,
      ),
    likers: (item, trigger) =>
      showOverlay(
        "Likes",
        `
      <div class="sheet-scroll">${(item.likers || []).map((id) => `<a class="comment-row" href="#profile/${e(id)}">${avatar(id, 42)}<strong>${e(person(id).name)}</strong></a>`).join("")}</div>`,
        trigger,
      ),
    gallery: (item, trigger) =>
      openGallery(item, Number(trigger.dataset.value), trigger),
    "gallery-prev": (item, trigger) =>
      openGallery(
        item,
        (Number(overlay.dataset.photo) + item.images.length - 1) %
          item.images.length,
        trigger,
      ),
    "gallery-next": (item, trigger) =>
      openGallery(
        item,
        (Number(overlay.dataset.photo) + 1) % item.images.length,
        trigger,
      ),
    location: (item, trigger) =>
      showOverlay(
        "Location",
        `<p class="sheet-text">${e(item.venue || item.place)}</p>`,
        trigger,
      ),
    "event-chat": (item) => {
      if (state.rsvp[item.id] === "going" && item.status !== "ended") {
        let thread = data.threads.find((entry) => entry.event === item.id);
        if (!thread) {
          thread = {
            id: item.id,
            title: item.title,
            event: item.id,
            person: item.host,
            preview: "",
            time: "Now",
            messages: [],
          };
          data.threads.push(thread);
        }
        location.hash = `#chat/${thread.id}`;
      } else toast("Chat opens when you’re going.");
    },
    copy: async (item) => {
      const url = new URL(location.href);
      url.hash = item.host ? `event/${item.id}` : `post/${item.id}`;
      try {
        await navigator.clipboard.writeText(url.href);
        toast("Link copied");
      } catch {
        const field = document.createElement("input");
        field.value = url.href;
        field.setAttribute("aria-label", "Preview link");
        overlay.append(field);
        field.select();
      }
    },
    "send-share": () => {
      const count = overlay.querySelectorAll("input:checked").length;
      if (!count) {
        toast("Pick someone to share with.");
        return;
      }
      overlay.close();
      toast(
        `Shared with ${count} ${count === 1 ? "person" : "people"} in this preview.`,
      );
    },
    filter: (_, trigger) =>
      showOverlay(
        "Feed",
        [
          `<a class="menu-item" href="#feed/${e(data.events[0].id)}">${icon("home")}For you</a>`,
          ...feedEvents
            .filter((item) => item.status === "live")
            .map(
              (item) =>
                `<a class="menu-item" href="#feed/${e(item.id)}">${icon("clock")}Happening now</a>`,
            ),
          `<a class="menu-item" href="#search">${icon("search")}Find an event</a>`,
        ].join(""),
        trigger,
        true,
      ),
  };
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-action]");
    if (trigger && actions[trigger.dataset.action]) {
      actions[trigger.dataset.action](
        feedItems.find((item) => cardId(item) === trigger.dataset.id),
        trigger,
      );
    }
    if (event.target === overlay) {
      const rect = overlay.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        overlay.close();
    }
  });
  overlay.addEventListener("submit", (event) => {
    if (!event.target.matches(".comment-form")) return;
    event.preventDefault();
    const message = String(new FormData(event.target).get("message")).trim();
    if (!message) return;
    const id = event.target.dataset.id;
    (state.comments[id] ||= []).push({ author: data.me, text: message });
    save();
    showComments(feedItems.find((item) => item.id === id));
  });
  screen.addEventListener("input", (event) => {
    const results = event.target.matches("[data-search-events]")
      ? "data-match"
      : event.target.matches("[data-search-guests]")
        ? "data-guest-match"
        : "";
    if (!results) return;
    const query = event.target.value.trim().toLowerCase();
    for (const match of screen.querySelectorAll(`[${results}]`))
      match.hidden = !match.getAttribute(results).includes(query);
  });

  let touch;
  screen.addEventListener(
    "touchstart",
    (event) => {
      if (
        event.touches.length !== 1 ||
        event.target.closest("button, a, input, textarea")
      ) {
        touch = undefined;
        return;
      }
      const { clientX, clientY } = event.touches[0];
      touch = {
        clientX,
        clientY,
        id: event.target.closest("[data-card]")?.dataset.card,
      };
    },
    { passive: true },
  );
  screen.addEventListener(
    "touchend",
    (event) => {
      if (!touch || overlay.open || !event.changedTouches.length) return;
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - touch.clientX;
      const dy = clientY - touch.clientY;
      const id = touch.id;
      touch = undefined;
      if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (id && currentHash().startsWith("#feed")) {
        const item = feedItems.find((entry) => entry.id === id);
        jumpPhoto(item, (state.photoIndex[id] || 0) + (dx < 0 ? 1 : -1));
      } else if (
        dx > 0 &&
        /^#(event|chat|review|profile\/|friends|post)/.test(currentHash())
      ) {
        back();
      }
    },
    { passive: true },
  );

  if (embedded) {
    function personInPreview(target) {
      const img = target.closest("img");
      const linked = target.closest('a[href^="#profile/"]');
      if (img?.dataset.person && data.people[img.dataset.person]) return img.dataset.person;
      if (linked?.querySelector("img")) {
        const id = linked.hash.slice("#profile/".length);
        if (data.people[id]) return id;
      }
      const src = img?.getAttribute("src");
      if (src) return Object.keys(data.people).find((id) => {
        const person = data.people[id];
        return person.photo === src || person.profilePhoto === src;
      });
    }
    function personAtPointer(event) {
      const direct = personInPreview(event.target);
      if (direct || !overlay.open || event.target !== overlay) return direct;
      const over = (node) => {
        const rect = node.getBoundingClientRect();
        return event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom;
      };
      if (over(overlay)) return;
      const image = [...screen.querySelectorAll("img")].find((image) => over(image) && personInPreview(image));
      return image ? personInPreview(image) : undefined;
    }
    function slotAtPointer(event) {
      const face = event.target.closest(".feed-faces .face-link, .liker-strip .face-link");
      if (face) return "Face " + ([...face.parentElement.children].indexOf(face) + 1);
      if (event.target.closest(".rail .face-link")) return main.classList.contains("photo-page") && location.hash.startsWith("#post/") ? "Author" : "Host";
    }
    document.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const id = personAtPointer(event);
      if (id) window.parent.flockerEditorFace(id, undefined, slotAtPointer(event));
    }, true);
    document.addEventListener("wheel", (event) => event.preventDefault(), { capture: true, passive: false });
    document.addEventListener("touchmove", (event) => event.preventDefault(), { capture: true, passive: false });
    document.addEventListener("dragover", (event) => {
      if (event.dataTransfer.types.includes("application/x-flocker-faces") && personAtPointer(event)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    });
    document.addEventListener("drop", (event) => {
      event.preventDefault();
      const replacement = event.dataTransfer.getData("application/x-flocker-faces");
      const id = personAtPointer(event);
      if (id && replacement) window.parent.flockerEditorFace(id, replacement, slotAtPointer(event));
    });
  }

  let fitListing;
  function updatePreviewLinks(key) {
    const shot = data.listing.find((item) => `#${item.route}` === key);
    captureLink.href = `?capture=1${key}`;
    listingLink.href = `?listing=1${key}`;
    listingLink.hidden = !shot;
    for (const item of picker.querySelectorAll("a"))
      item.toggleAttribute("aria-current", item.hash === key);
    if (params.has("listing") && shot) {
      document.body.dataset.tone = shot.tone || "blue";
      const heading = listingCopy.querySelector("h1");
      if (heading.textContent !== shot.headline) heading.textContent = shot.headline;
      listingCopy.hidden = false;
      fitListing?.();
    }
  }

  const routes = [
    ...feedEvents.map((item) => [`#feed/${item.id}`, item.title]),
    ["#event/tacos", "Event details"],
    ["#event/tacos/rsvp", "RSVP options"],
    ...data.posts.map((item) => [`#post/${item.id}`, `Post · ${item.title}`]),
    ["#profile/rsvp", "Profile · Events"],
    ["#profile/saved", "Profile · Saved"],
    ["#friends", "Friends"],
    ["#inbox/messages", "Inbox · Messages"],
    ["#inbox/activity", "Inbox · Activity"],
    ["#chat/tacos", "Event chat"],
    ["#review/campfire", "Event review"],
  ];
  picker.innerHTML = routes
    .map(([route, label]) => link(route, e(label)))
    .join("");
  document.body.dataset.platform = params.get("platform") || "ios";
  if (params.has("capture")) document.body.classList.add("capture");
  if (params.has("listing")) {
    document.body.classList.add("listing");
    // Fit one native-sized app surface into the artwork. Component measurements stay in app units.
    const [width, height] =
      params.get("platform") === "android" ? [411.43, 923.43] : [402, 874];
    main.style.setProperty("--listing-screen-width", width + "px");
    main.style.setProperty("--listing-screen-height", height + "px");
    fitListing = () => {
      const style = getComputedStyle(workspace);
      const caption = listingCopy.getBoundingClientRect();
      const captionMargin = parseFloat(
        getComputedStyle(listingCopy).marginBottom,
      );
      const availableWidth =
        workspace.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      const availableHeight =
        workspace.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom) -
        caption.height -
        captionMargin;
      const scale = Math.min(
        1,
        availableWidth / (width + 6),
        availableHeight / (height + 6),
      );
      main.style.setProperty("--listing-screen-scale", Math.max(0.1, scale));
      positionSheet();
    };
    const layout = new ResizeObserver(fitListing);
    layout.observe(workspace);
    layout.observe(listingCopy);
    document.fonts.ready.then(fitListing);
  }
  window.addEventListener("hashchange", render);
  render();
})();
