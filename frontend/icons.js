(() => {
  const paths = {
    home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
    inbox: '<path d="M3 5h18v14H3z M3 13h5l2 3h4l2-3h5"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5h-2L5 22l1.1-4.2A8.5 8.5 0 1 1 21 11.5Z"/>',
    comment:
      '<path fill-rule="evenodd" d="M12 3a9 9 0 0 0-7 14.7L3 22l5-2a9 9 0 1 0 4-17ZM8 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm4 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm4 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/>',
    profile:
      '<circle cx="12" cy="7" r="3.5"/><path d="M4.5 21v-2.2a5.2 5.2 0 0 1 5.2-5.2h4.6a5.2 5.2 0 0 1 5.2 5.2V21z"/>',
    people:
      '<circle cx="8" cy="7" r="3"/><path d="M2 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2z M15 4a3 3 0 1 1 0 6m2 3a5 5 0 0 1 5 5v2h-5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    filter:
      '<path d="M4 6h16M7 12h10m-7 6h4"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    pin: '<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    heart:
      '<path d="M20.8 6.2a5.2 5.2 0 0 0-7.3 0L12 7.7l-1.5-1.5a5.2 5.2 0 0 0-7.3 7.3L12 22l8.8-8.5a5.2 5.2 0 0 0 0-7.3Z"/>',
    bookmark: '<path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4.5L5 21z"/>',
    share: '<path d="M4 19c.5-6.2 4.1-9.7 10-10V4l8 8-8 7v-5c-4.4.2-7.3 1.8-10 5Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    moreVertical:
      '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    question: '<path d="M8 8a4 4 0 1 1 5 4c-1 .5-1 1.5-1 3m0 4h.01"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    image:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m4 17 5-5 4 4 3-3 5 5"/>',
    edit: '<path d="m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="m9 3-.6 3-2.8 1.4-2.5 1.5 1.3 3.2-1.3 3.1 2.5 1.5 2.8 1.4.6 3h5.9l.6-3 2.8-1.4 2.5-1.5-1.3-3.1 1.3-3.2-2.5-1.5L15.5 6l-.6-3z"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
    upRight: '<path d="M6 18 18 6H8m10 0v10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    thumbUp:
      '<path d="M7 10v10H3V10zm0 9 4 2h6a2 2 0 0 0 2-1.6l2-7A2 2 0 0 0 19 10h-5l.8-4A2.5 2.5 0 0 0 12 3l-1 4-4 4"/>',
    thumbDown:
      '<g transform="rotate(180 12 12)"><path d="M7 10v10H3V10zm0 9 4 2h6a2 2 0 0 0 2-1.6l2-7A2 2 0 0 0 19 10h-5l.8-4A2.5 2.5 0 0 0 12 3l-1 4-4 4"/></g>',
    flag: '<path d="M5 22V3c5-3 9 3 14 0v12c-5 3-9-3-14 0"/>',
    userPlus:
      '<circle cx="9" cy="7" r="3.5"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2zM19 7v6m-3-3h6"/>',
  };
  const aliases = {
    friends: "people",
    user: "profile",
    "user-plus": "userPlus",
    messages: "chat",
    "chevron-left": "back",
    "chevron-right": "chevronRight",
    "chevron-down": "chevronDown",
    "more-vertical": "moreVertical",
    "arrow-up-right": "upRight",
    "thumb-up": "thumbUp",
    "thumb-down": "thumbDown",
    x: "close",
    like: "heart",
    save: "bookmark",
    photo: "image",
  };
  window.flockerIcon = (name, size = 22, filled = false) => {
    if (name === "wing") {
      return `<span aria-hidden="true" class="wing-icon" style="width:${size}px;height:${size}px"></span>`;
    }
    const key = aliases[name] || name;
    const solid = filled || key === "comment" || key === "more" || key === "moreVertical";
    const noStroke = key === "comment";
    return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${solid ? "currentColor" : "none"}" stroke="${noStroke ? "none" : "currentColor"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[key] || paths.info}</svg>`;
  };
})();
