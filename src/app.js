// Ключ, под которым данные лежат в localStorage
const STORAGE_KEY = "game-backlog:games";
const MIN_YEAR = 1950;
const CURRENT_YEAR = new Date().getFullYear();

// Сохранить текущий массив games в localStorage
function saveGames() {
  try {
    const json = JSON.stringify(games);
    localStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.error("Не удалось сохранить игры:", error);
  }
}

const VALID_STATUSES = ["backlog", "playing", "completed", "dropped"];

// Проверка: строка в формате YYYY-MM-DD и реальная дата
function isValidDateStr(value) {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const t = Date.parse(value);
  return !Number.isNaN(t);
}

// Привести одну запись к корректному виду.
// Возвращает объект или null, если запись безнадёжна.
function normalizeGame(raw) {
  if (!raw || typeof raw !== "object") return null;

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title === "") return null; // без названия игра бесполезна

  const platform =
    typeof raw.platform === "string" && raw.platform.trim() !== ""
      ? raw.platform.trim()
      : "PC";

  const yearNum = Number(raw.year);
  const year =
    Number.isFinite(yearNum) &&
    yearNum >= MIN_YEAR &&
    yearNum <= CURRENT_YEAR + 5
      ? Math.round(yearNum)
      : CURRENT_YEAR;

  // rating: null — «не оценено». Иначе — число 1–10.
  let rating = null;
  if (raw.rating !== null && raw.rating !== undefined && raw.rating !== "") {
    const ratingNum = Number(raw.rating);
    if (Number.isFinite(ratingNum)) {
      rating = Math.min(10, Math.max(1, Math.round(ratingNum)));
    }
  }

  const status = VALID_STATUSES.includes(raw.status) ? raw.status : "backlog";

  const toneNum = Number(raw.tone);
  const tone =
    Number.isInteger(toneNum) && toneNum >= 1 && toneNum <= 8
      ? toneNum
      : Math.floor(Math.random() * 8) + 1;

  const idNum = Number(raw.id);
  const id = Number.isInteger(idNum) && idNum > 0 ? idNum : null;

  // Даты: валидная YYYY-MM-DD или null
  const addedAt = isValidDateStr(raw.addedAt) ? raw.addedAt : null;

  let completedAt = isValidDateStr(raw.completedAt) ? raw.completedAt : null;
  // Инвариант: дата прохождения — только у completed
  if (status !== "completed") {
    completedAt = null;
  }

  return {
    id,
    title,
    platform,
    year,
    rating,
    status,
    tone,
    addedAt,
    completedAt,
  };
}

// Нормализовать весь массив и выдать уникальные id
function normalizeGames(list) {
  const usedIds = new Set();
  const result = [];
  let nextId = 1;

  for (const raw of list) {
    const game = normalizeGame(raw);
    if (!game) continue; // запись отбракована (например, без title)

    // Если id нет или он уже занят — выдаём следующий свободный
    if (game.id === null || usedIds.has(game.id)) {
      while (usedIds.has(nextId)) nextId++;
      game.id = nextId;
    }
    usedIds.add(game.id);

    result.push(game);
  }

  return result;
}

// Загрузить массив игр из localStorage
// Возвращает массив или null, если данных нет / они битые
function loadGames() {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (json === null) return null;

    const parsed = JSON.parse(json);

    // Защита: ожидаем именно массив
    if (!Array.isArray(parsed)) {
      console.warn("В localStorage лежит не массив — игнорирую");
      return null;
    }

    return normalizeGames(parsed);
  } catch (error) {
    console.error("Не удалось загрузить игры:", error);
    return null;
  }
}

