(() => {
  // Screen layout and wording adapted from the Flocker app. Edit people, photos,
  // events, and sample conversations in content.js.
  const paths = {
    arrow: '<path d="M20 12H4m7 7-7-7 7-7"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.4 15.4 4.6 4.6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    more: '<path d="M12 4h.01M12 12h.01M12 20h.01" stroke-width="3"/>',
    pencil: '<path d="m14 6 4 4m-14 9 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 19Z"/>',
    add: '<circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a4.5 4.5 0 0 1 4.5-4.5h5a4.5 4.5 0 0 1 4.5 4.5v2m3-14v8m-4-4h8"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/>',
    bookmark: '<path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.5L5 21V5a1 1 0 0 1 1-1Z"/>',
    heart:
      '<path d="M20.8 8.8c0 3.8-4.8 7.9-8.8 11-4-3.1-8.8-7.2-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    chat: '<path d="M21 11a8.4 8.4 0 0 1-8.7 8.2 10.7 10.7 0 0 1-3.9-.8L4 20l1.4-3.6A8.1 8.1 0 0 1 3 11a8.5 8.5 0 0 1 9-8.1 8.5 8.5 0 0 1 9 8.1Z"/><path d="M8 11h.01m4 0h.01m4 0h.01" stroke-width="2.5"/>',
    check: '<path d="m4.5 12 5 5L19.5 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    send: '<path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upRight: '<path d="M6 18 18 6M7 6h11v11"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    up: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    down: '<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
    flag: '<path d="M5 21V4c4-3 6 2 10 0l4-1v10l-4 1c-4 2-6-3-10 0"/>',
  };

  function icon(name, size = 20) {
    if (name === "wing") {
      return `<span class="zoe-wing" style="width:${size}px;height:${size}px" aria-hidden="true"></span>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  }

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

  function header(title, { left = "", right = "", subtitle = "" } = {}) {
    return `<header class="zoe-header">${left}
      <div class="zoe-header-title"><h1>${title}</h1>${subtitle}</div>
      <div class="zoe-header-actions">${right}</div>
    </header>`;
  }

  function search(value, placeholder, kind, e) {
    return `<label class="zoe-search">${icon("search", 17)}
      <input type="search" data-search="${kind}" value="${e(value ?? "")}" placeholder="${placeholder}" aria-label="${placeholder}">
    </label>`;
  }

  function tab(action, value, label, active, contents = label) {
    return `<button type="button" data-action="${action}" data-value="${value}" aria-label="${label}" aria-pressed="${active}">${contents}</button>`;
  }

  function menu(label, entries, glyph = "more") {
    return `<details class="zoe-menu"><summary class="zoe-icon-button" aria-label="${label}">${icon(glyph)}</summary><div class="zoe-menu-items">${entries}</div></details>`;
  }

  const profileTabs = [
    ["calendar", "Calendar", "calendar"],
    ["rsvp", "Events", "wing"],
    ["hosting", "Hosting", "calendar"],
    ["posts", "Posts", "grid"],
    ["saved", "Saved", "bookmark"],
    ["liked", "Liked", "heart"],
  ];

  function tile(item, answer, showKind, e) {
    const isPost = Boolean(item.author);
    const rsvp = { going: icon("wing", 14), maybe: "?", cant: "×" };
    const badge = showKind ? icon(isPost ? "grid" : "calendar", 13) : rsvp[answer];
    return `<a class="zoe-tile${item.status === "ended" ? " zoe-tile-ended" : ""}" href="${isPost ? `#post/${encodeURIComponent(item.id)}` : eventLink(item.id)}">
      ${picture(item.images[0], e)}
      ${badge ? `<span class="zoe-tile-badge" aria-label="${answer ?? (isPost ? "Post" : "Event")}">${badge}</span>` : ""}
      <span class="zoe-tile-caption">
        <strong>${e(item.title)}</strong><small>${e(item.when ?? "")}</small>
        <span>${icon(isPost ? "heart" : "wing", 12)} ${e(isPost ? (item.likes ?? 0) : (item.guests?.length ?? 0))}</span>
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
      ? ""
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
        )
      : thread
        ? `<a class="zoe-icon-button" href="${chatLink(thread.id)}" aria-label="Message">${icon("chat", 22)}</a>`
        : "";
    return `${header(e(owner.handle || owner.name), { left: own ? "" : back(), right: profileActions })}
      <div class="scroll zoe-scroll zoe-profile">
        <div class="zoe-profile-photo">
          ${picture(owner.profilePhoto ?? owner.photo, e)}
          ${photoActions}
          <div class="zoe-profile-name"><strong>${e(owner.name)}</strong>${owner.place ? `<span>${e(owner.place)}</span>` : ""}</div>
        </div>
        <div class="zoe-profile-stats">
          <a href="#friends"><strong>${e(owner.friendsCount ?? (own ? (data.friends?.length ?? 0) + Object.keys(state.friendsPeople ?? {}).length : (owner.mutuals ?? 0)))}</strong>Friends</a>
          <a href="#friends" data-action="friend-jump" data-value="following"><strong>${e(owner.followingCount ?? (own ? (data.following?.length ?? 0) + Object.values(state.followingPeople ?? {}).filter(Boolean).length : undefined) ?? 0)}</strong>Following</a>
          <a href="#friends" data-action="friend-jump" data-value="followers"><strong>${e(owner.followersCount ?? (own ? data.followers?.length : undefined) ?? 0)}</strong>Followers</a>
          <button type="button" data-action="profile-tab" data-value="hosting"><strong>${e(owner.hostedCount ?? data.events.filter((item) => item.host === owner.id).length)}</strong>Hosted</button>
          <button type="button" data-action="profile-tab" data-value="posts"><strong>${e(owner.postsCount ?? data.posts.filter((item) => item.author === owner.id).length)}</strong>Posts</button>
        </div>
        ${owner.bio ? `<p class="zoe-profile-bio">${e(owner.bio)}</p>` : ""}
        <nav class="zoe-profile-tabs" aria-label="Profile content">
          ${tabs.map(([value, label, glyph]) => tab("profile-tab", value, label, key === value, key === value ? `<span>${label}</span>` : icon(glyph, 19))).join("")}
        </nav>
        ${
          items.length
            ? key === "calendar"
              ? eventCalendar(items, e)
              : `<div class="zoe-tiles">${items.map((item) => tile(item, state.rsvp[item.id], key === "saved", e)).join("")}</div>`
            : `<p class="zoe-empty">${{ rsvp: "No events to show.", saved: "No saved events or posts yet.", hosting: "No hosted events yet.", liked: "No likes yet.", posts: "No posts yet.", calendar: "No events on the calendar yet." }[key]}</p>`
        }
      </div>`;
  }

  const friendTabs = [
    ["friends", "Friends"],
    ["following", "Following"],
    ["followers", "Followers"],
    ["pending", "Pending"],
  ];

  function row({ image, name, detail, right, href, unread, time, match = name }, e) {
    return `<div class="zoe-row" data-match="${e(match)}">
      <a class="zoe-row-link" href="${href}">
        <span class="zoe-row-avatar">${picture(image, e)}</span>
        <span class="zoe-row-copy"><strong>${unread ? '<i class="zoe-dot" aria-label="Unread"></i>' : ""}${e(name)}</strong>
          ${detail ? `<small>${e(detail)}</small>` : ""}
        </span>
        ${time ? `<time>${e(time)}</time>` : ""}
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
    const personRow = (person, right) =>
      row(
        {
          image: person.photo,
          name: person.name,
          detail: person.mutuals
            ? `${person.mutuals} mutual${person.mutuals === 1 ? "" : "s"}`
            : (person.place ?? person.handle),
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
    return `${header(looking ? "Find people" : "Friends", {
      left: looking ? button("people-search", "Back to Friends", icon("arrow", 24)) : back(),
      right: looking ? "" : button("people-search", "Search people", icon("add", 25)),
    })}
      ${looking ? "" : `<nav class="zoe-line-tabs" aria-label="Friend lists">${friendTabs.map(([value, label]) => tab("friends-tab", value, label, value === key)).join("")}</nav>`}
      <div class="scroll zoe-scroll zoe-friends" data-filter-list="friends">
        ${search(state.friendSearch, looking ? "Search people" : key === "pending" ? "Search pending requests" : `Search ${key}`, "friends", e)}
        ${
          !looking && key === "friends" && suggestions.length
            ? `<section data-filter-section>
          <h2 class="zoe-list-title">People you may know</h2>
          ${suggestions.map((person) => personRow(person, button("friend-request", state.friendRequests?.[person.id] ? "Cancel friend request" : "Send friend request", icon(state.friendRequests?.[person.id] ? "check" : "add", 22), `data-id="${e(person.id)}"`))).join("")}
        </section>`
            : ""
        }
        <section data-filter-section>
          ${!looking && key === "friends" ? '<h2 class="zoe-list-title">Friends</h2>' : ""}
          ${(looking ? people : peopleIn(active))
            .map((person) =>
              personRow(
                person,
                !looking && key === "pending"
                  ? `<span class="zoe-friend-decisions">
            ${button("friend-response", "Ignore friend request", icon("close", 18), `data-id="${e(person.id)}" data-value="ignore"`)}
            ${button("friend-response", "Accept friend request", icon("check", 21), `data-id="${e(person.id)}" data-value="accept"`)}
          </span>`
                  : "",
              ),
            )
            .join("")}
        </section>
        <p class="zoe-empty" data-no-results hidden>${key === "pending" ? "No pending friend requests." : "Nobody found."}</p>
      </div>`;
  }

  function inbox(ctx) {
    const { data, state, e, person, event } = ctx;
    const campfire = event("campfire") ?? data.events[0];
    const tacos = event("tacos") ?? data.events[1] ?? campfire;
    const activity = data.activity ?? [
      {
        event: tacos.id,
        person: tacos.host,
        title: tacos.title,
        detail: "Invited you to join",
        time: "8m",
        unread: true,
      },
      {
        event: campfire.id,
        person: campfire.host,
        title: campfire.title,
        detail: "Your event has ended. Leave a review!",
        time: "1h",
        review: true,
      },
    ];
    const mode = state.inboxTab;
    const threadRows = data.threads
      .map((thread) => {
        const participant = thread.person ? identifiable(person, thread.person) : null;
        const item = thread.event ? event(thread.event) : null;
        const sent = state.chatMessages?.[thread.id]?.at(-1)?.text;
        const title = thread.title ?? participant?.name ?? item?.title;
        return row(
          {
            image: participant?.photo ?? item?.images[0],
            name: title,
            detail: sent ?? thread.preview,
            href: chatLink(thread.id),
            match: `${title} ${thread.preview ?? ""} ${sent ?? ""}`,
            unread: thread.unread && !state.readChats?.[thread.id],
            time: sent ? "Now" : thread.time,
          },
          e,
        );
      })
      .join("");
    return `${header(mode === "activity" ? "Activity" : mode === "new" ? "New message" : "Inbox", {
      left:
        mode === "activity" || mode === "new"
          ? button("inbox-tab", "Back to Inbox", icon("arrow", 24), 'data-value="all"')
          : "",
      right:
        mode === "new" || mode === "activity"
          ? ""
          : button("inbox-tab", "New message", icon("pencil"), 'data-value="new"'),
    })}
      <div class="scroll zoe-scroll zoe-inbox" data-filter-list="inbox">
        ${
          mode !== "new"
            ? `<section data-filter-section>
          ${mode === "activity" ? "" : '<div class="zoe-section-bar"><h2 class="zoe-list-title">Activity</h2><button type="button" data-action="inbox-tab" data-value="activity">See all</button></div>'}
          ${activity
            .map((item) =>
              row(
                {
                  image: person(item.person)?.photo ?? event(item.event)?.images[0],
                  name: item.title,
                  detail: item.detail,
                  href: item.review
                    ? `#review/${encodeURIComponent(item.event)}`
                    : eventLink(item.event),
                  match: `${item.title} ${person(item.person)?.name ?? ""} ${item.detail}`,
                  time: item.time,
                  unread: item.unread,
                },
                e,
              ),
            )
            .join("")}
        </section>`
            : ""
        }
        ${
          mode !== "activity"
            ? `<section data-filter-section>
          <h2 class="zoe-list-title">${mode === "new" ? "Conversations" : "Messages"}</h2>
          ${threadRows}
        </section>`
            : ""
        }
        <p class="zoe-empty" data-no-results hidden>No matches.</p>
      </div>
      <div class="zoe-inbox-search">${search(state.inboxSearch, mode === "new" ? "Search conversations" : "Search inbox", "inbox", e)}</div>`;
  }

  function chat(ctx) {
    const { data, state, id, e, person, event } = ctx;
    const thread = data.threads.find((item) => item.id === id) ?? data.threads[0];
    const participant = thread.person ? identifiable(person, thread.person) : null;
    const item = thread.event ? event(thread.event) : null;
    const image = item?.images[0] ?? participant?.photo;
    const title = thread.title ?? participant?.name ?? item?.title;
    const shared = thread.sharedEvent ? event(thread.sharedEvent) : item;
    const target = item ? eventLink(item.id) : participant ? profileLink(participant.id) : "#inbox";
    const messages = [...thread.messages, ...(state.chatMessages?.[thread.id] ?? [])];
    const body = messages
      .map(
        (message, index) => `
      <div class="zoe-chat-line ${message.mine ? "mine" : "theirs"}">
        ${message.mine ? "" : `<a class="zoe-chat-avatar" href="${target}" aria-label="${e(title)}">${picture(participant?.photo ?? image, e)}</a>`}
        <button class="zoe-bubble" type="button" data-action="message-time" aria-expanded="false">${e(message.text)}</button>
        <small class="zoe-message-time" hidden>${e(message.time ?? "Now")}</small>
        ${message.mine && index === messages.length - 1 ? '<small class="zoe-sent">Sent</small>' : ""}
      </div>`,
      )
      .join("");
    return `${header(
      `<a class="zoe-chat-header-link" href="${target}">${picture(image, e)}<span>${e(title)}</span></a>`,
      {
        left: back(),
        right: menu(
          "Conversation options",
          `<a href="${target}">${icon(item ? "calendar" : "add", 16)} ${item ? "View event" : "View profile"}</a><a href="#inbox">${icon("chat", 16)} Inbox</a>`,
        ),
      },
    )}
      <div class="scroll zoe-scroll zoe-chat" data-chat-scroll>
        <div class="zoe-chat-intro">
          <a href="${target}" aria-label="${e(title)}">${picture(image, e)}</a>
          <strong>${e(title)}</strong>
          ${participant?.place || item?.place ? `<small>${e(participant?.place ?? item.place)}</small>` : ""}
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
        <div class="zoe-compose-field"><input type="text" name="message" required maxlength="1000" autocomplete="off" placeholder="Message" aria-label="Message">
          <button class="zoe-icon-button" type="submit" aria-label="Send message">${icon("send", 20)}</button>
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
        ${icon(choice, large ? 25 : 18)}
      </button>`,
      )
      .join("");
    return `<div class="zoe-thumbs${large ? " zoe-thumbs-large" : ""}">${controls}</div>`;
  }

  function reason(id, ctx) {
    const { state, e } = ctx;
    return state.rating[id]
      ? `<textarea class="zoe-reason" maxlength="200" rows="2" aria-label="Reason (optional)" data-reason="${e(id)}" placeholder="What stood out? (optional)">${e(state.reasons?.[id] ?? "")}</textarea>`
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
          <div>${icon("calendar", 15)}<dt>Started</dt><dd>${e(item.start ?? item.when)}</dd></div>
          <div>${icon("clock", 15)}<dt>Ended</dt><dd>${e(item.end ?? "8:00 PM")}</dd></div>
          <div>${icon("pin", 15)}<dt>Where</dt><dd>${e(item.place)}</dd></div>
        </dl>
      </div>
    </div>`;
    const people = [...new Set([item.host, ...item.guests])]
      .filter((id) => id !== data.me)
      .map((id) => identifiable(person, id))
      .filter(Boolean);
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
          <div><div class="zoe-review-person-name"><strong>${e(person.name)}</strong>
            <span> · ${person.id === item.host ? "Host" : "Guest"}</span>${person.mutuals ? ` <small> · ${e(person.mutuals)} mutual${person.mutuals === 1 ? "" : "s"}</small>` : ""}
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
        : "",
      right: button("review-close", "Close review", icon("close", 22)),
    })}
      <div class="scroll zoe-scroll zoe-review" data-review-scroll>
        ${head}
        ${state.reviewQuestions ? questionSection : thumbs("event", item.title, ctx, true) + reason("event", ctx) + peopleSection}
      </div>
      <form class="zoe-review-foot" data-form="review" data-id="${e(item.id)}">
        ${state.reviewQuestions ? "" : `<button type="button" class="zoe-ghost" data-action="review-questions" ${state.rating.event ? "" : "disabled"}>Additional Questions (optional) ${icon("next", 15)}</button>`}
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
      (state.readChats ??= {})[thread] = true;
      save();
      const chatScroll = root.querySelector("[data-chat-scroll]");
      if (state.chatMessages?.[thread]?.length) chatScroll.scrollTop = chatScroll.scrollHeight;
      composer.addEventListener("submit", (event) => {
        event.preventDefault();
        const value = composer.elements.message.value.trim();
        if (!value) return;
        const messages = (state.chatMessages ??= {});
        (messages[thread] ??= []).push({ text: value, mine: true, time: "Now" });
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

  window.secondaryViews = { profile, friends, inbox, chat, review, bind };
})();
