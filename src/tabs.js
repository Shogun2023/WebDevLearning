const tabCatalog = document.getElementById("tab-catalog");
const tabStats = document.getElementById("tab-stats");
const catalogView = document.getElementById("catalog-view");
const statsView = document.getElementById("stats-view");

function switchTab(tabName) {
  const isCatalog = tabName === "catalog";

  catalogView.hidden = !isCatalog;
  statsView.hidden = isCatalog;

  tabCatalog.classList.toggle("is-active", isCatalog);
  tabStats.classList.toggle("is-active", !isCatalog);

  tabCatalog.setAttribute("aria-selected", String(isCatalog));
  tabStats.setAttribute("aria-selected", String(!isCatalog));
}

export function initTabs() {
  tabCatalog.addEventListener("click", function () {
    switchTab("catalog");
  });
  tabStats.addEventListener("click", function () {
    switchTab("stats");
  });
}