// Массив с данными игр
const DEFAULT_GAMES = [
  {
    id: 1,
    title: "The Witcher 3: Wild Hunt",
    platform: "PC",
    year: 2015,
    rating: 9,
    status: "playing",
    tone: 1,
    addedAt: "2025-11-10",
    completedAt: null,
  },
  {
    id: 2,
    title: "Hades",
    platform: "PC",
    year: 2020,
    rating: 9,
    status: "completed",
    tone: 2,
    addedAt: "2025-08-01",
    completedAt: "2025-09-15",
  },
  {
    id: 3,
    title: "Elden Ring",
    platform: "PS5",
    year: 2022,
    rating: 10,
    status: "completed",
    tone: 3,
    addedAt: "2025-02-20",
    completedAt: "2025-06-10",
  },
  {
    id: 4,
    title: "Stardew Valley",
    platform: "PC",
    year: 2016,
    rating: 8,
    status: "backlog",
    tone: 4,
    addedAt: "2026-01-05",
    completedAt: null,
  },
  {
    id: 5,
    title: "Hollow Knight",
    platform: "PC",
    year: 2017,
    rating: 9,
    status: "completed",
    tone: 5,
    addedAt: "2025-04-12",
    completedAt: "2025-05-30",
  },
  {
    id: 6,
    title: "Cyberpunk 2077",
    platform: "PC",
    year: 2020,
    rating: 6,
    status: "dropped",
    tone: 6,
    addedAt: "2025-09-01",
    completedAt: null,
  },
  {
    id: 7,
    title: "Disco Elysium",
    platform: "PC",
    year: 2019,
    rating: 9,
    status: "playing",
    tone: 7,
    addedAt: "2026-01-15",
    completedAt: null,
  },
  {
    id: 8,
    title: "Celeste",
    platform: "PC",
    year: 2018,
    rating: 8,
    status: "backlog",
    tone: 8,
    addedAt: "2025-12-20",
    completedAt: null,
  },
];

let games = loadGames() || DEFAULT_GAMES;

// Выводим данные в консоль для проверки
console.log("Данные загружены:", games);

// Находим контейнер в HTML, куда будем складывать карточки
const gridContainer = document.querySelector(".games-grid");

// Находим элементы пустого состояния
const emptyState = document.querySelector(".empty-state");
const emptyTitle = document.querySelector(".empty-state__title");
const emptyText = document.querySelector(".empty-state__text");

// Функция для отрисовки карточек
function renderGames(gamesArray) {
  // 1. Проходимся по массиву (map) и превращаем каждый объект в HTML-строку
  const cardsHTML = gamesArray
    .map(function (game) {
      return `
      <article class="game-card" data-id="${game.id}">
        <div class="game-card__cover" data-tone="${game.tone}">
          <span class="game-card__badge game-card__badge--${game.status}">${getStatusLabel(game.status)}</span>
          <span class="game-card__placeholder">${game.title}</span>
        </div>
        
        <div class="game-card__body">
          <h3 class="game-card__title">${game.title}</h3>
          <p class="game-card__meta">${game.platform} • ${game.year}</p>
                  <div class="game-card__rating">
          ${
            game.rating === null
              ? `<span class="game-card__score">Не оценено</span>`
              : `<span class="game-card__stars">${getStars(game.rating)}</span>
               <span class="game-card__score">${game.rating}/10</span>`
          }
        </div>
        </div>
        
        <div class="game-card__actions">
          <button type="button" class="game-card__action" data-action="edit" aria-label="Изменить статус">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
            </svg>
          </button>
          <button type="button" class="game-card__action game-card__action--danger" data-action="delete" aria-label="Удалить игру">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        </div>
      </article>
    `;
    })
    .join(""); // 2. Склеиваем массив строк в одну большую строку

  // 3. Вставляем готовый HTML в контейнер
  gridContainer.innerHTML = cardsHTML;
}

// Функция для подсчета статистики (всегда считает полный массив games)
function updateStats() {
  const total = games.length;

  const backlogCount = games.filter((g) => g.status === "backlog").length;
  const playingCount = games.filter((g) => g.status === "playing").length;
  const completedCount = games.filter((g) => g.status === "completed").length;
  const droppedCount = games.filter((g) => g.status === "dropped").length;

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-backlog").textContent = backlogCount;
  document.getElementById("stat-playing").textContent = playingCount;
  document.getElementById("stat-completed").textContent = completedCount;
  document.getElementById("stat-dropped").textContent = droppedCount;

  renderStats();
}

