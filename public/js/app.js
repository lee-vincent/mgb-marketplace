/* =====================================================================
   Mass General Brigham — Research Digital Marketplace
   Client-side application logic
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- State ---------- */
  const state = {
    resources: [],
    categories: [],
    activeCategory: "All",
    searchTerm: "",
  };

  /* ---------- Element refs ---------- */
  const els = {
    grid: document.getElementById("card-grid"),
    filters: document.getElementById("filter-tabs"),
    search: document.getElementById("resource-search"),
    count: document.getElementById("results-count"),
    empty: document.getElementById("empty-state"),
    navToggle: document.getElementById("nav-toggle"),
    primaryNav: document.getElementById("primary-nav"),
    year: document.getElementById("current-year"),
  };

  /* ---------- Utilities ---------- */
  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function debounce(fn, delay) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /* ---------- Rendering ---------- */
  function renderFilters() {
    els.filters.innerHTML = state.categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-btn"
          role="tab"
          data-category="${escapeHtml(cat)}"
          aria-selected="${cat === state.activeCategory}"
        >${escapeHtml(cat)}</button>`
      )
      .join("");
  }

  function cardTemplate(r) {
    const tags = r.categories
      .map((c) => `<span class="card__tag">${escapeHtml(c)}</span>`)
      .join("");

    let actions = "";
    if (r.primaryLink) {
      actions += `<a class="card__link" href="${escapeHtml(r.primaryLink.url)}"
        ${r.primaryLink.url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>
        ${escapeHtml(r.primaryLink.label)}</a>`;
    }
    if (r.requestLink) {
      actions += `<a class="card__link card__link--request" href="${escapeHtml(r.requestLink.url)}"
        ${r.requestLink.url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>
        ${escapeHtml(r.requestLink.label)}</a>`;
    }

    return `
      <article class="card" data-id="${escapeHtml(r.id)}">
        <div class="card__media">
          <img src="${escapeHtml(r.image)}" alt="" loading="lazy" width="96" height="96" />
        </div>
        <div class="card__body">
          <div class="card__tags">${tags}</div>
          <h3 class="card__title">${escapeHtml(r.title)}</h3>
          <p class="card__desc">${escapeHtml(r.description)}</p>
          <div class="card__actions">${actions}</div>
        </div>
      </article>`;
  }

  function getFiltered() {
    const term = state.searchTerm.trim().toLowerCase();
    return state.resources.filter((r) => {
      const matchesCat =
        state.activeCategory === "All" ||
        r.categories.includes(state.activeCategory);
      const matchesSearch =
        !term ||
        r.title.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.categories.some((c) => c.toLowerCase().includes(term));
      return matchesCat && matchesSearch;
    });
  }

  function render() {
    const filtered = getFiltered();

    if (filtered.length === 0) {
      els.grid.innerHTML = "";
      els.empty.hidden = false;
    } else {
      els.empty.hidden = true;
      els.grid.innerHTML = filtered.map(cardTemplate).join("");
    }

    const total = state.resources.length;
    els.count.textContent =
      filtered.length === total
        ? `Showing all ${total} resources`
        : `Showing ${filtered.length} of ${total} resources`;
  }

  /* ---------- Event handlers ---------- */
  function onFilterClick(e) {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    state.activeCategory = btn.dataset.category;
    els.filters
      .querySelectorAll(".filter-btn")
      .forEach((b) =>
        b.setAttribute("aria-selected", String(b === btn))
      );
    render();
  }

  const onSearch = debounce(function (e) {
    state.searchTerm = e.target.value;
    render();
  }, 180);

  function onNavToggle() {
    const open = els.primaryNav.classList.toggle("is-open");
    els.navToggle.setAttribute("aria-expanded", String(open));
  }

  /* ---------- Init ---------- */
  async function init() {
    if (els.year) els.year.textContent = new Date().getFullYear();

    els.navToggle.addEventListener("click", onNavToggle);
    els.filters.addEventListener("click", onFilterClick);
    els.search.addEventListener("input", onSearch);

    try {
      const res = await fetch("js/resources.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.resources = data.resources || [];
      state.categories = data.categories || ["All"];

      renderFilters();
      render();
    } catch (err) {
      console.error("Failed to load resources:", err);
      els.grid.innerHTML =
        '<p class="empty-state">We were unable to load resources right now. Please refresh the page or try again later.</p>';
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
