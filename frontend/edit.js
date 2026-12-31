(async () => {
  const original = window.flockerContent;
  const online = location.protocol !== "file:";
  let draftError = "";
  let saved = null;
  if (online) {
    try {
      const response = await fetch("/api/draft");
      if (!response.ok) throw new Error();
      saved = await response.json();
      if (saved?.people) saved = { content: saved, legacy: true };
    } catch {
      draftError = "Could not load the saved draft. Reload before making changes.";
    }
  }
  const draft = saved?.content || structuredClone(original);
  let data = draft;
  window.flockerContent = data;
  let viewingDefaults = false;
  const form = document.querySelector("#edit-form");
  const status = document.querySelector("#edit-status");
  const portraitFilters = document.querySelector("#portrait-filters");
  const filterButtons = [...document.querySelectorAll("[data-portrait-filter]")];
  const editPerson = document.querySelector("#edit-person");
  const portraitGrid = document.querySelector("#portrait-grid");
  const portraitEmpty = document.querySelector("#portrait-empty");
  const libraryHint = document.querySelector("#library-hint");
  const libraryTabs = [...document.querySelectorAll("[data-library]")];
  const listingRail = document.querySelector("#editor-listings");
  const platform = document.querySelector("#editor-platform");
  const stage = document.querySelector("#editor-stage");
  const frame = document.querySelector("#editor-frame");
  const exportButton = document.querySelector("#editor-export");
  const saveButton = document.querySelector("#editor-save");
  const draftView = document.querySelector("#editor-draft-view");
  const draftSummary = document.querySelector("#editor-draft-summary");
  const draftToggle = document.querySelector("#editor-draft-toggle");
  const casting = window.flockerCast;
  const sceneAssets = new Map();
  for (const entry of [...original.events, ...original.posts]) {
    entry.images.forEach((src, index) => {
      if (!sceneAssets.has(src)) {
        sceneAssets.set(src, entry.title + (index ? " · " + (index + 1) : ""));
      }
    });
  }
  const savedHeaders = { "Content-Type": "application/json" };
  const requestedRoute = location.hash.slice(1);
  let selectedRoute = data.listing.find((shot) => shot.route === requestedRoute)?.route || data.listing[0].route;
  const listingLinks = new Map();
  let library = "faces";
  let targets = [];
  let activeTarget;
  let previewFace;
  let profileEditorId;
  let faceFilter = "";
  let previewTick = 0;
  let previewTimer;
  let pendingPhotos = 0;
  let dirty = false;
  let revision = 0;
  let saving = false;
  let exporting = false;
  let dimensions = [440, 956];

  function fitPreview() {
    frame.style.setProperty("--editor-preview-scale", Math.min(
      stage.clientWidth / dimensions[0],
      stage.clientHeight / dimensions[1],
    ));
  }
  function refreshPreview() {
    if (!online || draftError) return;
    dimensions = platform.value === "android" ? [360, 640] : [440, 956];
    [frame.width, frame.height] = dimensions;
    frame.src = `index.html?listing=1&editor-preview=${++previewTick}&platform=${platform.value}#${selectedRoute}`;
    fitPreview();
  }
  function missingDraftChoices() {
    const cast = [...draft.events, ...draft.posts, ...draft.listing];
    const ids = new Set(cast.flatMap((record) => Object.entries(record.cast || {}).flat()));
    const faces = [...ids].filter((id) => !Object.hasOwn(draft.people, id))
      .map((id) => saved?.missingFaces?.[id] || id);
    const portraits = Object.values(draft.people).flatMap((person) => [person.photo, person.profilePhoto]);
    const scenes = [...draft.events, ...draft.posts].flatMap((record) => record.images || []);
    const photos = (saved?.missingPhotos || []).filter((src) => portraits.includes(src) || scenes.includes(src));
    const warnings = [];
    if (faces.length) warnings.push(`Saved faces are no longer available: ${faces.join(", ")}. Choose a replacement.`);
    if (photos.length) warnings.push(`Saved photos are missing: ${photos.map((src) => src.split("/").pop()).join(", ")}. Choose a replacement photo.`);
    return warnings.join(" ");
  }
  function updateActions() {
    saveButton.disabled = !online || viewingDefaults || !dirty || saving || Boolean(pendingPhotos || draftError);
    exportButton.disabled = !online || exporting || Boolean(pendingPhotos || draftError);
    draftToggle.disabled = saving || exporting || pendingPhotos > 0;
    draftView.hidden = !online || Boolean(draftError) || (!saved && !dirty);
    draftToggle.textContent = viewingDefaults ? "Return to my draft" : "View repo defaults";
    draftSummary.textContent = viewingDefaults
      ? "Viewing repo defaults. Your draft is safe."
      : missingDraftChoices() || (saved?.legacy
        ? "This older draft may differ from the current repo defaults."
        : saved?.conflicts
          ? "Some repo defaults changed. Your saved choices are shown where both changed."
          : "Your draft");
    form.inert = portraitGrid.inert = editPerson.disabled = !online || viewingDefaults || Boolean(draftError);
  }
  async function saveDraft() {
    if (saveButton.disabled) return;
    const savingRevision = revision;
    saving = true;
    updateActions();
    status.textContent = "Saving…";
    try {
      const response = await fetch("/api/draft", {
        method: "PUT",
        headers: savedHeaders,
        body: JSON.stringify(saved?.legacy ? draft : { version: 1, base: original, content: draft }),
      });
      if (!response.ok) throw new Error();
      dirty = revision !== savingRevision;
      if (!saved?.legacy) saved = { ...saved, conflicts: false, content: draft };
      status.textContent = dirty ? "Unsaved changes" : "Draft saved";
    } catch {
      status.textContent = "Could not save. Select Save to try again.";
    } finally {
      saving = false;
      updateActions();
    }
  }
  saveButton.addEventListener("click", saveDraft);
  draftToggle.addEventListener("click", () => {
    viewingDefaults = !viewingDefaults;
    data = viewingDefaults ? original : draft;
    window.flockerContent = data;
    status.textContent = viewingDefaults ? "" : dirty ? "Unsaved changes" : "";
    buildListingRail();
    selectListing();
    updateActions();
  });
  window.addEventListener("beforeunload", (event) => {
    if (dirty) event.preventDefault();
  });
  function changed() {
    revision++;
    dirty = true;
    status.textContent = "Unsaved changes";
    updateActions();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(refreshPreview, 160);
  }

  const fields = {
    events: {
      title: "Title",
      description: "About",
      when: "Feed date",
      start: "Start",
      end: "End",
      place: "Place",
      city: "Feed city",
      venue: "Venue",
      distance: "Distance",
      capacity: "Capacity",
    },
    posts: {
      title: "Post name",
      description: "Caption",
      when: "Date",
      place: "Place",
      likes: "Likes",
    },
    people: {
      name: "Name",
      handle: "Handle",
      bio: "Bio",
      place: "Place",
      mutuals: "Mutual friends",
    },
    listing: {
      headline: "Headline",
      description: "Shot description",
      images: "Photo sources and license notes",
    },
  };

  function option(value, label) {
    const item = document.createElement("option");
    item.value = value;
    item.textContent = label;
    return item;
  }
  const faceMime = "application/x-flocker-faces";
  const sceneMime = "application/x-flocker-scenes";
  const libraryType = { faces: faceMime, scenes: sceneMime };
  function currentFace(id) {
    const selected = casting.current(casting.record(data, selectedRoute), id);
    return Object.hasOwn(data.people, selected) ? selected : id;
  }
  function chooseLibrary(kind) {
    library = kind;
    if (kind === "scenes") previewFace = undefined;
    if (!previewFace && activeTarget?.kind !== kind)
      activeTarget = targets.find((target) => target.kind === kind);
    showLibrary();
  }
  function showLibrary() {
    const faces = library === "faces";
    const selected = faces && previewFace ? currentFace(previewFace) : activeTarget?.value() || profileEditorId;
    const candidates = faces
      ? Object.entries(data.people)
        .filter(([, person]) => !faceFilter || person.portraitGroup === faceFilter)
        .sort(([idA, a], [idB, b]) =>
          (previewFace && (Number(idB === selected) - Number(idA === selected))) ||
          a.name.localeCompare(b.name),
        )
        .map(([id, person]) => [id, person.name, person.photo])
      : [...sceneAssets].map(([src, title]) => [src, title, src]);

    portraitFilters.hidden = !faces;
    filterButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.portraitFilter === faceFilter)));
    editPerson.hidden = !faces || !previewFace;
    libraryTabs.forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.library === library)));
    targets.forEach((target) => target.button.setAttribute("aria-pressed", String(activeTarget === target)));
    libraryHint.textContent = faces && previewFace
      ? `Replace ${data.people[selected]?.name || "this person"} in this listing`
      : activeTarget
        ? `Choose a photo for ${activeTarget.label}`
        : faces ? "Select a person to edit their profile." : "Select an event or post to change its scene.";

    portraitGrid.replaceChildren(...candidates.map(([value, name, src]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "portrait-option";
      button.draggable = true;
      if (value === selected) button.setAttribute("aria-current", "true");
      const image = document.createElement("img");
      image.src = src;
      image.alt = "";
      image.loading = "lazy";
      button.append(image, name);
      button.addEventListener("click", () => applyLibraryPhoto(library, value));
      button.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData(libraryType[library], value);
        event.dataTransfer.effectAllowed = "copy";
      });
      return button;
    }));
    portraitEmpty.hidden = candidates.length > 0;
    if (previewFace) portraitGrid.scrollTop = 0;
  }
  function applyLibraryPhoto(kind, value) {
    if (kind === "faces" && !data.people[value]) return;
    if (kind === "scenes" && !sceneAssets.has(value)) return;
    if (kind === "faces" && previewFace) {
      const record = casting.record(data, selectedRoute);
      casting.swap(data, record, previewFace, value);
      targets.forEach((target) => target.showCurrent());
      changed();
      showLibrary();
    } else if (activeTarget?.kind === kind) {
      activeTarget.apply(value);
      showLibrary();
    } else if (kind === "faces") {
      openProfile(value);
      showLibrary();
    }
  }
  function acceptDrop(element, kind, apply) {
    const mime = libraryType[kind];
    element.addEventListener("dragover", (event) => {
      if (event.dataTransfer.types.includes(mime)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    });
    element.addEventListener("drop", (event) => {
      const value = event.dataTransfer.getData(mime);
      if (!value) return;
      event.preventDefault();
      previewFace = undefined;
      chooseLibrary(kind);
      if (kind === "faces" ? data.people[value] : sceneAssets.has(value)) apply(value);
      showLibrary();
    });
  }
  function slot(kind, label, value, apply, base = value) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "editor-slot";
    const name = document.createElement("span");
    const current = document.createElement("span");
    name.textContent = label;
    current.className = "assigned-face";
    button.append(name, current);
    const target = { kind, label, value, apply, button, base };
    targets.push(target);
    const showCurrent = () => {
      current.textContent = kind === "faces" ? data.people[value()]?.name || "Choose face" : "Choose scene";
    };
    target.showCurrent = showCurrent;
    showCurrent();
    button.addEventListener("click", () => {
      previewFace = undefined;
      activeTarget = target;
      chooseLibrary(kind);
    });
    acceptDrop(button, kind, (value) => {
      activeTarget = target;
      apply(value);
    });
    return button;
  }

  window.flockerEditorFace = (id, replacement, slotLabel) => {
    if (viewingDefaults || !data.people[id] || !casting.record(data, selectedRoute)) return;
    previewFace = id;
    const faceTargets = targets.filter((target) => target.kind === "faces" && target.base() === id);
    activeTarget = faceTargets.find((target) => target.label === slotLabel) || faceTargets[0];
    const group = data.people[currentFace(id)]?.portraitGroup;
    if (faceFilter && faceFilter !== group) faceFilter = group === "men" || group === "women" ? group : "";
    chooseLibrary("faces");
    activeTarget?.button.scrollIntoView({ block: "nearest" });
    if (replacement) applyLibraryPhoto("faces", replacement);
  };
  libraryTabs.forEach((tab) => tab.addEventListener("click", () => chooseLibrary(tab.dataset.library)));
  filterButtons.forEach((button) => button.addEventListener("click", () => {
    faceFilter = button.dataset.portraitFilter;
    portraitGrid.scrollTop = 0;
    showLibrary();
  }));
  editPerson.addEventListener("click", () => openProfile(currentFace(previewFace)));

  function labelled(label, input) {
    const outer = document.createElement("label");
    outer.className = "edit-label";
    outer.append(label, input);
    return outer;
  }
  function field(label, record, key) {
    const value = record[key] ?? "";
    const multiline = ["description", "bio"].includes(key) || key === "images";
    const input = document.createElement(multiline ? "textarea" : "input");
    const numeric = typeof value === "number";
    if (numeric) {
      input.type = "number";
      input.min = "0";
    }
    input.value = value;
    input.addEventListener("input", () => {
      record[key] = numeric ? Number(input.value) : input.value;
      changed();
      if (key === "name") showLibrary();
      if (key === "headline") listingLinks.get(record.route).title.textContent = record.headline;
    });
    return labelled(label, input);
  }
  function selectField(label, record, key, options) {
    const select = document.createElement("select");
    for (const [value, name] of options) select.append(option(value, name));
    select.value = record[key] ?? "";
    select.addEventListener("change", () => {
      record[key] = select.value;
      changed();
      if (key === "portraitGroup") showLibrary();
    });
    return labelled(label, select);
  }
  async function readPhoto(file, square) {
    const bitmap = await createImageBitmap(file);
    const size = Math.min(bitmap.width, bitmap.height);
    const width = square ? size : bitmap.width;
    const height = square ? size : bitmap.height;
    const scale = Math.min(1, (square ? 800 : 1900) / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      bitmap,
      (bitmap.width - width) / 2,
      (bitmap.height - height) / 2,
      width,
      height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.9);
  }
  function photoField(record, index, personKey = "") {
    const square = Boolean(personKey);
    const get = () => (square ? record[personKey] : record.images[index]);
    const set = (value) => {
      if (square) record[personKey] = value;
      else record.images[index] = value;
      if (personKey === "photo") showLibrary();
      changed();
    };
    const outer = document.createElement("fieldset");
    outer.className = "editor-photo";
    const legend = document.createElement("legend");
    legend.textContent = square
      ? personKey === "photo"
        ? "Square portrait"
        : "Profile cover"
      : `Photo ${index + 1}`;
    const row = document.createElement("div");
    row.className = "editor-photo-inputs";
    const preview = document.createElement("img");
    preview.alt = "";
    preview.src = get() || record.photo;
    const controls = document.createElement("div");
    const file = document.createElement("input");
    file.type = "file";
    file.accept = "image/jpeg,image/png,image/webp,image/avif";
    async function importPhoto(photo) {
      if (!photo) return;
      pendingPhotos++;
      updateActions();
      try {
        const url = await readPhoto(photo, personKey === "photo");
        set(url);
        preview.src = url;
        path.value = "";
      } catch {
        status.textContent = "Could not open this photo. Choose a JPEG, PNG, WebP, or AVIF image.";
      } finally {
        pendingPhotos--;
        updateActions();
      }
    }
    file.addEventListener("change", () => importPhoto(file.files[0]));
    outer.addEventListener("dragover", (event) => {
      if (event.dataTransfer.types.includes("Files")) event.preventDefault();
    });
    outer.addEventListener("drop", (event) => {
      if (!event.dataTransfer.files.length) return;
      event.preventDefault();
      void importPhoto(event.dataTransfer.files[0]);
    });
    controls.append(labelled("Drop or choose a local photo", file));
    const path = document.createElement("input");
    path.value = get()?.startsWith("data:") ? "" : get() || "";
    path.placeholder = "assets/people/example.jpg";
    path.addEventListener("change", () => {
      if (!path.value.trim() && !personKey) return;
      set(path.value.trim());
      preview.src = path.value.trim() || record.photo;
    });
    controls.append(labelled("Or use an asset path", path));
    if (!square) {
      controls.prepend(slot("scenes", `Photo ${index + 1}`, get, (value) => {
        set(value);
        preview.src = value;
        path.value = value;
      }));
      const position = document.createElement("input");
      position.value = record.positions?.[index] || "50% 50%";
      position.addEventListener("change", () => {
        (record.positions ||= [])[index] = position.value;
        preview.style.objectPosition = position.value;
        changed();
      });
      preview.style.objectPosition = position.value;
      controls.append(labelled("Crop focus (horizontal and vertical %)", position));
      if (record.images.length > 1) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove-photo";
        remove.textContent = "Remove this photo slot";
        remove.addEventListener("click", () => {
          record.images.splice(index, 1);
          record.positions?.splice(index, 1);
          changed();
          render();
        });
        controls.append(remove);
      }
    }
    row.append(preview, controls);
    outer.append(legend, row);
    return outer;
  }
  function openProfile(id, open = true) {
    if (!data.people[id]) return;
    profileEditorId = id;
    const person = data.people[id];
    const panel = document.createElement("details");
    panel.id = "profile-editor";
    panel.className = "editor-photo";
    panel.open = open;
    const heading = document.createElement("summary");
    heading.textContent = person.name;
    panel.append(heading);
    for (const [key, label] of Object.entries(fields.people)) panel.append(field(label, person, key));
    panel.append(
      selectField("Portrait group", person, "portraitGroup", [["", "Unsorted"], ["men", "Men"], ["women", "Women"]]),
      photoField(person, 0, "photo"),
      photoField(person, 0, "profilePhoto"),
    );
    document.querySelector("#profile-editor")?.remove();
    form.append(panel);
    if (open) panel.scrollIntoView({ block: "nearest" });
  }
  function render() {
    const [kind] = selectedRoute.split("/");
    const type = kind === "event" || kind === "feed" ? "events" : kind === "post" ? "posts" : "listing";
    const record = casting.record(data, selectedRoute);
    const shot = data.listing.find((item) => item.route === selectedRoute);
    targets = [];
    activeTarget = undefined;
    previewFace = undefined;
    profileEditorId = undefined;
    form.replaceChildren();
    if (type === "events") {
      form.append(personSlot(record, "host", "Host"));
      form.append(faceSlots(record, "featuredGuests", "Going faces", 4));
    }
    if (type === "posts") {
      form.append(personSlot(record, "author", "Author"));
      form.append(faceSlots(record, "likers", "Liker faces", 3));
    }
    if (type === "events" || type === "posts") {
      record.images.forEach((_, index) => form.append(photoField(record, index)));
      const add = document.createElement("button");
      add.type = "button";
      add.className = "subtle-button add-photo";
      add.textContent = "Add a photo slot";
      add.addEventListener("click", () => {
        record.images.push(record.images[0]);
        changed();
        render();
        form.querySelector("fieldset:last-of-type input[type=file]")?.focus();
      });
      form.append(add);
    }
    const textSettings = document.createElement("details");
    textSettings.className = "editor-photo";
    const summary = document.createElement("summary");
    summary.textContent = "Content and settings";
    textSettings.append(summary);
    if (type !== "listing") {
      for (const [key, name] of Object.entries(fields[type])) {
        textSettings.append(field(name, record, key));
      }
    }
    if (type === "events") {
      textSettings.append(selectField("Event phase", record, "status", [
        ["live", "Live"],
        ["upcoming", "Upcoming"],
        ["ended", "Ended"],
      ]));
      for (const [fieldKey, label] of [
        ["invited", "Viewer is invited"],
        ["requiresApproval", "Host approval required"],
      ]) {
        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = Boolean(record[fieldKey]);
        check.addEventListener("change", () => {
          record[fieldKey] = check.checked;
          changed();
        });
        textSettings.append(labelled(label, check));
      }
    }
    if (type !== "listing") form.append(textSettings);
    const listingSettings = document.createElement("details");
    listingSettings.className = "editor-photo";
    listingSettings.open = type === "listing";
    const listingSummary = document.createElement("summary");
    listingSummary.textContent = "Listing headline and notes";
    listingSettings.append(listingSummary);
    for (const [key, name] of Object.entries(fields.listing)) listingSettings.append(field(name, shot, key));
    listingSettings.append(selectField("Background", shot, "tone", [["blue", "Blue"], ["peach", "Peach"], ["mint", "Mint"]]));
    form.append(listingSettings);
    if (kind === "profile") openProfile(data.me, false);
    activeTarget = targets.find((target) => target.kind === library && target.label === "Face 1")
      || targets.find((target) => target.kind === library);
    showLibrary();
  }
  function personSlot(record, key, label) {
    const button = slot("faces", label, () => casting.current(record, record[key]), (id) => {
      if (record[key]) casting.swap(data, record, record[key], id);
      else record[key] = id;
      targets.forEach((target) => target.showCurrent());
      changed();
    }, () => record[key]);
    return button;
  }
  function faceSlots(record, key, label, count) {
    const group = document.createElement("fieldset");
    group.className = label === "Going faces" ? "editor-photo going-faces" : "editor-photo";
    const legend = document.createElement("legend");
    legend.textContent = label;
    group.append(legend);
    const faces = [...(record[key] || record.guests?.slice(0, count) || [])];
    for (let index = 0; index < count; index++) {
      group.append(slot("faces", `Face ${index + 1}`, () => casting.current(record, faces[index]), (id) => {
        if (faces[index]) {
          casting.swap(data, record, faces[index], id);
        } else {
          const base = Object.keys(data.people).find((person) => casting.current(record, person) === id);
          if (faces.includes(base)) {
            status.textContent = "This person is already in the row.";
            return;
          }
          faces[index] = base;
          if (key === "featuredGuests" && !record.guests.includes(base)) record.guests.push(base);
          record[key] = faces.filter(Boolean);
        }
        targets.forEach((target) => target.showCurrent());
        changed();
      }, () => faces[index]));
    }
    return group;
  }
  function download(name, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  form.addEventListener("submit", (event) => event.preventDefault());
  function buildListingRail() {
    listingRail.replaceChildren();
    listingLinks.clear();
    for (const shot of data.listing) {
      const link = document.createElement("a");
      link.className = "editor-listing-option";
      link.href = "#" + shot.route;
      const thumbnail = document.createElement("img");
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      thumbnail.addEventListener("error", () => { thumbnail.hidden = true; });
      const title = document.createElement("span");
      title.textContent = shot.headline;
      link.append(thumbnail, title);
      listingRail.append(link);
      listingLinks.set(shot.route, { link, thumbnail, title });
    }
    updateThumbnails();
  }
  function updateThumbnails() {
    for (const [route, { thumbnail }] of listingLinks) {
      thumbnail.hidden = false;
      thumbnail.src = `../app-previews/${platform.value}/listing/${route.replaceAll("/", "-")}.png`;
    }
  }
  function selectListing() {
    const route = location.hash.slice(1);
    if (listingLinks.has(route)) selectedRoute = route;
    else if (!listingLinks.has(selectedRoute)) selectedRoute = data.listing[0].route;
    for (const [key, { link }] of listingLinks) {
      if (key === selectedRoute) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    listingLinks.get(selectedRoute).link.scrollIntoView({ block: "nearest", inline: "nearest" });
    render();
    refreshPreview();
  }
  window.addEventListener("hashchange", selectListing);
  platform.addEventListener("change", () => {
    updateThumbnails();
    refreshPreview();
  });
  new ResizeObserver(fitPreview).observe(stage);
  exportButton.addEventListener("click", async () => {
    if (pendingPhotos || draftError) return;
    exporting = true;
    updateActions();
    status.textContent = "Rendering PNG…";
    const route = selectedRoute;
    const device = platform.value;
    try {
      const response = await fetch("/api/png", {
        method: "POST",
        headers: savedHeaders,
        body: JSON.stringify({ platform: device, route, content: data }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      const png = await response.blob();
      download(`${device}-${route.replaceAll("/", "-")}.png`, png, png.type);
      status.textContent = "PNG downloaded";
    } catch (error) {
      status.textContent = error.message || "The PNG could not be rendered.";
    } finally {
      exporting = false;
      updateActions();
    }
  });
  buildListingRail();
  selectListing();
  updateActions();
  if (!online) {
    stage.hidden = true;
    exportButton.hidden = true;
    saveButton.hidden = true;
    document.querySelector("#editor-offline").hidden = false;
  }
  if (draftError) status.textContent = draftError;
})();
