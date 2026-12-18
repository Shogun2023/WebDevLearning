import { state } from "./state.js";
import { getStatusLabel } from "./utils.js";
import { MONTH_NAMES } from "./constants.js";

export function getAverageRating(gamesList) {
  const rated = gamesList.filter((g) => g.rating !== null);
  if (rated.length === 0) return null;
  const sum = rated.reduce((acc, g) => acc + g.rating, 0);
  return Math.round((sum / rated.length) * 10) / 10;
}

export function getCompletionRate(gamesList) {
  if (gamesList.length === 0) return null;
  const completed = gamesList.filter((g) => g.status === "completed").length;
  return Math.round((completed / gamesList.length) * 100);
}

export function getUnratedCount(gamesList) {
  return gamesList.filter((g) => g.rating === null).length;
}

export function getDistribution(gamesList, key) {
  return gamesList.reduce((acc, g) => {
    const value = String(g[key]);
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

export function getTopRated(gamesList, n) {
  return gamesList
    .filter((g) => g.rating !== null)
    .slice()
    .sort((a, b) => b.rating - a.rating)
    .slice(0, n);
}

export function getCompletedByMonth(gamesList) {
  const result = {};
  for (const g of gamesList) {
    if (g.status === "completed" && g.completedAt) {
      const month = g.completedAt.slice(0, 7);
      result[month] = (result[month] || 0) + 1;
    }
  }
  return Object.fromEntries(
    Object.entries(result).sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function getAddedByMonth(gamesList) {
  const result = {};
  for (const g of gamesList) {
    if (g.addedAt) {
      const month = g.addedAt.slice(0, 7);
      result[month] = (result[month] || 0) + 1;
    }
  }
  return Object.fromEntries(
    Object.entries(result).sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function formatMonthLabel(monthStr) {
  const [y, m] = monthStr.split("-");
  return `${MONTH_NAMES[Number(m) - 1]} ${y}`;
}

export function renderDistributionBars(
  containerId,
  distribution,
  options = {},
) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const labelFn = options.labelFn || ((k) => k);
  const colorFn = options.colorFn || (() => "var(--color-accent)");
  const entries = Object.entries(distribution);
  if (options.sortFn) entries.sort(options.sortFn);

  if (entries.length === 0) {
    container.innerHTML = '<li class="stat-list__empty">Нет данных</li>';
    return;
  }

  const max = Math.max(...entries.map(([, count]) => count));

  container.innerHTML = entries
    .map(([key, count]) => {
      const percent = max > 0 ? Math.round((count / max) * 100) : 0;
      return `
      <li class="stat-bar">
        <div class="stat-bar__header">
          <span class="stat-bar__label">${labelFn(key)}</span>
          <span class="stat-bar__value">${count}</span>
        </div>
        <div class="stat-bar__track">
          <div class="stat-bar__fill" style="width: ${percent}%; background-color: ${colorFn(key)};"></div>
        </div>
      </li>
    `;
    })
    .join("");
}

export function renderStats() {
  const contentEl = document.getElementById("stats-content");
  const emptyEl = document.getElementById("stats-empty");
  if (!contentEl || !emptyEl) return;

  const games = state.games;
  const total = games.length;

  if (total === 0) {
    contentEl.hidden = true;
    emptyEl.hidden = false;
    return;
  }
  contentEl.hidden = false;
  emptyEl.hidden = true;

  document.getElementById("sum-total").textContent = total;

  const avg = getAverageRating(games);
  document.getElementById("sum-avg-rating").textContent =
    avg === null ? "—" : avg.toFixed(1);

  const completion = getCompletionRate(games);
  document.getElementById("sum-completion").textContent =
    completion === null ? "—" : `${completion}%`;

  const unrated = getUnratedCount(games);
  document.getElementById("sum-rated").textContent =
    `${total - unrated} / ${unrated}`;

  const statusOrder = ["backlog", "playing", "completed", "dropped"];
  const statusColors = {
    backlog: "var(--status-backlog)",
    playing: "var(--status-playing)",
    completed: "var(--status-completed)",
    dropped: "var(--status-dropped)",
  };

  renderDistributionBars("dist-status", getDistribution(games, "status"), {
    labelFn: getStatusLabel,
    colorFn: (key) => statusColors[key] || "var(--color-accent)",
    sortFn: (a, b) => statusOrder.indexOf(a[0]) - statusOrder.indexOf(b[0]),
  });

  renderDistributionBars("dist-platform", getDistribution(games, "platform"), {
    sortFn: (a, b) => b[1] - a[1],
  });

  renderDistributionBars("dist-year", getDistribution(games, "year"), {
    sortFn: (a, b) => Number(a[0]) - Number(b[0]),
  });

  renderDistributionBars("dist-completed-month", getCompletedByMonth(games), {
    labelFn: formatMonthLabel,
  });

  renderDistributionBars("dist-added-month", getAddedByMonth(games), {
    labelFn: formatMonthLabel,
  });
}

export function updateStats() {
  const games = state.games;

  document.getElementById("stat-total").textContent = games.length;
  document.getElementById("stat-backlog").textContent = games.filter(
    (g) => g.status === "backlog",
  ).length;
  document.getElementById("stat-playing").textContent = games.filter(
    (g) => g.status === "playing",
  ).length;
  document.getElementById("stat-completed").textContent = games.filter(
    (g) => g.status === "completed",
  ).length;
  document.getElementById("stat-dropped").textContent = games.filter(
    (g) => g.status === "dropped",
  ).length;

  renderStats();
}
