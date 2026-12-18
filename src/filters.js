import { state } from "./state.js";
import { renderGames } from "./render.js";

export function applyFilters() {
  let filteredGames = state.games;

  if (state.currentStatusFilter !== "all") {
    filteredGames = filteredGames.filter(
      (game) => game.status === state.currentStatusFilter,
    );
  }

  if (state.currentSearchQuery !== "") {
    filteredGames = filteredGames.filter((game) =>
      game.title.toLowerCase().includes(state.currentSearchQuery.toLowerCase()),
    );
  }

  filteredGames = [...filteredGames];

  const [sortField, sortDir] = state.currentSort.split("-");
  const sign = sortDir === "asc" ? 1 : -1;

  if (sortField === "date") {
    filteredGames.sort((a, b) => (a.id - b.id) * sign);
  } else if (sortField === "title") {
    filteredGames.sort((a, b) => a.title.localeCompare(b.title, "ru") * sign);
  } else if (sortField === "rating") {
    filteredGames.sort((a, b) => {
      if (a.rating === null && b.rating === null) return 0;
      if (a.rating === null) return 1;
      if (b.rating === null) return -1;
      return (a.rating - b.rating) * sign;
    });
  }

  const gridContainer = document.querySelector(".games-grid");
  const emptyState = document.querySelector(".empty-state");
  const emptyTitle = document.querySelector(".empty-state__title");
  const emptyText = document.querySelector(".empty-state__text");

  if (filteredGames.length === 0) {
    gridContainer.hidden = true;
    emptyState.hidden = false;

    if (state.games.length === 0) {
      emptyTitle.textContent = "Пока пусто";
      emptyText.textContent =
        "Добавьте первую игру, чтобы начать отслеживать свой прогресс.";
    } else {
      emptyTitle.textContent = "Ничего не найдено";
      emptyText.textContent =
        "Попробуйте изменить запрос или сбросить фильтры.";
    }
  } else {
    gridContainer.hidden = false;
    emptyState.hidden = true;
    renderGames(filteredGames);
  }
}

export function resetFilters() {
  state.currentStatusFilter = "all";
  state.currentSearchQuery = "";

  const searchInput = document.querySelector(".search__input");
  if (searchInput) searchInput.value = "";

  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => chip.classList.remove("is-active"));

  const allChip = document.querySelector('.chip[data-status="all"]');
  if (allChip) allChip.classList.add("is-active");
}

export function initFilters() {
  const searchInput = document.querySelector(".search__input");
  const chips = document.querySelectorAll(".chip");
  const sortSelect = document.getElementById("sort-select");

  searchInput.addEventListener("input", function (event) {
    state.currentSearchQuery = event.target.value;
    applyFilters();
  });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      state.currentStatusFilter = chip.dataset.status;
      applyFilters();
    });
  });

  sortSelect.addEventListener("change", function (event) {
    state.currentSort = event.target.value;
    applyFilters();
  });

  sortSelect.value = state.currentSort;
}
