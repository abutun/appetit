(function () {
  var saved = localStorage.getItem("theme");
  if (!saved) saved = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", saved);
})();

(function () {
  "use strict";

  let data = null;
  let currentView = "discover";
  let currentApp = null;
  let searchQuery = "";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const icons = {
    discover: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
    macos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    ios: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="10" y1="18" x2="14" y2="18"/></svg>`,
    android: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 16V9a7 7 0 0 1 14 0v7"/><line x1="3" y1="20" x2="21" y2="20"/><line x1="8" y1="6" x2="6" y2="3"/><line x1="16" y1="6" x2="18" y2="3"/><circle cx="9" cy="12" r="0.5" fill="currentColor"/><circle cx="15" cy="12" r="0.5" fill="currentColor"/></svg>`,
    web: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    "developer-tools": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    cli: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`,
    games: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="12" rx="3"/><line x1="6" y1="10" x2="6" y2="14"/><line x1="4" y1="12" x2="8" y2="12"/><circle cx="16" cy="10" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></svg>`,
    entertainment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    productivity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`,
    utilities: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.7 6.3a4 4 0 1 0 0 5.6L21 18.6 18.6 21l-6.7-6.7a4 4 0 1 0-5.6-5.6L9 11l-1.4 1.4-2.3-2.3"/></svg>`,
    "health-fitness": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    lifestyle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v6"/><path d="M12 22a8 8 0 0 0 0-16"/><circle cx="12" cy="14" r="4"/></svg>`,
    "photo-video": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M7 6l1.5-2h7L17 6"/></svg>`,
    "graphics-design": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 1 0 0 20 3 3 0 0 0 0-6 2 2 0 0 1 0-4 5 5 0 0 0 0-10z"/></svg>`,
    finance: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    news: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6z"/></svg>`,
    business: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>`,
    folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  };

  const cardGradientsDark = [
    ["#1a1a2e", "#16213e", "#0f3460"],
    ["#1a1a1a", "#2d132c", "#3a1c3f"],
    ["#0d1117", "#161b22", "#1a2332"],
    ["#1a1a2e", "#0a3d62", "#1e5f74"],
    ["#1a0a2e", "#2b1055", "#3c1053"],
    ["#0a2e1a", "#0b4228", "#165a3a"],
  ];

  const cardGradientsLight = [
    ["#d4e4f7", "#c5d8f0", "#a8c4e0"],
    ["#e8daf0", "#dcc8e8", "#ccb0dc"],
    ["#d6e2ef", "#c8d8e8", "#b8cade"],
    ["#d0e8ee", "#b8dce6", "#a0d0dc"],
    ["#ddd4f0", "#cec0e8", "#baa8dc"],
    ["#d0ead8", "#b8dcc4", "#a0d0b0"],
  ];

  function getCardGradients() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? cardGradientsLight
      : cardGradientsDark;
  }

  function formatNumber(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
  }

  function iconStyle(app) {
    const s = app.iconStyle || {};
    const parts = [];
    if (s.scale) parts.push(`transform:scale(${s.scale})`);
    if (s.objectFit) parts.push(`object-fit:${s.objectFit}`);
    if (s.padding) parts.push(`padding:${s.padding}`);
    return parts.join(";");
  }

  function iconContainerStyle(app) {
    const s = app.iconStyle || {};
    const parts = [];
    if (s.bgColor) parts.push(`background:${s.bgColor}`);
    if (s.borderRadius) parts.push(`border-radius:${s.borderRadius}`);
    return parts.length ? ` style="${parts.join(";")}"` : "";
  }

  // Keep catalog-hosted artwork portable in local previews and Pages deployments.
  function iconUrl(app) {
    return app.icon.replace(/^https:\/\/apps\.ahmet\.sh\/icons\//, "icons/");
  }

  function hasSource(app) {
    return app.sourceAvailable !== false && Boolean(app.github);
  }

  function renderIcon(app) {
    if (app.icon) {
      const imgSt = iconStyle(app);
      const st = imgSt ? ` style="${imgSt}"` : "";
      return `<img src="${iconUrl(app)}" alt="${app.name}"${st} onerror="this.parentElement.innerHTML='${app.iconEmoji || "📦"}'">`;
    }
    return app.iconEmoji || "📦";
  }

  function starBadge(stars) {
    return `<span class="star-count"><svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>${formatNumber(stars)}</span>`;
  }

  function isPaidApp(app) {
    return Boolean(app.price && !["free", "free download", "free to browse", "see website"].includes(app.price.toLowerCase()));
  }

  function getBuyUrl(app) {
    return app.buyUrl || app.homepage || app.github;
  }

  function getButtonLabel(app) {
    if (isPaidApp(app)) return app.price;
    if (app.brew || app.downloadUrl || app.installCommand) return "Get";
    return "View";
  }

  function escapeText(text) {
    return String(text).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function cardCount(n) { return n === 1 ? "1 project" : n + " projects"; }

  function appRow(app) {
    return `
      <div class="app-row" data-app="${app.id}">
        <div class="app-icon"${iconContainerStyle(app)}>${renderIcon(app)}</div>
        <span class="catalog-kind">${hasSource(app) ? "Open source" : "Product"}</span>
        <div class="app-info">
          <a class="app-name detail-link" href="${buildHash(currentView, app.id)}">${app.name}</a>
          <div class="app-subtitle">${app.subtitle}</div>
          <div class="app-meta">
            <span class="catalog-price">${app.price}</span>
            <span class="app-meta-tag">${app.platform}</span>
            ${hasSource(app) && app.stars ? starBadge(app.stars) : ""}
          </div>
        </div>
        <button class="get-btn${isPaidApp(app) ? " buy-btn" : ""}" data-action="get" data-app="${app.id}" aria-label="${getButtonLabel(app)} ${app.name}">${getButtonLabel(app)}</button>
      </div>`;
  }

  function appCard(app, index) {
    const grads = getCardGradients();
    const g = grads[index % grads.length];
    const hasScreenshot = app.screenshots && app.screenshots.length > 0;
    const screenshotImg = hasScreenshot
      ? `<img class="card-screenshot" src="${app.screenshots[0]}" alt="${app.name}" loading="lazy">`
      : "";
    return `
      <div class="card" data-app="${app.id}">
        <div class="card-image">
          <div class="card-image-bg" style="background:linear-gradient(135deg, ${g[0]}, ${g[1]}, ${g[2]})">
            ${screenshotImg}
            <div class="card-icon-fallback">${app.icon ? `<img src="${iconUrl(app)}" alt="${app.name}" style="width:80px;height:80px;border-radius:18px;${iconStyle(app)}" onerror="this.outerHTML='📦'">` : (app.iconEmoji || "📦")}</div>
          </div>
        </div>
        <div class="card-body">
          <div class="card-label">${app.platform === "macOS" ? "macOS APP" : app.platform === "Web" ? "WEB APP" : "TOOL"}</div>
          <a class="card-title detail-link" href="${buildHash(currentView, app.id)}">${app.name}</a>
          <div class="card-subtitle">${app.subtitle}</div>
        </div>
      </div>`;
  }

  // Sidebar
  function buildSidebar() {
    const nav = $("#sidebarNav");
    const items = [
      { id: "discover", name: "Discover", icon: icons.discover },
    ];

    let html = "";
    items.forEach((item) => {
      html += `<button type="button" class="nav-item${currentView === item.id ? " active" : ""}" data-view="${item.id}" aria-current="${currentView === item.id ? "page" : "false"}">
        <span class="nav-icon">${item.icon}</span><span class="nav-label">${item.name}</span><span class="nav-count">${data.apps.length}</span>
      </button>`;
    });

    html += `<div class="nav-separator"></div>`;
    html += `<div class="nav-section-label">Categories</div>`;

    // Build sidebar categories dynamically from apps.json — only show
    // categories that actually have apps. Preserves the order declared
    // in data.categories.
    const allCategories = Array.isArray(data.categories) ? data.categories : [];
    const categoriesWithApps = allCategories.filter((cat) =>
      data.apps.some((a) => Array.isArray(a.category) && a.category.includes(cat.id))
    );

    categoriesWithApps.forEach((cat) => {
      const icon = icons[cat.id] || icons.folder;
      html += `<button type="button" class="nav-item${currentView === cat.id ? " active" : ""}" data-view="${cat.id}" aria-current="${currentView === cat.id ? "page" : "false"}">
        <span class="nav-icon">${icon}</span><span class="nav-label">${cat.name}</span><span class="nav-count">${data.apps.filter(a => a.category.includes(cat.id)).length}</span>
      </button>`;
    });

    html += `<div class="nav-separator"></div>`;
    html += `<button type="button" class="nav-item" data-view="github">
      <span class="nav-icon">${icons.github}</span>GitHub
    </button>`;
    html += `<div class="nav-separator"></div>`;
    html += `<a href="https://ahmet.sh" target="_blank" rel="noopener" class="nav-item nav-external-link">
      <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg></span>ahmet.sh
    </a>`;
    html += `<a href="https://thecosmicmeta.com/" target="_blank" rel="noopener" class="nav-item nav-external-link">
      <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l1.09 3.26L16 6l-2.18 1.74L14.54 11 12 9.27 9.46 11l.72-3.26L8 6l2.91-.74L12 2z"/><path d="M5 16l.55 1.63L7.18 18l-1.09.87.36 1.63L5 19.64 3.55 20.5l.36-1.63L2.82 18l1.63-.37L5 16z"/><path d="M19 16l.55 1.63L21.18 18l-1.09.87.36 1.63L19 19.64l-1.45.86.36-1.63L16.82 18l1.63-.37L19 16z"/></svg></span>thecosmicmeta.com
    </a>`;
    html += `<a href="https://u2m.io" target="_blank" rel="noopener" class="nav-item nav-external-link">
      <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></span>u2m.io
    </a>`;

    nav.innerHTML = html;
  }

  function renderFeaturedBanner(f) {
    const app = data.apps.find((a) => a.id === f.id);
    return `
      <div class="featured-banner" data-app="${f.id}">
        <div class="featured-content">
          <div class="featured-label">${f.headline}</div>
          <div class="featured-title">${f.title}</div>
          <div class="featured-subtitle">${f.subtitle}</div>
          ${app ? `
          <div class="featured-app-row">
            <div class="featured-app-icon"${iconContainerStyle(app)}>${renderIcon(app)}</div>
            <div class="featured-app-info">
              <a class="featured-app-name detail-link" href="${buildHash(currentView, app.id)}">${app.name}</a>
              <div class="featured-app-sub">${app.subtitle}</div>
            </div>
            <button class="featured-get-btn${isPaidApp(app) ? " buy-btn" : ""}" data-action="get" data-app="${app.id}" aria-label="${getButtonLabel(app)} ${app.name}">${getButtonLabel(app)}</button>
          </div>` : ""}
        </div>
        ${app ? `<div class="feature-art" aria-hidden="true"><div class="feature-art-frame"${iconContainerStyle(app)}>${renderIcon(app)}</div></div>` : ""}
      </div>`;
  }

  // Discover Page
  function renderDiscover() {
    const apps = data.apps;
    const featuredList = Array.isArray(data.featured) ? data.featured : [data.featured];
    const products = apps.filter(a => !hasSource(a)).length;
    const sources = apps.length - products;
    const dots = featuredList.length > 1
      ? `<div class="carousel-dots">${featuredList.map((_, i) => `<button class="carousel-dot${i === 0 ? " active" : ""}" data-slide="${i}" type="button" aria-label="Show featured app ${i + 1}" aria-pressed="${i === 0}"></button>`).join("")}<button class="carousel-toggle" type="button">Pause</button></div>`
      : "";

    return `
      <header class="catalog-intro">
        <div>
          <p class="catalog-kicker"><span class="catalog-line"></span>Independent software portfolio</p>
          <h1>Apps, games <span>&amp; projects.</span></h1>
          <p class="catalog-lede">Explore AI tools, everyday apps, games, and open-source software by Ahmet Bütün.</p>
        </div>
        <div class="catalog-index" aria-label="${apps.length} projects, ${products} products, ${sources} open-source projects">
          <div><strong>${String(apps.length).padStart(2,"0")}</strong><span>Total projects</span></div>
          <div><strong>${String(products).padStart(2,"0")}</strong><span>Products</span></div>
          <div><strong>${String(sources).padStart(2,"0")}</strong><span>Open source</span></div>
        </div>
      </header>
      <div class="carousel catalog-feature" role="region" aria-label="Featured apps">
        <div class="carousel-track">${featuredList.map(f => renderFeaturedBanner(f)).join("")}</div>
        ${dots}
      </div>
      <section class="section catalog-collection" aria-labelledby="collection-title">
        <div class="section-header catalog-section-header">
          <div><p class="catalog-kicker">Explore the collection</p><h2 id="collection-title">All apps &amp; projects</h2></div>
          <span class="catalog-total">${cardCount(apps.length)}</span>
        </div>
        <nav class="catalog-filters" aria-label="Popular categories">
          ${["ios","android","web","games","developer-tools"].map(id => {
            const cat = data.categories.find(c => c.id === id);
            if (!cat) return "";
            const n = apps.filter(a => a.category.includes(id)).length;
            return `<a class="catalog-filter" href="#/${id}">${cat.name}<span>${n}</span></a>`;
          }).join("")}
        </nav>
        <div class="app-list catalog-grid">${apps.map(appRow).join("")}</div>
      </section>`;
  }

  // Category Page
  function renderCategory(categoryId) {
    const cat = data.categories.find((c) => c.id === categoryId);
    const apps = data.apps.filter((a) => a.category.includes(categoryId));

    if (apps.length === 0) {
      return `
        <div class="page-header"><h1>${cat ? cat.name : "Category"}</h1></div>
        <div class="empty-state">
          <div class="empty-state-icon">📭</div>
          <h3>No apps yet</h3>
          <p>Check back later for new apps in this category.</p>
        </div>`;
    }

    return `
      <div class="page-header catalog-page-header"><p class="catalog-kicker">Explore the collection</p><h1>${cat ? cat.name : "Category"}</h1><p class="catalog-lede">${cardCount(apps.length)} in this category · <a class="catalog-inline-link" href="#/">All projects</a></p></div>
      <div class="app-list catalog-grid">
        ${apps.map((a) => appRow(a)).join("")}
      </div>`;
  }

  // App Detail Page
  function renderAppDetail(appId) {
    const app = data.apps.find((a) => a.id === appId);
    if (!app) return `<div class="empty-state"><h3>App not found</h3></div>`;

    return `
      <div class="app-detail">
        <button type="button" class="back-btn" data-action="back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>

        <div class="app-detail-header">
          <div class="app-detail-icon"${iconContainerStyle(app)}>${renderIcon(app)}</div>
          <div class="app-detail-title-area">
            <h1 class="app-detail-title">${app.name}</h1>
            <div class="app-detail-subtitle">${app.subtitle}</div>
            <div class="app-detail-actions">
              <button class="app-detail-get-btn${isPaidApp(app) ? " buy-btn" : ""}" data-action="get" data-app="${app.id}">
                ${getButtonLabel(app)}
              </button>
              ${hasSource(app) ? `<a href="${app.github}" target="_blank" rel="noopener" class="github-link">
                ${icons.github} View on GitHub
              </a>` : ""}
            </div>
          </div>
        </div>

        <div class="app-detail-stats">
          ${hasSource(app) && app.stars !== undefined ? `<div class="stat"><div class="stat-value">${formatNumber(app.stars)}</div><div class="stat-label">Stars</div></div>` : ""}
          ${hasSource(app) && app.forks !== undefined ? `<div class="stat"><div class="stat-value">${formatNumber(app.forks)}</div><div class="stat-label">Forks</div></div>` : ""}
          <div class="stat"><div class="stat-value">${app.price}</div><div class="stat-label">Price</div></div>
          <div class="stat"><div class="stat-value">${app.platform}</div><div class="stat-label">Platform</div></div>
          <div class="stat"><div class="stat-value">${app.language}</div><div class="stat-label">Language</div></div>
        </div>

        ${app.screenshots && app.screenshots.length > 0 ? `
        <div class="detail-section">
          <h2>Preview</h2>
          <div class="screenshots-scroll">
            ${app.screenshots.map((s) => `<img class="screenshot-img" src="${s}" alt="${app.name} screenshot" loading="lazy">`).join("")}
          </div>
        </div>` : ""}

        <div class="detail-section">
          <h2>Description</h2>
          <p>${app.longDescription || app.description}</p>
        </div>

        ${app.features && app.features.length > 0 ? `
        <div class="detail-section">
          <h2>Features</h2>
          <ul class="features-list">
            ${app.features.map((f) => `<li>${f}</li>`).join("")}
          </ul>
        </div>` : ""}

        ${app.brew ? `
        <div class="detail-section">
          <div class="brew-section">
            <div class="brew-section-title">Install with Homebrew</div>
            <div class="brew-command" data-copy="${app.brew}">
              <span class="prompt">$</span>
              <span class="cmd">${app.brew}</span>
              <span class="copy-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>
            </div>
          </div>
        </div>` : ""}

        ${app.installCommand ? `
        <div class="detail-section">
          <div class="brew-section">
            <div class="brew-section-title">Quick Install</div>
            <div class="brew-command" data-copy="${app.installCommand}">
              <span class="prompt">$</span>
              <span class="cmd">${app.installCommand}</span>
              <span class="copy-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>
            </div>
          </div>
        </div>` : ""}

        <div class="detail-section">
          <h2>Information</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Developer</span>
              <span class="info-value">${app.developer || data.store.developer}</span>
            </div>
            ${app.requirements ? `<div class="info-item">
              <span class="info-label">Compatibility</span>
              <span class="info-value">${app.requirements}</span>
            </div>` : ""}
            <div class="info-item">
              <span class="info-label">Language</span>
              <span class="info-value">${app.language}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Price</span>
              <span class="info-value">${app.price}</span>
            </div>
            ${hasSource(app) ? `<div class="info-item">
              <span class="info-label">Source Code</span>
              <span class="info-value"><a href="${app.github}" target="_blank" rel="noopener">${app.github.replace("https://github.com/", "")}</a></span>
            </div>` : ""}
            ${app.homepage ? `
            <div class="info-item">
              <span class="info-label">Website</span>
              <span class="info-value"><a href="${app.homepage}" target="_blank" rel="noopener">${app.homepage.replace("https://", "")}</a></span>
            </div>` : ""}
          </div>
        </div>
      </div>`;
  }

  // Search results
  function renderSearch(query) {
    const q = query.toLocaleLowerCase();
    const safeQuery = escapeText(query);
    const results = data.apps.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.platform.toLowerCase().includes(q) ||
        a.category.some(id => data.categories.find(c => c.id === id)?.name.toLowerCase().includes(q)) ||
        (a.features && a.features.some((f) => f.toLowerCase().includes(q)))
    );

    if (results.length === 0) {
      return `
        <div class="page-header"><h1>Search: "${safeQuery}"</h1></div>
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3>No results</h3>
          <p>Try a different search term.</p>
        </div>`;
    }

    return `
      <div class="page-header"><h1>Search: "${safeQuery}"</h1></div>
      <p class="catalog-lede catalog-result-count" role="status">${cardCount(results.length)} found</p>
      <div class="app-list catalog-grid">
        ${results.map((a) => appRow(a)).join("")}
      </div>`;
  }

  // Router
  let suppressHash = false;

  function buildHash(view, appId) {
    if (appId) return `#/${view}/${appId}`;
    if (view === "discover") return "#/";
    return `#/${view}`;
  }

  function parseHash() {
    const hash = location.hash.replace(/^#\/?/, "");
    if (!hash) return { view: "discover", appId: null };
    const parts = hash.split("/");
    if (parts.length >= 2) return { view: parts[0], appId: parts[1] };
    return { view: parts[0], appId: null };
  }

  function navigate(view, appId, fromHash) {
    if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null; }
    const scroll = $("#contentScroll");
    scroll.scrollTop = 0;

    if (view === "github") {
      window.open(data.store.github, "_blank");
      return;
    }

    if (appId) {
      currentApp = appId;
      currentView = view;
      scroll.innerHTML = renderAppDetail(appId);
    } else if (view === "discover") {
      currentApp = null;
      currentView = view;
      scroll.innerHTML = searchQuery ? renderSearch(searchQuery) : renderDiscover();
    } else {
      currentApp = null;
      currentView = view;
      scroll.innerHTML = searchQuery ? renderSearch(searchQuery) : renderCategory(view);
    }

    if (!fromHash) {
      suppressHash = true;
      location.hash = buildHash(currentView, currentApp);
      suppressHash = false;
    }

    buildSidebar();
    bindEvents();
    updateMobileTopbar();
  }

  function onHashChange() {
    if (suppressHash) return;
    const { view, appId } = parseHash();
    if ((view || "discover") === currentView && (appId || null) === currentApp) return;
    if (view !== currentView) { searchQuery = ""; $("#searchInput").value = ""; }
    navigate(view || "discover", appId || null, true);
    $("#contentScroll").focus();
  }

  // Modal
  function showBrewModal(app) {
    const overlay = $("#modalOverlay");
    const modal = $("#modal");
    const command = app.brew || app.installCommand;

    modal.innerHTML = `
      <button class="modal-close" data-action="close-modal" aria-label="Close dialog">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="modal-icon"${iconContainerStyle(app)}>${renderIcon(app)}</div>
      <h3 id="modalTitle">Install ${app.name}</h3>
      <p>${app.brew ? "Install via Homebrew with a single command. Make sure you have Homebrew installed on your Mac." : "Run this command to get started."}</p>
      <div class="modal-brew-command" data-copy="${command}">
        <span class="prompt">$</span>
        <span class="cmd">${command}</span>
        <span class="copy-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>
      </div>
      <div class="modal-actions">
        <button class="btn-primary" data-action="copy-and-close" data-copy="${command}">Copy Command</button>
        ${app.downloadUrl ? `<a class="btn-secondary" href="${app.downloadUrl}" target="_blank" rel="noopener">${app.downloadUrl.endsWith(".dmg") || app.downloadUrl.includes(".dmg") ? "Download .dmg" : "Download"}</a>` : ""}
      </div>
      ${app.downloadUrl && (app.downloadUrl.endsWith(".dmg") || app.downloadUrl.includes(".dmg")) ? `
      <div style="margin-top:14px;font-size:12px;color:var(--text-tertiary);line-height:1.5">
        If macOS blocks the app on first launch, run:
        <div class="brew-command" style="margin-top:8px;font-size:12px;padding:8px 12px" data-copy="xattr -cr /Applications/${app.name}.app">
          <span class="prompt">$</span>
          <span class="cmd">xattr -cr /Applications/${app.name}.app</span>
          <span class="copy-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>
        </div>
      </div>` : ""}
    `;

    overlay.style.display = "flex";
    modalReturnFocus = document.activeElement;
    $(".app-store").inert = true;
    requestAnimationFrame(() => { overlay.classList.add("visible"); $(".modal-close", modal).focus(); });

    overlay.onclick = (e) => {
      if (e.target === overlay || e.target.closest("[data-action='close-modal']")) {
        closeModal();
      }
      if (e.target.closest("[data-copy]")) {
        const cmd = e.target.closest("[data-copy]").dataset.copy;
        copyToClipboard(cmd);
      }
      if (e.target.closest("[data-action='copy-and-close']")) {
        const cmd = e.target.closest("[data-action='copy-and-close']").dataset.copy;
        copyToClipboard(cmd);
        closeModal();
      }
    };
  }

  function showBuyModal(app) {
    const overlay = $("#modalOverlay");
    const modal = $("#modal");
    const url = getBuyUrl(app);
    const storeName = (data.store && data.store.name) || "This store";

    modal.innerHTML = `
      <button class="modal-close" data-action="close-modal" aria-label="Close dialog">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="modal-icon"${iconContainerStyle(app)}>${renderIcon(app)}</div>
      <h3 id="modalTitle">${app.name}</h3>
      <div class="buy-modal-price">${app.price}</div>
      <p>This is a paid app. You will be redirected to the developer's page to complete your purchase.</p>
      <div class="buy-modal-link">
        <a href="${url}" target="_blank" rel="noopener">${url}</a>
      </div>
      <div class="modal-actions">
        <a class="btn-primary buy-modal-btn" href="${url}" target="_blank" rel="noopener">Go to Purchase Page</a>
      </div>
      <div class="buy-modal-disclaimer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span>${storeName} does not process payments or receive any commission from this purchase. All transactions occur directly on the developer's platform. Responsibility for the product, pricing, refunds, and support belongs entirely to the app owner.</span>
      </div>
    `;

    overlay.style.display = "flex";
    modalReturnFocus = document.activeElement;
    $(".app-store").inert = true;
    requestAnimationFrame(() => { overlay.classList.add("visible"); $(".modal-close", modal).focus(); });

    overlay.onclick = (e) => {
      if (e.target === overlay || e.target.closest("[data-action='close-modal']")) {
        closeModal();
      }
    };
  }

  let modalReturnFocus;

  function closeModal() {
    const overlay = $("#modalOverlay");
    if (!overlay.classList.contains("visible")) return;
    overlay.classList.remove("visible");
    $(".app-store").inert = false;
    modalReturnFocus?.focus();
    setTimeout(() => {
      overlay.style.display = "none";
    }, 300);
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      showToast();
    });
  }

  function showToast() {
    const toast = $("#brewToast");
    toast.classList.add("visible");
    setTimeout(() => toast.classList.remove("visible"), 2000);
  }

  // Event binding
  function bindEvents() {
    $$("[data-app]").forEach((el) => {
      if (el.dataset.boundNav) return;
      el.dataset.boundNav = "1";
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-action='get']")) return;
        if (e.target.closest("a")) return;
        navigate(currentView, el.dataset.app);
      });
    });

    $$("[data-action='get']").forEach((btn) => {
      if (btn.dataset.boundGet) return;
      btn.dataset.boundGet = "1";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const appId = btn.dataset.app;
        const app = data.apps.find((a) => a.id === appId);
        if (!app) return;
        if (isPaidApp(app)) {
          showBuyModal(app);
        } else if (app.brew || app.installCommand) {
          showBrewModal(app);
        } else if (app.homepage) {
          window.open(app.homepage, "_blank");
        } else if (hasSource(app)) {
          window.open(app.github, "_blank");
        }
      });
    });

    $$("[data-action='back']").forEach((btn) => {
      if (btn.dataset.boundBack) return;
      btn.dataset.boundBack = "1";
      btn.addEventListener("click", () => { navigate(currentView); $("#contentScroll").focus(); });
    });

    $$("[data-copy]").forEach((el) => {
      if (el.dataset.boundCopy) return;
      el.dataset.boundCopy = "1";
      el.addEventListener("click", () => copyToClipboard(el.dataset.copy));
    });

    bindCarousel();
  }

  let carouselTimer = null;

  function bindCarousel() {
    const track = $(".carousel-track");
    if (!track) return;
    const slides = $$(".featured-banner", track);
    const dots = $$(".carousel-dot");
    if (slides.length <= 1) return;

    let current = 0;

    function goTo(i) {
      current = ((i % slides.length) + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, j) => { d.classList.toggle("active", j === current); d.setAttribute("aria-pressed", String(j === current)); });
      slides.forEach((s, j) => { s.inert = j !== current; s.setAttribute("aria-hidden", String(j !== current)); });
    }

    dots.forEach((d) => {
      d.addEventListener("click", (e) => {
        e.stopPropagation();
        goTo(parseInt(d.dataset.slide, 10));
        resetAutoplay();
      });
    });

    const carousel = track.closest(".carousel");
    const toggle = $(".carousel-toggle", carousel);
    let paused = true;
    function resetAutoplay() {
      if (!carousel.isConnected) return;
      clearInterval(carouselTimer);
      toggle.textContent = paused ? "Play" : "Pause";
      if (!paused && !carousel.matches(":hover") && !carousel.contains(document.activeElement)) carouselTimer = setInterval(() => goTo(current + 1), 5000);
    }
    toggle.addEventListener("click", () => { paused = !paused; resetAutoplay(); });
    carousel.addEventListener("mouseenter", resetAutoplay);
    carousel.addEventListener("mouseleave", resetAutoplay);
    carousel.addEventListener("focusin", resetAutoplay);
    carousel.addEventListener("focusout", () => setTimeout(resetAutoplay, 0));
    goTo(0);
    resetAutoplay();

    let touchStartX = 0;
    let touchDeltaX = 0;
    let dragging = false;

    track.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      touchDeltaX = 0;
      dragging = true;
      track.style.transition = "none";
    }, { passive: true });

    track.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      touchDeltaX = e.touches[0].clientX - touchStartX;
      const offset = -(current * 100) + (touchDeltaX / track.offsetWidth) * 100;
      track.style.transform = `translateX(${offset}%)`;
    }, { passive: true });

    track.addEventListener("touchend", () => {
      if (!dragging) return;
      dragging = false;
      track.style.transition = "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)";
      if (touchDeltaX < -50) goTo(current + 1);
      else if (touchDeltaX > 50) goTo(current - 1);
      else goTo(current);
      resetAutoplay();
    });
  }

  // Sidebar click
  function bindSidebar() {
    $("#sidebarNav").addEventListener("click", (e) => {
      const item = e.target.closest("[data-view]");
      if (!item) return;
      searchQuery = "";
      $("#searchInput").value = "";
      navigate(item.dataset.view);
      setSidebarOpen(false);
      if (item.dataset.view !== "github") $("#contentScroll").focus();
    });
  }

  // Search
  function bindSearch() {
    const input = $("#searchInput");
    let timeout;
    input.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      clearTimeout(timeout);
      searchQuery = input.value.trim();
      navigate(currentView);
      if ($("#sidebar").classList.contains("open")) setSidebarOpen(false);
      $("#contentScroll").focus();
    });
    input.addEventListener("input", () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const q = input.value.trim();
        searchQuery = q;
        if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null; }
        if (q.length > 0) {
          const scroll = $("#contentScroll");
          scroll.scrollTop = 0;
          scroll.innerHTML = renderSearch(q);
          currentApp = null;
          $$(".nav-item").forEach((n) => { n.classList.remove("active"); n.setAttribute("aria-current", "false"); });
          bindEvents();
        } else {
          navigate(currentView);
        }
      }, 250);
    });
  }

  // Keyboard shortcuts
  function bindKeyboard() {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && $("#modalOverlay").classList.contains("visible")) {
        const focusable = $$("button:not([disabled]), a[href], input:not([disabled])", $("#modal"));
        const first = focusable[0], last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
      if (e.key === "Tab" && $("#sidebar").classList.contains("open")) {
        const focusable = $$("button:not([disabled]), a[href], input:not([disabled])", $("#sidebar"));
        const first = focusable[0], last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
      if (e.key === "Escape") {
        if ($("#modalOverlay").classList.contains("visible")) { closeModal(); return; }
        if ($("#sidebar").classList.contains("open")) { setSidebarOpen(false, true); return; }
        if (currentApp) { navigate(currentView); $("#contentScroll").focus(); }
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (matchMedia("(max-width: 900px)").matches) setSidebarOpen(true);
        $("#searchInput").focus();
      }
    });
  }

  // Init
  async function init() {
    try {
      const cacheBust = Math.floor(Date.now() / 300000);
      const resp = await fetch("apps.json?v=" + cacheBust);
      data = await resp.json();
    } catch {
      $("#contentScroll").innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <h3>Failed to load apps</h3>
          <p>Could not fetch apps.json. Make sure the file exists.</p>
        </div>`;
      return;
    }

    buildSidebar();
    window.addEventListener("hashchange", onHashChange);
    const initial = parseHash();
    navigate(initial.view || "discover", initial.appId || null, true);
    bindSidebar();
    bindSearch();
    bindKeyboard();
    bindThemeToggle();
    bindMobileMenu();
  }

  function updateMobileTopbar() {
    const menuBtn = $("#mobileMenuBtn");
    const backBtn = $("#mobileBackBtn");
    if (!menuBtn || !backBtn) return;

    if (currentApp) {
      menuBtn.classList.add("hidden");
      backBtn.classList.remove("hidden");
    } else {
      menuBtn.classList.remove("hidden");
      backBtn.classList.add("hidden");
    }
  }

  function setSidebarOpen(open, restore = false) {
    $("#sidebar").classList.toggle("open", open);
    $("#sidebarOverlay").classList.toggle("open", open);
    $("#mobileMenuBtn").setAttribute("aria-expanded", String(open));
    $("#content").inert = open;
    if (open) $("#searchInput").focus();
    else if (restore) $("#mobileMenuBtn").focus();
  }

  function bindMobileMenu() {
    const menuBtn = $("#mobileMenuBtn");
    const backBtn = $("#mobileBackBtn");
    const sidebar = $("#sidebar");
    const overlay = $("#sidebarOverlay");
    const scroll = $("#contentScroll");
    if (!menuBtn || !sidebar || !overlay) return;

    menuBtn.addEventListener("click", () => {
      setSidebarOpen(!sidebar.classList.contains("open"));
    });

    overlay.addEventListener("click", () => {
      setSidebarOpen(false, true);
    });
    $("#sidebarCloseBtn").addEventListener("click", () => setSidebarOpen(false, true));
    matchMedia("(max-width: 900px)").addEventListener("change", e => { if (!e.matches) setSidebarOpen(false); });

    backBtn.addEventListener("click", () => {
      navigate(currentView);
      $("#contentScroll").focus();
    });

    let lastScrollY = 0;
    let fadeTimer = null;
    scroll.addEventListener("scroll", () => {
      const y = scroll.scrollTop;
      if (y > lastScrollY && y > 60) {
        menuBtn.classList.add("faded");
        backBtn.classList.add("faded");
      } else {
        menuBtn.classList.remove("faded");
        backBtn.classList.remove("faded");
      }
      lastScrollY = y;
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(() => {
        menuBtn.classList.remove("faded");
        backBtn.classList.remove("faded");
      }, 1500);
    }, { passive: true });
  }

  function bindThemeToggle() {
    const btn = $("#themeToggle");
    const label = btn.querySelector(".theme-label");

    function updateLabel() {
      const current = document.documentElement.getAttribute("data-theme");
      label.textContent = current === "dark" ? "Light Mode" : "Dark Mode";
    }
    updateLabel();

    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      updateLabel();
      navigate(currentView, currentApp);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
