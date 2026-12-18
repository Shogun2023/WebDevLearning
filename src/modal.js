import { state } from "./state.js";
import { saveGames } from "./storage.js";
import { applyFilters, resetFilters } from "./filters.js";
import { updateStats } from "./stats.js";
import { todayLocalStr } from "./utils.js";
import { MIN_YEAR, CURRENT_YEAR } from "./constants.js";

const modal = document.getElementById("game-modal");
const openModalBtn = document.querySelector(".site-header .btn--primary");
const closeModalBtn = document.getElementById("modal-close");
const cancelModalBtn = document.getElementById("modal-cancel");
const gameForm = document.getElementById("game-form");
const modalTitle = document.getElementById("modal-title");
const yearSelect = document.getElementById("game-year");
const statusSelect = document.getElementById("game-status");
const completedAtInput = document.getElementById("game-completed-at");
const completedAtGroup = document.getElementById("completed-at-group");

function syncCompletedAtVisibility() {
  const isCompleted = statusSelect.value === "completed";
  completedAtGroup.hidden = !isCompleted;
  if (!isCompleted) {
    completedAtInput.value = "";
  }
}

function openModalForCreate() {
  state.editingGameId = null;
  modalTitle.textContent = "Добавить игру";
  gameForm.reset();
  yearSelect.value = String(CURRENT_YEAR);
  syncCompletedAtVisibility();
  modal.showModal();
}

function openModalForEdit(id) {
  const game = state.games.find((g) => g.id === id);
  if (!game) return;

  state.editingGameId = id;
  modalTitle.textContent = "Редактировать игру";

  document.getElementById("game-title").value = game.title;
  document.getElementById("game-platform").value = game.platform;
  yearSelect.value = String(game.year);
  document.getElementById("game-rating").value = game.rating ?? "";
  statusSelect.value = game.status;
  completedAtInput.value = game.completedAt || "";

  syncCompletedAtVisibility();
  modal.showModal();
}

function deleteGame(id) {
  const game = state.games.find((g) => g.id === id);
  if (!game) return;

  const confirmed = confirm(`Удалить игру «${game.title}»?`);
  if (!confirmed) return;

  state.games = state.games.filter((g) => g.id !== id);

  saveGames();

  if (state.editingGameId === id) {
    state.editingGameId = null;
  }

  updateStats();
  applyFilters();
}

export function initModal() {
  for (let y = CURRENT_YEAR; y >= MIN_YEAR; y--) {
    const option = document.createElement("option");
    option.value = String(y);
    option.textContent = String(y);
    yearSelect.appendChild(option);
  }

  statusSelect.addEventListener("change", syncCompletedAtVisibility);

  openModalBtn.addEventListener("click", openModalForCreate);
  closeModalBtn.addEventListener("click", function () {
    modal.close();
  });
  cancelModalBtn.addEventListener("click", function () {
    modal.close();
  });

  let isDownOnBackdrop = false;
  modal.addEventListener("mousedown", function (event) {
    isDownOnBackdrop = event.target === modal;
  });
  modal.addEventListener("click", function (event) {
    if (event.target === modal && isDownOnBackdrop) {
      modal.close();
    }
  });

  const gridContainer = document.querySelector(".games-grid");
  gridContainer.addEventListener("click", function (event) {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    const action = actionBtn.dataset.action;
    const card = actionBtn.closest(".game-card");
    const id = Number(card.dataset.id);

    if (action === "edit") openModalForEdit(id);
    if (action === "delete") deleteGame(id);
  });

  gameForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("game-title").value.trim();
    const platform = document.getElementById("game-platform").value;
    const year = Number(yearSelect.value);

    const ratingRaw = document.getElementById("game-rating").value.trim();
    const rating = ratingRaw === "" ? null : Number(ratingRaw);

    const status = statusSelect.value;

    const completedAtRaw = completedAtInput.value;
    const completedAt =
      status === "completed" && completedAtRaw !== "" ? completedAtRaw : null;

    if (title === "") {
      alert("Введите название игры");
      return;
    }

    if (state.editingGameId === null) {
      const maxId = state.games.reduce((max, g) => Math.max(max, g.id), 0);
      const newId = maxId + 1;
      const tone = Math.floor(Math.random() * 8) + 1;

      state.games.push({
        id: newId,
        title,
        platform,
        year,
        rating,
        status,
        tone,
        addedAt: todayLocalStr(),
        completedAt,
      });

      saveGames();
      resetFilters();
    } else {
      const game = state.games.find((g) => g.id === state.editingGameId);
      if (game) {
        game.title = title;
        game.platform = platform;
        game.year = year;
        game.rating = rating;
        game.status = status;
        game.completedAt = completedAt;

        saveGames();
      }
    }

    updateStats();
    applyFilters();

    modal.close();
    gameForm.reset();
    state.editingGameId = null;
  });
}
