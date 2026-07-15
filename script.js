const filtersEl = document.getElementById("filters");
const gridEl = document.getElementById("video-grid");
const emptyStateEl = document.getElementById("empty-state");

let allVideos = [];
const activeTags = new Set();

function getAllTags(videos) {
  const tags = new Set();
  videos.forEach((video) => video.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort((a, b) => a.localeCompare(b, "da"));
}

function renderFilters(tags) {
  const allButton = createFilterButton("Alle", "all");
  filtersEl.appendChild(allButton);

  tags.forEach((tag) => {
    filtersEl.appendChild(createFilterButton(tag, tag));
  });
}

function createFilterButton(label, tag) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "filter-btn";
  button.textContent = label;
  button.dataset.tag = tag;
  button.addEventListener("click", () => toggleTag(tag));
  return button;
}

// Vælger tag kunne bringe antallet af synlige videoer ned på 0, hvis videoen
// ikke også har de allerede valgte tags — sådanne tags låses (grey out).
function isTagSelectable(tag) {
  return allVideos.some((video) => {
    if (!video.tags.includes(tag)) return false;
    return Array.from(activeTags).every((activeTag) => video.tags.includes(activeTag));
  });
}

function toggleTag(tag) {
  if (tag === "all") {
    activeTags.clear();
  } else if (activeTags.has(tag)) {
    activeTags.delete(tag);
  } else if (isTagSelectable(tag)) {
    activeTags.add(tag);
  } else {
    return;
  }

  refreshFilterButtons();
  applyFilter();
}

function refreshFilterButtons() {
  filtersEl.querySelectorAll(".filter-btn").forEach((button) => {
    const tag = button.dataset.tag;

    if (tag === "all") {
      button.classList.toggle("active", activeTags.size === 0);
      button.disabled = false;
      return;
    }

    const selected = activeTags.has(tag);
    button.classList.toggle("active", selected);
    button.disabled = !selected && !isTagSelectable(tag);
  });
}

function applyFilter() {
  const cards = gridEl.querySelectorAll(".video-card");
  let visibleCount = 0;

  cards.forEach((card) => {
    const cardTags = card.dataset.tags.split("|");
    const matches = activeTags.size === 0 || Array.from(activeTags).every((tag) => cardTags.includes(tag));
    card.classList.toggle("hidden", !matches);
    if (matches) visibleCount += 1;
  });

  emptyStateEl.hidden = visibleCount !== 0;
}

function renderVideos(videos) {
  videos.forEach((video) => {
    const card = document.createElement("article");
    card.className = "video-card";
    card.dataset.tags = video.tags.join("|");

    const title = document.createElement("h2");
    title.textContent = video.title;
    card.appendChild(title);

    const embedWrapper = document.createElement("div");
    embedWrapper.className = "video-embed";

    const iframe = document.createElement("iframe");
    iframe.src = "https://www.facebook.com/plugins/video.php?href=" + encodeURIComponent(video.url);
    iframe.loading = "lazy";
    iframe.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.title = video.title;
    embedWrapper.appendChild(iframe);
    card.appendChild(embedWrapper);

    const tagsWrapper = document.createElement("div");
    tagsWrapper.className = "video-tags";
    video.tags.forEach((tag) => {
      const pill = document.createElement("span");
      pill.className = "tag-pill";
      pill.textContent = tag;
      tagsWrapper.appendChild(pill);
    });
    card.appendChild(tagsWrapper);

    gridEl.appendChild(card);
  });
}

function init() {
  allVideos = typeof VIDEOS !== "undefined" ? VIDEOS : [];
  renderFilters(getAllTags(allVideos));
  renderVideos(allVideos);
  refreshFilterButtons();
  applyFilter();
}

init();