// ===== ЛОГИКА ФИЛЬТРАЦИИ =====

// Находим элементы управления
const searchInput = document.querySelector(".search__input");
const chips = document.querySelectorAll(".chip");

// Переменные для хранения текущего состояния фильтров
let currentSearchQuery = "";
let currentStatusFilter = "all";
let currentSort = "date-desc";
let editingGameId = null; // null — режим создания; число — режим редактирования

const sortSelect = document.getElementById("sort-select");

// Главная функция, которая применяет фильтры и перерисовывает экран
function applyFilters() {
  // 1. Берём исходный массив
  let filteredGames = games;

  // 2. Фильтруем по статусу
  if (currentStatusFilter !== "all") {
    filteredGames = filteredGames.filter(
      (game) => game.status === currentStatusFilter,
    );
  }

  // 3. Фильтруем по поиску
  if (currentSearchQuery !== "") {
    filteredGames = filteredGames.filter((game) =>
      game.title.toLowerCase().includes(currentSearchQuery.toLowerCase()),
    );
  }

  // 4. Сортируем (на копии — чтобы не мутировать исходный массив!)
  filteredGames = [...filteredGames];

  const [sortField, sortDir] = currentSort.split("-");
  const sign = sortDir === "asc" ? 1 : -1;

  if (sortField === "date") {
    filteredGames.sort((a, b) => (a.id - b.id) * sign);
  } else if (sortField === "title") {
    filteredGames.sort((a, b) => a.title.localeCompare(b.title, "ru") * sign);
  } else if (sortField === "rating") {
    filteredGames.sort((a, b) => {
      if (a.rating === null && b.rating === null) return 0;
      if (a.rating === null) return 1; // неоценённые — всегда в конец
      if (b.rating === null) return -1;
      return (a.rating - b.rating) * sign;
    });
  }

  // 5. Проверяем, есть ли что отрисовать
  if (filteredGames.length === 0) {
    gridContainer.hidden = true;
    emptyState.hidden = false;

    if (games.length === 0) {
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

// ===== ОБРАБОТЧИКИ СОБЫТИЙ =====

// 1. Слушаем ввод текста в поиске
searchInput.addEventListener("input", function (event) {
  currentSearchQuery = event.target.value; // Запоминаем, что ввел пользователь
  applyFilters(); // Перерисовываем
});

// 2. Слушаем клики по чипам
chips.forEach(function (chip) {
  chip.addEventListener("click", function () {
    // Снимаем класс is-active со всех чипов
    chips.forEach((c) => c.classList.remove("is-active"));

    // Добавляем класс is-active тому чипу, по которому кликнули
    chip.classList.add("is-active");

    // Запоминаем выбранный статус из data-атрибута
    currentStatusFilter = chip.dataset.status;
    applyFilters(); // Перерисовываем
  });
});

// 3. Слушаем смену сортировки
sortSelect.addEventListener("change", function (event) {
  currentSort = event.target.value;
  applyFilters();
});

// Вспомогательная функция для красивого текста статуса
function getStatusLabel(status) {
  const labels = {
    backlog: "Бэклог",
    playing: "Прохожу",
    completed: "Пройдено",
    dropped: "Брошено",
  };
  return labels[status] || status;
}

// Вспомогательная функция для звезд
function getStars(rating) {
  if (rating === null) return "—";
  const fullStars = Math.round(rating / 2);
  return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
}

// ===== МОДАЛЬНОЕ ОКНО =====

const modal = document.getElementById("game-modal");
const openModalBtn = document.querySelector(".site-header .btn--primary"); // Кнопка "+ Добавить игру"
const closeModalBtn = document.getElementById("modal-close");
const cancelModalBtn = document.getElementById("modal-cancel");

// Открыть модалку в режиме создания
function openModalForCreate() {
  editingGameId = null;
  modalTitle.textContent = "Добавить игру";
  gameForm.reset();
  yearSelect.value = String(CURRENT_YEAR);
  syncCompletedAtVisibility();
  modal.showModal();
}

// Открыть модалку в режиме редактирования
function openModalForEdit(id) {
  const game = games.find((g) => g.id === id);
  if (!game) return;

  editingGameId = id;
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

// Удаление игры
function deleteGame(id) {
  const game = games.find((g) => g.id === id);
  if (!game) return;

  const confirmed = confirm(`Удалить игру «${game.title}»?`);
  if (!confirmed) return;

  // Иммутабельное удаление: создаём новый массив без удалённой игры
  games = games.filter((g) => g.id !== id);

  saveGames();

  // Если редактировали именно эту игру — сбрасываем режим
  if (editingGameId === id) {
    editingGameId = null;
  }

  // Обновляем интерфейс
  updateStats();
  applyFilters();
}

// Делегирование кликов по кнопкам внутри карточек
gridContainer.addEventListener("click", function (event) {
  const actionBtn = event.target.closest("[data-action]");
  if (!actionBtn) return; // клик не по кнопке — выходим

  const action = actionBtn.dataset.action;
  const card = actionBtn.closest(".game-card");
  const id = Number(card.dataset.id);

  if (action === "edit") {
    openModalForEdit(id);
  }

  if (action === "delete") {
    if (action === "delete") {
      deleteGame(id);
    }
  }
});

// Ссылка на заголовок модалки
const modalTitle = document.getElementById("modal-title");

// Кнопка "+ Добавить игру" в шапке → режим создания
openModalBtn.addEventListener("click", openModalForCreate);

// Закрытие по крестику
closeModalBtn.addEventListener("click", function () {
  modal.close();
});

// Закрытие по кнопке "Отмена"
cancelModalBtn.addEventListener("click", function () {
  modal.close();
});

// Закрытие по клику на затемненный фон (вне окна)
let isDownOnBackdrop = false;

modal.addEventListener("mousedown", function (event) {
  isDownOnBackdrop = event.target === modal;
});

modal.addEventListener("click", function (event) {
  if (event.target === modal && isDownOnBackdrop) {
    modal.close();
  }
});

// Локальная дата «сегодня» в формате YYYY-MM-DD (без сдвига по UTC)
function todayLocalStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const yearSelect = document.getElementById("game-year");
const statusSelect = document.getElementById("game-status");
const completedAtInput = document.getElementById("game-completed-at");
const completedAtGroup = document.getElementById("completed-at-group");

// Заполняем список лет: от текущего вниз до 1950
for (let y = CURRENT_YEAR; y >= MIN_YEAR; y--) {
  const option = document.createElement("option");
  option.value = String(y);
  option.textContent = String(y);
  yearSelect.appendChild(option);
}
// Показать/скрыть поле «Дата прохождения» в зависимости от статуса
function syncCompletedAtVisibility() {
  const isCompleted = statusSelect.value === "completed";
  completedAtGroup.hidden = !isCompleted;
  if (!isCompleted) {
    completedAtInput.value = "";
  }
}

statusSelect.addEventListener("change", syncCompletedAtVisibility);

// ===== СОЗДАНИЕ ИГРЫ (Create) =====

const gameForm = document.getElementById("game-form");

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

  if (editingGameId === null) {
    // ===== СОЗДАНИЕ =====
    const maxId = games.reduce((max, g) => Math.max(max, g.id), 0);
    const newId = maxId + 1;
    const tone = Math.floor(Math.random() * 8) + 1;

    games.push({
      id: newId,
      title,
      platform,
      year,
      rating,
      status,
      tone,
      addedAt: todayLocalStr(), // ← автоматически, сегодня
      completedAt,
    });

    saveGames();
    resetFilters();
  } else {
    // ===== РЕДАКТИРОВАНИЕ =====
    const game = games.find((g) => g.id === editingGameId);
    if (game) {
      game.title = title;
      game.platform = platform;
      game.year = year;
      game.rating = rating;
      game.status = status;
      // addedAt не трогаем — фиксирован с момента создания
      game.completedAt = completedAt;

      saveGames();
    }
  }

  updateStats();
  applyFilters();

  modal.close();
  gameForm.reset();
  editingGameId = null;
});

// Сброс всех фильтров и поиска к начальному состоянию
function resetFilters() {
  currentStatusFilter = "all";
  currentSearchQuery = "";
  searchInput.value = "";

  // Снимаем активный класс со всех чипов
  chips.forEach(function (chip) {
    chip.classList.remove("is-active");
  });

  // Делаем активным чип "Все"
  const allChip = document.querySelector('.chip[data-status="all"]');
  if (allChip) {
    allChip.classList.add("is-active");
  }
}

// ===== ВКЛАДКИ: Каталог / Статистика =====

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

tabCatalog.addEventListener("click", function () {
  switchTab("catalog");
});
tabStats.addEventListener("click", function () {
  switchTab("stats");
});

// ===== ПОДСЧЁТЫ ДЛЯ СТАТИСТИКИ =====

// Средний рейтинг по оценённым играм (rating !== null). Возвращает число с 1 знаком или null.
function getAverageRating(gamesList) {
  const rated = gamesList.filter((g) => g.rating !== null);
  if (rated.length === 0) return null;

  const sum = rated.reduce((acc, g) => acc + g.rating, 0);
  return Math.round((sum / rated.length) * 10) / 10;
}

// Процент пройденных от общего числа. 0–100, целое или с 1 знаком. Если игр нет — null.
function getCompletionRate(gamesList) {
  if (gamesList.length === 0) return null;
  const completed = gamesList.filter((g) => g.status === "completed").length;
  return Math.round((completed / gamesList.length) * 100);
}

// Количество игр без оценки
function getUnratedCount(gamesList) {
  return gamesList.filter((g) => g.rating === null).length;
}

// Распределение по полю (status, platform, year): { ключ: количество }
function getDistribution(gamesList, key) {
  return gamesList.reduce((acc, g) => {
    const value = String(g[key]);
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});
}

// Топ-N игр по рейтингу (неоценённые не входят). Возвращает массив объектов.
function getTopRated(gamesList, n) {
  return gamesList
    .filter((g) => g.rating !== null)
    .slice()
    .sort((a, b) => b.rating - a.rating)
    .slice(0, n);
}

// Пройденные по месяцам: { "YYYY-MM": количество }. Только completedAt !== null.
function getCompletedByMonth(gamesList) {
  const result = {};
  for (const g of gamesList) {
    if (g.status === "completed" && g.completedAt) {
      const month = g.completedAt.slice(0, 7); // "YYYY-MM"
      result[month] = (result[month] || 0) + 1;
    }
  }
  // Сортируем ключи по возрастанию месяца (объекты в JS не гарантируют порядок)
  return Object.fromEntries(
    Object.entries(result).sort(([a], [b]) => a.localeCompare(b)),
  );
}

// Добавленные по месяцам: { "YYYY-MM": количество }. Только addedAt !== null.
function getAddedByMonth(gamesList) {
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

// "2025-09" → "Сентябрь 2025"
const MONTH_NAMES = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];
function formatMonthLabel(monthStr) {
  const [y, m] = monthStr.split("-");
  return `${MONTH_NAMES[Number(m) - 1]} ${y}`;
}

// Отрисовать распределение в виде горизонтальных баров
// options.labelFn — ключ → подпись; options.sortFn — сортировка; options.colorFn — ключ → CSS-цвет полосы
function renderDistributionBars(containerId, distribution, options = {}) {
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

// Отрисовать всю вкладку статистики
function renderStats() {
  const contentEl = document.getElementById("stats-content");
  const emptyEl = document.getElementById("stats-empty");
  if (!contentEl || !emptyEl) return;

  const total = games.length;

  if (total === 0) {
    contentEl.hidden = true;
    emptyEl.hidden = false;
    return;
  }
  contentEl.hidden = false;
  emptyEl.hidden = true;

  // --- Сводка ---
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

  // --- Распределения (бары) ---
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

// Первоначальный запуск при загрузке
updateStats();
applyFilters();
