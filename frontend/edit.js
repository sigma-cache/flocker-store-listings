(() => {
  const data = window.flockerContent;
  const form = document.querySelector("#edit-form");
  const picker = document.querySelector("#record-picker");
  const status = document.querySelector("#edit-status");
  const portraitBrowser = document.querySelector("#portrait-browser");
  const portraitFilter = document.querySelector("#portrait-filter");
  const portraitGrid = document.querySelector("#portrait-grid");
  const portraitEmpty = document.querySelector("#portrait-empty");
  const records = {
    events: data.events,
    posts: data.posts,
    people: Object.values(data.people),
    listing: data.listing,
  };
  const groups = { events: "Events", posts: "Posts", people: "People", listing: "Listing shots" };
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
  for (const [type, rows] of Object.entries(records)) {
    const group = document.createElement("optgroup");
    group.label = groups[type];
    rows.forEach((record, index) => {
      group.append(option(`${type}/${index}`, record.title || record.name || record.headline));
    });
    picker.append(group);
  }
  function showPortraits() {
    if (!portraitBrowser.open) return;
    const filter = portraitFilter.value;
    const candidates = records.people
      .map((person, index) => ({ person, index }))
      .filter(({ person }) => !filter || (person.portraitGroup || "unsorted") === filter)
      .sort((a, b) => a.person.name.localeCompare(b.person.name));
    portraitGrid.replaceChildren(
      ...candidates.map(({ person, index }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "portrait-option";
        const value = `people/${index}`;
        if (picker.value === value) button.setAttribute("aria-current", "true");
        const image = document.createElement("img");
        image.src = person.photo;
        image.alt = "";
        image.loading = "lazy";
        button.append(image, person.name);
        button.addEventListener("click", () => {
          picker.value = value;
          render();
          form.querySelector("input")?.focus();
        });
        return button;
      }),
    );
    portraitEmpty.hidden = candidates.length > 0;
  }
  portraitBrowser.addEventListener("toggle", showPortraits);
  portraitFilter.addEventListener("change", showPortraits);
  if (new URLSearchParams(location.search).has("portraits")) portraitBrowser.open = true;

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
      if (key === "name") {
        picker.selectedOptions[0].textContent = record.name;
        showPortraits();
      }
    });
    return labelled(label, input);
  }
  function selectField(label, record, key, options) {
    const select = document.createElement("select");
    for (const [value, name] of options) select.append(option(value, name));
    select.value = record[key] ?? "";
    select.addEventListener("change", () => {
      record[key] = select.value;
      if (key === "portraitGroup") showPortraits();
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
      if (personKey === "photo") showPortraits();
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
    file.addEventListener("change", async () => {
      if (!file.files[0]) return;
      try {
        const url = await readPhoto(file.files[0], personKey === "photo");
        set(url);
        preview.src = url;
        status.textContent = "Photo updated. Download content.js to keep the change.";
      } catch {
        status.textContent =
          "This image could not be opened. Choose a JPEG, PNG, WebP or AVIF photo.";
      }
    });
    controls.append(labelled("Replace with a local image", file));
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
      record.positions ||= [];
      const position = document.createElement("input");
      position.value = record.positions[index] || "50% 50%";
      position.addEventListener("change", () => {
        record.positions[index] = position.value;
        preview.style.objectPosition = position.value;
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
          render();
        });
        controls.append(remove);
      }
    }
    row.append(preview, controls);
    outer.append(legend, row);
    return outer;
  }
  function render() {
    const [type, key] = picker.value.split("/");
    const record = records[type][key];
    form.replaceChildren();
    if (type === "listing") {
      const route = document.createElement("a");
      route.className = "edit-label";
      route.href = `index.html?listing=1#${record.route}`;
      route.target = "_blank";
      route.textContent = "Open the currently exported listing view ↗";
      form.append(route);
    }
    for (const [key, name] of Object.entries(fields[type])) form.append(field(name, record, key));
    if (type === "events") {
      form.append(
        selectField("Event phase", record, "status", [
          ["live", "Live"],
          ["upcoming", "Upcoming"],
          ["ended", "Ended"],
        ]),
      );
      const hosts = Object.entries(data.people).map(([id, entry]) => [id, entry.name]);
      form.append(selectField("Host", record, "host", hosts));
      const guestFields = document.createElement("fieldset");
      guestFields.className = "editor-photo";
      const legend = document.createElement("legend");
      legend.textContent = "Four faces on the feed card";
      guestFields.append(legend);
      const featured = [...(record.featuredGuests || record.guests.slice(0, 4))];
      for (let slot = 0; slot < 4; slot++) {
        const select = document.createElement("select");
        for (const [id, name] of [["", "Use guest ranking"], ...hosts]) {
          select.append(option(id, name));
        }
        select.value = featured[slot] || "";
        select.addEventListener("change", () => {
          const id = select.value;
          if (id && featured.includes(id) && featured[slot] !== id) {
            select.value = featured[slot] || "";
            status.textContent = "That person is already in another face slot.";
            return;
          }
          featured[slot] = id;
          if (id && !record.guests.includes(id)) record.guests.push(id);
          record.featuredGuests = featured.filter(Boolean);
          status.textContent = "";
        });
        guestFields.append(labelled(`Face ${slot + 1}`, select));
      }
      form.append(guestFields);
      for (const [key, label] of [
        ["invited", "Viewer is invited"],
        ["requiresApproval", "Host approval required"],
      ]) {
        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = Boolean(record[key]);
        check.addEventListener("change", () => {
          record[key] = check.checked;
        });
        form.append(labelled(label, check));
      }
    }
    if (type === "posts")
      form.append(
        selectField(
          "Author",
          record,
          "author",
          Object.entries(data.people).map(([id, entry]) => [id, entry.name]),
        ),
      );
    if (type === "events" || type === "posts") {
      record.images.forEach((_, index) => form.append(photoField(record, index)));
      const add = document.createElement("button");
      add.type = "button";
      add.className = "subtle-button add-photo";
      add.textContent = "Add a photo slot";
      add.addEventListener("click", () => {
        record.images.push(record.images[0]);
        render();
        form.querySelector("fieldset:last-of-type input[type=file]")?.focus();
      });
      form.append(add);
    }
    if (type === "people") {
      form.append(
        selectField("Portrait group", record, "portraitGroup", [
          ["", "Unsorted"],
          ["men", "Men"],
          ["women", "Women"],
        ]),
        photoField(record, 0, "photo"),
        photoField(record, 0, "profilePhoto"),
      );
    }
    showPortraits();
    if (type === "listing")
      form.append(
        selectField("Background", record, "tone", [
          ["blue", "Blue"],
          ["peach", "Peach"],
          ["mint", "Mint"],
        ]),
      );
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
  document.querySelector("#download-content").addEventListener("click", () => {
    download(
      "content.js",
      `window.flockerContent = ${JSON.stringify(data, null, 2)};\n`,
      "text/javascript",
    );
    status.textContent =
      "Downloaded content.js. Replace the current copy in the preview folder to apply your changes.";
  });
  document.querySelector("#download-notes").addEventListener("click", () => {
    const header =
      "# Flocker App Store listing shot notes\n\nSee assets/SOURCES.md for the supplier and license record for each bundled asset.\n";
    const notes = data.listing
      .map(
        ({ route, headline, description, images }) =>
          `\n## ${headline}\n\nScreen: ${route}\n\n${description}\n\nPhoto sources and licenses: ${images}\n`,
      )
      .join("");
    download("SHOT-NOTES.md", header + notes, "text/markdown");
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  picker.addEventListener("change", render);
  render();
})();
